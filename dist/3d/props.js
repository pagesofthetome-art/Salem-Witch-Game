// Procedural Salem sidewalk clutter. Positions derive from mapped road geometry;
// proportions/material colours are estimates guided by the cited street captures.
// One merged vertex-colour mesh per downtown cell keeps the phone draw-call budget fixed.
import * as THREE from "three";

const CELL = 256;
const GLYPHS = {
  A:"010/101/111/101/101",B:"110/101/110/101/110",C:"011/100/100/100/011",D:"110/101/101/101/110",
  E:"111/100/110/100/111",F:"111/100/110/100/100",G:"011/100/101/101/011",H:"101/101/111/101/101",
  I:"111/010/010/010/111",J:"001/001/001/101/010",K:"101/101/110/101/101",L:"100/100/100/100/111",
  M:"101/111/111/101/101",N:"101/111/111/111/101",O:"010/101/101/101/010",P:"110/101/110/100/100",
  Q:"010/101/101/111/011",R:"110/101/110/101/101",S:"011/100/010/001/110",T:"111/010/010/010/010",
  U:"101/101/101/101/111",V:"101/101/101/101/010",W:"101/101/111/111/101",Y:"101/101/010/010/010",
  X:"101/101/010/101/101",Z:"111/001/010/100/111", " ":"000/000/000/000/000", "-":"000/000/111/000/000"
};
const COLORS = {
  iron: 0x343432, ironEdge: 0x4b4941, hydrant: 0x793d31, hydrantCap: 0x6d714f,
  green: 0x354b3d, lettering: 0xc7c4b5, meter: 0x50504a, metal: 0x5d594c,
  grate: 0x44453f, grateLine: 0x77766d, wood: 0x665441
};

