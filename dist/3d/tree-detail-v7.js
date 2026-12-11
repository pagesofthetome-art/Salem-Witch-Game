// Reusable detail assets for Salem's streamed tree renderer. This module defines the
// shared geometry contract; the scene owner batches the returned prototypes by LOD.
// Match dist/3d/index.html's import-map target. A relative URL also lets the
// module worker resolve Three.js without relying on a document import map.
import * as THREE from "./vendor/three.module.min.js";
import { assetURL } from "./assets.js";

export const TREE_SPECIES_CATALOG_V7 = [{"key":"norway-maple","commonName":"Norway maple","botanicalName":"Acer platanoides","architecture":"broad","leafForm":"palmate"},{"key":"callery-pear","commonName":"Callery pear","botanicalName":"Pyrus calleryana","architecture":"oval","leafForm":"oval"},{"key":"pear-unspecified","commonName":"Pear (species unspecified)","botanicalName":null,"architecture":"oval","leafForm":"oval"},{"key":"hedge-maple","commonName":"Hedge maple","botanicalName":"Acer campestre","architecture":"round","leafForm":"palmate"},{"key":"honey-locust","commonName":"Honey locust","botanicalName":"Gleditsia triacanthos","architecture":"open","leafForm":"compound"},{"key":"shademaster-locust","commonName":"Shademaster honey locust cultivar","botanicalName":"Gleditsia triacanthos 'Shademaster'","architecture":"open","leafForm":"compound"},{"key":"japanese-tree-lilac","commonName":"Japanese tree lilac","botanicalName":"Syringa reticulata","architecture":"round","leafForm":"oval"},{"key":"red-maple","commonName":"Red maple","botanicalName":"Acer rubrum","architecture":"broad","leafForm":"palmate"},{"key":"red-maple-armstrong","commonName":"Armstrong columnar red maple","botanicalName":"Acer rubrum 'Armstrong' (GIS label interpretation)","architecture":"columnar","leafForm":"palmate"},{"key":"littleleaf-linden","commonName":"Little-leaf linden and named cultivars","botanicalName":"Tilia cordata","architecture":"vase","leafForm":"heart"},{"key":"linden-unspecified","commonName":"Linden (species unspecified)","botanicalName":"Tilia sp. (unresolved)","architecture":"vase","leafForm":"heart"},{"key":"ash-unspecified","commonName":"Ash (species unspecified)","botanicalName":"Fraxinus sp. (unresolved)","architecture":"vase","leafForm":"compound"},{"key":"green-ash","commonName":"Green ash","botanicalName":"Fraxinus pennsylvanica","architecture":"vase","leafForm":"compound"},{"key":"black-ash","commonName":"Black ash","botanicalName":"Fraxinus nigra","architecture":"vase","leafForm":"compound"},{"key":"sugar-maple","commonName":"Sugar maple","botanicalName":"Acer saccharum","architecture":"broad","leafForm":"palmate"},{"key":"london-plane","commonName":"London planetree","botanicalName":"Platanus × acerifolia","architecture":"broad","leafForm":"lobed"},{"key":"zelkova","commonName":"Japanese zelkova","botanicalName":"Zelkova serrata","architecture":"vase","leafForm":"oval"},{"key":"red-oak","commonName":"Red oak","botanicalName":"Quercus rubra","architecture":"broad","leafForm":"lobed"},{"key":"pin-oak","commonName":"Pin oak","botanicalName":"Quercus palustris","architecture":"tiered","leafForm":"lobed"},{"key":"oak-unspecified","commonName":"Oak (species unspecified)","botanicalName":"Quercus sp. (unresolved)","architecture":"broad","leafForm":"lobed"},{"key":"silver-maple","commonName":"Silver maple","botanicalName":"Acer saccharinum","architecture":"open","leafForm":"palmate"},{"key":"cherry-unspecified","commonName":"Cherry (species unspecified)","botanicalName":"Prunus sp. (unresolved)","architecture":"round","leafForm":"oval"},{"key":"kwanzan-cherry","commonName":"Kwanzan cherry","botanicalName":"Prunus serrulata 'Kwanzan'","architecture":"round","leafForm":"oval"},{"key":"american-elm","commonName":"American elm (incl. Accolade label)","botanicalName":"Ulmus americana","architecture":"vase","leafForm":"oval"},{"key":"elm-unspecified","commonName":"Elm (species unspecified)","botanicalName":"Ulmus sp. (unresolved)","architecture":"vase","leafForm":"oval"},{"key":"maple-unspecified","commonName":"Maple (species unspecified)","botanicalName":"Acer sp. (unresolved)","architecture":"broad","leafForm":"palmate"},{"key":"ginkgo","commonName":"Ginkgo","botanicalName":"Ginkgo biloba","architecture":"columnar","leafForm":"fan"},{"key":"birch-unspecified","commonName":"Birch (species unspecified)","botanicalName":"Betula sp. (unresolved)","architecture":"airy","leafForm":"oval"},{"key":"sweet-birch","commonName":"Sweet birch","botanicalName":"Betula lenta","architecture":"airy","leafForm":"oval"},{"key":"river-birch","commonName":"River birch","botanicalName":"Betula nigra","architecture":"airy","leafForm":"oval"},{"key":"dogwood","commonName":"Dogwood","botanicalName":"Cornus sp. (species unresolved)","architecture":"round","leafForm":"oval"},{"key":"chestnut","commonName":"Chestnut","botanicalName":"Castanea sp. (species unresolved)","architecture":"broad","leafForm":"oval"},{"key":"crabapple","commonName":"Crabapple","botanicalName":"Malus sp. (species unresolved)","architecture":"round","leafForm":"oval"},{"key":"boxelder","commonName":"Boxelder","botanicalName":"Acer negundo","architecture":"open","leafForm":"compound"},{"key":"hophornbeam","commonName":"Hophornbeam","botanicalName":"Ostrya virginiana","architecture":"oval","leafForm":"oval"},{"key":"eastern-redbud","commonName":"Eastern redbud","botanicalName":"Cercis canadensis","architecture":"round","leafForm":"heart"},{"key":"pine-unspecified","commonName":"Pine (species unspecified)","botanicalName":"Pinus sp. (unresolved)","architecture":"conical","leafForm":"needle"},{"key":"weeping-willow","commonName":"Weeping willow","botanicalName":"Salix babylonica (GIS label; taxon not independently verified)","architecture":"weeping","leafForm":"narrow"},{"key":"hickory","commonName":"Hickory","botanicalName":"Carya sp. (species unresolved)","architecture":"broad","leafForm":"compound"},{"key":"black-locust","commonName":"Black locust","botanicalName":"Robinia pseudoacacia","architecture":"open","leafForm":"compound"},{"key":"locust-unspecified","commonName":"Locust (species unspecified)","botanicalName":"Fabaceae (unresolved label)","architecture":"open","leafForm":"compound"},{"key":"poplar-unspecified","commonName":"Poplar (species unspecified)","botanicalName":"Populus sp. (unresolved)","architecture":"columnar","leafForm":"oval"},{"key":"yew","commonName":"Yew","botanicalName":"Taxus sp. (species unresolved)","architecture":"conical","leafForm":"needle"},{"key":"rose-of-sharon","commonName":"Rose of Sharon (shrub record)","botanicalName":"Hibiscus syriacus","architecture":"shrub","leafForm":"oval"},{"key":"unidentified-tree","commonName":"Unidentified deciduous tree","botanicalName":null,"architecture":"broad","leafForm":"oval"}];
export const TREE_MODEL_VARIANTS_V7 = [{"name":"compact-round","width":0.86,"height":0.96,"crownBase":0.54,"leanX":0,"leanZ":0,"offsetX":0,"offsetZ":0,"branches":-1,"open":0.04},{"name":"broad-low","width":1.16,"height":0.88,"crownBase":0.43,"leanX":0.04,"leanZ":-0.02,"offsetX":-0.05,"offsetZ":0.02,"branches":1,"open":-0.02},{"name":"tall-arched","width":0.92,"height":1.15,"crownBase":0.61,"leanX":-0.02,"leanZ":0.03,"offsetX":0.02,"offsetZ":-0.03,"branches":0,"open":0.05},{"name":"east-open","width":1.03,"height":1.02,"crownBase":0.49,"leanX":0.1,"leanZ":0.01,"offsetX":0.1,"offsetZ":0,"branches":0,"open":0.18},{"name":"west-open","width":1.01,"height":0.99,"crownBase":0.48,"leanX":-0.09,"leanZ":-0.02,"offsetX":-0.1,"offsetZ":-0.02,"branches":0,"open":0.16},{"name":"forked-leader","width":0.98,"height":1.04,"crownBase":0.52,"leanX":0.02,"leanZ":0.06,"offsetX":0,"offsetZ":0.04,"branches":1,"open":0.08},{"name":"windswept","width":1.08,"height":0.95,"crownBase":0.5,"leanX":0.13,"leanZ":0.05,"offsetX":0.12,"offsetZ":0.04,"branches":0,"open":0.1},{"name":"deep-crown","width":1.02,"height":0.97,"crownBase":0.38,"leanX":-0.02,"leanZ":0,"offsetX":-0.02,"offsetZ":0,"branches":1,"open":-0.04},{"name":"high-crown","width":0.93,"height":1.08,"crownBase":0.64,"leanX":0,"leanZ":-0.03,"offsetX":0.01,"offsetZ":-0.02,"branches":-1,"open":0.02},{"name":"asymmetric-drift","width":1.11,"height":1.01,"crownBase":0.48,"leanX":0.05,"leanZ":-0.1,"offsetX":0.04,"offsetZ":-0.12,"branches":0,"open":0.07},{"name":"twin-crown","width":1.02,"height":1.06,"crownBase":0.53,"leanX":-0.03,"leanZ":0.02,"offsetX":0.01,"offsetZ":0.01,"branches":1,"open":0.03},{"name":"narrow-deep","width":0.78,"height":1.06,"crownBase":0.52,"leanX":0,"leanZ":0,"offsetX":0,"offsetZ":0,"branches":0,"open":0.06},{"name":"broken-tip","width":1.05,"height":0.93,"crownBase":0.47,"leanX":-0.06,"leanZ":0.03,"offsetX":-0.06,"offsetZ":0.01,"branches":-1,"open":0.14},{"name":"tiered-spread","width":1.09,"height":1,"crownBase":0.48,"leanX":0.03,"leanZ":0.03,"offsetX":0.04,"offsetZ":0.02,"branches":1,"open":-0.01},{"name":"leaning-trunk","width":0.97,"height":1.02,"crownBase":0.51,"leanX":0.12,"leanZ":-0.07,"offsetX":0.1,"offsetZ":-0.06,"branches":0,"open":0.09}];

