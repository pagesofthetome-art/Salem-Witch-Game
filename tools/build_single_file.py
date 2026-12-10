#!/usr/bin/env python3
"""Build the 3D renderer as ONE self-contained HTML file (code, three.js, map and terrain data).

The page needs no server and no network: open it straight from disk, a phone's file manager,
or any static host. Map data is gzip-compressed and base64-embedded (terrain heights as raw
binary, so the 2 m lidar grid fits under 16 MB), then unpacked in the browser with DecompressionStream (Chrome/Edge 80+, Firefox 113+, Safari 16.4+), and a fetch
shim answers the renderer's `data/salem/...` requests from memory.

Requires esbuild (npm i -g esbuild, or pass --esbuild PATH).

Usage: python3 tools/build_single_file.py [OUT.html] [--esbuild PATH]
"""
import argparse
import base64
import gzip
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
DATA = DIST / "data" / "salem"

SHIM = r"""
(() => {
  // Serves data/salem/<path> from the embedded, gzip-compressed bundle.
  const packed = document.getElementById("salem-data-pack").textContent.trim();
  const ready = (async () => {
    if (!("DecompressionStream" in window)) throw Error("This browser cannot unpack the embedded map (needs DecompressionStream).");
    const bin = Uint8Array.from(atob(packed), c => c.charCodeAt(0));
    const buf = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    const n = new DataView(buf.buffer).getUint32(0, true);
    return { files: JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + n))), blob: buf.subarray(4 + n) };
  })();
  const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
  const body = (pack, v) => {             // terrain cells: re-attach their binary fields as base64
    if (typeof v === "string") return v;
    const o = Object.assign({}, v.m);
    for (const [k, off, len] of v.b) o[k] = b64(pack.blob.subarray(off, off + len));
    return JSON.stringify(o);
  };
  const realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const url = String(input && input.url || input), m = url.match(/data\/salem\/(.+?)(\?.*)?$/);
    if (!m) return realFetch(input, init);
    return ready.then(pack => pack.files[m[1]] != null
      ? new Response(body(pack, pack.files[m[1]]), { status: 200, headers: { "Content-Type": "application/json" } })
      : new Response("{}", { status: 404 }));
  };
})();
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out", nargs="?", default=str(ROOT / "build" / "salem-3d-standalone.html"))
    ap.add_argument("--esbuild", default=shutil.which("esbuild") or "esbuild")
    args = ap.parse_args()
    out = Path(args.out); out.parent.mkdir(parents=True, exist_ok=True)

    bundle = subprocess.run([
        args.esbuild, str(DIST / "3d" / "main.js"), "--bundle", "--format=iife", "--minify", "--target=es2020",
        "--alias:three=./" + str((DIST / "3d" / "vendor" / "three.module.min.js").relative_to(ROOT)), "--log-level=warning",
    ], cwd=ROOT, check=True, capture_output=True, text=True).stdout

    files, blob = {}, bytearray()
    for name in ("manifest.json", "boundary.json"):
        files[name] = (DATA / name).read_text()
    for cell in json.loads(files["manifest.json"])["cells"]:
        files[cell["path"]] = (DATA / cell["path"]).read_text()
    tindex = DATA / "terrain" / "index.json"
    if tindex.exists():
        files["terrain/index.json"] = tindex.read_text()
        for cell in json.loads(files["terrain/index.json"])["cells"]:
            meta, bins = json.loads((DATA / cell["path"]).read_text()), []
            for k in [k for k in meta if k.endswith("_b64")]:
                b = base64.b64decode(meta.pop(k)); bins.append([k, len(blob), len(b)]); blob += b
            files[cell["path"]] = {"m": meta, "b": bins}
    head = json.dumps(files, separators=(",", ":")).encode()
    raw = len(head).to_bytes(4, "little") + head + bytes(blob)
    packed = base64.b64encode(gzip.compress(raw, compresslevel=9, mtime=0)).decode()

    # Binary assets under dist/3d/assets/ (served to the code through assets.js -> assetURL()).
    mime = {".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".png": "image/png",
            ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ktx2": "image/ktx2", ".json": "application/json"}
    assets, adir = {}, DIST / "3d" / "assets"
    if adir.exists():
        for f in sorted(adir.rglob("*")):
            if f.is_file() and f.suffix.lower() in mime:
                assets[f.relative_to(adir).as_posix()] = [mime[f.suffix.lower()], base64.b64encode(f.read_bytes()).decode()]
    asset_json = json.dumps(assets, separators=(",", ":")).replace("</", "<\\/")

    html = (DIST / "3d" / "index.html").read_text()
    html = html.replace('<meta name="salem-data" content="../data/salem/">', '<meta name="salem-data" content="./data/salem/">')
    html = html.replace('<link rel="manifest" href="./manifest.webmanifest">\n', '')   # no sibling files in a single download
    tail_start = html.index('<script type="importmap">')
    tail_end = html.index('</body>')
    scripts = (
        '<script type="application/octet-stream" id="salem-data-pack">\n' + packed + '\n</script>\n'
        '<script>' + SHIM + '</script>\n'
        '<script type="application/json" id="salem-assets">' + asset_json + '</script>\n'
        '<script>window.__salemAssets = JSON.parse(document.getElementById("salem-assets").textContent);</script>\n'
        '<script>\n' + bundle.replace("</script", "<\\/script") + '\n</script>\n'
    )
    html = html[:tail_start] + scripts + html[tail_end:]
    out.write_text(html)
    print(json.dumps({"out": str(out), "bytes": out.stat().st_size, "data_files": len(files),
                      "data_raw_bytes": len(raw), "data_packed_bytes": len(packed), "assets": len(assets), "asset_bytes": sum(len(v[1]) for v in assets.values()), "code_bytes": len(bundle)}))


if __name__ == "__main__":
    main()
