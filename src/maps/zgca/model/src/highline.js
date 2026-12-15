import {teaCut,clearCourt,onSite,lift} from './teaDeck.js'
import {isTeaStair,teaStair} from './teaStair.js'
import {floorY,inBasement} from './courtPlan.js'
import {isGardenStair,atRearDoor,grandStair} from './grandStair.js'
import {onRoad} from './streetGrid.js'
import {roads} from './approach.js'
import * as T from 'three'
import {at,box,beam,plane,face,block,path,section,canvas,mats,obstacles,span} from './geometry.js'
// Survey control points from the site modules. Assemble the entire trunk
// before sweeping the deck, so crossing a district boundary has no seam.
const edges=[]
export const promenade=[],flights=[]
export const collectDeck=(a,b,w,y,track)=>edges.push({a,b,w,y,track})
export const collectFlight=(a,b,w,y,h)=>flights.push({a,b,w,y,h})
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const lerp=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
const unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function chains(list){
 const result=[]
 while(list.length){
  const {a,b,w,y,track}=list.shift(),pts=[a,b]
  for(let end of [0,1]){
   pts.reverse()
   while(true){
    let p=pts.at(-1),j=list.findIndex(e=>Math.min(dist(e.a,p),dist(e.b,p))<.025)
    if(j===-1)break
    const e=list.splice(j,1)[0]
    pts.push(dist(p,e.a)<.025?e.b:e.a)
   }
  }
  if(track&&pts[0][0]>pts.at(-1)[0])pts.reverse()
  result.push({pts,w,y,track})
 }
 return result
}
// Tangential quadratic fillets replace the polyline corners. Both edges of
// each section are offset along the same normal, including through a bend.
function sample(line){
 const {pts,track}=line,out=[]
 const stair=flights.find(f=>dist(f.b,pts.at(-1))<.025)
 let length=0
 function point(p,t){
  if(out.length){
   let d=dist(p,out.at(-1).p)
   if(d<.0001)return
   length+=d
  }
  out.push({p,t,n:[-t[1],t[0]],s:length})
 }
 let last=pts[0]
 function straight(to){
  let d=dist(last,to),n=Math.ceil(d/3.2)
  if(d<.0001)return
  const u=unit(last,to)
  if(!out.length)point(last,u)
  for(let k=1;k<=n;k++)point(lerp(last,to,k/n),u)
  last=to
 }
 for(let j=1;j<pts.length-1;j++){
  const a=pts[j-1],p=pts[j],b=pts[j+1],u=unit(a,p),v=unit(p,b)
  // At the south landing the two old corner fillets left a wedge beside
  // the top tread. End the turn normal to the entire stair cross-section.
  if(stair&&j===pts.length-3){
   const end=stair.b,t=unit(end,stair.a),det=u[0]*t[1]-u[1]*t[0]
   if(Math.abs(det)>.1&&dist(t,unit(b,end))>.01){
    const d=((end[0]-p[0])*t[1]-(end[1]-p[1])*t[0])/det
    const corner=[p[0]+d*u[0],p[1]+d*u[1]]
    const l=lerp(p,corner,.55),r=lerp(end,corner,.55)
    straight(p)
    for(let i=1;i<=48;i++){
     const f=i/48,mid=lerp(l,r,f)
     const A=lerp(lerp(p,l,f),mid,f),B=lerp(mid,lerp(r,end,f),f)
     point(lerp(A,B,f),unit(A,B))
    }
    last=end
    break
   }
  }
  const angle=Math.acos(clamp(u[0]*v[0]+u[1]*v[1],-1,1))
  if(angle<.001){straight(p);continue}
  const r=track?31:12
  const d=Math.min(r*Math.tan(angle/2),dist(a,p)*.487,dist(p,b)*.487)
  const left=lerp(p,a,d/dist(a,p)),right=lerp(p,b,d/dist(p,b))
  straight(left)
  const n=Math.max(4,Math.ceil(angle/.048),Math.ceil(2*d/.98))
  for(let i=1;i<=n;i++){
   const f=i/n,A=lerp(left,p,f),B=lerp(p,right,f)
   point(lerp(A,B,f),unit(A,B))
  }
  last=right
 }
 straight(pts.at(-1))
 line.len=length;line.rows=out
}
function pos(row,h,off=0){
 return [row.p[0]+off*row.n[0],h,row.p[1]+off*row.n[1]]
}
function query(line,s){
 s=clamp(s,0,line.len)
 const rows=line.rows
 let a=0,b=rows.length-1
 while(b-a>1){let k=(a+b)>>1;if(rows[k].s<s)a=k;else b=k}
 const A=rows[a],B=rows[b],f=(s-A.s)/(B.s-A.s)
 const v=lerp(A.t,B.t,f),t=unit([0,0],v)
 return {p:lerp(A.p,B.p,f),s,t,n:[-t[1],t[0]]}
}
export function deckView(f){
 if(!promenade.length)return
 const line=promenade[0],d=clamp(f,0,1)*(line.len+23)
 if(d>=line.len-5){
  const r=line.rows.at(-1)
  const q=pos(r,line.y+1.68,-.7),k=d-line.len
  const p=[q[0]+k*r.t[0],q[1],q[2]+k*r.t[1]]
  return [p,[p[0]+r.t[0]*11,10.8+Math.max(0,k+5)*.057,p[2]+r.t[1]*11]]
 }
 const A=query(line,d),B=query(line,d+11),C=query(line,d+4)
 const p=pos(A,line.y+1.68,-.7),b=pos(B,line.y+1.48,-.7)
 if(line.len-d<11){b[0]+=C.t[0]*(d+11-line.len);b[2]+=C.t[1]*(d+11-line.len)}
 return [p,b]
}
function customMaterials(){
 let state=31825
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const texture=(w,h,fn)=>canvas(w,h,(c,W,H)=>{
  fn(c,W,H)
  const im=c.getImageData(0,0,W,H),v=im.data
  for(let k=0;k<v.length;k+=4){
   const b=(rand()+rand()+rand()-1.5)*24
   for(let j=0;j<3;j++)v[k+j]+=b
  }
  c.putImageData(im,0,0)
 },true)
 const track=texture(1024,512,(c,w,h)=>{
  c.fillStyle='#e18b46';c.fillRect(0,0,w,h)
  for(let i of [0,251,502]){c.fillStyle='#fff9e5';c.fillRect(0,i,w,10)}
 })
 const boards=texture(1024,1024,(c,w,h)=>{
  for(let j=0;j<32;j++){
   const a=Math.floor(114+rand()*17)
   c.fillStyle='rgb('+a+','+(a-31)+','+(a-38)+')';c.fillRect(0,j*32,1024,32)
   c.fillStyle='#37262a';c.fillRect(0,j*32,1024,1.8)
   c.fillStyle='#ffffff3b';c.fillRect(0,j*32+2,1024,1)
   for(let i=0;i<5;i++){c.fillStyle='#42221e25';c.fillRect(0,j*32+6+i*5,w,1)}
  }
 })
 // One repeating steel screen per pair of uprights. Subpixel coverage
 // comes from mipmaps instead of sub-centimetre overlapping triangles.
 const pickets=canvas(1024,512,(c,w,h)=>{
  for(let k=0;k<9;k++){
   const m=57+1024/9*k
   c.lineWidth=10;c.strokeStyle='#a35d35';c.lineCap='round';c.beginPath()
   c.moveTo(m-47,0);c.lineTo(m-21,479);c.bezierCurveTo(m-19,509,m+19,509,m+21,479);c.lineTo(m+47,0);c.stroke()
   c.translate(-3,0);c.lineWidth=2.5;c.strokeStyle='#e4a675';c.stroke();c.translate(3,0)
  }
 },true)
 for(const [id,map] of Object.entries({rubber:track,planks:boards,pickets})){
  const grate=id==='pickets'
  map.anisotropy=8
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:grate?.005:0})
  if(grate){
   material.forceSinglePass=true
   // Retain the true area of the fine wires at oblique viewing angles.
   // A constant copper tint avoids black borders in transparent mip levels.
   material.transparent=true
   material.depthWrite=false
   material.customProgramCacheKey=()=>"copper-screen"
   material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
     vec4 wire=texture2D(map,vMapUv);
     diffuseColor.a*=wire.a;
     diffuseColor.rgb*=mix(vec3(.39,.128,.046),wire.rgb,smoothstep(.75,1.,wire.a));
    `)
   }
  }
  mats[id]=material
 }
}
function insideLine(x,z,l,pad=0){
 for(let end of [l.rows[0],l.rows.at(-1)]){
  const dx=x-end.p[0],dz=z-end.p[1]
  if(Math.hypot(dx,dz)<l.w+.6&&(dx*end.t[0]+dz*end.t[1])*(end.s>0?1:-1)>.05)return false
 }
 for(let j=1;j<l.rows.length;j++){
  const a=l.rows[j-1].p,b=l.rows[j].p,dx=b[0]-a[0],dz=b[1]-a[1]
  const k=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1)
  if(Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz)<l.w/2+pad)return true
 }
 return false
}
// The broad landing on the outside of the tea-house bend extends beyond
// the main deck on one side. Wrap the rail around the exposed end.
function spurEnd(line){
 const row=line.rows[0],main=promenade[0],h=line.w/2-.105
 const point=d=>row.p.map((v,i)=>v+d*row.n[i])
 for(const s of [-1,1]){
  if(insideLine(...point(s*h),main,-.105))continue
  const extra=.8
  row.p=row.p.map((v,i)=>v-extra*row.t[i])
  for(const r of line.rows.slice(1))r.s+=extra
  line.len+=extra
  let lo=0,hi=h
  for(let k=0;k<16;k++){
   const d=(lo+hi)/2
   if(insideLine(...point(s*d),main,-.105))lo=d
   else hi=d
  }
  line.returnRail=[point(s*lo),point(s*h)]
  break
 }
}
function nearJunction(line,row,s){
 const [x,,z]=pos(row,0,s*(line.w/2-.11))
 if(teaCut(x,z))return true
 if(!line.track&&atRearDoor(x,z))return true
 for(let l of promenade){
  if(l===line)continue
  if(insideLine(x,z,l,-.105))return true
 }
 return false
}
// Every deck section shares its actual endpoints with the next one.
// The lines are part of the rubber texture, not extra geometry over it.
function deck(line){
 const {rows,w,track}=line,y=line.y-(track?0:.026),half=w/2
 // On the tea-house landing the lift sill projects onto the timber deck.
 // Recess the outer strip locally so its fascia clears the glass shaft.
 const shaft=onSite(...lift)
 const edge=row=>track&&dist(row.p,shaft)<8?half-.34:half
 for(let k=1;k<rows.length;k++){
  const A=rows[k-1],B=rows[k],aEdge=edge(A),bEdge=edge(B)
  const band=(l,r,h,c,m='solid',scale=5)=>{
   face([pos(A,y+h,Math.min(r,aEdge)),pos(B,y+h,Math.min(r,bEdge)),pos(B,y+h,l),pos(A,y+h,l)],c,m,
    [A.s/scale,0,B.s/scale,0,B.s/scale,(r-l)/scale,A.s/scale,(r-l)/scale],[0,1,0])
  }
  const side=(a,b,lo,hi,c)=>{
   const p=[pos(A,y+lo,a),pos(B,y+lo,b),pos(B,y+hi,b),pos(A,y+hi,a)]
   if(a<0)p.reverse()
   face(p,c)
  }
  const timber=!track||promenade.slice(1).some(l=>dist(l.pts[0],A.p)<5||dist(l.pts.at(-1),A.p)<5)
  if(track){
   band(-half,-.56,0,'f3f4f6',timber?'planks':'pave')
   band(-.56,1.8,0,'ffffff','rubber',2.36)
   band(1.8,half,0,'f3f4f6',timber?'planks':'pave')
  }else band(-half,half,0,'f0f1f1','planks')
  const chord=dist(A.p,B.p),u=unit(A.p,B.p),mid=lerp(A.p,B.p,.5)
  const inset=half-(aEdge+bEdge)/2
  at(...mid,Math.atan2(u[1],u[0]),()=>path(0,-inset/2,chord+.032,w-inset,y))
  face([pos(A,y-.95,-half),pos(B,y-.95,-half),pos(B,y-.95,bEdge),pos(A,y-.95,aEdge)],track?'746353':'a69d8f')
  for(let s of [-1,1]){
   const l=s<0?-half:aEdge,r=s<0?-half:bEdge
   side(l,r,-.95,-.9,'cdbda7')
   side(l,r,-.90,-.065,track?'c16a3c':'ac9e8e')
   side(l,r,-.065,0,'e0d6c8')
  }
 }
 for(const s of [-1,1])parapet(line,s,y)
 if(line.returnRail)span(...line.returnRail,L=>{
  box(0,y-.948,0,L+.2,.946,.055,'ac9e8e')
  box(0,y,0,L,.158,.192,'e6ddd4')
  box(0,y+1.259,0,L,.068,.104,'a96641')
  const n=Math.ceil(L/2.12)
  for(let i=0;i<=n;i++){
   const x=L*(i/n-.5)
   box(x,y+.158,0,.074,1.104,.076,'965435')
   if(i<n)plane(x+L/(2*n),y+.207,0,L/n,1.052,'ffffff','pickets')
  }
  block(0,0,L,.08,y+1.31,y-.09,false)
 })
 piers(line,y)
}
function parapet(line,s,y){
 const {len,w}=line,e=s*(w*.5-.105)
 // Locate both ends of each opening precisely at the adjoining parapet.
 const cuts=[0]
 const gap=d=>nearJunction(line,query(line,d),s)
 let open=gap(0)
 for(let i=1;i<=Math.ceil(len);i++){
  let lo=i-1,hi=Math.min(len,i),state=gap(hi)
  if(state!==open){
   for(let k=0;k<13;k++){
    let mid=(lo+hi)*.5
    if(gap(mid)===open)lo=mid
    else hi=mid
   }
   cuts.push((lo+hi)*.5);open=state
  }
 }
 cuts.push(len)
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i]
  if(b-a<.075||gap((a+b)*.5))continue
  const n=Math.ceil((b-a)/2.12),step=(b-a)/n
  for(let j=0;j<n;j++){
   const A=query(line,a+j*step),B=query(line,a+(j+1)*step),mid=query(line,a+(j+.5)*step)
   const post=r=>{
    const [x,,z]=pos(r,y,e)
    at(x,z,Math.atan2(r.t[1],r.t[0]),()=>{
     box(0,y+.157,0,.123,.048,.112,'69452f')
     box(0,y+.205,0,.074,1.094,.076,'965435')
    })
   }
   if(!j)post(A)
   post(B)
   const steps=[A,...line.rows.filter(r=>r.s>A.s+.001&&r.s<B.s-.001),B]
   for(let m=1;m<steps.length;m++){
    const a=steps[m-1],b=steps[m]
    function strip(l,r,low,hi,c){
     const h=(t,v,o)=>pos(t,y+v,e+o)
     face([h(a,hi,r),h(b,hi,r),h(b,hi,l),h(a,hi,l)],c)
     face([h(a,low,l),h(b,low,l),h(b,low,r),h(a,low,r)],c)
     const p=[h(a,low,r),h(b,low,r),h(b,hi,r),h(a,hi,r)]
     face(p,c,'solid',undefined,null,[.69,.69,1,1])
     face([h(b,low,l),h(a,low,l),h(a,hi,l),h(b,hi,l)],c,'solid',undefined,null,[.69,.69,1,1])
    }
    strip(-.096,.096,0,.158,'e6ddd4')
    strip(-.052,.052,1.259,1.327,'a96641')
    const u=(a.s-A.s)/step,v=(b.s-A.s)/step
    face([pos(a,y+.207,e),pos(b,y+.207,e),pos(b,y+1.259,e),pos(a,y+1.259,e)],'ffffff','pickets',[u,0,v,0,v,1,u,1])
    // The inside and outside edges of a tight bend have unequal lengths.
    const [x,,z]=pos(a,y,e),[X,,Z]=pos(b,y,e)
    span([x,z],[X,Z],L=>block(0,0,L,.08,y+1.31,y-.09,false))
   }
   const [x,,z]=pos(mid,y,e)
   at(x,z,Math.atan2(mid.t[1],mid.t[0]),()=>{
    if(j%2===1)box(.52,y+.16,-s*.042,.123,.049,.091,'ddd5c5','lit')
   })
  }
 }
}
function pierAllowed(p){
 const [x,z]=p
 // Allow for the 2.8 m sidewalk and the half-diagonal of the pier footing.
 // Keep the public passage beneath the C5 upper landing clear.
 const u=((x-51)*2-(z+59.5))/Math.sqrt(5),v=(x-51+(z+59.5)*2)/Math.sqrt(5)
 if(Math.abs(v)<1.65&&u>0&&u<13)return false
 if(clearCourt(x,z)||onRoad(x,z,3.7))return false
 // Check the campus approaches, roundabout and service lane separately.
 if(Math.abs(z+124)<6&&x>-96&&x<74)return false
 if(dist(p,roads[0].at(-1))<9.85)return false
 for(const [i,route] of roads.entries()){
  for(let j=1;j<route.length;j++){
   const a=route[j-1],b=route[j],dx=b[0]-a[0],dz=b[1]-a[1]
   const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1)
   if(dist(p,lerp(a,b,t))<(i===3?5.6:4.75))return false
  }
 }
 for(let b of obstacles)if(b.base<1&&b.top>2){
  const X=x-b.x,Z=z-b.z
  if(Math.abs(X*b.c+Z*b.s)<b.w+.83&&Math.abs(Z*b.c-X*b.s)<b.d+.83)return false
 }
 return true
}
function piers(line,y){
 // A tapered stem with paired inclined arms under the edge girders.
 const n=Math.ceil(line.len/22.4)
 for(let j=0;j<n;j++){
  const s=(j+.5)*line.len/n
  // Where a spur follows a street, bring the stem down beside it while
  // keeping both bearings under their original edge girders.
  let R,offset
  search:for(const d of [0,1,-1,2,-2,3,-3]){
   for(const shift of [0,2,-2,4,-4,6,-6,8,-8,10,-10]){
    const row=query(line,s+shift),[x,,z]=pos(row,0,d)
    if(pierAllowed([x,z])){R=row;offset=d;break search}
   }
  }
  if(!R)continue
  at(...R.p,Math.atan2(R.t[1],R.t[0]),()=>{
   const [x,,z]=pos(R,0,offset)
   const y0=inBasement(x,z)?floorY:0
   box(0,y0,offset,1.13,.31,1.16,'ac9f8f')
   box(0,y0+.31,offset,.812,y-3.65-y0,.86,'96785a')
   for(let t of [-1,1]){
    beam([0,y-3.73,offset],[0,y-1.085,t*line.w*.31],.58,'ac8c68','solid',.41)
    box(0,y-1.17,t*line.w*.31,1.1,.22,.96,'726250')
   }
   block(0,offset,.84,.84,y-3.5,y0,false)
  })
 }
}
// Split the climb into flights with level rests. The visible steps and the
// walking surface share the same rises, with a continuous eye-height ramp.
function flight({a,b,w,y,h}){
 const L=dist(a,b),u=unit(a,b),rise=h-y,nFlights=3,steps=20
 const pad=1.55,top=2.28,run=(L-2*pad-top)/nFlights,step=run/steps
 const split=w>4.3?w*.052:0
 const theta=Math.atan2(u[1],u[0])
 at(a[0],a[1],theta,()=>{
  for(let j=0;j<nFlights;j++){
   const start=j*(run+pad),base=y+j*rise/nFlights,delta=rise/nFlights
   const x=start+run/2,m=.985
   path(x,0,run,w,base,base+delta)

   // Continuous boxed soffit below the treads, closed on the underside.
   for(const s of [-1,1]){
    const e=s*w*.5
    const corners=[[start,base+.115,e],[start,base-m,e],[start+run,base+delta-m,e],[start+run,base+delta+.115,e]]
    face(s>0?corners:corners.reverse(),'cfc6bb')
    const lo=start,hi=start+run
    beam([lo,base+.164,e],[hi,base+delta+.164,e],.078,'e7e1d9')
   }
   face([[start,base-m,-w/2],[start+run,base+delta-m,-w/2],[start+run,base+delta-m,w/2],[start,base-m,w/2]],'b5aea4')
   for(let k=0;k<steps;k++){
    const t=base+(k+1)*delta/steps
    box(start+(k+.5)*step,t-.159,0,step,.159,w,'aba9a5')
    box(start+k*step+.028,t-.043,0,.056,.047,w-.012,'d1d0ca')
   }
   const stop=start+run,flat=j===nFlights-1?top:pad,X=stop+flat/2,level=base+delta
   box(X,level-m,0,flat,m,w,'c6c2bb')
   path(X,0,flat,w,level)
   if(j!==nFlights-1)box(X,0,0,.58,level-m,.76,'ab8e72')
   for(let s of [-1,0,1]){
    const z=s?s*(w/2-.084):split
    const color=s?'955a3e':'b9bdbe',H=s?1.27:1.12
    beam([start,base+H,z],[stop,level+H,z],s?.058:.036,color)
    const rail=(s||j<nFlights-1)?flat:.62
    beam([stop,level+H,z],[stop+rail,level+H,z],s?.058:.036,color)
    for(let k=0;k<=steps;k+=s?1:5){
     const low=base+delta*k/steps
     box(start+k*step,low-.015,z,.052,H+.015,.053,color)
     if(s&&k<steps)box(start+(k+.5)*step,low+.07,z,.021,H,.024,'b1744d')
    }
    if(s)for(let i=.14;i<flat-.08;i+=.14)box(stop+i,level,z,.025,H,.03,'a66543')
    block(x,z,run,.06,level+H,base,false)
    block(stop+rail/2,z,rail,.06,level+H,level,false)
   }
  }
  const near=promenade.find(l=>l.pts.some(p=>dist(b,p)<.03))
  // An upstand around the return at right-angle stair heads.
  if(near){
   const other=dist(near.pts[0],b)<.03?near.pts[1]:near.pts.at(-2)
   const v=unit(b,other),cross=u[0]*v[1]-u[1]*v[0]
   if(Math.abs(cross)<=.56){
    for(let s of [-1,1]){
     const from=w/2-.084,to=near.w/2-.105,d=to-from
     if(d<.06)continue
     const z=s*(from+to)*.5
     box(L,h-1.004,z,.122,1.14,d+.14,'c4baaa')
     block(L,z,.122,d+.14,h+1.33,h-.12,false)
     box(L,h+1.24,z,.095,.089,d+.14,'a76540')
     for(let i=0;i<Math.ceil(d/.126);i++)
      box(L,h+.136,s*(from+i*d/Math.ceil(d/.126)),.036,1.104,.031,'945937')
    }
   }else{
    const q=near.w/2
    box(L+q/2,h-.981,0,q,.931,w,'c1b5a5')
    path(L+q/2,0,q,w,h-.05)
    const side=-Math.sign(cross)
    for(let j=0;j<=2;j++){
     const z=side*(w/2-.12)
     if(j===0)box(L+q*.5,h+1.223,z,q,.079,.084,'905338')
     if(j===1)box(L+q-.1,h+1.223,0,.084,.079,w-.18,'905338')
     if(j===2){
      for(let i=.08;i<q;i+=.145)box(L+i,h-.05,z,.029,1.31,.034,'945938')
      for(let i=.08;i<w;i+=.145)box(L+q-.1,h-.05,i-w/2,.029,1.31,.034,'945938')
     }
    }
   }
  }
 })
}
export function buildSkyway(){
 customMaterials()
 promenade.length=0
 promenade.push(...chains(edges.filter(e=>e.track)),...chains(edges.filter(e=>!e.track)))
 for(const line of promenade)sample(line)
 for(const line of promenade.slice(1))spurEnd(line)
 for(const [i,line] of promenade.entries()){
  section(i?'Skywalk · spur '+i:'Skywalk · main')
  deck(line)
 }
 section('Skywalk · stairs')
 for(let f of flights){
  if(isGardenStair(f))grandStair(f)
  else if(isTeaStair(f))teaStair(f)
  else flight(f)
 }
}
