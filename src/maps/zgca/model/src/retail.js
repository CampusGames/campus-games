import {at,section,box,slab,plane,pole,beam,face,block,label,text,PI,tau,V} from './geometry.js'
import {shade} from './garden.js'
import {ang} from './buildings.js'

// Tencent's satellite layer shows the retail points opposite C5 and C9.
// The C5-1 drinks and retail listings share a single stand in this model.
// Shell and window dimensions are estimates from the manufacturer's G1 photos.
const alloy='c3c7cb', trim='848e97',ink='263039',light='e3e7eb'
const depth=1.34, base=.16, belt=.45, shoulder=2.49, top=2.78
const cos=Math.cos,sin=Math.sin

// Roll the shell around the four corners and over the edges of the roof.
// Each band meets the previous one with the same positions and normals.
function shell(w){
 const r=.364,a=w/2-r,b=depth-r,segments=6
 function band(y,Y,lo,hi,color,kind='solid',opening=false,extra=0){
  for(let c=0;c<4;c++){
   const sx=c===0||c===3?a:-a,sz=c<2?b:-b
   const vertex=(t,h,k,X=sx,Z=sz)=>{
    const u=cos(t),v=sin(t),rad=r-(top-shoulder)*(1-cos(k))+extra
    return [[X+rad*u,h,Z+rad*v],[u*cos(k),sin(k),v*cos(k)]]
   }
   const emit=(A,B,C,D)=>face([A[0],B[0],C[0],D[0]],color,kind,undefined,
    [...A[1],...B[1],...C[1],...D[1]],[.94,1,1,.94])
   for(let j=0;j<segments;j++){
    const t=(c+j/segments)*PI/2,T=t+PI/(2*segments)
    emit(vertex(t,y,lo),vertex(t,Y,hi),vertex(T,Y,hi),vertex(T,y,lo))
   }
   if(c===0&&opening)continue
   const angle=(c+1)*PI/2,nx=c%2?sx:-sx,nz=c%2?-sz:sz
   emit(vertex(angle,y,lo),vertex(angle,Y,hi),vertex(angle,Y,hi,nx,nz),vertex(angle,y,lo,nx,nz))
  }
 }
 for(let j=0;j<5;j++){
  const l=j*PI/10,h=l+PI/10
  band(shoulder+.29*sin(l),shoulder+.29*sin(h),l,h,alloy)
  band(belt-.29*sin(h),belt-.29*sin(l),-h,-l,alloy)
 }
 band(belt,.836,0,0,alloy)
 band(.836,2.43,0,0,alloy,'solid',true)
 band(2.43,shoulder,0,0,alloy)
 for(const y of [.58,2.288])band(y,y+.049,0,0,'e3f6ff','lit',true,.004)
 slab(0,top,0,w-.58,2*depth-.58,alloy)
 slab(0,base+.002,0,w-.58,2*depth-.58,ink)
 box(0,.163,0,w-.74,.12,2*depth-.73,'414a51')
 for(const s of [-1,1]){
  box(s*(a-.155),.814,depth-.129,.315,1.625,.258,alloy)
  for(const t of [-1,1]){
   const x=s*(a-.14),z=t*(b-.082)
   pole(x,.077,z,.102,.114,'273137',10)
   pole(x,.061,z,.134,.025,'3d4449',10)
  }
  at(s*w*.5,0,-s*PI*.5,()=>{
   box(0,.768,.012,1.64,1.52,.028,'515c66')
   plane(0,.803,.031,1.576,1.448,'445e73','glass')
   for(let y of [1.15,1.49,1.83,2.17])box(0,y,.035,1.57,.019,.025,'9ba3aa')
  })
 }
 for(let j=0;j<9;j++)box(-.57+j*.142,top+.014,-.5,.074,.019,.418,trim)
 box(0,top,-.5,1.42,.014,.486,'aeb5bb')
}

