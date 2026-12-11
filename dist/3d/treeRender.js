// Desktop-first Salem tree renderer. The game owner wires this module into the
// streamed-cell lifecycle; it intentionally does not touch main.js, meshes.js or sky.js.
import * as THREE from "./vendor/three.module.min.js";
import {
  TREE_SPECIES_CATALOG_V7,
  TREE_MODEL_VARIANTS_V7,
  createTreeMaterialsV7,
  loadTreeImpostorTextureV7,
  resolveTreeAssetV7,
  treeInstanceTintV7,
  treePrototypeCacheStatsV7,
  setTreeSeasonV7
} from "./tree-detail-v7.js";

export const TREE_TIERS = Object.freeze({
  medium:Object.freeze({ hero:null, near:15, mid:60, far:600, triangles:150000, drawCalls:12, gpuMB:64, loadSeconds:1, cacheEntries:64, cacheBytes:24*1024*1024, workerCacheEntries:2 }),
  high:Object.freeze({ hero:null, near:25, mid:100, far:1200, triangles:500000, drawCalls:30, gpuMB:160, loadSeconds:2, cacheEntries:96, cacheBytes:64*1024*1024, workerCacheEntries:3 }),
  ultra:Object.freeze({ hero:10, near:40, mid:150, far:700, triangles:1500000, drawCalls:60, gpuMB:400, loadSeconds:3, cacheEntries:160, cacheBytes:192*1024*1024, workerCacheEntries:5 }),
  epic:Object.freeze({ hero:15, near:60, mid:250, far:1350, triangles:3000000, drawCalls:80, gpuMB:800, loadSeconds:5, cacheEntries:240, cacheBytes:384*1024*1024, workerCacheEntries:8 })
});

const LEVEL_ORDER=Object.freeze(["hero","near","mid","far"]);
const SEASON_INDEX=Object.freeze({winter:0,spring:1,summer:2,autumn:3});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const hash32=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h+=h<<13;h^=h>>>7;h+=h<<3;h^=h>>>17;h+=h<<5;return h>>>0;};
const seeded=value=>{let s=hash32(value)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};};

const PHENOLOGY=Object.freeze([
  {match:/red maple/,out:105,full:132,turn:252,drop:302},
  {match:/sugar maple/,out:108,full:136,turn:270,drop:318},
  {match:/norway maple/,out:112,full:139,turn:292,drop:326},
  {match:/ginkgo/,out:112,full:138,turn:266,drop:308},
  {match:/honey.?locust/,out:105,full:130,turn:240,drop:292},
  {match:/callery pear/,out:107,full:134,turn:278,drop:320},
  {match:/pin oak/,out:117,full:145,turn:282,drop:356},
  {match:/oak/,out:117,full:145,turn:282,drop:337},
  {match:/cherry|crabapple|redbud/,out:105,full:130,turn:264,drop:313},
  {match:/pine|spruce|fir|hemlock|yew/,evergreen:true}
]);

function phenologyFor(profile,doy=190) {
  const name=String(profile?.commonName||"").toLowerCase();
  const p=PHENOLOGY.find(x=>x.match.test(name))||{out:112,full:140,turn:278,drop:325};
  if(p.evergreen) return {leafOut:1,autumn:0,season:"summer",seasonValue:2};
  const leafOut=smooth(p.out-5,p.full+5,doy)*(1-smooth(p.drop-17,p.drop+10,doy));
  const autumn=smooth(p.turn-8,p.turn+18,doy)*(1-smooth(p.drop-12,p.drop+8,doy));
  let season="summer",seasonValue=2;
  if(doy<80||doy>350){season="winter";seasonValue=0;}
  else if(doy<150){season="spring";seasonValue=1;}
  else if(autumn>.08){season="autumn";seasonValue=3;}
  return {leafOut,autumn,season,seasonValue};
}

function normalizedTier(value) {
  const key=String(value||"high").toLowerCase().replace(/[^a-z]/g,"");
  if(key.includes("low")) throw new Error("Low quality uses the built-in tree fallback; do not create TreeRenderer.");
  if(key.includes("epic")) return "epic";
  if(key.includes("ultra")) return "ultra";
  if(key.includes("medium")) return "medium";
  return "high";
}

function containsPoint(ring,x,z) {
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j];
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
  }
  return inside;
}
function insideBuilding(tree,buildings=[]) {
  return buildings.some(b=>containsPoint(b.ring||[],tree.x,tree.z));
}
function estimateHeight(record,profile) {
  if(Number.isFinite(Number(record.height))&&Number(record.height)>1) return Number(record.height);
  const architecture=profile.architecture;
  const base=architecture==="shrub"?1.15:architecture==="columnar"?9.3:architecture==="conical"?11.8:architecture==="weeping"?9.8:/cherry|pear|dogwood|redbud|crabapple/.test(String(profile.commonName).toLowerCase())?5.8:10.6;
  const rng=seeded(String(record.id||profile.key)+"|tree-height-v8");
  return base*(.84+rng()*.34)*(Number(record.k)||1);
}
function estimateRadius(height,profile) {
  const a=profile.architecture;
  const ratio=a==="columnar"?.20:a==="conical"?.34:a==="weeping"?.48:a==="shrub"?.74:.43;
  return height*ratio;
}
function worldPosition(record,H) {
  const ground=typeof H==="function"?Number(H(record.x,record.z))||0:Number(record.y)||0;
  return new THREE.Vector3(record.x,ground-.12+(Number(record.y)||0),record.z);
}

