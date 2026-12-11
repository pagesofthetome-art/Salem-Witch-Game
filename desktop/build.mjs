// Build the Salem 3D Walk desktop app.
//   node build.mjs win32 x64    -> out/Salem 3D Walk-win32-x64/ (Salem3DWalk.exe) and out/Salem-3D-Walk-Windows-x64.zip
//   node build.mjs linux x64    -> same for Linux (used to test the shell in CI or a cloud session)
//   node build.mjs --stage-only -> only out/stage/, the unpacked app that `electron out/stage` runs
// The game files come from ../dist (3d/ and data/), so build the web game first if it changed.
// Packaging for Windows works from Linux or macOS: the packager writes the .exe icon and version info in plain JS.
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist");
const out = path.join(here, "out");
const stage = path.join(out, "stage");
const pkg = JSON.parse(readFileSync(path.join(here, "package.json"), "utf8"));
const stageOnly = process.argv.includes("--stage-only");
const [platform = "win32", arch = "x64"] = process.argv.slice(2).filter(a => !a.startsWith("--"));

for (const need of ["3d/index.html", "3d/main.js", "data/salem"]) {
  if (!existsSync(path.join(dist, need))) throw new Error("missing dist/" + need + "; build the web game first");
}

rmSync(stage, { recursive: true, force: true });
mkdirSync(path.join(stage, "game"), { recursive: true });
cpSync(path.join(here, "main.js"), path.join(stage, "main.js"));
cpSync(path.join(dist, "3d"), path.join(stage, "game", "3d"), { recursive: true });
cpSync(path.join(dist, "data"), path.join(stage, "game", "data"), { recursive: true });
writeFileSync(path.join(stage, "package.json"), JSON.stringify({
  name: pkg.name, productName: pkg.productName, version: pkg.version, description: pkg.description,
  author: pkg.author, main: "main.js",
}, null, 2));
let commit = "unknown";
try { commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: here }).toString().trim(); } catch { /* not a git checkout */ }
writeFileSync(path.join(stage, "BUILD.txt"), `Salem 3D Walk ${pkg.version}, game commit ${commit}, built ${new Date().toISOString()}\n`);
console.log("staged", stage);
if (stageOnly) process.exit(0);

const { packager } = await import("@electron/packager");
const electronVersion = JSON.parse(readFileSync(path.join(here, "node_modules", "electron", "package.json"), "utf8")).version;
const [appDir] = await packager({
  dir: stage, out, platform, arch, electronVersion, overwrite: true, asar: true, prune: false,
  name: pkg.productName, executableName: "Salem3DWalk", appVersion: pkg.version,
  appCopyright: "Code: see repository licence. Data: City of Salem, MassGIS, USGS (public).",
  icon: path.join(here, "icon.ico"),
  win32metadata: { CompanyName: pkg.author, FileDescription: pkg.productName, ProductName: pkg.productName,
    InternalName: "Salem3DWalk", OriginalFilename: "Salem3DWalk.exe" },
});
// A plain-text guide next to the .exe, then one zip to copy to the PC.
cpSync(path.join(here, "PLAY-ON-WINDOWS.txt"), path.join(appDir, "PLAY-ON-WINDOWS.txt"));
const zipName = `Salem-3D-Walk-${platform === "win32" ? "Windows" : platform}-${arch}.zip`;
rmSync(path.join(out, zipName), { force: true });
execFileSync("zip", ["-qr9", zipName, path.basename(appDir)], { cwd: out });
const size = statSync(path.join(out, zipName)).size;
console.log("app", appDir, "files", readdirSync(appDir).length);
console.log("zip", path.join(out, zipName), (size / 1048576).toFixed(1) + " MB");