function ellipsoid(x,y,z,w,h,d,color,N=10,M=7){
 const row=(j,k)=>{
  const a=tau*j/N,b=(k/M-.5)*PI
  const nx=sin(a)*cos(b),ny=sin(b),nz=cos(a)*cos(b)
  const inv=1/Math.hypot(nx/w,ny/h,nz/d)
  return [[x+w*nx,y+h*ny,z+d*nz],[nx*inv/w,ny*inv/h,nz*inv/d]]
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  const q=[row(i,j),row(i+1,j),row(i+1,j+1),row(i,j+1)]
  if(j===0)q.splice(1,1)
  if(j===M-1)q.pop()
  face(q.map(v=>v[0]),color,'solid',undefined,q.flatMap(v=>v[1]))
 }
}
function drink(x,y,z,col){
 pole(x,y,z,.061,.231,col,9)
 pole(x,y+.231,z,.056,.013,'d0d3cf',9)
 pole(x,y+.057,z,.0614,.057,'efece0',9)
}
function arm(a,b,r,R){
 const A=new V(...a),B=new V(...b),axis=B.clone().sub(A).normalize()
 const u=axis.clone().cross(new V(0,0,1)).normalize(),v=axis.clone().cross(u)
 const normal=i=>u.clone().multiplyScalar(cos(i*tau/10)).addScaledVector(v,sin(i*tau/10))
 const point=(t,n,size)=>A.clone().lerp(B,t).addScaledVector(n,size).toArray()
 for(let j=0;j<10;j++){
  const n=normal(j),m=normal(j+1)
  const from=.13,to=.865
  face([point(from,n,r),point(from,m,r),point(to,m,R),point(to,n,R)],'f1f1f1','solid',undefined,
   [...n.toArray(),...m.toArray(),...m.toArray(),...n.toArray()])
 }
}
function robot(){
 const white='f1f0ec'
 pole(0,.301,.43,.20,.627,ink,12,.123)
 pole(0,.925,.43,.138,.173,white,12,.153)
 pole(0,1.096,.43,.135,.079,ink,12)
 ellipsoid(0,1.365,.43,.231,.283,.184,white,14,9)
 box(0,1.277,.611,.16,.182,.029,ink)
 box(0,1.344,.627,.051,.031,.006,'8ebaff','lit')
 pole(0,1.561,.43,.069,.137,ink,10)
 ellipsoid(0,1.822,.456,.138,.165,.147,white,16,9)
 ellipsoid(0,1.815,.56,.106,.116,.059,'b9c1c7')
 for(const s of [-1,1]){
  ellipsoid(.054*s,1.846,.614,.019,.019,.016,'132938',8,5)
  const J=[s*.231,1.473,.439],E=[s*.354,1.174,s===1?.644:.604]
  const W=s===1?[.159,1.24,1.036]:[-.412,1.084,.955]
  for(const p of [J,E])ellipsoid(...p,.092,.093,.092,ink,9,6)
  arm(J,E,.095,.076)
  arm(E,W,.081,.063)
  ellipsoid(...W,.073,.07,.073,ink,8,5)
  for(let j of [-1,1])beam([W[0]+j*.054,W[1],W[2]],[W[0]+j*.069,W[1]-.023,W[2]+.147],.019,ink)
 }
 drink(.159,1.084,1.165,'e9824b')
}
function stock(w){
 const palette=['4c8393','b34835','e3af4d','578e6d','edebe0','ce7754']
 box(0,.19,0,w-.52,.14,2.12,'515b65')
 box(0,.28,-1.04,w-.56,2.18,.12,'45525b')
 box(0,2.386,0,w-.56,.072,2.5,'e2e7e7')
 for(const z of [-.82,-.03,.772])box(0,2.366,z,w-.94,.023,.06,'fff8e0','lit')
 for(const s of [-1,1]){
  const x=s*(w/2-.745)
  box(x,.74,-.632,.84,1.61,.09,'67737c')
  for(let f=0;f<4;f++){
   const y=.9+f*.343
   box(x,y,-.449,.886,.036,.428,'b3bbc3')
   box(x,y+.028,-.228,.865,.025,.02,'d8e9ff','lit')
   for(let j=0;j<5;j++){
    const X=x+(j-2)*.163,c=palette[(j+f*2+(s>0?0:1))%palette.length]
    if(f===1||f===2)drink(X,y+.036,-.353,c)
    else{
     box(X,y+.037,-.35,.137,.205,.153,c)
     plane(X,y+.122,-.272,.104,.061,'ebebdc')
    }
   }
  }
 }
 for(let f=0;f<3;f++){
  const y=1.327+f*.35
  box(0,y,-.851,w-2.17,.031,.22,'d3dbde')
  for(let j=-4;j<=4;j++)box(j*.164,y+.033,-.866,.143,.239,.023+Math.abs(j%2)*.04,palette[(j+7+f)%6])
 }
 robot()
}

