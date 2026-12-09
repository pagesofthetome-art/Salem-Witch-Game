#!/usr/bin/env python3
"""Stage the browser builds as small file sets for preview hosts with a file-count limit.

The game fetches one JSON file per 256 m cell (310 files). Some preview hosts (for example
Claude artifacts) accept at most 256 files per upload, so this script packs the cells into
4 x 4-cell chunk files and adds `chunk-shim.js`, which answers the game's per-cell fetches
from those chunks. The game code itself is not changed; the Site build keeps using `dist/` as is.

Usage:
  python3 tools/stage_artifact.py classic OUT_DIR   # Canvas 2D preview (dist/index.html)
  python3 tools/stage_artifact.py 3d OUT_DIR        # WebGL renderer (dist/3d/)
"""
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
DATA = DIST / "data" / "salem"
CHUNK = 4

SHIM = r"""// Answers per-cell fetches (data/salem/cells/<id>.json) from 4x4 chunk files.
(() => {
  const realFetch = window.fetch.bind(window), cache = new Map();
  const re = /data\/salem\/(cells|terrain)\/(CELL_X_([MP])(\d{4})_Y_([MP])(\d{4}))\.json/;
  window.fetch = function (input, init) {
    const url = String(input && input.url || input), m = url.match(re);
    if (!m) return realFetch(input, init);
    const gx = (m[3] === "M" ? -1 : 1) * Number(m[4]), gy = (m[5] === "M" ? -1 : 1) * Number(m[6]);
    const key = (m[1] === "cells" ? "chunk_" : "terrain_") + Math.floor(gx / %d) + "_" + Math.floor(gy / %d);
    let p = cache.get(key);
    if (!p) {
      p = realFetch(url.slice(0, m.index) + "data/salem/chunks/" + key + ".json")
        .then(r => { if (!r.ok) throw Error("HTTP " + r.status); return r.json(); });
      p.catch(() => cache.delete(key));
      cache.set(key, p);
    }
    return p.then(chunk => chunk[m[2]]
      ? new Response(JSON.stringify(chunk[m[2]]), { status: 200, headers: { "Content-Type": "application/json" } })
      : new Response("{}", { status: 404 }));
  };
})();
""" % (CHUNK, CHUNK)


def floor_div(a, b):
    return a // b  # Python floors toward -inf, matching Math.floor


def write_data(out: Path):
    target = out / "data" / "salem"
    (target / "chunks").mkdir(parents=True, exist_ok=True)
    for name in ("manifest.json", "boundary.json", "README.md"):
        shutil.copy2(DATA / name, target / name)
    manifest = json.loads((DATA / "manifest.json").read_text())
    chunks = {}
    n = 0
    for cell in manifest["cells"]:
        key = f'{floor_div(cell["grid_x"], CHUNK)}_{floor_div(cell["grid_y"], CHUNK)}'
        chunks.setdefault(key, {})[cell["id"]] = json.loads((DATA / cell["path"]).read_text())
    for key, cells in chunks.items():
        (target / "chunks" / f"chunk_{key}.json").write_text(json.dumps(cells, separators=(",", ":")))
    n = len(chunks)
    tindex = DATA / "terrain" / "index.json"
    if tindex.exists():
        (target / "terrain").mkdir(exist_ok=True)
        shutil.copy2(tindex, target / "terrain" / "index.json")
        tchunks = {}
        for cell in json.loads(tindex.read_text())["cells"]:
            key = f'{floor_div(cell["grid_x"], CHUNK)}_{floor_div(cell["grid_y"], CHUNK)}'
            tchunks.setdefault(key, {})[cell["id"]] = json.loads((DATA / cell["path"]).read_text())
        for key, cells in tchunks.items():
            (target / "chunks" / f"terrain_{key}.json").write_text(json.dumps(cells, separators=(",", ":")))
        n += len(tchunks)
    (out / "chunk-shim.js").write_text(SHIM)
    return n


def stage_classic(out: Path):
    html = (DIST / "index.html").read_text()
    tag = '<script src="./game.js" defer></script>'
    assert tag in html, "game.js script tag not found"
    html = html.replace(tag, '<script src="./chunk-shim.js"></script>\n  ' + tag)
    if 'name="claude:search"' not in html:
        html = re.sub(r"(</title>)", r'\1\n  <meta name="claude:search" content="A walkable Canvas 2D prototype of Salem, Massachusetts, drawn from public city GIS building footprints, streets and street trees. Walk with keyboard or touch pad, switch first or third person, change façade colours and lighting, and see a minimap.">', html, count=1)
    (out / "index.html").write_text(html)
    shutil.copy2(DIST / "game.js", out / "game.js")


def stage_3d(out: Path):
    for f in (DIST / "3d").rglob("*"):
        if f.is_file():
            dest = out / f.relative_to(DIST / "3d")
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, dest)
    html = (out / "index.html").read_text()
    html = re.sub(r'<meta name="salem-data" content="[^"]*">', '<meta name="salem-data" content="./data/salem/">', html)
    html = html.replace('<script type="importmap">', '<script src="./chunk-shim.js"></script>\n<script type="importmap">', 1)
    (out / "index.html").write_text(html)


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("classic", "3d"):
        sys.exit(__doc__)
    out = Path(sys.argv[2]).resolve()
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    (stage_classic if sys.argv[1] == "classic" else stage_3d)(out)
    n = write_data(out)
    files = [p for p in out.rglob("*") if p.is_file()]
    print(json.dumps({"out": str(out), "chunks": n, "files": len(files)}))


if __name__ == "__main__":
    main()