export const TREE_DETAIL_CONTRACT_V7 = Object.freeze({
  version: 7,
  units: "normalized tree height = 1; local +Y is up; base origin is terrain contact",
  sharingKey: "architecture/leafFamily/variantIndex/lod",
  attributes: Object.freeze({ salemFoliage: "0 bark, 1 leaf card; drives season and back-light scatter", color: "linear vertex tint", uv: "2x2 leaf-cluster atlas tile" }),
  atlasFamilies: Object.freeze(["palmate", "lobed", "compound", "oval", "heart", "needle", "fan", "narrow"]),
  atlasDimensions: Object.freeze({ color: "768x768", normal: "512x512", transmission: "256x256", impostor: "512x256" }),
  atlasFiles: "assets/trees/v7/atlas/{family}-{color|normal|transmission}.png",
  impostorLayout: Object.freeze({ filePattern: "assets/trees/v7/impostors/{key}-8view.png", width: 512, height: 256, columns: 4, rows: 2, frameCount: 8, frameSelection: "nearest horizontal camera azimuth" }),
  levels: Object.freeze({
    hero: Object.freeze({ triangleCeiling: 150000, branches: "trunk + 5 woody levels with leaf sprays" }),
    near: Object.freeze({ maxDistanceMeters: 25, triangleCeiling: 15000, cards: "crossed alpha-tested clusters", branches: "trunk + 4 woody levels" }),
    mid: Object.freeze({ maxDistanceMeters: 100, triangleCeiling: 2000, cards: "reduced crossed clusters", branches: "trunk + 2 woody levels" }),
    far: Object.freeze({ triangleCeiling: 200, geometry: "plain two-triangle plane; not camera-facing", representation: "8-view atlas contract; billboard shader pending" })
  }),
  seasonUniform: "salemSeason: 0 winter bare, 1 spring, 2 summer, 3 autumn",
  provenance: "GIS common_name is the species label when present; all crown size, branch structure and variants are procedural estimates."
});