function unpackGeometry(data) {
  if(!data) return null;
  const geometry=new THREE.BufferGeometry();
  if(data.position) geometry.setAttribute("position",new THREE.BufferAttribute(data.position,3));
  if(data.color) geometry.setAttribute("color",new THREE.BufferAttribute(data.color,3));
  if(data.uv) geometry.setAttribute("uv",new THREE.BufferAttribute(data.uv,2));
  if(data.salemFoliage) geometry.setAttribute("salemFoliage",new THREE.BufferAttribute(data.salemFoliage,1));
  if(data.salemBranchFlex) geometry.setAttribute("salemBranchFlex",new THREE.BufferAttribute(data.salemBranchFlex,1));
  if(data.index) geometry.setIndex(new THREE.BufferAttribute(data.index,1));
  geometry.computeBoundingSphere();
  geometry.userData.triangleCount=data.triangles||0;
  return geometry;
}
function unpackPrototype(data,profile,variantIndex) {
  return { branches:unpackGeometry(data.branches),foliage:unpackGeometry(data.foliage),impostor:unpackGeometry(data.impostor),
    triangleCount:data.triangles||0,branchTriangles:data.branchTriangles||0,foliageTriangles:data.foliageTriangles||0,
    level:data.level,variantIndex,sharingKey:data.key,architecture:profile.architecture,leafFamily:profile.leafFamily,
    impostorKey:profile.impostorKey,isEstimated:true };
}

