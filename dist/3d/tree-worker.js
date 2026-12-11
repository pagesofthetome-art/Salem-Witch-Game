import {
  buildTreePrototypeV7,
  setTreePrototypeCacheLimitV7
} from "./tree-detail-v7.js";

setTreePrototypeCacheLimitV7(8);

function copyAttribute(geometry, name) {
  const attribute=geometry?.attributes?.[name];
  return attribute ? new attribute.array.constructor(attribute.array) : null;
}
function packGeometry(geometry) {
  if(!geometry) return null;
  return {
    position:copyAttribute(geometry,"position"),
    color:copyAttribute(geometry,"color"),
    uv:copyAttribute(geometry,"uv"),
    salemFoliage:copyAttribute(geometry,"salemFoliage"),
    salemBranchFlex:copyAttribute(geometry,"salemBranchFlex"),
    index:geometry.index?new geometry.index.array.constructor(geometry.index.array):null,
    triangles:geometry.userData.triangleCount||0
  };
}
function transferables(pack) {
  return [pack?.branches,pack?.foliage,pack?.impostor].flatMap(geometry=>geometry?Object.values(geometry).filter(ArrayBuffer.isView).map(array=>array.buffer):[]);
}

self.addEventListener("message",event=>{
  const message=event.data||{};
  if(message.type==="cache-limit") { setTreePrototypeCacheLimitV7(message.limit); return; }
  if(message.type!=="build") return;
  const { id, profile, variantIndex, level }=message;
  try {
    const prototype=buildTreePrototypeV7(profile,variantIndex,level);
    const result={ id,key:prototype.sharingKey,level,triangles:prototype.triangleCount,
      branchTriangles:prototype.branchTriangles,foliageTriangles:prototype.foliageTriangles,
      branches:packGeometry(prototype.branches),foliage:packGeometry(prototype.foliage),impostor:packGeometry(prototype.impostor) };
    self.postMessage({type:"built",result},transferables(result));
  } catch(error) {
    self.postMessage({type:"error",id,message:String(error?.stack||error)});
  }
});