function windowFrame(w){
 const span=w-1.31
 for(const s of [-1,1])box(s*span/2,.824,depth-.112,.067,1.614,.219,'59636c')
 box(0,.816,depth-.179,span,.152,.389,trim)
 box(0,.966,depth-.15,span,.043,.448,'d2d7d4')
 box(0,.974,depth+.077,span-.062,.022,.012,'ffe6ac','lit')
 for(const s of [-1,1]){
  const x=s*(span*.25+.244),width=span*.5-.494
  plane(x,1.011,depth-.118,width,1.387,'a7c7d5','rail')
  box(s*.49,1.013,depth-.12,.027,1.379,.031,'aab3b8')
 }
 // A hinged awning and its two stays project over the handover slot.
 const a=span*.5+.12,z=depth,y=2.454,d=.894,h=.224
 for(const f of [0,.034]){
  const q=[[-a,y+f,z],[-a,y+f-h,z+d],[a,y+f-h,z+d],[a,y+f,z]]
  face(f?q:q.reverse(),f?'bfc7cf':'909da7')
 }
 box(0,y-h-.003,z+d,a*2,.044,.051,'83919b')
 for(let s of [-1,1]){
  beam([s*a,y+.018,z],[s*a,y+.018-h,z+d],.027,trim)
  beam([s*(a-.11),2.1,z-.033],[s*(a-.11),2.298,z+.55],.016,ink)
  box(s*(a-.466),2.285,z+.497,.55,.025,.053,'f4f7ed','lit')
 }
 label(0,.507,depth+.013,span-.14,.239,(c,W,H)=>{
  c.shadowColor='#1a2531';c.shadowOffsetY=3;c.shadowBlur=4
  text(c,'GALBOT',W*.166,H*.312,H*.445,'#ffffff','Arial',600)
  text(c,'银 河 通 用',W*.166,H*.757,H*.286,'#f4f5f5')
  text(c,'银河太空舱',W*.776,H*.533,H*.756,'#ffffff')
 },1024,94)
 // Front glass ordering display, alongside the robot's window.
 const x=-span*.5+.283
 box(x,1.038,depth-.127,.463,.637,.104,'374147')
 label(x,1.061,depth-.069,.42,.586,(c,W,H)=>{
  c.fillStyle='#1e385a';c.fillRect(0,0,W,H)
  text(c,'银河太空舱',W/2,46,29,'#f2f7fa')
  for(let i=0;i<6;i++){
   const x=17+114*(i%2),y=87+Math.floor(i/2)*79
   c.fillStyle='#e6ebee';c.fillRect(x,y,106,67)
   c.fillStyle=['#d87958','#36a0a5','#e7b950'][i%3];c.fillRect(x+44,y+12,19,42)
  }
 },256,352)
}
function roundel(x,y,z,r){
 const N=24
 for(let j=0;j<N;j++){
  const t=tau*j/N,T=tau*(j+1)/N
  const edge=(u,v)=>[x+r*cos(u),y+r*sin(u),v]
  face([edge(t,z-.074),edge(T,z-.074),edge(T,z),edge(t,z)],trim)
  face([[x,y,z],edge(t,z),edge(T,z)],'c5dce7','lit')
  face([[x,y,z-.074],edge(T,z-.074),edge(t,z-.074)],trim)
 }
 label(x,y-r,z+.004,r*2,r*2,(c,W,H)=>{
  c.strokeStyle='#728a96';c.lineWidth=5
  c.beginPath();c.arc(W*.5,H*.5,W*.456,0,tau);c.stroke()
  text(c,'GALBOT',W*.5,H*.446,H*.178,'#354f69')
  text(c,'银河通用',W*.5,H*.649,H*.109,'#354f69')
 },256,256)
}
function serviceSide(w){
 // The back faces the approach path. Recess the side access door in its frame.
 at(0,-depth,PI,()=>{
  const x=w*.257
  box(x,.33,.008,1.003,2.094,.032,'596772')
  box(x,.351,.027,.966,2.055,.024,'adb6bf')
  box(x+.351,1.182,.059,.042,.233,.047,trim)
  for(let i=0;i<11;i++)plane(x,.545+i*.026,.044,.616,.014,'505e6c')
  roundel(-.59,1.505,.085,.438)
 })
 for(const y of [1.941,2.113])box(-w*.5-.103,y,.89,.253,.038,.043,'737f88')
 roundel(-w*.5-.375,2.026,.938,.32)
}
function capsule(w){
 slab(0,.064,0,w+.77,4.353,'d9d9d4','pave',4.5)
 box(0,-.024,0,w+.75,.085,4.332,'b8b8b1')
 shade(0,.03,3.51,.066,w+1.31)
 shell(w)
 stock(w)
 windowFrame(w)
 serviceSide(w)
 block(0,0,w,depth*2,top+.04,0,false)
}
export function retail(){
 section('C5 · Galbot')
 // Leave the bottom landing of the skywalk unobstructed.
 at(12,0,-ang,()=>at(31.87,18.25,PI,()=>capsule(4.38)))
 section('C9 · Galbot')
 at(-9.4,20.8,PI+ang,()=>capsule(4.05))
}
