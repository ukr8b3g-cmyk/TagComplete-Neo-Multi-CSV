"""Regression tests for data safety and concurrent cache/history operations."""
import ast
import concurrent.futures
import json
import os
import tempfile
import threading
from pathlib import Path
from types import SimpleNamespace

import pytest

from scripts.jp_assist_core import DataStore, PresetStore, RemoteUpdater
from scripts.tacjp_fast_search import FastSearchStore, SearchRequest

ROOT = Path(__file__).resolve().parents[1]


def test_bad_replacing_preset_import_preserves_existing(tmp_path):
    store = PresetStore(DataStore(tmp_path / "tags"))
    store.save("keep", {"prompt_mode": "Tag"})
    original = store.path.read_bytes()
    for payload in ({}, {"users": ["bad"]}, {"users": {"bad": []}}, {"users": {"bad/name": {}}}):
        with pytest.raises(ValueError):
            store.import_data(payload, replace=True)
        assert store.path.read_bytes() == original
    assert store.get("keep")
    assert store.import_data({"users": {"new": {"prompt_mode": "Hybrid"}}}, replace=True)["users"].keys() == {"new"}


@pytest.mark.parametrize("payload", [
    b'{"error":"temporarily unavailable"}',
    b'{"error":"temporarily unavailable","message":"try again"}',
    b"Service temporarily unavailable",
    b"tag,category,count\nvalid,0,1\n" + b"x" * 65536 + b"\xff",
    b"tag,category,count\n",
], ids=["json", "json-multiple", "plain-text", "late-utf8", "header-only"])
def test_remote_invalid_content_rejected(tmp_path, payload):
    source = tmp_path / "bad.csv"
    source.write_bytes(payload)
    with pytest.raises(ValueError):
        RemoteUpdater._validate_download(source)


def test_remote_valid_csv_formats(tmp_path):
    source = tmp_path / "valid.csv"
    for payload in (b"tag\nhello\n", b"hello,0,10\n", b'tag,category,count\n"hello,world",0,1\n'):
        source.write_bytes(payload)
        RemoteUpdater._validate_download(source)


def _frequency_db(tmp_path):
    tree = ast.parse((ROOT / "scripts/tag_frequency_db.py").read_text(encoding="utf8"))
    tree.body = [n for n in tree.body if not (isinstance(n, ast.ImportFrom) and n.module == "scripts.shared_paths")]
    ns = {"TAGS_PATH": tmp_path}
    exec(compile(tree, "tag_frequency_db.py", "exec"), ns)
    return ns["TagFrequencyDb"]()


def test_atomic_frequency_updates_and_empty_reset(tmp_path):
    db = _frequency_db(tmp_path)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        tasks = [pool.submit(db.increase_tag_count, "a+b", 1, i % 2 == 0) for i in range(40)]
        for task in tasks:
            task.result(timeout=10)
    assert db.get_tag_count("a+b", 1, False)[0] == 20
    assert db.get_tag_count("a+b", 1, True)[0] == 20
    db.reset_tag_count("a+b", 1, False, False)
    assert db.get_tag_count("a+b", 1, False)[0] == 20
    db.reset_tag_count("a+b", 1, True, False)
    assert db.get_tag_count("a+b", 1, False)[0] == 0
    assert db.get_tag_count("a+b", 1, True)[0] == 20


def test_clear_during_build_does_not_repopulate(tmp_path, monkeypatch):
    data = DataStore(tmp_path / "tags")
    (data.tag_dir / "a.csv").write_text("tag,category,count\nblue_hair,0,10\n", encoding="utf8")
    store = FastSearchStore(data)
    request = SearchRequest(query="blue", tag_files=["a.csv"], translation_files=[])
    entered, release = threading.Event(), threading.Event()
    original = store._compile
    def paused(*args, **kwargs):
        entered.set()
        assert release.wait(5)
        return original(*args, **kwargs)
    monkeypatch.setattr(store, "_compile", paused)
    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
        future = pool.submit(store.search, request)
        try:
            assert entered.wait(5)
            store.clear(disk=True)
        finally:
            release.set()
        assert future.result(timeout=10)["results"][0][0] == "blue_hair"
    assert not store._memory and not store._file_memory
    assert not list(store.index_cache_dir.glob("*.pkl"))
    assert not list(store.file_cache_dir.glob("*.pkl"))
    assert store.search(request)["results"][0][0] == "blue_hair"
    assert store.build_count == 2


def test_preset_save_failure_restores_memory_and_disk(tmp_path):
    path = tmp_path / "config.json"
    path.write_text('{"test":["old.csv"],"tacjp_activePreset":"old"}', encoding="utf8")
    class Opts:
        data_labels = {"test": True}
        data = json.loads(path.read_text())
        fail = True
        def __getattr__(self, key):
            return self.data[key]
        def set(self, key, value, **kwargs):
            self.data[key] = value
        def save(self, filename):
            Path(filename).write_text(json.dumps(self.data), encoding="utf8")
            if self.fail:
                raise OSError("mock write failure")
    opts = Opts()
    clear = []
    tree = ast.parse((ROOT / "scripts/tag_autocomplete_helper.py").read_text(encoding="utf8"))
    node = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "_apply_preset_settings")
    ns = dict(PRESET_OPTION_MAP={"tag_files":"test"}, shared=SimpleNamespace(opts=opts, config_filename=str(path)), JP_DATA=SimpleNamespace(clear_cache=lambda: clear.append(True)), Path=Path, os=os, tempfile=tempfile)
    exec(compile(ast.Module(body=[node],type_ignores=[]), "helper.py", "exec"), ns)
    apply = ns["_apply_preset_settings"]
    old = path.read_bytes()
    with pytest.raises(OSError):
        apply({"tag_files":["new.csv"]}, "new")
    assert path.read_bytes() == old
    assert opts.data == json.loads(old)
    assert not clear
    opts.fail = False
    assert apply({"tag_files":["new.csv"]}, "new") == {"test":["new.csv"]}
    assert json.loads(path.read_text()) == {"test":["new.csv"],"tacjp_activePreset":"new"}
    assert clear == [True]

def test_gradio3_dropdown_values_and_modern_tuple_labels():
    tree = ast.parse((ROOT / "scripts/tag_autocomplete_helper.py").read_text(encoding="utf8"))
    node = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "_settings_choices")
    choices = [("Tag priority", "Tag"), ("Auto (Hybrid)", "Hybrid")]
    data = {"mode": "Auto (Hybrid),Hybrid"}
    opts = SimpleNamespace(data=data)
    gr = SimpleNamespace(__version__="3.41.2")
    ns = dict(gr=gr, shared=SimpleNamespace(opts=opts))
    exec(compile(ast.Module(body=[node],type_ignores=[]), "helper.py", "exec"), ns)
    select = ns["_settings_choices"]
    assert select("mode", choices) == ["Tag", "Hybrid"]
    assert data["mode"] == "Hybrid"
    data["mode"] = "Tag"
    assert select("mode", choices) == ["Tag", "Hybrid"]
    assert data["mode"] == "Tag"
    gr.__version__ = "6.0.0"
    assert select("mode", choices) == choices
