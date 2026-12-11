# Split a large file into pieces under the artifact upload limit (32 MiB a file) so the download
# page can fetch them in order and join them back into the original file in the browser.
# The upload host checks that a .zip body really is a zip, so each piece is wrapped as a real,
# uncompressed (stored) zip holding one entry, piece.bin; the page reads the entry's bytes from
# the local header (offsets 18, 26, 28) and concatenates them.
# Usage: python3 tools/split_for_upload.py <file> [piece MiB, default 30]
# Writes <file>.partNN.zip and prints sizes plus the whole file's SHA-256 for checking the join.
import sys, os, hashlib, zipfile
src = sys.argv[1]; piece = int(float(sys.argv[2]) * 1048576) if len(sys.argv) > 2 else 30 * 1048576
h = hashlib.sha256(); n = 0
with open(src, "rb") as f:
    while True:
        b = f.read(piece)
        if not b: break
        n += 1; h.update(b)
        out = f"{src}.part{n:02d}.zip"
        with zipfile.ZipFile(out, "w", zipfile.ZIP_STORED) as z:
            z.writestr(zipfile.ZipInfo("piece.bin", (2026, 1, 1, 0, 0, 0)), b)
        print(out, os.path.getsize(out), "payload", len(b))
print("pieces", n, "bytes", os.path.getsize(src), "sha256", h.hexdigest())
