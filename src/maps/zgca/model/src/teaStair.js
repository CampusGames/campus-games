import {stairHead} from './teaDeck.js'
import {at,section,box,face,plane,slab,pole,block,label,text,PI} from './geometry.js'
import {stoneStairs,escalators,ribbon} from './grandStair.js'

// C4 is on the east spur. In the shop photographs the service doors are
// below the stone side. The two escalators run on the opposite elevation.
const axis=-.521,wing=2.516,side=5.85
const frame='282a2d',silver='b7b6b0',red='874a38'
const script='"STKaiti","Kaiti SC",KaiTi,"Songti SC",serif'

export function isTeaStair({b}){
 return Math.hypot(b[0]-stairHead[0],b[1]-stairHead[1])<.02
}
function sign(width){
 label(0,6.446,.129,width*.926,.698,(c,w,h)=>{
  c.shadowColor='#391807';c.shadowBlur=4;c.shadowOffsetY=4
  c.strokeStyle='#e6e1d9';c.lineWidth=4;c.beginPath()
  c.arc(.085*w,h*.5,h*.32,0,2*PI);c.stroke()
  text(c,'HH',.085*w,h*.526,h*.34,'#e6e1d9',undefined,500)
  for(const [i,ch] of Array.from('抱朴诚之茶舍').entries()){
   text(c,ch,(.241+i*.134)*w,.49*h,.746*h,'#f3ece4',script,600)
  }
 },768,132)
}
function sideWindows(w,service){
 const n=4,p=w/n
 box(0,.035,0,w,6.085,.116,frame)
 for(let i=0;i<n;i++){
  const x=(i-1.5)*p
  for(const [lo,hi] of [[.103,.98],[1.04,3.101],[3.433,4.752],[4.819,6.042]]){
   plane(x,lo,.066,p-.063,hi-lo,i%2?'344b54':'475966','glass',undefined,[.65,.66,.95,1])
  }
  box(x-p/2,.051,.071,.058,6.062,.061,'272d2f')
  box(x,3.093,.085,p,.341,.029,'74362a')
 }
 box(w/2,.048,.071,.061,6.062,.063,'24282a')
 for(const y of [.992,4.768,6.052])box(0,y,.068,w,.046,.076,'27282a')
 label(0,3.127,.105,w,.263,(c,W,H)=>{
  for(let i=0;i<n;i++)text(c,i%2?'名茶':'名酒',W*(i+.5)/n,H*.52,H*.912,'#ece0d7',script,500)
 },768,44)
 if(service)sign(w)
}
function serviceDoor(){
 // Non-public double leaf, pressed steel reveals, two pulls and vent.
 box(0,.033,.047,1.913,2.331,.117,'3d3839')
 for(const s of [-1,1]){
  box(s*.443,.111,.113,.877,2.178,.038,'2d2024')
  box(s*.058,.104,.14,.023,2.131,.015,'8f8780')
  box(s*.093,.954,.199,.025,.375,.024,silver)
  for(const y of [.955,1.298])box(s*.091,y,.168,.029,.026,.054,silver)
 }
 box(0,.039,.122,1.936,.066,.201,'99948e')
 box(-1.81,2.531,.053,1.069,.547,.086,'383436')
 for(let i=0;i<8;i++)box(-1.81,2.544+.064*i,.106,1.042,.027,.075,'767778')
 box(-1.471,3.137,.103,.318,.204,.152,'928379')
 box(-1.471,3.159,.186,.24,.125,.034,'ebd9b0','lit')
 box(-1.188,3.071,.094,.086,.226,.144,'675c4d')
}
function envelopes(L,H){
 const run=(L-2*1.59-2.64)/3
 const stone=[],belt=[[0,.041],[2.77,.041],[L-3.4,H],[L,H]]
 for(let i=0;i<3;i++){
  const start=i*(run+1.59)
  stone.push([start,i*H/3],[start+run,(i+1)*H/3])
 }
 stone.push([L,H])
 const profile=(knots,x)=>{
  const j=Math.max(1,knots.findIndex(p=>p[0]>=x))
  const [a,y]=knots[j-1],[b,Y]=knots[j]
  return y+(Y-y)*(x-a)/(b-a)
 }
 // Both side walls meet the raking trim, including the two flat rests.
 for(const [s,knots] of [[-1,stone],[1,belt]]){
  const roof=x=>Math.max(.063,profile(knots,x)-.585)
  const start=s<0?1.053:3.935
  const cuts=[start,L-10.073,L-4.648,L]
  for(const [x] of knots)if(x>start&&x<L)cuts.push(x)
  for(let i=1;i<14;i++){
   const x=L-i*1.575
   if(x>start&&cuts.every(a=>Math.abs(a-x)>.122))cuts.push(x)
  }
  cuts.sort((a,b)=>a-b)
  const z=s*side
  for(let k=1;k<cuts.length;k++){
   const a=cuts[k-1],b=cuts[k],h=roof(a),v=roof(b)
   const grey=s>0&&b<=L-10.072
   const c=grey?(k%2?'a8a59d':'afb0ac'):[red,'864835','894b39','814431'][k%4]
   const q=[[a,0,z],[b,0,z],[b,v,z],[a,h,z]]
   face(s>0?q:[q[1],q[0],q[3],q[2]],c,'solid',undefined,null,[.77,.77,1,1])
   const metal=grey?'837f78':'ba7860'
   box(a,.014,z,.012,Math.max(.015,h-.014),.009,metal)
   for(let y=1.024;y<Math.min(h,v)-.03;y+=2.127)
    box((a+b)/2,y,z,b-a,.012,.008,metal)
  }
  at(L-2.334,z,s<0?PI:0,()=>sideWindows(4.571,s<0))
 }
 at(L-9.73,-side,PI,serviceDoor)
 // Aluminium cheek follows the uninterrupted outer escalator. On the
 // stone side each limestone joint changes direction at the level rest.
 for(let i=1;i<belt.length;i++){
  const [x,y]=belt[i-1],[u,v]=belt[i]
  ribbon(x,u,y,v,5.924,.172,-.851,.123,'baac9f',true)
  ribbon(x,u,y,v,5.924,.184,.123,.186,'d9ccba')
 }
 for(let i=1;i<stone.length;i++){
  const [x,y]=stone[i-1],[u,v]=stone[i]
  ribbon(x,u,y,v,-5.987,.076,-1.048,.093,'c9bba9',true)
  const m=Math.ceil((u-x)/1.78)
  for(let j=0;j<m;j++){
   const t=j/m
   box(x+(u-x)*t,y+(v-y)*t-1.033,-6.031,.014,1.106,.013,'887d70')
  }
 }
 // A low room closes the wedge under both flights. Short blocks follow
 // their changing profile so they never protrude into a walking surface.
 const n=Math.ceil(L/.481)
 for(let j=0;j<n;j++){
  const x=L*j/n,y=Math.min(profile(stone,x),profile(belt,x))
  if(y>.13)block(x+.5*L/n,0,L/n,2*side,y-.104,0,false)
 }
 // Bulkhead behind the curved shop windows.
 box(L-.041,0,0,.082,H-.976,11.7,'834432')
 for(let i=0;i<5;i++)box(L-.004,1.04+i*1.55,0,.016,.012,11.68,'aa634f')
 // Row of terracotta cylinders rising beside the last flight.
 const start=2*(run+1.59)
 for(let i=0;i<13;i++){
  const t=(i+.5)/13,x=start+t*run,h=H*(2+t)/3+.109
  box(x,h-.279,-5.138,.482,.273,.615,'b8ac9c')
  pole(x,h-.017,-5.138,.163,.389,'bf7851',14,.221)
  pole(x,h+.348,-5.138,.226,.052,'d39372',14)
  pole(x,h+.395,-5.138,.206,.009,'6a5041',14)
 }
}
export function teaStair({a,b,h}){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)
 section('C4 · tea stair')
 at(a[0],a[1],Math.atan2(dz,dx),()=>{
  at(0,axis,0,()=>{
   stoneStairs(L,h,wing)
   escalators(L,h,'tea')
  })
  envelopes(L,h)
  slab(-.841,.046,3.953,1.67,4.05,'c9cac8','pave',3.49)
 })
 section('Skywalk · stairs')
}
