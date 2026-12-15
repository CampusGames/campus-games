import * as T from 'three'
export const V=T.Vector3, PI=Math.PI, tau=2*PI
let seed=20260917
export const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const pick=a=>a[Math.floor(rnd()*a.length)]
const palette={}
export function tint(c,k=1){const v=typeof c==='string'?(palette[c]??=new T.Color('#'+c)):c;return k===1?v:v.clone().multiplyScalar(k)}
export const model=new T.Group(),obstacles=[],paths=[],footprints=[],batches=new Map(),mats={},decals=[]
let frame=[0,0,1,0],part='site'
export function section(name){part=name}
export function to(x,z){let [u,v,c,s]=frame;return [u+c*x-s*z,v+s*x+c*z]}
export function at(x,z,a,fn){
 let f=frame,[u,v]=to(x,z),b=Math.atan2(f[3],f[2])+a
 frame=[u,v,Math.cos(b),Math.sin(b)];fn();frame=f
}
export function span(a,b,fn){
 let dx=b[0]-a[0],dz=b[1]-a[1]
 at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dz,dx),()=>fn(Math.hypot(dx,dz)))
}
export function batch(k){
 let name=part+'|'+k,b=batches.get(name)
 if(!b){b={part,k,p:[],n:[],u:[],c:[],i:[]};batches.set(name,b)}
 return b
}
export function finish(){
 for(let [name,b] of batches){
  const g=new T.BufferGeometry()
  for(const [k,v,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.setIndex(b.i);g.computeBoundingSphere()
  const m=new T.Mesh(g,mats[b.k]);m.name=name;m.userData.group=b.part;m.userData.kind=b.k
  m.castShadow=!['rail','paint','shade','far','lit','pave','lawn','road','line','label','hill'].includes(b.k)
  m.receiveShadow=b.k!=='far'
  m.renderOrder=b.k==='rail'?3:b.k==='shade'?1:0
  model.add(m)
 }
 batches.clear();model.name='Zhongguancun Academy'
}
const quadUV=[0,0,1,0,1,1,0,1]
const tmp=new V(),tmp2=new V()
export function face(verts,color,key='solid',uv=quadUV,norm=null,ao=null){
 let b=batch(key),base=b.p.length/3,c=tint(color),[ox,oz,cs,sn]=frame
 if(verts.some(v=>v.some(n=>!Number.isFinite(n))))throw new Error("Invalid face in "+part+key+JSON.stringify(verts))
 if(!norm){
  const [a,d,e]=verts
  norm=tmp.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]).cross(tmp2.set(e[0]-a[0],e[1]-a[1],e[2]-a[2])).normalize().toArray()
 }
 for(let j=0;j<verts.length;j++){
  let [x,y,z]=verts[j],n=norm.length>3?norm.slice(j*3,j*3+3):norm,f=ao?ao[j]:1
  b.p.push(ox+cs*x-sn*z,y,oz+sn*x+cs*z)
  b.n.push(cs*n[0]-sn*n[2],n[1],sn*n[0]+cs*n[2])
  b.c.push(c.r*f,c.g*f,c.b*f);b.u.push(uv[j*2],uv[j*2+1])
 }
 b.i.push(base,base+1,base+2);if(verts.length===4)b.i.push(base,base+2,base+3)
}
const white='ffffff'
export function plane(x,y,z,w,h,c,k='solid',uv=quadUV,ao){
 face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],c,k,uv,[0,0,1],ao)
}
export function slab(x,y,z,w,d,c,k='solid',rep=0){
 face([[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]],c,k,rep?[0,0,w/rep,0,w/rep,d/rep,0,d/rep]:quadUV,[0,1,0])
}
export function box(x,y,z,w,h,d,c,k='solid',ao=.89){
 const l=x-w/2,r=x+w/2,s=z+d/2,n=z-d/2,t=y+h
 let a=[l,y,s],b=[r,y,s],e=[r,t,s],f=[l,t,s],A=[l,y,n],B=[r,y,n],E=[r,t,n],F=[l,t,n]
 let q=[ao,ao,1,1]
 face([a,b,e,f],c,k,quadUV,[0,0,1],q);face([B,A,F,E],c,k,quadUV,[0,0,-1],q)
 face([b,B,E,e],c,k,quadUV,[1,0,0],q);face([A,a,f,F],c,k,quadUV,[-1,0,0],q)
 face([f,e,E,F],c,k,quadUV,[0,1,0]);face([A,B,b,a],c,k,quadUV,[0,-1,0])
}
export function poly(pts,y,c,k='solid',h=0,repeat=6){
 const arr=pts.map(([x,z])=>new T.Vector2(x,z))
 for(let tri of T.ShapeUtils.triangulateShape(arr,[])){
  let [a,b,d]=tri.map(i=>pts[i]);if((b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0]))[b,d]=[d,b]
  face([a,b,d].map(([x,z])=>[x,y,z]),c,k,[a,b,d].flatMap(([x,z])=>[x/repeat,-z/repeat]),[0,1,0])
 }
 if(h)for(let i=0;i<pts.length;i++)span(pts[i],pts[(i+1)%pts.length],w=>{plane(0,y-h,0,w,h,c,'solid',undefined,[.5,.5,1,1]);at(0,0,PI,()=>plane(0,y-h,0,w,h,c,'solid'))})
}
export function pole(x,y,z,r,h,c,n=9,rt=r,k='solid'){
 for(let j=0;j<n;j++){
  let a=tau*j/n,b=tau*(j+1)/n,u=Math.sin(a),v=Math.cos(a),U=Math.sin(b),W=Math.cos(b)
  let p=[x+r*u,y,z+r*v],q=[x+r*U,y,z+r*W],t=[x+rt*U,y+h,z+rt*W],s=[x+rt*u,y+h,z+rt*v]
  face([p,q,t,s],c,k,quadUV,[u,0,v,U,0,W,U,0,W,u,0,v],[.74,.74,1,1])
  if(rt>0)face([s,t,[x,y+h,z]],c,k,quadUV,[0,1,0])
 }
}
export function beam(p,q,r,c,k='solid',end=r){
 let a=new V(...p),b=new V(...q),u=b.clone().sub(a).normalize()
 let n=u.clone().cross(Math.abs(u.y)>.98?new V(0,0,1):new V(0,1,0)).normalize(),m=u.clone().cross(n)
 let pts=[n,m,n.clone().negate(),m.clone().negate()].map(v=>[a.clone().addScaledVector(v,r).toArray(),b.clone().addScaledVector(v,end).toArray()])
 for(let i=0;i<4;i++){let j=(i+1)%4;face([pts[i][0],pts[j][0],pts[j][1],pts[i][1]],c,k)}
}
export function block(x,z,w,d,top,base=0,map=true){
 let [u,v]=to(x,z),o={x:u,z:v,c:frame[2],s:frame[3],w:w/2,d:d/2,top,base}
 obstacles.push(o)
 if(map)footprints.push([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map(p=>to(...p)))
}
export function path(x,z,w,d,y,end=y){
 let [u,v]=to(x,z);paths.push({x:u,z:v,c:frame[2],s:frame[3],w:w/2,d:d/2,y,end})
}
export function canvas(w,h,f,repeat=false){
 let im=document.createElement('canvas');im.width=w;im.height=h
 f(im.getContext('2d'),w,h)
 let t=new T.CanvasTexture(im);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function label(x,y,z,w,h,draw,px=1024,py=256){
 const k='decal'+decals.length;decals.push(k)
 const tex=canvas(px,py,draw)
 tex.anisotropy=8
 mats[k]=new T.MeshLambertMaterial({map:tex,alphaTest:.12,alphaToCoverage:true,side:T.DoubleSide,emissiveMap:tex,emissive:0x333333})
 plane(x,y,z,w,h,white,k)
}
export function text(ctx,str,x,y,size,color,font='Arial, "PingFang SC", sans-serif',weight=600,max=2400){
 ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y,max)
}

// Cut the actual apertures in all ground strata, including the landscape
// substrate. The ground query uses the same perimeter in walking.js.
export function groundPlate(x,z,w,d,y,color,kind,tile,holes=[]){
 const rect=[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]
 const loop=pts=>pts.map(([x,z])=>new T.Vector2(x,z))
 const vertices=rect.concat(...holes)
 for(const ids of T.ShapeUtils.triangulateShape(loop(rect),holes.map(loop))){
  let [a,b,c]=ids.map(i=>vertices[i])
  if((b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1]))[b,c]=[c,b]
  const tri=[a,b,c]
  face(tri.map(([x,z])=>[x,y,z]),color,kind,tri.flatMap(([x,z])=>[x/tile,-z/tile]),[0,1,0])
 }
}