function addTube(writer,a,b,r0,r1,sides=4,flex=0) {
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
  const tx=dx/len,ty=dy/len,tz=dz/len;
  let rx,ry,rz;if(Math.abs(ty)<.9){rx=0;ry=1;rz=0;}else{rx=1;ry=0;rz=0;}
  let ax=ty*rz-tz*ry,ay=tz*rx-tx*rz,az=tx*ry-ty*rx;
  const al=Math.hypot(ax,ay,az)||1;ax/=al;ay/=al;az/=al;
  const bx=ty*az-tz*ay,by=tz*ax-tx*az,bz=tx*ay-ty*ax;
  const start=writer.positions.length/3;
  for(let end=0;end<2;end++){
    const c=end?b:a,r=end?r1:r0;
    for(let j=0;j<sides;j++){
      const q=2*Math.PI*j/sides,ox=(ax*Math.cos(q)+bx*Math.sin(q))*r,oy=(ay*Math.cos(q)+by*Math.sin(q))*r,oz=(az*Math.cos(q)+bz*Math.sin(q))*r;
      writer.positions.push(c[0]+ox,c[1]+oy,c[2]+oz);writer.colors.push(.85,.82,.76);writer.foliage.push(0);writer.flex.push(flex);
    }
  }
  for(let j=0;j<sides;j++){
    const a0=start+j,a1=start+(j+1)%sides,b0=start+sides+j,b1=start+sides+(j+1)%sides;
    writer.indices.push(a0,b0,a1,a1,b0,b1);
  }
}
function buildFarBranchGeometry(profile,variantIndex) {
  const w={positions:[],colors:[],foliage:[],flex:[],indices:[]};
  if(profile.architecture!=="shrub"){
    addTube(w,[0,0,0],[0,.42,0],.061,.036,5,0);addTube(w,[0,.42,0],[0,.81,.015],.036,.009,5,0);
    const count=profile.architecture==="conical"?9:profile.architecture==="columnar"?6:8;
    const arch=profile.architecture,spread=arch==="columnar"?.33:arch==="conical"?.52:arch==="weeping"?.65:.82;
    const lift=arch==="columnar"?.86:arch==="conical"?.73:arch==="weeping"?.18:.48;
    const rng=seeded(`${profile.architecture}/${variantIndex}/bare-far-v8`);
    for(let i=0;i<count;i++){
      const angle=2*Math.PI*i/count+(rng()-.5)*.22,y=.32+rng()*.38;
      const end=[Math.cos(angle)*spread,y+lift*.25,Math.sin(angle)*spread];
      if(arch==="weeping")end[1]-=.16;
      addTube(w,[0,y,0],end,.021,.004,4,1);
      const twig=[end[0]*1.11,end[1]+(arch==="weeping"?-.06:.10),end[2]*1.11];
      addTube(w,end,twig,.007,.001,3,1);
    }
    if(["broad","tiered","vase"].includes(arch))for(let i=0;i<6;i++){
      const angle=2*Math.PI*i/6,r=.18+(i%2)*.05;
      addTube(w,[0,.03,0],[Math.cos(angle)*r,-.035,Math.sin(angle)*r],.026,.003,3,0);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(w.positions,3));
  g.setAttribute("color",new THREE.Float32BufferAttribute(w.colors,3));
  g.setAttribute("salemFoliage",new THREE.Float32BufferAttribute(w.foliage,1));
  g.setAttribute("salemBranchFlex",new THREE.Float32BufferAttribute(w.flex,1));
  g.setIndex(w.indices);g.computeVertexNormals();g.computeBoundingSphere();
  g.userData.triangleCount=w.indices.length/3;
  return g;
}

function installImpostorShader(material) {
  const oldCompile=material.onBeforeCompile,oldKey=material.customProgramCacheKey?.bind(material);
  const state={value:2,leafOut:{value:1},autumn:{value:0},wind:{value:0},windDir:{value:new THREE.Vector2(1,0)},windTime:{value:0}};
  material.userData.salemSeasonState=state;
  material.onBeforeCompile=function(shader,renderer){
    if(oldCompile)oldCompile.call(this,shader,renderer);
    shader.uniforms.salemSeason=state;shader.uniforms.salemLeafOut=state.leafOut;shader.uniforms.salemAutumn=state.autumn;
    shader.uniforms.salemWindStrength=state.wind;shader.uniforms.salemWindDir=state.windDir;shader.uniforms.salemWindTime=state.windTime;
    shader.vertexShader="#ifdef USE_INSTANCING\nattribute float salemInstanceFade; attribute float salemInstanceSeasonPhase; attribute float salemInstanceLeafOut; attribute float salemInstanceAutumn;\n#endif\nattribute float salemFoliage; varying float vSalemFoliage; varying vec3 vSalemLeafCoord; varying float vSalemTreeFade; varying float vSalemSeasonPhase; varying float vSalemLeafOut; varying float vSalemAutumn; varying float vSalemFrame; uniform float salemLeafOut; uniform float salemAutumn; uniform float salemWindStrength; uniform vec2 salemWindDir; uniform float salemWindTime;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vSalemFoliage=salemFoliage;vSalemLeafCoord=position;vSalemTreeFade=1.0;vSalemSeasonPhase=0.0;vSalemLeafOut=salemLeafOut;vSalemAutumn=salemAutumn;
      #ifdef USE_INSTANCING
        vSalemTreeFade=salemInstanceFade;vSalemSeasonPhase=salemInstanceSeasonPhase;vSalemLeafOut=salemInstanceLeafOut;vSalemAutumn=salemInstanceAutumn;
        vec4 salemCenter=modelMatrix*instanceMatrix*vec4(0.0,0.5,0.0,1.0);
      #else
        vec4 salemCenter=modelMatrix*vec4(0.0,0.5,0.0,1.0);
      #endif
      vec3 salemViewDir=normalize(cameraPosition-salemCenter.xyz);
      float salemAzimuth=atan(salemViewDir.x,salemViewDir.z);
      vSalemFrame=mod(floor((salemAzimuth+6.2831853)*1.2732395+0.5),8.0);
      float salemWindWave=sin(salemWindTime*0.9+salemAzimuth+position.y*3.0+vSalemSeasonPhase*6.2831);
      float salemBillboardC=cos(salemAzimuth),salemBillboardS=sin(salemAzimuth);
      transformed.x=position.x*salemBillboardC+position.z*salemBillboardS;
      transformed.z=-position.x*salemBillboardS+position.z*salemBillboardC;`);
    shader.vertexShader=shader.vertexShader.replace("transformed.z=-position.x*salemBillboardS+position.z*salemBillboardC;",`transformed.z=-position.x*salemBillboardS+position.z*salemBillboardC;
      transformed.x+=salemWindDir.x*salemWindStrength*salemWindWave*0.012;
      transformed.z+=salemWindDir.y*salemWindStrength*salemWindWave*0.012;`);
    shader.vertexShader=shader.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
      float salemFrameCol=mod(vSalemFrame,4.0),salemFrameRow=floor(vSalemFrame/4.0);
      vMapUv=vec2(salemFrameCol*0.25+0.00195,salemFrameRow*0.5+0.0039)+uv*vec2(0.25-0.0039,0.5-0.0078);`);
    shader.fragmentShader="varying float vSalemFoliage; varying vec3 vSalemLeafCoord; varying float vSalemTreeFade; varying float vSalemSeasonPhase; varying float vSalemLeafOut; varying float vSalemAutumn; varying float vSalemFrame;\n"+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float salemPixelNoise=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233))+vSalemSeasonPhase*91.7)*43758.5453);
      if(vSalemTreeFade<0.999&&salemPixelNoise>vSalemTreeFade)discard;
      float salemLeafNoise=fract(sin(dot(floor(vSalemLeafCoord*30.0)+vec3(vSalemSeasonPhase*13.0),vec3(12.9898,78.233,37.719)))*43758.5453);
      if(salemLeafNoise>vSalemLeafOut)discard;
      diffuseColor.rgb*=mix(vec3(1.0),vec3(1.12,0.71,0.35),clamp(vSalemAutumn,0.0,1.0));`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        float salemFarScatter=max(0.0,(dot(normal,directionalLights[0].direction)+0.42)/1.42)*0.08;
        reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*salemFarScatter;
      #endif`);
  };
  material.customProgramCacheKey=()=>(oldKey?oldKey():"")+":salem-tree-impostor-v8-billboard8-season";
  material.userData.salemTreeImpostorV8=true;material.needsUpdate=true;
}