function hash32(value) {
  let h = 2166136261;
  for (const c of String(value)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h += h << 13; h ^= h >>> 7; h += h << 3; h ^= h >>> 17; h += h << 5;
  return h >>> 0;
}
function random(seed) {
  let s = seed || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
function linear(hex) {
  if (linear.cache.has(hex)) return linear.cache.get(hex);
  const c = new THREE.Color(hex);
  const value = [c.r, c.g, c.b]; linear.cache.set(hex, value); return value;
}
linear.cache = new Map();
function geometryWriter() {
  const p = [], c = [];
  const tri = (a, b, d, color) => {
    const tint = linear(color);
    for (const v of [a, b, d]) { p.push(v[0], v[1], v[2]); c.push(tint[0], tint[1], tint[2]); }
  };
  const quad = (a, b, d, e, color) => { tri(a, b, d, color); tri(a, d, e, color); };
  const box = (cx, cy, cz, w, h, d, color, yaw = 0) => {
    const co = Math.cos(yaw), si = Math.sin(yaw);
    const pt = (x, y, z) => [cx + x * co + z * si, cy + y, cz - x * si + z * co];
    const x = w / 2, y = h / 2, z = d / 2;
    const v = [pt(-x,-y,-z),pt(x,-y,-z),pt(x,y,-z),pt(-x,y,-z),pt(-x,-y,z),pt(x,-y,z),pt(x,y,z),pt(-x,y,z)];
    quad(v[0],v[3],v[2],v[1],color); quad(v[4],v[5],v[6],v[7],color);
    quad(v[0],v[4],v[7],v[3],color); quad(v[1],v[2],v[6],v[5],color);
    quad(v[0],v[1],v[5],v[4],color); quad(v[3],v[7],v[6],v[2],color);
  };
  const cylinder = (x, y, z, radius, height, color, sides = 7) => {
    const base = [], top = [];
    for (let i = 0; i < sides; i++) {
      const a = i / sides * Math.PI * 2;
      base.push([x + Math.cos(a) * radius, y, z + Math.sin(a) * radius]);
      top.push([x + Math.cos(a) * radius, y + height, z + Math.sin(a) * radius]);
    }
    const center0 = [x,y,z], center1 = [x,y+height,z];
    for (let i=0;i<sides;i++) { const j=(i+1)%sides; quad(base[i],top[i],top[j],base[j],color); tri(center0,base[i],base[j],color); tri(center1,top[j],top[i],color); }
  };
  const circlePlate = (x, y, z, radius, color, sides=10) => {
    const center=[x,y,z], ring=[];
    for(let i=0;i<sides;i++){const a=i/sides*Math.PI*2;ring.push([x+Math.cos(a)*radius,y,z+Math.sin(a)*radius]);}
    for(let i=0;i<sides;i++)tri(center,ring[(i+1)%sides],ring[i],color);
  };
  return { p, c, tri, quad, box, cylinder, circlePlate };
}
function project(point, a, b) {
  const dx=b[0]-a[0], dz=b[1]-a[1], l2=dx*dx+dz*dz||1;
  const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/l2));
  return { x:a[0]+dx*t,z:a[1]+dz*t,dx,dz,t,d:Math.hypot(point[0]-a[0]-dx*t,point[1]-a[1]-dz*t),length:Math.sqrt(l2) };
}
function nearestRoad(x,z,roads) {
  let best=null;
  for(const road of roads||[]) for(let i=0;i+1<(road.pts||[]).length;i++) {
    const q=project([x,z],road.pts[i],road.pts[i+1]);
    if(!best||q.d<best.d) best={...q,road,index:i};
  }
  return best;
}
function sideCandidate(road, q, side, back=0, offsetExtra=0.47) {
  const len=q.length||1, tx=q.dx/len,tz=q.dz/len;
  const width=road.width/2, sidewalk=side>0?road.sideR:road.sideL;
  const offset=width+Math.max(0.35,Math.min(sidewalk-0.35,offsetExtra));
  return {x:q.x-tz*offset*side-tx*back,z:q.z+tx*offset*side-tz*back,tx,tz,sidewalk,offset};
}
function sidewalkBandContains(x,z,roads,margin=0.26) {
  for(const road of roads||[]) for(let i=0;i+1<(road.pts||[]).length;i++) {
    const q=project([x,z],road.pts[i],road.pts[i+1]);
    const side=((-q.dz)*(x-q.x)+q.dx*(z-q.z))>0?road.sideR:road.sideL;
    const edge=road.width/2;
    if(side>0&&q.d>=edge+margin&&q.d<=edge+side-margin)return true;
  }
  return false;
}
function awayFromDoors(x,z,colliders,clearance=1.2) {
  for(const c of colliders||[]) {
    const b=c.box;
    if(x>b[0]-clearance&&x<b[2]+clearance&&z>b[1]-clearance&&z<b[3]+clearance)return false;
  }
  return true;
}
function insideCell(x,z,gx,gy) {
  return x>=gx*CELL-CELL/2+1&&x<=gx*CELL+CELL/2-1&&z>=gy*CELL-CELL/2+1&&z<=gy*CELL+CELL/2-1;
}
function pointAtDistance(road,distance) {
  let run=0;
  for(let i=0;i+1<(road.pts||[]).length;i++) {
    const a=road.pts[i],b=road.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    if(l<1e-4)continue;
    if(run+l>=distance){const t=(distance-run)/l;return {x:a[0]+dx*t,z:a[1]+dz*t,dx,dz,length:l};}
    run+=l;
  }
  return null;
}
function roadLength(road) {
  let total=0;for(let i=0;i+1<(road.pts||[]).length;i++)total+=Math.hypot(road.pts[i+1][0]-road.pts[i][0],road.pts[i+1][1]-road.pts[i][1]);return total;
}
function roundedName(name) {
  return String(name||"").trim().toUpperCase().replace(/\b(STREET|ST)\.?\b/g,"ST").replace(/\b(AVENUE|AVE)\.?\b/g,"AVE").replace(/[^A-Z -]/g,"").slice(0,12);
}

