// Binary assets (GLB models, PNG/JPG textures) live under dist/3d/assets/. Always load them through
// assetURL(path): in the normal web build it returns the relative URL; in the single-file build
// (tools/build_single_file.py embeds everything under assets/) it returns a blob: URL made from the
// embedded bytes. Works with fetch, GLTFLoader, TextureLoader and <img>.
const cache = new Map();
export function assetURL(path) {
  const pack = window.__salemAssets;
  if (!pack) return "./assets/" + path;
  if (cache.has(path)) return cache.get(path);
  const e = pack[path];
  if (!e) { console.error("Missing embedded asset: " + path); return "./assets/" + path; }
  const bin = Uint8Array.from(atob(e[1]), c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bin], { type: e[0] }));
  cache.set(path, url);
  return url;
}