export class TreeRenderer {
  constructor({scene,sky,tier="high",H=()=>0,workerCount=2}={}) {
    if(!scene)throw new Error("TreeRenderer requires the active THREE.Scene.");
    this.scene=scene;this.sky=sky;this.H=H;this.tier=normalizedTier(tier);this.config=TREE_TIERS[this.tier];
    this.root=new THREE.Group();this.root.name="salem-tree-renderer-v8";scene.add(this.root);
    this.materials=createTreeMaterialsV7(sky,8);
    this.impostorMaterials=new Map();this.cells=new Map();this.records=new Map();this.prototypeCache=new Map();
    this.farBranches=new Map();this.batches=[];this.dirty=true;this.disposed=false;this.frame=0;this.clock=0;
    this.lastCamera=null;this.cameraDirty=true;this.lastBuildFrame=0;this._nextWorkerId=1;this._workerPending=new Map();this._workers=[];
    this._createWorkers(workerCount);this._setWorkerCacheLimit();this._setCoverageMode();
  }

  _createWorkers(requested) {
    if(typeof Worker==="undefined")return;
    const count=clamp(Math.floor(requested)||1,1,3);
    for(let i=0;i<count;i++){
      try{
        const worker=new Worker(new URL("./tree-worker.js",import.meta.url),{type:"module",name:`salem-tree-v8-${i}`});
        const slot={worker,busy:0};
        worker.addEventListener("message",event=>{
          const message=event.data||{},pending=this._workerPending.get(message.id);
          if(!pending)return;
          this._workerPending.delete(message.id);slot.busy=Math.max(0,slot.busy-1);
          if(message.type==="built")pending.resolve(unpackPrototype(message.result,pending.profile,pending.variantIndex));
          else pending.reject(new Error(message.message||"Tree worker failed"));
          this._drainWorkers();
        });
        worker.addEventListener("error",event=>{
          for(const [id,pending] of this._workerPending){this._workerPending.delete(id);pending.reject(event.error||new Error(event.message||"Tree worker error"));}
          slot.busy=0;
        });
        this._workers.push(slot);
      }catch{this._workers.length=0;break;}
    }
  }

  _drainWorkers() {
    if(!this._workerQueue?.length)return;
    this._workerQueue.sort((a,b)=>a.level==="hero"?-1:b.level==="hero"?1:0);
    for(const slot of this._workers){
      if(slot.busy>=1||!this._workerQueue.length)continue;
      const job=this._workerQueue.shift();slot.busy++;
      try{slot.worker.postMessage({type:"build",id:job.id,profile:job.profile,variantIndex:job.variantIndex,level:job.level});}
      catch(error){slot.busy=0;this._workerPending.delete(job.id);job.reject(error);}
    }
  }

  _workerBuild(profile,variantIndex,level) {
    if(!this._workers.length)return Promise.reject(new Error("No module worker available"));
    const id=this._nextWorkerId++;
    return new Promise((resolve,reject)=>{
      this._workerPending.set(id,{resolve,reject,profile,variantIndex});
      (this._workerQueue ||= []).push({id,profile,variantIndex,level,reject});
      this._drainWorkers();
    });
  }

  _setWorkerCacheLimit() {
    for(const slot of this._workers)slot.worker.postMessage({type:"cache-limit",limit:this.config.workerCacheEntries});
  }

  _prototypeKey(profile,level) { return `${profile.architecture}/${profile.leafFamily}/${profile.variantIndex||0}/${level}`; }
  _ensurePrototype(profile,level) {
    if(!profile||!level)return Promise.resolve(null);
    const key=this._prototypeKey(profile,level);const cached=this.prototypeCache.get(key);
    if(cached){this.prototypeCache.delete(key);this.prototypeCache.set(key,cached);return Promise.resolve(cached);}
    if(this.prototypePromises?.has(key))return this.prototypePromises.get(key);
    (this.prototypePromises ||= new Map());
    const variantIndex=profile.variantIndex||0;
    let task=this._workerBuild(profile,variantIndex,level).catch(()=>{
      // Development browser fallback. Production desktop staging should have workers.
      return import("./tree-detail-v7.js").then(m=>m.buildTreePrototypeV7(profile,variantIndex,level));
    }).then(prototype=>{
      if(!prototype)throw new Error(`Could not build ${key}`);
      if(this.disposed){for(const g of [prototype.branches,prototype.foliage,prototype.impostor])g?.dispose();return null;}
      this.prototypeCache.set(key,prototype);this.dirty=true;this._rebuildBatches();
      return prototype;
    }).finally(()=>this.prototypePromises.delete(key));
    this.prototypePromises.set(key,task);return task;
  }

