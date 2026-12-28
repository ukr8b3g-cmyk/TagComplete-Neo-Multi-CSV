"""Query and ranking logic for Multi-CSV server search."""

from __future__ import annotations

import heapq
import re
import time
from array import array
from collections import OrderedDict
from typing import Any, Sequence

try:
    from scripts.tacjp_fast_search_common import (
        DEFAULT_RESULT_LIMIT,
        MAX_RESULT_LIMIT,
        PREFIX_MAX_LENGTH,
        SearchRequest,
        _CODE_TO_INSERT,
        _CODE_TO_SCHEME,
        _CODE_TO_SOURCE,
        compact_index_get,
        _decode_code,
        _source_code,
        normalize_search,
    )
except (ImportError, ModuleNotFoundError):
    from tacjp_fast_search_common import (  # type: ignore
        DEFAULT_RESULT_LIMIT,
        MAX_RESULT_LIMIT,
        PREFIX_MAX_LENGTH,
        SearchRequest,
        _CODE_TO_INSERT,
        _CODE_TO_SCHEME,
        _CODE_TO_SOURCE,
        compact_index_get,
        _decode_code,
        _source_code,
        normalize_search,
    )


class FastSearchQueryMixin:
    def warmup(
        self,
        tag_files: Sequence[str],
        translation_files: Sequence[str],
        *,
        persistent: bool,
        memory_entries: int,
        disk_entries: int,
    ) -> dict[str, Any]:
        """Restore or build a selected CSV index without performing a search."""
        started = time.perf_counter()
        tag_items, translation_items = self._resolve_files(
            tag_files,
            translation_files,
        )
        if not tag_items:
            return {
                "status": "empty",
                "cache": "none",
                "total": 0,
                "build_ms": 0.0,
                "original_build_ms": 0.0,
                "restore_ms": 0.0,
                "warmup_ms": 0.0,
            }

        index, cache_state, load_timings = self._load_or_build(
            tag_items,
            translation_items,
            persistent=persistent,
            memory_entries=memory_entries,
            disk_entries=disk_entries,
        )
        original_build_ms = round(
            float(index.get("build_ms", 0.0)),
            2,
        )
        return {
            "status": "ready",
            "cache": cache_state,
            "total": len(index["rows"]),
            # Keep the existing timing field names aligned with /search.
            "build_ms": original_build_ms,
            "original_build_ms": original_build_ms,
            "restore_ms": round(
                float(load_timings.get("restore_ms", 0.0)),
                2,
            ),
            "warmup_ms": round(
                (time.perf_counter() - started) * 1000,
                2,
            ),
        }

    @staticmethod
    def _field_score(
        value: str,
        query: str,
        substring_only: bool,
    ) -> int:
        if not query:
            return 99
        if substring_only:
            return 30 if query in value else 99
        if value == query:
            return 0
        if value.startswith(query):
            return 10
        if query not in value:
            return 99
        words = [
            part
            for part in re.split(r"[^\w]+", value, flags=re.UNICODE)
            if part
        ]
        if any(word.startswith(query) for word in words):
            return 20
        return 30

    @staticmethod
    def _source_penalty(
        prompt_mode: str,
        source_type_code: int,
        context_natural: bool,
    ) -> int:
        source = _decode_code(
            _CODE_TO_SOURCE,
            source_type_code,
            "tag",
        )
        if prompt_mode == "Natural Language":
            return 0 if source == "natural_language" else 40
        if prompt_mode == "Tag":
            return 40 if source == "natural_language" else 0
        if prompt_mode == "Hybrid":
            if context_natural:
                return 0 if source == "natural_language" else 12
            return 12 if source == "natural_language" else 0
        return 0

    @staticmethod
    def _candidate_ids(
        index: dict[str, Any],
        query: str,
        substring_only: bool,
    ) -> tuple[Sequence[int], bool]:
        rows = index["rows"]
        if not query:
            return range(len(rows)), True

        # Non-ASCII text uses a complete substring n-gram index, so Japanese
        # searches do not fall back to scanning every tag on each keystroke.
        compact_query = "".join(
            char for char in query if not char.isspace()
        )
        if compact_query and any(
            ord(char) > 127 for char in compact_query
        ):
            width = min(3, len(compact_query))
            gram_keys = [
                f"u{width}:{compact_query[start:start + width]}"
                for start in range(
                    0,
                    len(compact_query) - width + 1,
                )
            ]
            gram_index = index.get("unicode_gram_index", {})
            subsets = [
                compact_index_get(gram_index, key)
                for key in gram_keys
            ]
            if any(subset is None for subset in subsets):
                return (), True
            ordered = sorted(subsets, key=len)
            if not ordered:
                return (), True
            intersection = {int(value) for value in ordered[0]}
            for subset in ordered[1:]:
                intersection.intersection_update(
                    int(value) for value in subset
                )
                if not intersection:
                    break
            return tuple(intersection), True

        # Three or more ASCII characters can use a complete substring
        # prefilter. Intersecting every trigram guarantees that Count sorting
        # sees every possible match before the result limit is applied.
        if len(query) >= 3 and query.isascii():
            gram_keys = [
                f"a3:{query[start:start + 3]}"
                for start in range(0, len(query) - 2)
            ]
            gram_index = index.get("ascii_trigram_index", {})
            subsets = [
                compact_index_get(gram_index, key)
                for key in gram_keys
            ]
            if any(subset is None for subset in subsets):
                return (), True
            ordered = sorted(subsets, key=len)
            if not ordered:
                return (), True
            intersection = {int(value) for value in ordered[0]}
            for subset in ordered[1:]:
                intersection.intersection_update(
                    int(value) for value in subset
                )
                if not intersection:
                    break
            return tuple(intersection), True

        # Explicit substring searches use the pre-normalised blob prefilter.
        if substring_only:
            return (), False
        words = [
            part
            for part in re.split(r"[^\w]+", query, flags=re.UNICODE)
            if part
        ]
        if not words:
            return (), False
        prefix_index = index["prefix_index"]
        subsets = []
        for word in words:
            length = min(PREFIX_MAX_LENGTH, len(word))
            subset = compact_index_get(
                prefix_index,
                f"{length}:{word[:length]}"
            )
            if subset is not None:
                subsets.append(subset)
        if not subsets:
            return (), False
        ordered = sorted(subsets, key=len)
        intersection = {int(value) for value in ordered[0]}
        for subset in ordered[1:]:
            intersection.intersection_update(
                int(value) for value in subset
            )
            if not intersection:
                break
        if intersection:
            return tuple(intersection), False
        return (), False

    def _short_prefix_hits(self, index, query, search_aliases, search_translations):
        # Short word-prefix postings omit infixes and some mixed-script names.
        # One pass over the normalized blobs also supplies the exact hit count.
        key = (query, search_aliases, search_translations)
        with self._lock:
            cache = index.setdefault("_short_prefix_hits", OrderedDict())
            if key in cache:
                cache.move_to_end(key)
                return cache[key]
        prefixes, others = array("I"), array("I")
        for row_id, (tag, aliases, translations) in enumerate(index["search_blobs"]):
            if query in tag:
                bucket = prefixes if tag.startswith(query) else others
                bucket.append(row_id)
            elif (search_aliases and query in aliases) or (search_translations and query in translations):
                others.append(row_id)
        with self._lock:
            cache[key] = prefixes, others
            cache.move_to_end(key)
            if len(cache) > 4:
                cache.popitem(last=False)
        return prefixes, others

    def _matched_count(
        self,
        index: dict[str, Any],
        query: str,
        search_aliases: bool,
        search_translations: bool,
        candidate_ids: Sequence[int] | None,
        fallback_count: int,
        known_count: int | None = None,
    ) -> int:
        blobs = index["search_blobs"]
        field_groups = index.get("field_groups")
        fields = index.get("fields")
        grouped_blobs = bool(blobs) and isinstance(blobs[0], tuple) and "\x1f" not in query
        if not grouped_blobs and field_groups is None and fields is None:
            return fallback_count

        # Owned by this resident index: file changes, eviction and clear discard
        # these counts. They are not written to the persistent index files.
        key = (query, bool(search_aliases), bool(search_translations))
        with self._lock:
            counts = index.setdefault("_matched_counts", OrderedDict())
            cached = counts.get(key)
            if cached is not None:
                counts.move_to_end(key)
                return cached

        if known_count is not None:
            count = known_count
        elif grouped_blobs:
            groups = blobs if candidate_ids is None else (blobs[row_id] for row_id in candidate_ids)
            count = sum(
                query in tag_blob
                or (search_aliases and query in alias_blob)
                or (search_translations and query in translation_blob)
                for tag_blob, alias_blob, translation_blob in groups
            )
        elif field_groups is not None:
            groups = field_groups if candidate_ids is None else (field_groups[row_id] for row_id in candidate_ids)
            count = sum(
                query in tag_field
                or (search_aliases and any(query in value for value in alias_fields))
                or (search_translations and any(query in value for value in translation_fields))
                for tag_field, alias_fields, translation_fields in groups
            )
        else:
            selected_fields = fields if candidate_ids is None else (fields[row_id] for row_id in candidate_ids)
            count = sum(any(query in value for value in values) for values in selected_fields)
        with self._lock:
            counts[key] = count
            counts.move_to_end(key)
            while len(counts) > 128:
                counts.popitem(last=False)
        return count

    def _match_reason(self, query, request, prefix_mode, row, group):
        canonical, aliases, translations = group
        if prefix_mode and not request.substring_only and canonical.startswith(query):
            return None
        best = self._field_score(canonical, query, request.substring_only)
        winner = None
        for kind, enabled, terms, raw, sep in (
            ("translation", request.search_translations, translations, row[4], ", "),
            ("alias", request.search_aliases, aliases, row[3], ","),
        ):
            if not enabled or best == 0:
                continue
            for term in terms:
                rank = self._field_score(term, query, request.substring_only)
                if rank < best:
                    best, winner = rank, (kind, raw, sep, term)
                    if best == 0:
                        break
        if winner:
            kind, raw, sep, term = winner
            return [kind, next(word for word in raw.split(sep) if normalize_search(word) == term)]
        return None

    def search(self, request: SearchRequest) -> dict[str, Any]:
        started = time.perf_counter()
        query = normalize_search(
            request.query,
            preserve_trailing_separator=True,
        )
        limit = max(
            1,
            min(
                MAX_RESULT_LIMIT,
                int(request.limit or DEFAULT_RESULT_LIMIT),
            ),
        )
        tag_items, translation_items = self._resolve_files(
            request.tag_files,
            request.translation_files,
        )
        if not tag_items or not query:
            return {
                "results": [],
                "count": 0,
                "matched_count": 0,
                "cache": "none",
                "build_ms": 0.0,
                "original_build_ms": 0.0,
                "restore_ms": 0.0,
                "search_only_ms": 0.0,
                "count_ms": 0.0,
                "search_ms": 0.0,
            }

        index, cache_state, load_timings = self._load_or_build(
            tag_items,
            translation_items,
            persistent=bool(request.persistent_cache),
            memory_entries=request.memory_entries,
            disk_entries=request.disk_entries,
        )
        search_only_started = time.perf_counter()
        rows = index["rows"]
        fields = index.get("fields")
        field_groups = index.get("field_groups")
        blobs = index["search_blobs"]
        candidate_sort_mode = (
            request.candidate_sort_mode
            if request.candidate_sort_mode in {
                "Prefix",
                "Legacy",
                "Relevance",
                "Count",
            }
            else "Prefix"
        )
        prefix_mode = candidate_sort_mode == "Prefix"
        short_ascii = len(query) <= 2 and query.isascii()
        short_count_query = candidate_sort_mode == "Count" and short_ascii
        other_short_hits = None
        known_count = None
        ranked_prefix = None
        if short_ascii and query.isalpha() and request.search_aliases and request.search_translations:
            known_count = index["short_hit_counts"].get(query, 0)
        if prefix_mode and not request.substring_only and short_ascii and query.isalpha():
            order = index.get("short_prefix_order")
            ids = compact_index_get(order, query) if order is not None else None
            if ids is not None and len(ids) >= limit:
                head = ids[:limit]
                # With zero source penalty, these canonical matches cannot be
                # displaced by an alias, infix, or later canonical match.
                if all(not self._source_penalty(request.prompt_mode, rows[i][5], request.context_natural) for i in head):
                    ranked_prefix = head
        if ranked_prefix is not None:
            candidate_ids, candidate_set_is_complete = ranked_prefix, True
            if known_count is None:
                prefixes, others = self._short_prefix_hits(index, query, request.search_aliases, request.search_translations)
                known_count = len(prefixes) + len(others)
        elif (
            prefix_mode and len(query) < 3 and query.isascii() and "\x1f" not in query
            and field_groups is not None and blobs and isinstance(blobs[0], tuple)
        ):
            candidate_ids, other_short_hits = self._short_prefix_hits(
                index, query, request.search_aliases, request.search_translations,
            )
            candidate_set_is_complete = True
            known_count = len(candidate_ids) + len(other_short_hits)
        elif short_count_query:
            # Count mode visits count_order below. Building word-prefix
            # postings here would repeat work without affecting its ranking.
            candidate_ids, candidate_set_is_complete = (), False
        else:
            candidate_ids, candidate_set_is_complete = self._candidate_ids(index, query, request.substring_only)
        scored: list[tuple[tuple[Any, ...], int, int, int]] = []
        seen_ids: set[int] = set()

        def consider(row_id: int) -> bool:
            if row_id in seen_ids:
                return False
            seen_ids.add(row_id)
            tag_field = field_groups[row_id][0] if field_groups is not None else normalize_search(rows[row_id][0])
            if prefix_mode and not request.substring_only and tag_field.startswith(query):
                best = 0 if tag_field == query else 1
            else:
                if field_groups is not None:
                    _, alias_fields, translation_fields = field_groups[row_id]
                    field_values = (
                        tag_field,
                        *(alias_fields if request.search_aliases else ()),
                        *(translation_fields if request.search_translations else ()),
                    )
                else:
                    field_values = fields[row_id] if fields is not None else (tag_field,)
                best = min(
                    (self._field_score(value, query, request.substring_only) for value in field_values),
                    default=99,
                )
                if best >= 99:
                    return False
                if prefix_mode and not request.substring_only:
                    best = 2 + best // 10
            row = rows[row_id]
            source_penalty = self._source_penalty(
                request.prompt_mode,
                int(row[5]),
                request.context_natural,
            )
            score = best + source_penalty
            if candidate_sort_mode == "Legacy":
                # Keep the selected CSV order and the original order within
                # each file. Prompt mode only partitions source types first.
                sort_key: tuple[Any, ...] = (source_penalty, row_id)
            elif candidate_sort_mode == "Count":
                source_type = _decode_code(
                    _CODE_TO_SOURCE,
                    int(row[5]),
                    "tag",
                )
                count = row[2]
                has_count = (
                    source_type == "tag"
                    and isinstance(count, int)
                    and count >= 0
                )
                if has_count:
                    sort_key = (
                        source_penalty,
                        0,
                        -count,
                        score,
                        row_id,
                        str(row[0]).casefold(),
                    )
                else:
                    sort_key = (
                        source_penalty,
                        1,
                        score,
                        row_id,
                        str(row[0]).casefold(),
                    )
            else:
                sort_key = (
                    score,
                    -int(row[2] or 0),
                    str(row[0]).casefold(),
                    row_id,
                )
            scored.append(
                (
                    sort_key,
                    score,
                    row_id,
                    source_penalty,
                )
            )
            return True

        count_short_complete = False
        if short_count_query:
            # For one- and two-character searches, scan the compact count-ranked
            # row IDs and stop once the exact top pool is known. Sources ranked
            # ahead of normal tags must be considered completely first.
            count_order = index.get("count_order", ())
            non_count_ids = index.get("non_count_ids", ())
            tag_penalty = self._source_penalty(
                request.prompt_mode,
                _source_code("tag"),
                request.context_natural,
            )
            earlier_matches = 0
            for row_id in non_count_ids:
                row_id = int(row_id)
                row = rows[row_id]
                if self._source_penalty(
                    request.prompt_mode,
                    int(row[5]),
                    request.context_natural,
                ) >= tag_penalty:
                    continue
                if consider(row_id):
                    earlier_matches += 1

            if earlier_matches >= limit:
                count_short_complete = True
            else:
                required_counted = limit - earlier_matches
                counted_matches = 0
                boundary_count: int | None = None
                for row_id in count_order:
                    row_id = int(row_id)
                    row_count = int(rows[row_id][2])
                    if (
                        boundary_count is not None
                        and row_count < boundary_count
                    ):
                        break
                    if consider(row_id):
                        counted_matches += 1
                        if counted_matches >= required_counted:
                            # Same-count rows still need relevance/CSV-order
                            # tie-breaking, so finish only this count group.
                            boundary_count = row_count
                if counted_matches >= required_counted:
                    count_short_complete = True
        else:
            for row_id in candidate_ids:
                consider(int(row_id))
            if other_short_hits is not None:
                # Once enough preferred-source canonical hits fill the pool,
                # none of the remaining alias/translation/infix hits can displace them.
                if request.substring_only or sum(item[1] <= 1 for item in scored) < limit:
                    for row_id in other_short_hits:
                        consider(row_id)
            elif prefix_mode and candidate_set_is_complete and ranked_prefix is None:
                known_count = len(scored)

        # Prefix indexing is deliberately compact. If it produced fewer than
        # the requested pool, complete substring coverage with a fast C-level
        # `in` prefilter over pre-normalised blobs. This is also important for
        # English infix searches such as `trait` matching `portrait`.
        if (
            not candidate_set_is_complete
            and not count_short_complete
            and (
                candidate_sort_mode in {"Count", "Legacy", "Prefix"}
                or len(scored) < limit
            )
            and len(seen_ids) < len(rows)
        ):
            for row_id, blob_group in enumerate(blobs):
                if row_id in seen_ids:
                    continue
                if isinstance(blob_group, tuple):
                    tag_blob, alias_blob, translation_blob = blob_group
                    searchable_blob = tag_blob
                    if request.search_aliases:
                        searchable_blob += "\x1f" + alias_blob
                    if request.search_translations:
                        searchable_blob += "\x1f" + translation_blob
                else:
                    searchable_blob = blob_group
                if query not in searchable_blob:
                    continue
                consider(row_id)

        if len(scored) > limit:
            selected = heapq.nsmallest(limit, scored, key=lambda item: item[0])
        else:
            scored.sort(key=lambda item: item[0])
            selected = scored

        output: list[list[Any]] = []
        source_names: tuple[str, ...] = index["source_names"]
        for _sort_key, score, row_id, source_penalty in selected:
            row = rows[row_id]
            item: list[Any] = [
                row[0],
                row[1],
                row[2],
                row[3] if request.search_aliases else "",
                row[4],
                _decode_code(
                    _CODE_TO_SOURCE,
                    int(row[5]),
                    "tag",
                ),
                _decode_code(
                    _CODE_TO_INSERT,
                    int(row[6]),
                    "tag",
                ),
                _decode_code(
                    _CODE_TO_SCHEME,
                    int(row[7]),
                    "danbooru",
                ),
            ]
            if request.include_sources:
                mask = int(row[8])
                item.append(
                    [
                        name
                        for bit, name in enumerate(source_names)
                        if mask & (1 << bit)
                    ]
                )
            else:
                item.append([])
            item.append(score)
            # Preserve source priority and original merged CSV order for the
            # client-side frequency tie-breaker without changing old fields.
            item.extend([source_penalty, row_id])
            if field_groups is not None:
                reason = self._match_reason(query, request, prefix_mode, row, field_groups[row_id])
                if reason:
                    item.append(reason)
            output.append(item)

        search_only_ms = round(
            (time.perf_counter() - search_only_started) * 1000,
            2,
        )
        original_build_ms = index.get("build_ms", 0.0)
        count_started = time.perf_counter()
        matched_count = self._matched_count(
            index, query, request.search_aliases, request.search_translations,
            candidate_ids if candidate_set_is_complete and ranked_prefix is None and "\x1f" not in query else None,
            len(scored), known_count,
        )
        count_ms = round((time.perf_counter() - count_started) * 1000, 2)
        return {
            "results": output,
            "count": len(output),
            "matched_count": matched_count,
            "total": len(rows),
            "cache": cache_state,
            "build_ms": original_build_ms,
            "original_build_ms": original_build_ms,
            "restore_ms": load_timings.get("restore_ms", 0.0),
            "search_only_ms": search_only_ms,
            "count_ms": count_ms,
            "search_ms": round(
                (time.perf_counter() - started) * 1000,
                2,
            ),
            "signature": str(index.get("signature", ""))[:12],
        }

    def clear(self, *, disk: bool = True) -> dict[str, int]:
        deleted = 0
        with self._disk_lock:
            with self._lock:
                self._cache_generation += 1
                memory_count = len(self._memory) + len(self._file_memory)
                self._memory.clear()
                self._file_memory.clear()
            if disk:
                for folder in (self.index_cache_dir, self.file_cache_dir):
                    for path in folder.glob("*.pkl"):
                        try:
                            path.unlink()
                            deleted += 1
                        except OSError:
                            pass
        return {
            "memory_entries": memory_count,
            "disk_files": deleted,
        }
