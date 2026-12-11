/**
 * Salem character material policy.
 * Medium/High preserve cloned GLTF material classes and maps. Low uses Lambert
 * while retaining the color/alpha/light maps it supports. Palettes only tint
 * untextured materials unless tintTextured is explicitly enabled.
 */

const ROLE_PATTERNS = [
  ["joints", /joint|hinge|socket/],
  ["hair", /hair|brow|lash|beard/],
  ["metal", /metal|iron|steel|brass|buckle|button|hardware/],
  ["outfit", /cloth|fabric|coat|shirt|dress|pants|trouser|skirt|shoe|boot|glove|outfit|garment/],
  ["skin", /skin|face|head|ear|neck|body/],
  ["main", /(^|[_\s])main($|[_\s])/]
];

function roleFor(mesh, material, palette, defaultRole) {
  const explicit = material?.userData?.salemRole ?? mesh?.userData?.salemRole;
  const normalize = (value) => {
    const role = String(value || "").toLowerCase();
    if (["clothing", "cloth", "garment"].includes(role)) return "outfit";
    if (role === "joint") return "joints";
    if (["body", "face", "head"].includes(role)) return "skin";
    return role;
  };
  if (explicit) return normalize(explicit);
  const map = palette?.materialRoleMap || {};
  const m = String(material?.name || "").toLowerCase();
  const n = String(mesh?.name || "").toLowerCase();
  if (map[m]) return normalize(map[m]);
  if (map[n]) return normalize(map[n]);
  for (const [role, pattern] of ROLE_PATTERNS) if (pattern.test(`${m} ${n}`)) return role;
  return normalize(defaultRole || palette?.defaultRole || "main");
}

function swatchFor(palette, role) {
  if (!palette) return undefined;
  if (palette[role] !== undefined) return palette[role];
  if (role === "joints") return palette.accent ?? palette.main;
  if (role === "metal") return palette.accent ?? palette.metal;
  return palette.main ?? palette.skin;
}

function lowMaterial(THREE, source) {
  const material = new THREE.MeshLambertMaterial();
  material.color.copy(source.color || new THREE.Color(0xffffff));
  material.emissive.copy(source.emissive || new THREE.Color(0x000000));
  for (const key of ["map", "alphaMap", "aoMap", "emissiveMap", "lightMap"]) {
    if (source[key]) material[key] = source[key];
  }
  for (const key of ["side", "transparent", "opacity", "alphaTest", "depthWrite", "depthTest", "vertexColors", "toneMapped", "blending", "name"]) {
    if (source[key] !== undefined) material[key] = source[key];
  }
  material.fog = true;
  return material;
}

export function applyCharacterMaterials(THREE, root, palette = null, options = {}) {
  if (!THREE || !root?.traverse) throw new TypeError("applyCharacterMaterials requires THREE and a scene root");
  const materials = new Set();
  const cache = new Map();
  const low = options.quality === "low";
  const tintTextured = options.tintTextured === true || palette?.tintTextured === true;

  function style(source, mesh) {
    if (!source) return source;
    const role = roleFor(mesh, source, palette, options.defaultRole);
    const swatch = swatchFor(palette, role);
    const hasMap = Boolean(source.map);
    const tint = swatch !== undefined && (!hasMap || tintTextured);
    const tintKey = tint ? new THREE.Color(swatch).getHexString() : "keep";
    const key = `${source.uuid || source.name || "material"}|${low ? "lambert" : "authored"}|${role}|${tintKey}`;
    if (cache.has(key)) return cache.get(key);

    const material = low ? lowMaterial(THREE, source) : source.clone();
    if (tint && material.color) {
      const color = new THREE.Color(swatch);
      if (hasMap) material.color.multiply(color);
      else material.color.copy(color);
    }
    if ("fog" in material) material.fog = true;
    material.needsUpdate = true;
    materials.add(material);
    cache.set(key, material);
    return material;
  }

  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    node.material = Array.isArray(node.material)
      ? node.material.map((material) => style(material, node))
      : style(node.material, node);
  });
  return [...materials];
}