const FAMILY_ALIASES = Object.freeze({ fan: "fan", narrow: "narrow", needle: "needle", compound: "compound", heart: "heart", lobed: "lobed", palmate: "palmate", oval: "oval" });
const IMPOSTOR_BY_ARCHITECTURE = Object.freeze({ broad: "broad-maple", round: "broad-maple", vase: "london-plane", columnar: "norway-maple", tiered: "norway-maple", open: "red-maple", airy: "red-maple", oval: "callery-pear", shrub: "callery-pear", weeping: "london-plane", conical: "norway-maple" });
const normalizeName = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function hash32(value) {
  let h = 2166136261;
  for (const c of String(value)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h += h << 13; h ^= h >>> 7; h += h << 3; h ^= h >>> 17; h += h << 5;
  return h >>> 0;
}
function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

const SPECIES_BY_NAME = new Map();
for (const profile of TREE_SPECIES_CATALOG_V7) {
  SPECIES_BY_NAME.set(normalizeName(profile.commonName), profile);
  SPECIES_BY_NAME.set(normalizeName(profile.key.replace(/-/g, " ")), profile);
}

export function resolveTreeAssetV7(tree = {}) {
  const label = tree.common_name || tree.commonName || tree.name || tree.species || "";
  const normalized = normalizeName(label);
  let profile = SPECIES_BY_NAME.get(normalized) || null;
  if (!profile && normalized) {
    const matches = TREE_SPECIES_CATALOG_V7.filter(p => normalizeName(p.commonName).length > 2 && normalized.includes(normalizeName(p.commonName)));
    matches.sort((a,b) => normalizeName(b.commonName).length-normalizeName(a.commonName).length);
    profile = matches[0] || null;
  }
  const id = tree.id || (String(label) + ":" + Number(tree.x || 0).toFixed(2) + ":" + Number(tree.z || 0).toFixed(2));
  const variantIndex = hash32(String(id) + "|salem-tree-variant-v7") % TREE_MODEL_VARIANTS_V7.length;
  const selected = profile || TREE_SPECIES_CATALOG_V7[hash32(normalized || id) % TREE_SPECIES_CATALOG_V7.length];
  return Object.freeze({
    key: selected.key,
    commonName: selected.commonName,
    botanicalName: selected.botanicalName,
    architecture: selected.architecture,
    leafFamily: FAMILY_ALIASES[selected.leafForm] ? selected.leafForm : "oval",
    variantIndex,
    variant: TREE_MODEL_VARIANTS_V7[variantIndex],
    impostorKey: IMPOSTOR_BY_ARCHITECTURE[selected.architecture] || "broad-maple",
    resolvedFromGISLabel: !!profile,
    isEstimated: !profile || !selected.botanicalName || !tree.height,
    sourceLabel: String(label || "unidentified tree")
  });
}

export function treeInstanceTintV7(profileOrTree = {}) {
  const profile=profileOrTree?.architecture ? profileOrTree : resolveTreeAssetV7(profileOrTree);
  const bark=barkBaseForSpecies(profile), shade=.94+(hash32(profile.key+"|leaf-hue-v7")%13)/100;
  return Object.freeze({ bark:Object.freeze(bark.slice()), foliage:Object.freeze([shade,shade,Math.min(1,shade+.035)]) });
}

const V = {
  add: (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]],
  sub: (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul: (a,s) => [a[0]*s,a[1]*s,a[2]*s],
  dot: (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross: (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm: a => { const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; },
  lerp: (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
};
const MODEL_CACHE = new Map();
let modelCacheLimit = 96;
let modelCacheBytes = 0;
function geometryBytes(prototype) {
  let bytes=0;
  for(const geometry of [prototype?.branches,prototype?.foliage,prototype?.impostor]) {
    if(!geometry) continue;
    for(const attribute of Object.values(geometry.attributes)) bytes+=attribute.array.byteLength;
    if(geometry.index) bytes+=geometry.index.array.byteLength;
  }
  return bytes;
}
function disposePrototype(prototype) {
  prototype?.branches?.dispose(); prototype?.foliage?.dispose(); prototype?.impostor?.dispose();
}
function trimModelCache() {
  if(MODEL_CACHE.size<=modelCacheLimit) return;
  for(const [key,entry] of MODEL_CACHE) {
    if(MODEL_CACHE.size<=modelCacheLimit) break;
    if(entry.references>0) continue;
    MODEL_CACHE.delete(key); modelCacheBytes-=entry.bytes; disposePrototype(entry.prototype);
  }
}
export function setTreePrototypeCacheLimitV7(limit) {
  const next=Math.max(1,Math.floor(Number(limit)||1));
  modelCacheLimit=next; trimModelCache(); return modelCacheLimit;
}
export function treePrototypeCacheStatsV7() {
  let pinned=0;
  for(const entry of MODEL_CACHE.values()) if(entry.references>0) pinned++;
  return Object.freeze({ entries:MODEL_CACHE.size, bytes:modelCacheBytes, pinned, limit:modelCacheLimit });
}
export function clearTreePrototypeCacheV7() {
  for(const [key,entry] of MODEL_CACHE) {
    if(entry.references>0) continue;
    MODEL_CACHE.delete(key); modelCacheBytes-=entry.bytes; disposePrototype(entry.prototype);
  }
  return treePrototypeCacheStatsV7();
}
function cacheKey(profile, variantIndex, level) { return `${profile.architecture}/${profile.leafFamily}/${variantIndex}/${level}`; }
function getOrBuildPrototype(profile, variantIndex, level, acquire=false) {
  const key=cacheKey(profile,variantIndex,level), cached=MODEL_CACHE.get(key);
  if(cached) { MODEL_CACHE.delete(key); MODEL_CACHE.set(key,cached); if(acquire) cached.references++; return cached; }
  const impostorKey=IMPOSTOR_BY_ARCHITECTURE[profile.architecture]||"broad-maple";
  const prototype=level==="far" ? Object.freeze({ branches:null, foliage:null, impostor:buildFarImpostor({ ...profile, impostorKey }), triangleCount:2, branchTriangles:0, foliageTriangles:0, level:"far", variantIndex, impostorKey, sharingKey:key, isEstimated:true }) : buildDetailed(profile,variantIndex,level);
  const bytes=geometryBytes(prototype), entry={ prototype, bytes, references:acquire?1:0 };
  MODEL_CACHE.set(key,entry); modelCacheBytes+=bytes; trimModelCache(); return entry;
}
export function acquireTreePrototypeV7(profileOrTree, variantIndex, level="near") {
  const profile=typeof profileOrTree==="string" ? TREE_SPECIES_CATALOG_V7.find(p=>p.key===profileOrTree) : (profileOrTree?.key ? profileOrTree : resolveTreeAssetV7(profileOrTree || {}));
  if(!profile) return null;
  const vi=Number.isInteger(variantIndex)?Math.max(0,Math.min(TREE_MODEL_VARIANTS_V7.length-1,variantIndex)):(profile.variantIndex||0);
  const entry=getOrBuildPrototype(profile,vi,level,true);
  return entry.prototype;
}
export function releaseTreePrototypeV7(prototype) {
  if(!prototype?.sharingKey) return false;
  const entry=MODEL_CACHE.get(prototype.sharingKey);
  if(!entry || entry.prototype!==prototype || entry.references<=0) return false;
  entry.references--; trimModelCache(); return true;
}
const LEVELS = Object.freeze({
  hero: Object.freeze({ primaries: 11, depth: 5, childCount: 3, radial: 4, clustersPerTip: 10, curvedSegments: 3 }),
  near: Object.freeze({ primaries: 8, depth: 4, childCount: 3, radial: 3, clustersPerTip: 9, curvedSegments: 2 }),
  mid: Object.freeze({ primaries: 5, depth: 2, childCount: 2, radial: 3, clustersPerTip: 28, curvedSegments: 2 })
});
const ARCH = Object.freeze({
  broad: { base: .38, spread: .82, lift: .42, width: 1.05, primary: 8 },
  round: { base: .28, spread: .78, lift: .30, width: 1.00, primary: 7 },
  vase: { base: .55, spread: .76, lift: .62, width: .92, primary: 7 },
  columnar: { base: .43, spread: .34, lift: .87, width: .58, primary: 6 },
  tiered: { base: .38, spread: .82, lift: .24, width: 1.05, primary: 7 },
  open: { base: .38, spread: .88, lift: .22, width: 1.08, primary: 6 },
  airy: { base: .39, spread: .79, lift: .32, width: 1.02, primary: 6 },
  oval: { base: .32, spread: .70, lift: .40, width: .88, primary: 7 },
  weeping: { base: .44, spread: .73, lift: .28, width: 1.03, primary: 6 },
  conical: { base: .26, spread: .57, lift: .58, width: .82, primary: 7 },
  shrub: { base: .08, spread: .75, lift: .18, width: .84, primary: 7 }
});

class TypedWriter {
  constructor(components, capacity = 8192) { this.components=components; this.data=new Float32Array(capacity*components); this.length=0; }
  push(...values) {
    const needed=this.length+values.length;
    if(needed>this.data.length) { let size=this.data.length; while(size<needed) size*=2; const next=new Float32Array(size); next.set(this.data); this.data=next; }
    this.data.set(values,this.length); this.length=needed;
  }
  finish() { return this.data.slice(0,this.length); }
  get count() { return this.length/this.components; }
}
class IndexWriter {
  constructor(capacity=24576) { this.data=new Uint32Array(capacity); this.length=0; }
  push(...values) {
    const needed=this.length+values.length;
    if(needed>this.data.length) { let size=this.data.length; while(size<needed) size*=2; const next=new Uint32Array(size); next.set(this.data); this.data=next; }
    this.data.set(values,this.length); this.length=needed;
  }
  finish(vertexCount) {
    const values=this.data.subarray(0,this.length);
    return vertexCount <= 65536 ? new Uint16Array(values) : new Uint32Array(values);
  }
}
function newWriter() { return { p:new TypedWriter(3), c:new TypedWriter(3), uv:new TypedWriter(2), foliage:new TypedWriter(1), flex:new TypedWriter(1), indices:new IndexWriter() }; }
function addVertex(w, p, color, uv, foliage, branchFlex=0) {
  const i = w.p.count;
  w.p.push(p[0],p[1],p[2]); w.c.push(color[0],color[1],color[2]);
  if (uv) w.uv.push(uv[0],uv[1]);
  w.foliage.push(foliage);
  w.flex.push(branchFlex);
  return i;
}
function makeGeometry(w, hasUv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(w.p.finish(), 3));
  g.setAttribute("color", new THREE.BufferAttribute(w.c.finish(), 3));
  g.setAttribute("salemFoliage", new THREE.BufferAttribute(w.foliage.finish(), 1));
  g.setAttribute("salemBranchFlex", new THREE.BufferAttribute(w.flex.finish(), 1));
  if (hasUv) g.setAttribute("uv", new THREE.BufferAttribute(w.uv.finish(), 2));
  if (w.indices.length) g.setIndex(new THREE.BufferAttribute(w.indices.finish(w.p.count),1));
  g.computeVertexNormals(); g.computeBoundingSphere();
  g.userData.triangleCount = w.indices.length ? w.indices.length / 3 : w.p.count / 3;
  return g;
}
function addTaperedTube(w, points, radii, sides, seed, barkColor, root = false) {
  const rings = [];
  for (let i=0;i<points.length;i++) {
    const tangent = V.norm(V.sub(points[Math.min(points.length-1,i+1)], points[Math.max(0,i-1)]));
    let axis = V.cross(tangent, Math.abs(tangent[1]) < .88 ? [0,1,0] : [1,0,0]);
    axis = V.norm(axis); const side = V.norm(V.cross(tangent,axis)); const ring=[];
    for (let j=0;j<sides;j++) {
      const angle = 2*Math.PI*j/sides, wobble = 1 + .045*Math.sin(j*4.13+seed) + .025*Math.sin(j*1.7+seed*2);
      const radial = V.add(V.mul(axis,Math.cos(angle)),V.mul(side,Math.sin(angle)));
      const pos = V.add(points[i],V.mul(radial,radii[i]*wobble));
      const t=i/(points.length-1), light=(.83+.18*Math.sin(angle*2+seed))*(1-.23*t);
      const rootShade=root ? .92 : 1;
      ring.push(addVertex(w,pos,[barkColor[0]*light*rootShade,barkColor[1]*light*rootShade,barkColor[2]*light*rootShade],null,0,root?0:1));
    }
    rings.push(ring);
  }
  for (let i=0;i<rings.length-1;i++) for (let j=0;j<sides;j++) {
    const a=rings[i][j], b=rings[i][(j+1)%sides], c=rings[i+1][j], d=rings[i+1][(j+1)%sides];
    w.indices.push(a,c,b,b,c,d);
  }
}
function cardUV(tile) {
  const col=tile%2,row=Math.floor(tile/2),pad=.018;
  return [col*.5+pad,row*.5+pad,(col+1)*.5-pad,(row+1)*.5-pad];
}
function addCard(w,center,width,height,angle,tilt,tile,tint) {
  const right=[Math.cos(angle),0,Math.sin(angle)];
  const up=V.norm([-Math.sin(angle)*Math.sin(tilt),Math.cos(tilt),Math.cos(angle)*Math.sin(tilt)]);
  const r=V.mul(right,width*.5),u=V.mul(up,height*.5);
  const verts=[V.add(V.sub(center,r),V.mul(u,-1)),V.add(V.add(center,r),V.mul(u,-1)),V.add(V.add(center,r),u),V.add(V.sub(center,r),u)];
  const uv=cardUV(tile),uvs=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]],base=w.p.count;
  for(let i=0;i<4;i++) addVertex(w,verts[i],tint,uvs[i],1);
  w.indices.push(base,base+1,base+2,base,base+2,base+3);
}
function addLeafCluster(w,center,rng,clusters) {
  for(let n=0;n<clusters;n++) {
    const tile=Math.floor(rng()*4), angle=rng()*Math.PI*2, width=.13+rng()*.035, height=.13+rng()*.055, tilt=(rng()-.5)*.65;
    const c=[.78+rng()*.19,.80+rng()*.18,.69+rng()*.20];
    const offset=[(rng()-.5)*.045,(rng()-.5)*.04,(rng()-.5)*.045], p=V.add(center,offset);
    addCard(w,p,width,height,angle,tilt,tile,c);
    addCard(w,p,width*.96,height*.96,angle+Math.PI*.5,tilt*.65,tile,c);
  }
}
function addNeedleSpray(w,center,rng,blades) {
  for(let i=0;i<blades;i++) {
    const angle=2*Math.PI*i/blades+(rng()-.5)*.28, length=.022+rng()*.035, width=.0025+rng()*.0025;
    const radial=[Math.cos(angle),0,Math.sin(angle)], lift=.018+rng()*.026;
    const p=V.add(center,V.add(V.mul(radial,length*.46),[0,lift,0]));
    const tint=[.76+rng()*.15,.80+rng()*.15,.62+rng()*.2];
    addCard(w,p,width,length,angle,.72+(rng()-.5)*.26,Math.floor(rng()*4),tint);
  }
}
function branchProfile(architecture, variant) {
  const base=ARCH[architecture] || ARCH.broad;
  return { base: variant?.crownBase ?? base.base, spread: base.spread*(variant?.width ?? 1), lift: base.lift, width: base.width*(variant?.width ?? 1), primary: base.primary + (variant?.branches > 0 ? 1 : variant?.branches < 0 ? -1 : 0) };
}
function barkBaseForSpecies(profile) {
  const key=profile.key, name=(profile.commonName||"").toLowerCase();
  let rgb=name.includes("birch")?[.43,.42,.38]:name.includes("plane")?[.39,.37,.34]:name.includes("oak")?[.31,.27,.22]:name.includes("pine")||name.includes("yew")?[.30,.27,.23]:name.includes("willow")?[.34,.31,.26]:[.35,.31,.26];
  const shade=((hash32(key)%25)/1000)-.012;
  return [rgb[0]+shade,rgb[1]+shade,rgb[2]+shade];
}
function buildFarImpostor(profile) {
  const g = new THREE.PlaneGeometry(1,1,1,1);
  g.translate(0,.5,0);
  g.setAttribute("color",new THREE.Float32BufferAttribute([1,1,1,1,1,1,1,1,1,1,1,1],3));
  g.setAttribute("salemFoliage",new THREE.Float32BufferAttribute(new Float32Array([1,1,1,1]),1));
  g.setAttribute("salemBranchFlex",new THREE.Float32BufferAttribute(new Float32Array(4),1));
  g.userData.triangleCount=2; g.userData.impostorKey=profile.impostorKey; g.userData.frameCount=8;
  return g;
}
function buildDetailed(profile, variantIndex, level) {
  const cfg=LEVELS[level], variant=TREE_MODEL_VARIANTS_V7[variantIndex] || TREE_MODEL_VARIANTS_V7[0];
  const sharedKey=cacheKey(profile,variantIndex,level);
  const rng=seeded(hash32(sharedKey)), bark=newWriter(), leaves=newWriter();
  // Keep topology reusable across species. Species color is applied at instance time.
  const barkColor=[1,1,1];
  const shape=branchProfile(profile.architecture,variant), primaryCount=Math.max(4,shape.primary+cfg.primaries-8);
  const trunkTop=Math.min(.90,Math.max(.76,shape.base+.30));
  if(profile.architecture!=="shrub") {
    addTaperedTube(bark,[[0,-.02,0],[0,.06,0],[variant.leanX*.07,trunkTop*.48,variant.leanZ*.07],[variant.leanX*.11,trunkTop*.78,variant.leanZ*.11],[variant.leanX*.14,trunkTop,variant.leanZ*.14]],[.096,.108,.072,.036,.012],cfg.radial,rng(),barkColor,true);
    // Irregular surface-root flares extend away from the trunk and disappear into soil.
    const roots=profile.architecture==="broad"||profile.architecture==="tiered"?9:7;
    for(let i=0;i<roots;i++) {
      const a=2*Math.PI*i/roots+(rng()-.5)*.24, reach=.15+rng()*.14, side=(rng()-.5)*.035;
      addTaperedTube(bark,[[0,.015,0],[Math.cos(a)*.065,.018,Math.sin(a)*.065],[Math.cos(a)*reach+side,.006,Math.sin(a)*reach-side],[Math.cos(a)*(reach+.045),-.025,Math.sin(a)*(reach+.045)]],[.046,.038,.019,.004],Math.min(4,cfg.radial),rng(),barkColor,true);
    }
  } else {
    // Shrubs rise from several basal stems instead of a miniature single-tree trunk.
    for(let i=0;i<5;i++) {
      const a=2*Math.PI*i/5+(rng()-.5)*.28, r=.025+rng()*.035, lift=.48+rng()*.16;
      addTaperedTube(bark,[[Math.cos(a)*r,-.015,Math.sin(a)*r],[Math.cos(a)*r*1.8,.20,Math.sin(a)*r*1.8],[Math.cos(a)*r*2.6,lift,Math.sin(a)*r*2.6]],[.027,.016,.006],6,rng(),barkColor,true);
    }
  }
  function grow(start,dir,length,radius,depth,index) {
    const lean=[variant.leanX*.035,0,variant.leanZ*.035];
    const az=Math.atan2(dir[2],dir[0]);
    const bend=[(rng()-.5)*length*.20+lean[0],(rng()-.5)*length*.10,(rng()-.5)*length*.20+lean[2]];
    const mid=V.add(V.add(start,V.mul(dir,length*.48)),V.mul(bend,.35));
    let end=V.add(V.add(start,V.mul(dir,length)),bend);
    if(profile.architecture==="weeping") end[1]-=length*.22;
    const r0=radius*(.94+rng()*.12), r1=radius*(.20+rng()*.16);
    addTaperedTube(bark,[start,mid,end],[r0,Math.max(r1*1.8,r0*.52),r1],cfg.radial,rng(),barkColor);
    if(depth<=0) {
      const open=variant.open||0, architectureFactor=profile.architecture==="open"?(level==="mid"?1:1.15):profile.architecture==="weeping"?(level==="mid"?1.2:level==="near"?1.7:1):1;
      const cards=Math.max(1,Math.round((cfg.clustersPerTip-(open>.12?1:0)+(open<-.02?1:0))*architectureFactor));
      addLeafCluster(leaves,end,rng,cards);
      if(profile.leafFamily==="needle") addNeedleSpray(leaves,end,rng,level==="hero"?12:level==="near"?6:3);
      if(profile.architecture==="weeping"&&rng()<.68) {
        const drop=.20+rng()*.19, angle=az+(rng()-.5)*.7, drift=.045+rng()*.035;
        const p1=V.add(end,[Math.cos(angle)*drift,-drop*.32,Math.sin(angle)*drift]);
        const p2=V.add(end,[Math.cos(angle+.12)*drift*1.6,-drop*.72,Math.sin(angle+.12)*drift*1.6]);
        const tip=V.add(end,[Math.cos(angle+.2)*drift*1.9,-drop,Math.sin(angle+.2)*drift*1.9]);
        addTaperedTube(bark,[end,p1,p2,tip],[r1*.55,r1*.34,r1*.17,.0018],3,rng(),barkColor);
        addLeafCluster(leaves,p1,rng,1); addLeafCluster(leaves,p2,rng,2); addLeafCluster(leaves,tip,rng,1);
      }
      return;
    }
    const count=profile.architecture==="weeping"&&level==="near"?2:cfg.childCount;
    for(let j=0;j<count;j++) {
      const t=.42+rng()*.30, anchor=V.lerp(start,end,t), ca=az+2*Math.PI*j/count+(rng()-.5)*.55;
      let child=[Math.cos(ca)*shape.spread,shape.lift+(rng()-.5)*.44,Math.sin(ca)*shape.spread];
      if(profile.architecture==="columnar"||profile.architecture==="conical") child[1]+=0.27;
      if(profile.architecture==="tiered") child[1]-=.06;
      if(profile.architecture==="weeping") child[1]-=.12;
      child=V.norm(child);
      grow(anchor,child,length*(.52+rng()*.12),radius*(.52+rng()*.10),depth-1,index*count+j+1);
    }
  }
  const whorled=profile.architecture==="conical";
  const primaryBranches=whorled?Math.max(6,Math.ceil(primaryCount/3)*3):primaryCount;
  for(let i=0;i<primaryBranches;i++) {
    const tier=Math.floor(i/3), within=i%3;
    const a=whorled?2*Math.PI*within/3+tier*.31+(rng()-.5)*.16:2*Math.PI*i/primaryBranches+(rng()-.5)*.20;
    const y=shape.base+(whorled?tier*.075:0)+(rng()-.5)*.07;
    const start=profile.architecture==="shrub" ? [Math.cos(a)*.055,.18+(i%2)*.10,Math.sin(a)*.055] : [variant.leanX*.03,y,variant.leanZ*.03];
    let dir=[Math.cos(a)*shape.spread,shape.lift+(rng()-.5)*.18,Math.sin(a)*shape.spread];
    if(profile.architecture==="columnar") dir[1]+=.35;
    if(profile.architecture==="conical") dir[1]+=.22;
    if(profile.architecture==="weeping") dir[1]-=.08;
    dir=V.norm(dir);
    grow(start,dir,profile.architecture==="shrub"?.32:.48,.034,cfg.depth-1,i);
  }
  const branchGeometry=makeGeometry(bark,false), leafGeometry=makeGeometry(leaves,true);
  branchGeometry.userData.triangleCount=bark.indices.length/3;
  leafGeometry.userData.triangleCount=leaves.indices.length/3;
  const total=branchGeometry.userData.triangleCount+leafGeometry.userData.triangleCount;
  branchGeometry.userData.detailLevel=level; leafGeometry.userData.detailLevel=level;
  branchGeometry.userData.architecture=profile.architecture; leafGeometry.userData.leafFamily=profile.leafFamily;
  return Object.freeze({ branches:branchGeometry, foliage:leafGeometry, impostor:null, triangleCount:total, branchTriangles:branchGeometry.userData.triangleCount, foliageTriangles:leafGeometry.userData.triangleCount, level, variantIndex, sharingKey:sharedKey, architecture:profile.architecture, leafFamily:profile.leafFamily, isEstimated:true });
}

export function buildTreePrototypeV7(profileOrTree, variantIndex, level="near") {
  const profile=typeof profileOrTree==="string" ? TREE_SPECIES_CATALOG_V7.find(p=>p.key===profileOrTree) : (profileOrTree?.key ? profileOrTree : resolveTreeAssetV7(profileOrTree || {}));
  if(!profile) return null;
  const vi=Number.isInteger(variantIndex)?Math.max(0,Math.min(TREE_MODEL_VARIANTS_V7.length-1,variantIndex)):(profile.variantIndex||0);
  return getOrBuildPrototype(profile,vi,level).prototype;
}

export function selectTreeLodV7(distanceMeters) {
  const d=Math.max(0,Number(distanceMeters));
  if(!Number.isFinite(d)) return "far";
  if(d<=TREE_DETAIL_CONTRACT_V7.levels.near.maxDistanceMeters) return "near";
  if(d<=TREE_DETAIL_CONTRACT_V7.levels.mid.maxDistanceMeters) return "mid";
  return "far";
}

export function treeInstanceMatrixV7(record, profile, terrainHeight, height, radius) {
  const selected=profile?.variant || TREE_MODEL_VARIANTS_V7[profile?.variantIndex||0];
  const baseHeight=Number.isFinite(height)?height:8;
  const id=record?.id || profile?.key || "tree", rng=seeded(hash32(String(id)+"|tree-yaw-v7"));
  const yaw=rng()*Math.PI*2, quat=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw);
  const w=(Number.isFinite(radius)?radius:baseHeight*.36)*(selected?.width||1), h=baseHeight*(selected?.height||1);
  const offsetX=(selected?.offsetX||0)*w, offsetZ=(selected?.offsetZ||0)*w;
  const c=Math.cos(yaw),s=Math.sin(yaw), x=(record?.x||0)+offsetX*c+offsetZ*s, z=(record?.z||0)-offsetX*s+offsetZ*c;
  const pos=new THREE.Vector3(x,(terrainHeight||0)-.12+(record?.y||0),z), scale=new THREE.Vector3(w,h,w);
  return new THREE.Matrix4().compose(pos,quat,scale);
}

