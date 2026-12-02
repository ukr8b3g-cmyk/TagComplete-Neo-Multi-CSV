(function () {
    "use strict";

    let installed = false;
    let remoteDisabledForSession = false;
    let activeController = null;
    let requestSequence = 0;
    let warmupPromise = null;
    let warmupActiveKey = "";
    let warmupPendingKey = "";
    let warmupReadyKey = "";
    let warmupGeneration = 0;
    let warmupIdleCancel = null;

    const timingState = {
        active: null,
        apiCallCount: 0,
        abortedRequestCount: 0,
        longTaskObserver: null,
        longTasks: [],
        enabled() {
            return !!opts?.["tacjp_searchDebug"];
        },
        ensureLongTaskObserver() {
            if (
                this.longTaskObserver
                || typeof PerformanceObserver === "undefined"
                || !PerformanceObserver.supportedEntryTypes?.includes("longtask")
            ) {
                return;
            }
            this.longTaskObserver = new PerformanceObserver(list => {
                for (const entry of list.getEntries()) {
                    this.recordLongTask(entry);
                }
            });
            this.longTaskObserver.observe({type: "longtask", buffered: true});
        },
        recordLongTask(entry) {
            const task = {
                start: Number(entry.startTime) || 0,
                duration: Number(entry.duration) || 0,
                name: String(entry.name || "unknown"),
                attribution: Array.from(entry.attribution || []).map(item => ({
                    name: String(item.name || ""),
                    containerType: String(item.containerType || ""),
                    containerName: String(item.containerName || ""),
                    containerId: String(item.containerId || ""),
                    containerSrc: String(item.containerSrc || ""),
                })),
            };
            this.longTasks.push(task);
            const cutoff = performance.now() - 20000;
            this.longTasks = this.longTasks
                .filter(item => item.start + item.duration >= cutoff)
                .slice(-100);
        },
        input() {
            if (!this.enabled()) {
                this.active = null;
                return;
            }
            this.ensureLongTaskObserver();
            const now = performance.now();
            this.active = {
                sequence: null,
                query: "",
                started: now,
                marks: {input: now},
            };
        },
        debounceScheduled({wait, registeredAt, dueAt}) {
            if (!this.enabled() || !this.active) return;
            this.active.debounce = {
                configuredMs: Number(wait) || 0,
                registeredAt,
                dueAt,
                firedAt: null,
            };
        },
        debounceFired({firedAt}) {
            if (!this.enabled() || !this.active?.debounce) return;
            this.active.debounce.firedAt = firedAt;
        },
        begin(sequence, query) {
            if (!this.enabled()) return;
            if (!this.active) this.input();
            if (!this.active) return;
            this.active.sequence = sequence;
            this.active.query = String(query || "");
        },
        mark(name, sequence = null) {
            const active = this.active;
            if (!this.enabled() || !active) return;
            if (sequence !== null && active.sequence !== sequence) return;
            active.marks[name] = performance.now();
        },
        cancel(sequence) {
            if (this.active?.sequence === sequence) this.active = null;
        },
        apiCall() {
            this.apiCallCount += 1;
        },
        abortedRequest() {
            this.abortedRequestCount += 1;
        },
        domMetrics(metrics, sequence = null) {
            const active = this.active;
            if (!this.enabled() || !active) return;
            if (sequence !== null && active.sequence !== sequence) return;
            active.domMetrics = {...metrics};
        },
        finish(sequence = null) {
            const active = this.active;
            if (!this.enabled() || !active) return;
            if (sequence !== null && active.sequence !== sequence) return;
            const names = [
                "input",
                "debounce_end",
                "fetch_start",
                "response_received",
                "json_done",
                "results_built",
                "sort_done",
                "dom_done",
                "raf_done",
                "paint_done",
            ];
            if (names.some(name => active.marks[name] === undefined)) return;
            const timings = {query: active.query};
            for (const name of names) {
                timings[name] = Number(
                    (active.marks[name] - active.started).toFixed(2),
                );
            }
            if (active.debounce && active.debounce.firedAt !== null) {
                timings.debounce_configured_ms = active.debounce.configuredMs;
                timings.timer_registered = Number(
                    (active.debounce.registeredAt - active.started).toFixed(2),
                );
                timings.timer_due = Number(
                    (active.debounce.dueAt - active.started).toFixed(2),
                );
                timings.timer_fired = Number(
                    (active.debounce.firedAt - active.started).toFixed(2),
                );
                timings.timer_lag_ms = Number(
                    (active.debounce.firedAt - active.debounce.dueAt).toFixed(2),
                );
            }
            if (active.marks.search_start !== undefined) {
                timings.search_start = Number(
                    (active.marks.search_start - active.started).toFixed(2),
                );
            }
            for (const name of ["input_event_end", "main_thread_available"]) {
                if (active.marks[name] !== undefined) {
                    timings[name] = Number(
                        (active.marks[name] - active.started).toFixed(2),
                    );
                }
            }
            timings.api_call_count = this.apiCallCount;
            timings.aborted_request_count = this.abortedRequestCount;
            if (active.domMetrics) {
                Object.assign(timings, active.domMetrics);
            }
            const paintDone = active.marks.paint_done;
            const relevantTasks = this.longTasks.filter(task => (
                task.start < paintDone
                && task.start + task.duration > active.started
            ));
            const timerDue = active.debounce?.dueAt;
            const timerFired = active.debounce?.firedAt;
            const timerTasks = timerDue === undefined || timerFired === null
                ? []
                : relevantTasks.filter(task => (
                    task.start < timerFired
                    && task.start + task.duration > timerDue
                ));
            timings.long_task_count = relevantTasks.length;
            timings.long_task_total_ms = Number(
                relevantTasks.reduce((sum, task) => sum + task.duration, 0).toFixed(2),
            );
            timings.long_task_max_ms = Number(
                Math.max(0, ...relevantTasks.map(task => task.duration)).toFixed(2),
            );
            timings.timer_overlap_long_task_count = timerTasks.length;
            timings.timer_overlap_long_task_ms = Number(
                timerTasks.reduce((sum, task) => {
                    const start = Math.max(task.start, timerDue);
                    const end = Math.min(task.start + task.duration, timerFired);
                    return sum + Math.max(0, end - start);
                }, 0).toFixed(2),
            );
            timings.long_tasks = relevantTasks.slice(-5).map(task => ({
                start: Number((task.start - active.started).toFixed(2)),
                duration: Number(task.duration.toFixed(2)),
                name: task.name,
                attribution: task.attribution,
            }));
            console.info(
                "[TagComplete Neo Multi-CSV] client timing "
                + JSON.stringify(timings),
            );
            this.active = null;
        },
    };
    globalThis.TACJPFastSearchTiming = timingState;

    function install() {
        if (installed) return;
        if (
            typeof loadTags !== "function"
            || typeof BaseTagParser === "undefined"
            || typeof PARSERS === "undefined"
            || typeof AutocompleteResult === "undefined"
            || typeof ResultType === "undefined"
            || typeof TACJPFastSearchCore === "undefined"
        ) {
            setTimeout(install, 50);
            return;
        }
        installed = true;

        const legacyLoadTags = loadTags;
        const normalizeSearch = (value, preserveTrailingSeparator = false) => globalThis.TACJPCore?.normalizeSearch
            ? globalThis.TACJPCore.normalizeSearch(value, preserveTrailingSeparator)
            : (() => {
                const raw = String(value || "").toLocaleLowerCase();
                const normalized = raw.replaceAll("_", " ").trim();
                return preserveTrailingSeparator && raw.endsWith("_") && normalized
                    ? `${normalized} `
                    : normalized;
            })();
        const matchScore = (value, query, substringOnly) => globalThis.TACJPCore?.matchScore
            ? globalThis.TACJPCore.matchScore(value, query, substringOnly)
            : (() => {
                const candidate = normalizeSearch(value);
                const needle = normalizeSearch(query, true);
                if (!candidate || !needle) return 99;
                if (substringOnly) return candidate.includes(needle) ? 30 : 99;
                if (candidate === needle) return 0;
                if (candidate.startsWith(needle)) return 10;
                return candidate.includes(needle) ? 30 : 99;
            })();

        function stableSortKey(group, score, count, text) {
            const boundedCount = Math.max(0, Math.min(999999999999, Number(count) || 0));
            const inverseCount = String(999999999999 - boundedCount).padStart(12, "0");
            return `${group}:${String(Number(score) || 0).padStart(4, "0")}:${inverseCount}:${normalizeSearch(text)}`;
        }

        function serverSelected(config = TAC_CFG) {
            return !remoteDisabledForSession
                && !config?.translation?.liveTranslation
                && String(config?.searchEngine || opts?.["tacjp_searchEngine"] || "Server index") !== "Legacy browser";
        }

        function warmupRequest() {
            return TACJPFastSearchCore.makeWarmupRequest(TAC_CFG);
        }

        function currentWarmupKey() {
            if (!serverSelected() || !TAC_CFG) return "";
            const body = warmupRequest();
            if (body.tag_files.length === 0) return "";
            return JSON.stringify(body);
        }

        function cancelScheduledWarmup() {
            if (warmupIdleCancel) warmupIdleCancel();
            warmupIdleCancel = null;
        }

        function scheduleServerWarmup() {
            const key = currentWarmupKey();
            if (!key) {
                warmupGeneration += 1;
                warmupPendingKey = "";
                cancelScheduledWarmup();
                return;
            }
            if (key === warmupReadyKey || key === warmupActiveKey) return;

            warmupPendingKey = key;
            const generation = ++warmupGeneration;
            cancelScheduledWarmup();
            const run = () => {
                warmupIdleCancel = null;
                if (generation !== warmupGeneration || key !== currentWarmupKey()) return;
                if (warmupPromise) return;

                warmupActiveKey = key;
                warmupPendingKey = "";
                const body = warmupRequest();
                if (typeof updateTacStatusDot === "function") {
                    updateTacStatusDot("loading");
                }
                warmupPromise = fetch("tacjp/v1/search-warmup", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify(body),
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                        }
                        return response.json();
                    })
                    .then(data => {
                        // Never let a stale warmup update the current UI state.
                        if (key !== currentWarmupKey()) return;
                        warmupReadyKey = key;
                        if (typeof updateTacStatusDot === "function") {
                            updateTacStatusDot("ready");
                        }
                        if (opts?.["tacjp_searchDebug"]) {
                            console.debug("[TagComplete Neo Multi-CSV] search warmup", data);
                        }
                    })
                    .catch(error => {
                        // A warmup failure is non-fatal: the normal search path retries.
                        if (key === currentWarmupKey()) {
                            if (typeof updateTacStatusDot === "function") {
                                updateTacStatusDot("error");
                            }
                            console.warn("[TagComplete Neo Multi-CSV] Search warmup failed", error);
                        }
                    })
                    .finally(() => {
                        warmupPromise = null;
                        warmupActiveKey = "";
                        const pendingKey = warmupPendingKey;
                        if (pendingKey === key) warmupPendingKey = "";
                        if (
                            pendingKey
                            && pendingKey !== key
                            && pendingKey === currentWarmupKey()
                        ) {
                            scheduleServerWarmup();
                        }
                    });
            };

            if (typeof requestIdleCallback === "function") {
                const idleId = requestIdleCallback(run, {timeout: 1000});
                warmupIdleCancel = () => {
                    if (typeof cancelIdleCallback === "function") {
                        cancelIdleCallback(idleId);
                    }
                };
            } else {
                const timeoutId = setTimeout(run, 500);
                warmupIdleCancel = () => clearTimeout(timeoutId);
            }
        }

        async function switchToLegacy(error) {
            if (remoteDisabledForSession) return;
            remoteDisabledForSession = true;
            console.warn(
                "[TagComplete Neo Multi-CSV] Server search unavailable; "
                + "falling back to the legacy browser index for this session.",
                error,
            );
            allTags = [];
            tagIndex?.clear?.();
            translations.clear();
            tagsLoaded = false;
            await legacyLoadTags(TAC_CFG);
            if (TAC_CFG?.useIndexedSearch && allTags.length > 0) await buildTagIndex();
            tagsLoaded = true;
        }

        function invalidateSearch() {
            timingState.cancel(requestSequence);
            requestSequence += 1;
            activeController?.abort();
            activeController = null;
        }

        // Keep lazy loading, but in server mode do not transfer the complete merged
        // dataset to the browser. The legacy extra-file list stays local because it
        // has separate Insert before/after semantics in upstream TagComplete.
        loadTags = async function fastLoadTags(config) {
            invalidateSearch();
            if (!serverSelected(config)) return legacyLoadTags(config);
            allTags = [];
            tagIndex?.clear?.();
            translations.clear();
            await loadExtraTags(config);
        };

        if (typeof QUEUE_AFTER_CONFIG_CHANGE !== "undefined") {
            QUEUE_AFTER_CONFIG_CHANGE.unshift(invalidateSearch);
            QUEUE_AFTER_CONFIG_CHANGE.push(() => {
                scheduleServerWarmup();
            });
        }
        if (typeof QUEUE_AFTER_SETUP !== "undefined") {
            QUEUE_AFTER_SETUP.push(() => {
                scheduleServerWarmup();
            });
        }

        function appendLocalExtraResults(output, body) {
            if (!Array.isArray(extras) || extras.length === 0) return output;
            if (!TAC_CFG?.extra?.extraFile || TAC_CFG.extra.extraFile === "None") return output;

            const nameKey = globalThis.TACJPCore?.normalizeTagName ?? normalizeSearch;
            const existing = new Set(output.map(result => nameKey(result.text)));
            const group = TAC_CFG.extra.addMode === "Insert before" ? "0" : "2";
            for (const row of extras) {
                const text = String(row?.[0] || "").trim();
                if (!text || existing.has(nameKey(text))) continue;
                const fields = [text];
                if (body.search_aliases && row?.[3]) fields.push(...String(row[3]).split(","));
                if (body.search_translations && row?.[4]) fields.push(...String(row[4]).split(/[,;\n]/));
                const score = Math.min(...fields.map(value => matchScore(value, body.query, body.substring_only)));
                if (!Number.isFinite(score) || score >= 99) continue;

                const result = new AutocompleteResult(text, ResultType.extra);
                result.category = row?.[1] || 0;
                result.meta = row?.[2] || "Custom tag";
                result.aliases = String(row?.[3] || "");
                result.translation = String(row?.[4] || "");
                result.sourceType = "custom";
                result.sourceTypes = ["custom"];
                result.sourceFiles = [TAC_CFG.extra.extraFile];
                result.insertMode = "tag";
                result.categoryScheme = "custom";
                result.matchScore = score;
                result.substringOnly = body.substring_only;
                result.sortKey = stableSortKey(group, score, 0, text);
                if (result.translation) translations.set(text, result.translation);
                output.push(result);
                existing.add(nameKey(text));
            }
            return output;
        }

        class ServerTagParser extends BaseTagParser {
            constructor() {
                super(() => {
                    if (!serverSelected() || !TAC_CFG) return false;
                    return TACJPFastSearchCore.eligibleQuery(tagword, TAC_CFG.wcWrap || "__");
                });
            }

            async parse(textArea, prompt) {
                const config = TAC_CFG;
                const sequence = ++requestSequence;
                const current = () => sequence === requestSequence && config === TAC_CFG && serverSelected(config);
                if (activeController) activeController.abort();
                activeController = new AbortController();
                timingState.begin(sequence, tagword);

                const body = TACJPFastSearchCore.makeRequest(
                    config,
                    tagword,
                    prompt,
                    textArea?.selectionStart ?? String(prompt || "").length,
                    {resultPool: opts?.["tacjp_serverResultPool"] || 250},
                );
                if (!body.query || body.tag_files.length === 0) {
                    if (typeof updateTacStatusDot === "function") updateTacStatusDot("ready");
                    return appendLocalExtraResults([], body);
                }

                try {
                    timingState.mark("fetch_start", sequence);
                    timingState.apiCall();
                    const response = await fetch("tacjp/v1/search", {
                        method: "POST",
                        headers: {"Content-Type": "application/json"},
                        body: JSON.stringify(body),
                        signal: activeController.signal,
                    });
                    timingState.mark("response_received", sequence);
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                    }
                    const data = await response.json();
                    timingState.mark("json_done", sequence);
                    if (!current()) return [];
                    if (!data || !Array.isArray(data.results)) {
                        throw new Error(data?.error || "Search API returned no results array");
                    }
                    const output = [];
                    for (const row of data.results) {
                        const text = String(row?.[0] || "").trim();
                        if (!text) continue;
                        const result = new AutocompleteResult(text, ResultType.tag);
                        result.category = row[1];
                        const rawCount = row[2];
                        const parsedCount = Number(rawCount);
                        result.count = (
                            rawCount === null
                            || rawCount === undefined
                            || rawCount === ""
                            || !Number.isFinite(parsedCount)
                            || parsedCount < 0
                        ) ? null : parsedCount;
                        result.aliases = String(row[3] || "");
                        result.translation = String(row[4] || "");
                        result.sourceType = String(row[5] || "tag");
                        result.insertMode = String(row[6] || "tag");
                        result.categoryScheme = String(row[7] || "danbooru");
                        result.sourceFiles = Array.isArray(row[8]) ? row[8] : [];
                        result.sourceTypes = [result.sourceType];
                        result.matchScore = Number(row[9]) || 0;
                        result.matchReason = row[12];
                        result.substringOnly = body.substring_only;
                        result.sourcePriority = Number(row[10]) || 0;
                        result.originalOrder = Number.isInteger(Number(row[11]))
                            ? Number(row[11])
                            : output.length;
                        result.sortKey = (
                            config.candidateSortMode === "Legacy"
                            || config.candidateSortMode === "Count"
                        )
                            ? `1:${config.candidateSortMode.toLowerCase()}:${String(output.length).padStart(8, "0")}`
                            : stableSortKey(
                                "1",
                                result.matchScore,
                                result.count,
                                text,
                            );
                        if (result.translation) translations.set(text, result.translation);
                        output.push(result);
                    }
                    const serverCount = output.length;
                    appendLocalExtraResults(output, body);
                    if (body.candidate_sort_mode === "Prefix" && output.length === serverCount) {
                        Object.defineProperty(output, "_tacjpRanked", {value: true});
                    }
                    Object.defineProperty(output, "_tacjpHitCount", {
                        value: Number.isSafeInteger(data.matched_count) && data.matched_count >= data.results.length
                            ? data.matched_count + output.length - data.results.length : null,
                    });
                    timingState.mark("results_built", sequence);
                    Object.defineProperty(output, "_tacjpTimingSequence", {
                        value: sequence,
                    });
                    if (typeof updateTacStatusDot === "function") updateTacStatusDot("ready");
                    if (opts?.["tacjp_searchDebug"]) {
                        console.debug("[TagComplete Neo Multi-CSV] server search", data);
                    }
                    return output;
                } catch (error) {
                    if (error?.name === "AbortError") {
                        timingState.abortedRequest();
                        return [];
                    }
                    if (!current()) return [];
                    timingState.cancel(sequence);
                    if (typeof updateTacStatusDot === "function") updateTacStatusDot("error");
                    await switchToLegacy(error);
                    return [];
                }
            }
        }

        PARSERS.push(new ServerTagParser());
        console.info("[TagComplete Neo Multi-CSV] Persistent server search enabled.");
    }

    install();
})();