export function buildProps(group, cell, ctx) {
  const {H,index,quality,colliders,posts}=ctx;
  const gx=ctx.gx||0,gy=ctx.gy||0,roads=cell.roads||[];
  // Dense downtown-only kit: 25 cells on High/Medium and five on Low, one batched draw each.
  const local=quality==="low"?Math.abs(gx)+Math.abs(gy)<=1:Math.abs(gx)<=2&&Math.abs(gy)<=2;
  if(!local||!roads.length)return [];
  const mesh=geometryWriter(),occupied=[];
  const collidersOut=[];
  const surfaceY=(x,z)=>H(x,z)+(index.at(x,z)===2?0.24:0.38);
  function canPlace(x,z,radius=0.18,gap=1.3) {
    if(!insideCell(x,z,gx,gy)||index.at(x,z)!==1||!sidewalkBandContains(x,z,roads,0.27)||!awayFromDoors(x,z,colliders,1.2+radius))return false;
    if(occupied.some(p=>Math.hypot(x-p.x,z-p.z)<Math.max(gap,p.gap||0)))return false;
    return true;
  }
  function addPost(x,z,type,build,gap=1.4) {
    const footprint=type==="hydrant"?0.28:type==="street-sign"?0.62:type==="meter"?0.2:0.15;
    if(!canPlace(x,z,footprint,gap))return false;
    const y=surfaceY(x,z);build(x,z,y);posts.push([x,z]);occupied.push({x,z,gap});return true;
  }
  function addHydrant(x,z,seed) {
    return addPost(x,z,"hydrant",(x,z,y)=>{
      mesh.cylinder(x,y,z,0.14,0.06,COLORS.hydrant,6);
      mesh.cylinder(x,y+0.06,z,0.12,0.47,COLORS.hydrant,6);
      mesh.cylinder(x,y+0.53,z,0.15,0.07,COLORS.hydrantCap,6);
      mesh.box(x,y+0.34,z-0.19,0.28,0.13,0.16,COLORS.hydrant,hash32(seed)%2?0:Math.PI/2);
    },2.4);
  }
  function addMeter(x,z,yaw) {
    return addPost(x,z,"meter",(x,z,y)=>{
      mesh.cylinder(x,y,z,0.035,1.15,COLORS.iron,6);
      mesh.box(x,y+0.99,z-0.015,0.18,0.35,0.12,COLORS.meter,yaw);
      mesh.box(x,y+1.19,z-0.083,0.10,0.10,0.012,COLORS.lettering,yaw);
    },1.9);
  }
  function addBollard(x,z) {
    return addPost(x,z,"bollard",(x,z,y)=>{
      mesh.cylinder(x,y,z,0.10,0.67,COLORS.iron,7);
      mesh.circlePlate(x,y+0.67,z,0.085,COLORS.ironEdge,7);
    },1.25);
  }
  function addSign(x,z,tx,tz,name) {
    const label=roundedName(name);
    if(!label)return false;
    const yaw=Math.atan2(-tz,tx);
    return addPost(x,z,"street-sign",(x,z,y)=>{
      mesh.cylinder(x,y,z,0.045,2.75,COLORS.iron,6);
      mesh.box(x,y+2.48,z,1.18,0.26,0.095,COLORS.green,yaw);
      const size=Math.min(0.034,0.80/(Math.max(label.length,1)*4));
      const step=size*4, total=step*label.length, start=-total/2;
      const co=Math.cos(yaw),si=Math.sin(yaw),baseY=y+2.48-size*2.5,front=-0.051;
      for(let i=0;i<label.length;i++) {
        const glyph=(GLYPHS[label[i]]||GLYPHS[" "]).split("/");
        for(let row=0;row<5;row++)for(let col=0;col<3;col++)if(glyph[row][col]==="1") {
          const lx=start+i*step+col*size, ly=baseY+(2-row)*size;
          const point=(xx,yy)=>[x+xx*co+front*si,yy,z-xx*si+front*co];
          const a=point(lx,ly),b=point(lx+size*0.76,ly),c=point(lx+size*0.76,ly+size*0.76),d=point(lx,ly+size*0.76);
          mesh.quad(d,c,b,a,COLORS.lettering);
        }
      }
    },1.6);
  }
  function addGrate(x,z,yaw) {
    if(!insideCell(x,z,gx,gy)||index.at(x,z)!==2)return;
    const q=nearestRoad(x,z,roads);if(!q||q.d>q.road.width*0.5-0.5)return;
    const y=H(x,z)+0.246;
    mesh.box(x,y,z,0.62,0.014,0.46,COLORS.grate,yaw);
    for(let i=-1;i<=1;i++)mesh.box(x+i*0.13*Math.cos(yaw),y+0.008,z-i*0.13*Math.sin(yaw),0.018,0.006,0.37,COLORS.grateLine,yaw);
  }
  // Hydrants use the manager's rule-based 90–120 m interval, alternate sidewalk sides,
  // and keep doorways clear. Their exact positions are estimates until a local capture confirms them.
  for(const road of roads) {
    if(Math.max(road.sideL||0,road.sideR||0)<1.0)continue;
    const total=roadLength(road);if(total<28)continue;
    const seed=hash32(`${road.id}|${gx},${gy}`),r=random(seed);
    let d=20+r()*14,side=(seed&1)?1:-1;
    while(d<total-12) {
      const q=pointAtDistance(road,d);if(!q)break;
      const sw=side>0?road.sideR:road.sideL;
      if(sw>0.95) {
        const c=sideCandidate(road,q,side,4,Math.min(0.62,sw*0.5));
        addHydrant(c.x,c.z,`${road.id}|hydrant|${Math.round(d)}`);
      }
      d+=92+r()*22;side*=-1;
    }
  }
  // Parking meters and the few observed bollards are restricted to named Essex Street segments.
  // Capture evidence: Essex St 281 (Drive ID 1LlEYXb8I_LiXL6ZvVs66D1hk--zfZSb9), high confidence,
  // for meters and a dark curbside bollard; Essex St 283 (1zrHA794qfB5qbUA5RMKeZAjsyzOveOQG),
  // high confidence, for a short bollard cluster and yellow curbside meter; Barton Square 99
  // (1m7ojGnKLEaEQZAS4FRHtPbH8eGVmlNzK), high confidence, for a green street-name blade.
  // Placement follows GIS; street names come from road data.
  for(const road of roads) if(/essex/i.test(road.name||"")) {
    const total=roadLength(road);if(total<15)continue;
    const seed=hash32(`${road.id}|essex-furniture`),r=random(seed),side=(seed&1)?1:-1;
    for(let d=18+r()*8;d<total-5;d+=22) {
      const q=pointAtDistance(road,d);if(!q)break;
      const c=sideCandidate(road,q,side,2.6,0.55);
      addMeter(c.x,c.z,Math.atan2(-c.tz,c.tx));
    }
    // Short three-post runs model the observed Essex curbside edge; they are placed once per
    // mapped road piece, with a wide gap between clusters rather than continuous fencing.
    if(total>32) {
      const d=Math.min(total-10,14+r()*7),q=pointAtDistance(road,d);
      if(q)for(const back of [-4,0,4]) {
        const sw=side>0?road.sideR:road.sideL;
        const b=sideCandidate(road,q,side,back,Math.max(0.38,Math.min(0.9,sw-0.35)));
        addBollard(b.x,b.z);
      }
    }
  }
  // Sign blades are set at GIS road endpoints that join another mapped road line (T/corner nodes).
  // Exact furniture corner selection is estimated from road geometry, then checked against sidewalk
  // coverage, building buffers, and the in-cell boundary. Street lettering is generated geometry.
  const signsSeen=new Set();let signCount=0;
  for(const road of roads) {
    if(!road.name||!road.pts?.length)continue;
    for(const atStart of [true,false]) {
      if(signCount>=8)break;
      const point=atStart?road.pts[0]:road.pts[road.pts.length-1];
      let connected=false;
      for(const other of roads) {
        if(other===road)continue;
        for(let i=0;i+1<(other.pts||[]).length;i++)if(project(point,other.pts[i],other.pts[i+1]).d<2.5){connected=true;break;}
        if(connected)break;
      }
      if(!connected)continue;
      const key=`${Math.round(point[0]/3)},${Math.round(point[1]/3)}|${road.name}`;
      if(signsSeen.has(key))continue;signsSeen.add(key);
      const near=nearestRoad(point[0],point[1],roads);if(!near)continue;
      const forward=atStart?1:-1, len=Math.hypot(near.dx,near.dz)||1,tx=near.dx/len*forward,tz=near.dz/len*forward;
      const center={x:point[0]+tx*1.6,z:point[1]+tz*1.6,dx:near.dx,dz:near.dz,length:near.length};
      for(const side of [-1,1]) {
        const c=sideCandidate(near.road,center,side,0,0.5);
        if(addSign(c.x,c.z,tx,tz,road.name)){signCount++;break;}
      }
    }
  }
  // Flush utility covers live at road grade and add no collision. No non-flat prop is ever placed in
  // a carriageway. These rare storm grates are spaced away from GIS crosswalk candidates only by the
  // mid-block sampling rule; crosswalk exclusions remain approximate in this round.
  for(const road of roads) {
    const total=roadLength(road);if(total<70)continue;
    const seed=hash32(`${road.id}|storm-grates`),r=random(seed);
    for(let d=58+r()*35;d<total-16;d+=190) {
      const q=pointAtDistance(road,d);if(!q)break;
      const yaw=Math.atan2(-q.dz,q.dx);addGrate(q.x,q.z,yaw);
    }
  }
  if(mesh.p.length) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(mesh.p,3));
    geometry.setAttribute("color",new THREE.Float32BufferAttribute(mesh.c,3));
    geometry.computeVertexNormals();
    const object=new THREE.Mesh(geometry,ctx.mats.trees);
    object.name="salem-street-props-batched";object.castShadow=true;object.receiveShadow=true;
    object.userData.streetPropTriangleCount=mesh.p.length/9;
    group.add(object);
  }
  return collidersOut;
}