  _getImpostorMaterial(key) {
    if(this.impostorMaterials.has(key))return this.impostorMaterials.get(key);
    const material=new THREE.MeshStandardMaterial({map:loadTreeImpostorTextureV7(key),vertexColors:true,roughness:.92,metalness:0,side:THREE.DoubleSide,alphaTest:.24,transparent:false});
    if(this.sky?.register)this.sky.register(material,.45,.05,"foliage");
    installImpostorShader(material);
    this.impostorMaterials.set(key,material);return material;
  }

  _recordMatrix(record,level) {
    const position=worldPosition(record,record.terrain||this.H),height=record.height,radius=record.radius;
    if(level==="far"){
      const v=record.profile.variant||TREE_MODEL_VARIANTS_V7[record.profile.variantIndex||0];
      return new THREE.Matrix4().compose(position,new THREE.Quaternion(),new THREE.Vector3(radius*(v?.width||1),height*(v?.height||1),radius*(v?.width||1)));
    }
    return this._matrixFor(record,position);
  }
  _matrixFor(record,position) {
    const profile=record.profile,variant=profile.variant||TREE_MODEL_VARIANTS_V7[profile.variantIndex||0];
    const rng=seeded(String(record.id)+"|tree-yaw-v8"),yaw=rng()*Math.PI*2;
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw);
    const w=record.radius*(variant?.width||1),h=record.height*(variant?.height||1);
    const offsetX=(variant?.offsetX||0)*w,offsetZ=(variant?.offsetZ||0)*w,c=Math.cos(yaw),s=Math.sin(yaw);
    const p=position.clone();p.x+=offsetX*c+offsetZ*s;p.z+=-offsetX*s+offsetZ*c;
    return new THREE.Matrix4().compose(p,q,new THREE.Vector3(w,h,w));
  }

  async addCell(cell,options={}) {
    if(this.disposed)throw new Error("TreeRenderer is disposed.");
    const trees=options.trees||cell?.trees||[];
    const id=String(options.key??(options.gx!=null?`${options.gx},${options.gy}`:cell?.id??`cell-${this.cells.size}`));
    this.removeCell(id);
    const created=[];
    for(let i=0;i<trees.length;i++){
      const source=trees[i];if(!Number.isFinite(Number(source.x))||!Number.isFinite(Number(source.z)))continue;
      if(insideBuilding(source,cell?.buildings))continue;
      const profile=resolveTreeAssetV7(source),height=estimateHeight(source,profile),radius=estimateRadius(height,profile);
      const rec={id:String(source.id??`${id}:${i}`),cellId:id,x:Number(source.x),z:Number(source.z),y:Number(source.y)||0,k:Number(source.k)||1,
        source,profile,height,radius,terrain:options.H||this.H,level:null,transition:null,initialized:false,seasonPhase:(hash32(String(source.id??`${id}:${i}`)+"|season-phase")%10000)/10000,
        tint:treeInstanceTintV7(profile),matrix:null};
      rec.matrix=this._matrixFor(rec,worldPosition(rec,rec.terrain));
      this.records.set(rec.id,rec);created.push(rec);
    }
    this.cells.set(id,created);this.dirty=true;
    if(this.lastCamera){this._selectLods(this.lastCamera,true);}
    else {for(const rec of created){rec.level="far";rec.initialized=true;this._ensurePrototype(rec.profile,"far");}}
    this._rebuildBatches();
    return {cellId:id,trees:created.length};
  }

  removeCell(cellOrId) {
    const id=String(typeof cellOrId==="object"?(cellOrId?.key??cellOrId?.id??""):cellOrId??"");
    const records=this.cells.get(id);if(!records)return false;
    for(const rec of records)this.records.delete(rec.id);
    this.cells.delete(id);this.dirty=true;this._rebuildBatches();return true;
  }

  _nextLevel(distance,current) {
    const cfg=this.config,hero=cfg.hero,near=cfg.near,mid=cfg.mid,far=cfg.far;
    if(!current){if(distance>far)return null;return hero!=null&&distance<=hero?"hero":distance<=near?"near":distance<=mid?"mid":"far";}
    const idx=LEVEL_ORDER.indexOf(current),threshold={hero,near,mid,far};
    let candidate=idx;
    if(idx>=0&&idx<LEVEL_ORDER.length-1&&threshold[current]!=null&&distance>threshold[current]*1.1)candidate++;
    else if(idx>0&&threshold[LEVEL_ORDER[idx-1]]!=null&&distance<threshold[LEVEL_ORDER[idx-1]]*.9)candidate--;
    else if(current==="far"&&distance>far*1.1)return null;
    if(candidate<0)return null;
    if(candidate>=LEVEL_ORDER.length)return null;
    return LEVEL_ORDER[candidate];
  }

  _selectLods(camera,force=false) {
    if(!camera)return;
    const pos=camera.position||camera;
    if(!Number.isFinite(pos.x)||!Number.isFinite(pos.z))return;
    if(!force&&this.lastCamera&&Math.hypot(pos.x-this.lastCamera.x,pos.z-this.lastCamera.z)<2)return;
    this.lastCamera={x:pos.x,z:pos.z};
    for(const rec of this.records.values()){
      const distance=Math.hypot(pos.x-rec.x,pos.z-rec.z),desired=this._nextLevel(distance,rec.level);
      if(!rec.initialized){rec.initialized=true;rec.level=desired;if(desired)this._ensurePrototype(rec.profile,desired);this.dirty=true;continue;}
      if(rec.transition){
        if(desired!==rec.transition.to&&this.clock-rec.transition.start>.25){
          const t=clamp((this.clock-rec.transition.start)/.5,0,1);rec.level=t<.5?rec.transition.from:rec.transition.to;rec.transition=null;
        }else continue;
      }
      if(desired===rec.level)continue;
      const from=rec.level,to=desired;
      if(to)this._ensurePrototype(rec.profile,to).then(proto=>{
        if(this.disposed||!proto||rec.transition||rec.level!==from)return;
        rec.transition={from,to,start:this.clock};this.dirty=true;this._rebuildBatches();
      });
      else {rec.transition={from,to:null,start:this.clock};this.dirty=true;}
    }
    this._trimPrototypeCache();
  }

  _trimPrototypeCache() {
    const active=new Set();
    for(const rec of this.records.values()){
      if(rec.level)active.add(this._prototypeKey(rec.profile,rec.level));
      if(rec.transition?.from)active.add(this._prototypeKey(rec.profile,rec.transition.from));
      if(rec.transition?.to)active.add(this._prototypeKey(rec.profile,rec.transition.to));
    }
    const bytes=proto=>[proto.branches,proto.foliage,proto.impostor].reduce((sum,g)=>{
      if(!g)return sum;
      let n=0;for(const a of Object.values(g.attributes))n+=a.array.byteLength;if(g.index)n+=g.index.array.byteLength;return sum+n;
    },0);
    const cap=this.config.cacheEntries,byteCap=this.config.cacheBytes;
    let total=[...this.prototypeCache.values()].reduce((sum,p)=>sum+bytes(p),0);
    for(const [key,proto] of this.prototypeCache){
      if(this.prototypeCache.size<=cap&&total<=byteCap)break;
      if(active.has(key))continue;
      this.prototypeCache.delete(key);total-=bytes(proto);for(const g of [proto.branches,proto.foliage,proto.impostor])g?.dispose();
    }
  }

  _entryGroups() {
    const groups=new Map();
    const put=(rec,level,fade,role)=>{
      if(!level)return;
      const key=this._prototypeKey(rec.profile,level),prototype=this.prototypeCache.get(key);
      if(!prototype)return;
      const groupKey=`${key}:${rec.profile.impostorKey||""}`;
      if(!groups.has(groupKey))groups.set(groupKey,{key,level,profile:rec.profile,prototype,entries:[]});
      groups.get(groupKey).entries.push({record:rec,fade,role});
    };
    for(const rec of this.records.values()){
      if(rec.transition){
        const t=clamp((this.clock-rec.transition.start)/.5,0,1);
        put(rec,rec.transition.from,1-t,"out");put(rec,rec.transition.to,t,"in");
      }else put(rec,rec.level,1,"steady");
    }
    return groups;
  }

  _makeInstanced(source,material,entries,which,profile,level) {
    if(!source||!entries.length)return null;
    const geometry=source.clone(),count=entries.length;
    const fades=new Float32Array(count),phases=new Float32Array(count),leafOuts=new Float32Array(count),autumns=new Float32Array(count);
    const mesh=new THREE.InstancedMesh(geometry,material,count);mesh.name=`tree-${level}-${which}-${profile.architecture}-${profile.leafFamily}`;
    const tint=new THREE.Color();
    for(let i=0;i<count;i++){
      const e=entries[i],rec=e.record;
      mesh.setMatrixAt(i,this._recordMatrix(rec,level));
      const rgb=which==="bark"?[...rec.tint.bark,1]:[...rec.tint.foliage,1];
      tint.setRGB(rgb[0],rgb[1],rgb[2],THREE.LinearSRGBColorSpace);mesh.setColorAt(i,tint);
      fades[i]=e.fade;phases[i]=rec.seasonPhase;
      const season=phenologyFor(rec.profile,this.sky?.cal?.doy||190);leafOuts[i]=season.leafOut;autumns[i]=season.autumn;
    }
    geometry.setAttribute("salemInstanceFade",new THREE.InstancedBufferAttribute(fades,1));
    geometry.setAttribute("salemInstanceSeasonPhase",new THREE.InstancedBufferAttribute(phases,1));
    geometry.setAttribute("salemInstanceLeafOut",new THREE.InstancedBufferAttribute(leafOuts,1));
    geometry.setAttribute("salemInstanceAutumn",new THREE.InstancedBufferAttribute(autumns,1));
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    mesh.castShadow=level==="hero"||level==="near";
    mesh.receiveShadow=level!=="far";
    mesh.computeBoundingSphere();
    mesh.userData.treeTriangles=source.userData?.triangleCount||0;
    mesh.userData.treeLevel=level;mesh.userData.treePrototypeKey=this._prototypeKey(profile,level);
    mesh.userData.treeFadeAttribute=geometry.getAttribute("salemInstanceFade");
    this.root.add(mesh);return {mesh,entries,which,level,source};
  }

  _rebuildBatches() {
    if(this.disposed)return;
    for(const batch of this.batches){this.root.remove(batch.mesh);batch.mesh.geometry.dispose();}
    this.batches.length=0;
    const groups=this._entryGroups();
    for(const group of groups.values()){
      const {prototype,profile,level,entries}=group;
      if(level==="far"){
        const material=this._getImpostorMaterial(profile.impostorKey||"broad-maple");
        const leaves=this._makeInstanced(prototype.impostor,material,entries,"leaf",profile,level);
        if(leaves)this.batches.push(leaves);
        const bkey=`${profile.architecture}/${profile.variantIndex||0}`;
        if(!this.farBranches.has(bkey))this.farBranches.set(bkey,buildFarBranchGeometry(profile,profile.variantIndex||0));
        const branches=this._makeInstanced(this.farBranches.get(bkey),this.materials.bark,entries,"bark",profile,level);
        if(branches)this.batches.push(branches);
      }else{
        const branches=this._makeInstanced(prototype.branches,this.materials.bark,entries,"bark",profile,level);
        const leaves=this._makeInstanced(prototype.foliage,this.materials.foliage[profile.leafFamily]||this.materials.foliage.oval,entries,"leaf",profile,level);
        if(branches)this.batches.push(branches);if(leaves)this.batches.push(leaves);
      }
    }
    this.dirty=false;this.lastBuildFrame=this.frame;
    this._trimPrototypeCache();
  }

  _setCoverageMode() {
    const enabled=this.tier==="ultra"||this.tier==="epic";
    for(const material of [this.materials?.bark,...Object.values(this.materials?.foliage||{}),...this.impostorMaterials.values()].filter(Boolean)){
      material.alphaToCoverage=enabled;material.needsUpdate=true;
    }
  }

  _updatePhenology(dt) {
    this.clock+=Math.max(0,Number(dt)||0);
    const cal=this.sky?.cal,doy=Number.isFinite(cal?.doy)?cal.doy:190;
    const wind=clamp(Number(this.sky?.cur?.wind)||0,0,1.5),angle=Number(this.sky?.cur?.windDir)||0;
    const seasonChanged=this.lastDoy!==doy;
    const dir=new THREE.Vector2(Math.sin(angle),Math.cos(angle));
    const all=[this.materials.bark,...Object.values(this.materials.foliage),...this.impostorMaterials.values()];
    for(const mat of all){
      const state=mat.userData.salemSeasonState;if(!state)continue;
      state.wind.value=wind;state.windDir.value.copy(dir);state.windTime.value=this.clock;
    }
    const citySeason=phenologyFor({commonName:"unidentified tree"},doy);
    for(const mat of [this.materials.bark,...Object.values(this.materials.foliage),...this.impostorMaterials.values()]){
      const s=mat.userData.salemSeasonState;if(!s)continue;
      s.leafOut.value=citySeason.leafOut;s.autumn.value=citySeason.autumn;
      setTreeSeasonV7(mat,citySeason.seasonValue);
    }
    // Instance data keeps neighboring species on different leaf-out, color and
    // leaf-drop curves while allowing their geometry to remain instanced together.
    if(seasonChanged){
      for(const batch of this.batches){
        const leaves=batch.mesh.geometry.getAttribute("salemInstanceLeafOut"),autumn=batch.mesh.geometry.getAttribute("salemInstanceAutumn");
        if(!leaves||!autumn)continue;
        for(let i=0;i<batch.entries.length;i++){
          const season=phenologyFor(batch.entries[i].record.profile,doy);leaves.setX(i,season.leafOut);autumn.setX(i,season.autumn);
        }
        leaves.needsUpdate=true;autumn.needsUpdate=true;
      }
      this.lastDoy=doy;
    }
  }

  _updateTransitionFade() {
    let completed=false;
    for(const rec of this.records.values()){
      if(rec.transition&&this.clock-rec.transition.start>=.5){rec.level=rec.transition.to;rec.transition=null;completed=true;}
    }
    if(completed)this.dirty=true;
    for(const batch of this.batches){
      const attr=batch.mesh.geometry.getAttribute("salemInstanceFade");if(!attr)continue;
      for(let i=0;i<batch.entries.length;i++){
        const entry=batch.entries[i],transition=entry.record.transition;
        let fade=1;
        if(transition){const t=clamp((this.clock-transition.start)/.5,0,1);fade=entry.role==="out"?1-t:entry.role==="in"?t:1;}
        attr.setX(i,fade);
      }
      attr.needsUpdate=true;
    }
  }

  update(dt=0,camera=null) {
    if(this.disposed)return this.stats();
    if(dt&&typeof dt==="object"){camera=dt;dt=0;}
    this.frame++;this._updatePhenology(dt);
    camera=camera||this.lastCamera;
    const pos=camera?.position||camera;
    const moved=!this.lastCamera||!pos||Math.hypot((pos.x||0)-this.lastCamera.x,(pos.z||0)-this.lastCamera.z)>=2;
    if(pos&&(moved||this.frame%4===0))this._selectLods(camera,moved);
    this._updateTransitionFade();
    if(this.dirty&&this.frame-this.lastBuildFrame>=2)this._rebuildBatches();
    return this.stats();
  }

  setTier(tier) {
    const camera=this.lastCamera;
    this.tier=normalizedTier(tier);this.config=TREE_TIERS[this.tier];this._setCoverageMode();
    this._setWorkerCacheLimit();
    for(const rec of this.records.values())rec.transition=null;
    this.lastCamera=null;if(camera)this._selectLods(camera,true);this.dirty=true;this._rebuildBatches();return this.tier;
  }

  stats() {
    let instances=0,triangles=0,batchGeometryBytes=0,instanceBufferBytes=0;
    for(const b of this.batches){
      instances+=b.mesh.count;triangles+=b.mesh.count*b.mesh.userData.treeTriangles;
      for(const a of Object.values(b.mesh.geometry.attributes))batchGeometryBytes+=a.array.byteLength;
      if(b.mesh.geometry.index)batchGeometryBytes+=b.mesh.geometry.index.array.byteLength;
      instanceBufferBytes+=b.mesh.instanceMatrix.array.byteLength;if(b.mesh.instanceColor)instanceBufferBytes+=b.mesh.instanceColor.array.byteLength;
    }
    const cache=[...this.prototypeCache.values()];let geometryBytes=0;
    for(const p of cache)for(const g of [p.branches,p.foliage,p.impostor])if(g){for(const a of Object.values(g.attributes))geometryBytes+=a.array.byteLength;if(g.index)geometryBytes+=g.index.array.byteLength;}
    return {tier:this.tier,budgets:{triangles:this.config.triangles,drawCalls:this.config.drawCalls,gpuMB:this.config.gpuMB},cells:this.cells.size,trees:this.records.size,instances,triangles,drawCalls:this.batches.length,
      prototypeEntries:this.prototypeCache.size,prototypeGeometryBytes:geometryBytes,batchGeometryBytes,instanceBufferBytes,
      geometryBufferBytesEstimate:batchGeometryBytes+instanceBufferBytes,mainThreadFallbackCache:treePrototypeCacheStatsV7(),workerCacheEntriesPerWorker:this.config.workerCacheEntries,
      seasonDOY:Number.isFinite(this.sky?.cal?.doy)?this.sky.cal.doy:null,workers:this._workers.length,
      hero:this.batches.filter(b=>b.level==="hero").reduce((n,b)=>n+b.mesh.count,0),near:this.batches.filter(b=>b.level==="near").reduce((n,b)=>n+b.mesh.count,0),
      mid:this.batches.filter(b=>b.level==="mid").reduce((n,b)=>n+b.mesh.count,0),far:this.batches.filter(b=>b.level==="far").reduce((n,b)=>n+b.mesh.count,0)};
  }

  dispose() {
    if(this.disposed)return;this.disposed=true;
    for(const batch of this.batches){this.root.remove(batch.mesh);batch.mesh.geometry.dispose();}
    this.batches.length=0;this.scene.remove(this.root);
    for(const p of this.prototypeCache.values())for(const g of [p.branches,p.foliage,p.impostor])g?.dispose();
    for(const g of this.farBranches.values())g.dispose();
    for(const slot of this._workers)slot.worker.terminate();
    for(const p of this._workerPending.values())p.reject(new Error("TreeRenderer disposed"));
    this._workers.length=0;this._workerPending.clear();this.prototypeCache.clear();this.farBranches.clear();this.records.clear();this.cells.clear();
    if(this.sky?.unregister)for(const m of this.impostorMaterials.values())this.sky.unregister(m);
    this.materials.dispose();for(const m of this.impostorMaterials.values())m.dispose();this.impostorMaterials.clear();
  }
}

export { TREE_SPECIES_CATALOG_V7 };