const SEASON = Object.freeze({ winter:0, spring:1, summer:2, autumn:3 });
export function setTreeSeasonV7(material, season) {
  if(!material?.userData?.salemSeasonState) return false;
  const value=typeof season==="string" ? SEASON[season.toLowerCase()] : Number(season);
  if(!Number.isFinite(value)) return false;
  material.userData.salemSeasonState.value=Math.max(0,Math.min(3,value));
  return true;
}

export function installFoliageScatterV7(material) {
  if(!material || material.userData?.salemFoliageScatterV7) return material;
  const oldCompile=material.onBeforeCompile, oldKey=material.customProgramCacheKey?.bind(material), seasonState={
    value:2, leafOut:{value:1}, autumn:{value:0}, wind:{value:0},
    windDir:{value:new THREE.Vector2(1,0)}, windTime:{value:0}
  };
  material.userData.salemSeasonState=seasonState;
  material.onBeforeCompile=function(shader,renderer) {
    if(oldCompile) oldCompile.call(this,shader,renderer);
    shader.uniforms.salemSeason=seasonState;
    shader.uniforms.salemLeafTransmissionMap={ value:this.userData.salemLeafTransmissionMap || null };
    shader.vertexShader="attribute float salemFoliage; varying float vSalemFoliage; varying vec3 vSalemLeafCoord;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n  vSalemFoliage = salemFoliage;\n  vSalemLeafCoord = position;");
    shader.fragmentShader="uniform float salemSeason; uniform sampler2D salemLeafTransmissionMap; varying float vSalemFoliage; varying vec3 vSalemLeafCoord;\n"+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
  float salemLeafCell = fract(sin(dot(floor(vSalemLeafCoord * 3.2), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  float salemBarkGrain = sin(vSalemLeafCoord.y * 32.0 + sin(vSalemLeafCoord.x * 9.0 + vSalemLeafCoord.z * 13.0) * 1.7);
  float salemBarkCracks = fract(sin(dot(floor(vSalemLeafCoord * vec3(5.0, 27.0, 5.0)), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  float salemBarkValue = 0.83 + 0.10 * salemBarkGrain + 0.11 * salemBarkCracks;
  diffuseColor.rgb *= mix(salemBarkValue, mix(0.88, 1.12, salemLeafCell), vSalemFoliage);
  if (vSalemFoliage > 0.5) {
    // Per-instance leaf-out and autumn color are applied by the V8 runtime hook.
  }`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
    float salemLeafWrap = max(0.0, (dot(normal, directionalLights[0].direction) + 0.48) / 1.48);
    float salemLeafBack = pow(max(0.0, dot(-normal, directionalLights[0].direction)), 1.7);
    float salemLeafTransmission = 0.58;
    #ifdef USE_MAP
      salemLeafTransmission = texture2D(salemLeafTransmissionMap, vMapUv).g;
    #endif
    float salemLeafScatter = (salemLeafWrap * 0.075 + salemLeafBack * salemLeafTransmission * 0.52) * vSalemFoliage;
    reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * salemLeafScatter;
  #endif`);
  };
  material.customProgramCacheKey=()=>(oldKey?oldKey():"")+":salem-tree-v7-foliage-season-scatter";
  material.side=THREE.DoubleSide;
  material.userData.salemFoliageScatterV7=true;
  material.needsUpdate=true;
  return material;
}

// Runtime-only deformation and phenology layer. It is installed after Sky's patch
// and foliage scatter so both systems keep their existing shader hooks.
function installTreeMotionV8(material) {
  if(!material || material.userData?.salemTreeMotionV8) return material;
  const oldCompile=material.onBeforeCompile, oldKey=material.customProgramCacheKey?.bind(material);
  const state=material.userData?.salemSeasonState;
  if(!state) return material;
  material.onBeforeCompile=function(shader,renderer) {
    if(oldCompile) oldCompile.call(this,shader,renderer);
    shader.uniforms.salemLeafOut=state.leafOut;
    shader.uniforms.salemAutumn=state.autumn;
    shader.uniforms.salemWindStrength=state.wind;
    shader.uniforms.salemWindDir=state.windDir;
    shader.uniforms.salemWindTime=state.windTime;
    shader.vertexShader="#ifdef USE_INSTANCING\nattribute float salemInstanceFade; attribute float salemInstanceSeasonPhase; attribute float salemInstanceLeafOut; attribute float salemInstanceAutumn;\n#endif\nattribute float salemBranchFlex; varying float vSalemTreeFade; varying float vSalemSeasonPhase; varying float vSalemLeafOut; varying float vSalemAutumn; varying float vSalemBranchFlex; uniform float salemLeafOut; uniform float salemAutumn; uniform vec2 salemWindDir; uniform float salemWindStrength; uniform float salemWindTime;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vSalemBranchFlex = salemBranchFlex;
      vSalemTreeFade = 1.0;
      vSalemSeasonPhase = 0.0;
      vSalemLeafOut = salemLeafOut;
      vSalemAutumn = salemAutumn;
      #ifdef USE_INSTANCING
        vSalemTreeFade = salemInstanceFade;
        vSalemSeasonPhase = salemInstanceSeasonPhase;
        vSalemLeafOut = salemInstanceLeafOut;
        vSalemAutumn = salemInstanceAutumn;
      #endif
      float salemHeight01 = clamp(transformed.y, 0.0, 1.0);
      float salemGust = sin(salemWindTime * 0.92 + salemHeight01 * 2.7 + position.x * 1.9 + position.z * 1.3);
      float salemTrunkWeight = (1.0 - vSalemFoliage) * (1.0 - vSalemBranchFlex) * salemHeight01 * salemHeight01;
      float salemBranchWeight = (1.0 - vSalemFoliage) * vSalemBranchFlex * (0.25 + salemHeight01 * 0.75);
      transformed.x += salemWindDir.x * salemWindStrength * salemGust * (0.018 * salemTrunkWeight + 0.009 * salemBranchWeight);
      transformed.z += salemWindDir.y * salemWindStrength * salemGust * (0.018 * salemTrunkWeight + 0.009 * salemBranchWeight);
      float salemLeafFlutter = sin(salemWindTime * 2.7 + position.y * 19.0 + position.x * 11.0 + vSalemSeasonPhase * 6.2831);
      transformed.x += salemWindDir.x * salemWindStrength * salemLeafFlutter * 0.016 * vSalemFoliage;
      transformed.z += salemWindDir.y * salemWindStrength * salemLeafFlutter * 0.016 * vSalemFoliage;
      transformed.y += salemWindStrength * salemLeafFlutter * 0.005 * vSalemFoliage;`);
    shader.fragmentShader="varying float vSalemTreeFade; varying float vSalemSeasonPhase; varying float vSalemLeafOut; varying float vSalemAutumn; varying float vSalemBranchFlex;\n"+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float salemPixelNoise = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233)) + vSalemSeasonPhase * 91.7) * 43758.5453);
      if (vSalemTreeFade < 0.999 && salemPixelNoise > vSalemTreeFade) discard;
      if (vSalemFoliage > 0.5) {
        float salemLeafNoise = fract(sin(dot(floor(vSalemLeafCoord * 46.0) + vec3(vSalemSeasonPhase * 13.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        if (salemLeafNoise > vSalemLeafOut) discard;
        diffuseColor.rgb *= mix(vec3(1.0), vec3(1.12, 0.71, 0.35), clamp(vSalemAutumn, 0.0, 1.0));
      }`);
  };
  material.customProgramCacheKey=()=>(oldKey?oldKey():"")+":salem-tree-motion-v8-phenology-dither";
  material.userData.salemTreeMotionV8=true;
  material.needsUpdate=true;
  return material;
}

const TEXTURES=new Map();
function loadTexture(path, colorSpace) {
  if(TEXTURES.has(path)) return TEXTURES.get(path);
  const texture=new THREE.TextureLoader().load(assetURL(path));
  texture.colorSpace=colorSpace || THREE.NoColorSpace;
  texture.generateMipmaps=true; texture.minFilter=THREE.LinearMipmapLinearFilter; texture.magFilter=THREE.LinearFilter;
  TEXTURES.set(path,texture); return texture;
}
export function loadTreeImpostorTextureV7(key) { return loadTexture("trees/v7/impostors/"+String(key)+"-8view.png",THREE.SRGBColorSpace); }

export function createTreeMaterialsV7(sky, anisotropy=8, families=TREE_DETAIL_CONTRACT_V7.atlasFamilies) {
  const bark=new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.94, metalness:0 });
  if(sky?.register) sky.register(bark,.10,.02,"generic");
  installFoliageScatterV7(bark);
  installTreeMotionV8(bark);
  const foliage={};
  for(const family of families) {
    const base="trees/v7/atlas/"+family;
    const material=new THREE.MeshStandardMaterial({ map:loadTexture(base+"-color.png",THREE.SRGBColorSpace), normalMap:loadTexture(base+"-normal.png"), alphaMap:null, alphaTest:.38, transparent:false, side:THREE.DoubleSide, vertexColors:true, roughness:.88, metalness:0 });
    material.userData.salemLeafTransmissionMap=loadTexture(base+"-transmission.png");
    material.normalScale.set(.45,.45);
    material.map.anisotropy=anisotropy; material.normalMap.anisotropy=anisotropy; material.userData.salemLeafTransmissionMap.anisotropy=anisotropy;
    if(sky?.register) sky.register(material,.45,.05,"foliage");
    installFoliageScatterV7(material);
    installTreeMotionV8(material);
    foliage[family]=material;
  }
  return Object.freeze({ bark, foliage, dispose() {
    if(sky?.unregister) { sky.unregister(bark); for(const material of Object.values(foliage)) sky.unregister(material); }
    bark.dispose(); for(const material of Object.values(foliage)) material.dispose();
  }});
}

export function treeImpostorFrameV7(cameraX,cameraZ,treeX,treeZ) {
  const angle=(Math.atan2(cameraX-treeX,cameraZ-treeZ)+Math.PI*2)%(Math.PI*2);
  const frame=Math.round(angle/(Math.PI*2)*8)%8, col=frame%4, row=Math.floor(frame/4), padU=1/512, padV=1/256;
  return Object.freeze({ frame, uv:[col*.25+padU,row*.5+padV,(col+1)*.25-padU,(row+1)*.5-padV] });
}
