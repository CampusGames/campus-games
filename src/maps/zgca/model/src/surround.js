import {cycleShop} from './joyCycle.js'
import {joyEntry} from './joyEntry.js'
import {joyPose,joyVoid} from './joyPlan.js'
import {joyCourt} from './joyCourt.js'
import {shopSquare,kkvReturn} from './joyShops.js'
import {ShapeUtils,Vector2} from 'three'
import {footprints,paths} from './geometry.js'
import {pole,path,beam,face,at,to,obstacles,section,box,plane,span,slab,poly,block,label,text,rnd,pick,PI} from './geometry.js'
import {tree,shade} from './garden.js'

const cladding=['e5e0d7','ddd7c9','e2ded6','e8e4de']
const clay=['a96f58','b57d66','a46650','ad7860']
const panes=['43535f','435463','4f6671','667981','364855','5b686e','747e82','546975']
const frame='535457',rim='e3ddd1',base='93897c'
function plant(x,z,y,w,d){
 box(x,y,z,w,1.35,d,'b6b5af')
 slab(x,y+1.36,z,w-.39,d-.42,'646564')
 for(let i=0;i<5;i++)slab(x,y+1.38,z+(i-2)*(d-.35)/5,w-.32,.095,'c0bdb6')
}
function roof(w,d,h,near,dark){
 slab(0,h+.012,0,w,d,dark?'65696a':'dedbd6','roof',6)
 for(const s of [-1,1]){
  box(0,h,s*d/2,w+.36,.64,.26,rim)
  box(s*w/2,h,0,.26,.64,d-.21,rim)
  box(s*w*.255,h,-1.52,5.2,2.96,4.42,dark?'a79b8b':'d3cdc0')
  box(s*w*.255,h+2.96,-1.52,5.51,.21,4.71,rim)
  if(near){
   plant(s*w*.255,2.35,h,4.14,1.96)
   plant(s*w*.094,-1.44,h,3.24,2.72)
   box(0,h+.31,s*3.93,w*.88,.32,.41,'aba8a3')
   box(s*w*.42,h,0,.28,1.79,.35,'aba9a7')
   box(s*w*.42,h+1.79,0,.072,3.8,.072,'616164')
  }else box(s*w*.095,h,1.42,3.8,1.24,2.8,'969590')
 }
}
function wall(w,n,near,side,dark){
 const count=side?3:Math.round(w/(near?3.25:3.92)),p=w/count
 const h=n*3.05
 for(let i=0;i<count;i++){
  const x=(i+.5)*p-w/2
  const bay=!side&&(i%5===1||i%5===2), u=bay?p*.88:side?1.18:p*.57
  const z=bay?.41:.06
  if(bay)box(x,.01,.16,p-.016,h-.14,.44,dark?'c59c88':'cec9c2')
  if(!side&&i%5===4)box(x+p*.43,0,.12,p*.134,h+.31,.48,dark?'814f43':'b8b1a6')
  for(let f=0;f<n;f++){
   const y=f*3.05+(bay?.49:.78)
   const v=bay?2.16:1.78
   const c=pick(panes)
   if(near)plane(x,y-.102,z,u+.22,v+.23,frame)
   plane(x,y,z+.035,u,v,c,'solid',undefined,[.69,.75,1.05,1.12])
   if(near||bay)plane(x-.16*u,y,z+.06,.084,v,'bbb9b3')
   if(near){
    plane(x,y-.11,z+.085,u+.28,.115,rim)
    if(rnd()<.17)plane(x+u*.22,y+.03,z+.076,u*.48,v-.09,pick(['bdb6ac','8e9291','abaaa7']))
    if(bay)plane(x,y+.61,z+.098,u,.087,'a5a6a4')
   }
  }
 }
 if(side)return
 for(let i=0;i<=n;i+=near?1:3){
  plane(0,i*3.05,.08,w,.105,dark?'946755':'bcb8ae')
 }
 if(near){
  for(let s of [-1,1]){
   let x=s*w*.24
   plane(x,.19,.59,2.83,2.66,'364653')
   box(x,2.99,1.23,4.64,.24,2.84,'7a7065')
   for(let t of [-1,1])box(x+2*t,.04,2.38,.15,3,.15,'544d45')
  }
 }
}
function residence(x,z,w,d,n,a,brown,near=false){
 at(x,z,a,()=>{
  const h=n*3.05,c=pick(brown?clay:cladding)
  block(0,0,w+.5,d+.86,h+1)
  slab(0,.025,0,w+6,d+6,'b6b3ab','pave',5)
  shade(0,0,d*1.54,.03,w*1.42)
  box(0,-.076,0,w,h+.076,d,c,'solid',.55)
  box(0,0,0,w+.075,3.18,d+.075,base)
  for(let s of [-1,1]){
   at(0,s*d/2,s>0?0:PI,()=>wall(w,n,near,false,brown))
   at(s*w/2,0,-s*PI/2,()=>wall(d,n,near,true,brown))
   if(near){
    for(let k=0;k<4;k++){
     let X=w*(k/4-.375)+rnd()*2
     tree(X,s*(d*.5+4.9+rnd()*1.3),5.8+rnd()*4,0,k===3?1:0,0)
    }
   }
  }
  box(0,h-.55,0,w+.93,.36,d+1.05,rim)
  roof(w,d,h,near,brown)
 })
}
function canopyHeight(x,z,h,y){
 const [X,Z]=to(x,z)
 for(const p of paths){
  if(p.y<8||Math.abs(X-p.x)>p.w+p.d+11||Math.abs(Z-p.z)>p.w+p.d+11)continue
  const u=(X-p.x)*p.c+(Z-p.z)*p.s,v=(Z-p.z)*p.c-(X-p.x)*p.s
  const d=Math.hypot(Math.max(0,Math.abs(u)-p.w),Math.max(0,Math.abs(v)-p.d))
  if(d<h*.6+.25)h=Math.min(h,Math.max((p.y-y-1.29)*.73,(d-.25)/.6))
 }
 return h
}
function streetTree(x,z,h,y,type=0){
 const [u,v]=to(x,z)
 if(u>505&&v>93&&v<136)return
 for(const o of obstacles){
  const dx=u-o.x,dz=v-o.z
  if(Math.abs(dx*o.c+dz*o.s)<o.w+1.9&&Math.abs(dz*o.c-dx*o.s)<o.d+1.9)return
 }
 tree(x,z,u>210&&v>50?canopyHeight(x,z,h,y):h,y,type,0)
}
function drive(a,b,w,y){
 span(a,b,L=>{
  slab(0,y-.008,0,L+.3,w+3.35,'d4d1ca','pave',5)
  slab(0,y,0,L+.46,w,'adaaad','road',8)
 })
}
function grove(x,z,w,d,a,n){
 at(x,z,a,()=>{
  const edge=[]
  for(let i=0;i<18;i++){
   const t=i*PI/9,r=.88+rnd()*.12
   edge.push([w*.5*r*Math.cos(t),d*.5*r*Math.sin(t)])
  }
  poly(edge,.23,'9ea87d','lawn',0,6)
  poly(edge,.22,'bdb7aa','solid',.21)
  for(let i=0;i<n;i++){
   const t=i*2.4,r=.4*Math.sqrt((i+.3)/n)
   streetTree(w*r*Math.cos(t),d*r*Math.sin(t),4.5+rnd()*5.5,.23,i%4===2?1:0)
  }
 })
}
function homes(){
 section('East · apartments')
 // Yongfeng, courtyards 9 and 17. The two groups follow different
 // bearings. Centres are inset from the roof traces to clear the road.
 for(const [x,z,w,d,n,a,b] of [
  [-91,76,35,14,12,.67,0],[-44,81,44,14,11,.67,1],[-74,132,44,14,12,.67,0],
  [-92,179,36,14,11,.67,1],[14,94,57,14,12,.67,0],[64,117,29,14,12,.67,1],
  [35,144,29,14,11,.67,0],[-7,154,58,15,10,.67,1],[-26,185,58,15,10,.67,1],
  [165,183,60,16,15,.996,0],[140,207,62,15,10,.996,1],[114,230,55,15,10,.996,1],
  [92,255,54,15,10,.996,1],[71,280,54,15,10,.996,1]
 ])residence(x,z,w,d,n,a,b,true)
 section('East · terraces')
 for(const [x,z,w,d,n,a,b] of [
  [202,236,47,16,15,.996,0],[220,287,29,16,14,.996,0],[167,271,44,15,13,.996,0],
  [187,309,30,15,13,.996,0],[124,326,42,16,12,.996,0],[15,291,66,15,14,1,0],
  [-65,253,41,14,14,1,0],[-93,275,56,15,14,1,1],[-40,313,70,15,12,1,0],
  [-65,339,61,15,12,1,1]
 ])residence(x,z,w,d,n,a,b)

 // The internal lane bends between the two estates. The spine, the
 // junction and every external street are built by the district model.
 const route=[[-133,196],[-87,211],[-58,216],[-24,224],[8,237],[40,260]]
 for(let i=1;i<route.length;i++)drive(route[i-1],route[i],7.4,.031+i*.001)

 // Feicui Shuyuan, north court. Three staggered bands (5 / 4 / 5)
 // lie across the diagonal street behind D9. Heights are estimates.
 section('Feicui · north court')
 for(const [x,z,w] of [
  [-515,-76,57],[-542,-61,57],[-570,-42,57],[-596,-23,57],[-624,-5,53],
  [-479,-20,55],[-511,3,52],[-549,28,57],[-585,52,57],
  [-435,34,56],[-463,58,57],[-490,80,57],[-517,100,57],[-540,116,42]
 ])residence(x,z,w,14,10,.978,false)
}
// Joy City's two gables face the park. The shopping streets open toward
// the campus, between two independent glazed pavilions.
const gold='c1965c', brass='8f6b44', lightGold='f1cd93', basalt='3a3533', joint='242f34'
const cinnabar='9f5142',ashlar='d1c3b2'
function joy(x,y,z,w){
 label(x,y,z,w,w*.365,(ctx,W,H)=>{
  const fold=(xy,c)=>{
   ctx.fillStyle=c;ctx.beginPath()
   xy.forEach(([u,v],i)=>i?ctx.lineTo(u*W,v*H):ctx.moveTo(u*W,v*H));ctx.closePath();ctx.fill()
  }
  ctx.shadowColor='#1d2124';ctx.shadowOffsetX=6;ctx.shadowOffsetY=7;ctx.shadowBlur=9
  fold([[.04,.68],[.173,.041],[.32,.882],[.179,.55],[.144,.926]],'#ffcb08')
  fold([[.02,.45],[.305,.035],[.322,.372]],'#ee204b')
  ctx.transform(1,0,-.18,1,33,0)
  text(ctx,'大悦城',W*.685,H*.44,H*.46,'#fffaf1','"PingFang SC",sans-serif',800,W*.59)
  text(ctx,'JOY CITY',W*.754,H*.765,H*.201,'#fffaf1','Arial',900,W*.44)
 },768,280)
}
function glazing(w,b,h,z,pitch=1.84,col='405869'){
 plane(0,b,z,w,h,col,'glass')
 const n=Math.ceil(w/pitch)
 for(let i=0;i<=n;i++)plane(w*(i/n-.5),b,z+.034,.083,h,joint)
 for(let y=b+3.15;y<b+h-.25;y+=3.15)plane(0,y,z+.035,w,.09,joint)
}
function shops(w,portal=false){
 glazing(w,.08,6.44,.084,1.63)
 box(0,.02,.07,w,.18,.34,'65605b')
 const strip=(x,l)=>{
  box(x,6.21,.4,l,.53,1.48,basalt)
  plane(x,6.27,1.15,l,.053,'ffe4af','lit')
 }
 if(portal)for(const s of [-1,1])strip(s*(w+11.28)/4,(w-11.28)/2)
 else strip(0,w)
 for(let x=-w/2+5;x<w/2;x+=8.7){
  box(x,.02,.16,.26,6.18,.36,'5e5c58')
  plane(x-2.5,.27,.134,2.36,3.31,'3b5262','glass')
  plane(x-2.5,.18,.158,.095,3.38,'b9af9f')
  plane(x-2.5,3.54,.16,2.38,.09,basalt)
  for(let s of [-1,1])box(x-2.5+.155*s,.74,.24,.04,1.59,.053,'ddc49e')
 }
}
function vestibule(w){
 box(0,0,.46,w+.3,4.45,.85,'403938')
 for(let j=-2;j<=2;j++){
  let x=w*j*.2
  plane(x,.1,.91,w*.197,3.86,'345369','glass')
  for(const s of [-1,1]){
   box(x+s*w*.097,.1,.965,.063,4.12,.13,'a58869')
   box(x+s*.12,.81,1.102,.053,1.75,.069,'dfd0ba')
  }
  plane(x,2.97,.95,w*.197,.084,'eecc8f','lit')
  plane(x,.164,.951,.056,2.81,basalt)
  for(let k=0;k<3;k++)box(x,4.208,1.25+.62*k,.13,.059,.13,'ffdc9a','lit')
 }
 box(0,4.24,1.49,w+.91,.28,3.21,brass)
 plane(0,4.35,3.109,w+.83,.048,lightGold,'lit')
 slab(0,.056,2.71,w+.33,3.36,'4e4846')
}
function entrance(w){
 glazing(w,0,29.4,.11,2.35,'4f6778')
 for(const y of [11.85,18.34,23.1])box(0,y,.31,w,.38,.74,'5d6367')
 box(0,17.85,.21,w,3.8,.53,'282e31')
 for(const s of [-1,1])box(s*w*.27,17.8,.35,.61,3.92,.87,ashlar)
 box(0,11.58,1.05,w,.38,2.23,'8c8276')
 for(let i=-14;i<=14;i++)box(i*w/29,11.37,1.02,.094,.32,2.1,'787875')
 box(-w*.285,.04,.54,w*.348,11.54,.49,'774438')
 for(let i=-4;i<=4;i++)plane(-w*.285+i*w*.034,.09,.797,.041,11.44,'54332d')
 label(-w*.273,4.12,.846,10.5,1.34,(c,W,H)=>text(c,'URBAN  REVIVO',W/2,H/2,H*.65,'#fff2c7','Arial',500,W*.98),512,64)
 label(w*.317,4.7,.85,5.05,4.86,(c,W,H)=>{
  c.fillStyle='#bd252b';c.fillRect(0,0,W,H)
  for(let i=0;i<2;i++)text(c,['U N I','Q L O'][i],W/2,H*(.29+i*.454),H*.405,'#fff','Arial',800,W*.84)
 },256,256)
 vestibule(8.71)
 for(let i=-7;i<=7;i++)box(i*2.4,22.17,.16,.058,7.15,.13,'4d5a60')
 joy(0,23.12,.9,15.74)
}
function gable(w,open){
 const r=w/2-1.2,Y=28.2,peak=33.3
 glazing(w,6.71,Y-6.71,.2,2.21,'283b50')
 face([[-w/2,Y,.2],[w/2,Y,.2],[0,peak,.2]],'283c4e','glass')
 box(0,9.91,.68,w,1.06,3.62,brass)
 const rw=r-2.1
 for(let s of [-1,1]){
  box(s*rw,10.98,.94,1.07,17.45,2.94,basalt)
  beam([s*(rw+.53),28.14,1.7],[0,32.44,1.7],.77,basalt)
  beam([s*(rw+.27),27.63,2.24],[0,31.91,2.24],.085,lightGold,'lit')
 }
 for(let i=-9;i<=9;i++){
  const x=i*(rw-.7)/9,y=31.86-4.38*Math.abs(i/9)
  box(x,11.01,.42,.106,y-11.01,.34,'333637')
 }
 for(const y of [11,17.34,23.7]){
  if(open){
   box(0,y,.89,2*rw,.5,2.67,basalt)
   plane(0,y+.47,2.18,2*rw,1.21,'bdc9d4','rail')
   box(0,y+1.65,2.2,2*rw,.069,.12,'cfc8bb')
   for(let x=-rw;x<rw;x+=1.88)plane(x,y+.43,2.208,.065,1.22,frame)
  }
  plane(0,y+.12,.26,2*rw,.11,'f4bf76','lit')
  for(let k=-8;k<=8;k++){
   const x=k*2.08
   if(Math.sin(k*12+y)<.15)continue
   plane(x,y+1.17,.31,1.71,.16,'e8c59b','lit')
  }
 }
 // The roof ribs wrap back onto the outer sides as a deep brise-soleil.
 const length=51
 for(let j=0;j<=22;j++){
  const t=j/22,z=4.3-t*length
  for(const s of [-1,1]){
   const x=s*(r+1.62)
   const start=[x,29.4,z],end=[0,35,z]
   beam(start,end,.299,gold)
   beam([x,28.95,z],[0,34.55,z],.094,brass)
   box(x,10.95,z,.49,18.58,.38,gold)
   if(j===0){
    box(x,10.95,z+.21,.12,18.48,.08,lightGold,'lit')
    beam([x,29.37,z+.26],[0,34.97,z+.26],.057,'f3c470','lit')
   }
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<=12;i++)box(s*i*(r+1)/12,35.07-i*.467,4.3-length/2,.129,.129,length,'bd985b')
  const a=[0,34.13,1],b=[s*(r+1.2),28.61,1],c=[b[0],b[1],-46],d=[0,34.13,-46]
  face(s>0?[a,b,c,d]:[b,a,d,c],'705e49')
  box(s*(r+1.43),10.14,-21.22,.89,.83,51.6,brass)
 }
}
function sandstone(w,y,h,z){
 plane(0,y,z,w,h,ashlar)
 for(let i=1;i<h/1.29;i++)plane(0,y+i*1.29,z+.038,w,.036,'8d847b')
 for(let i=-w/2+2.6;i<w/2;i+=2.6)plane(i,y,z+.037,.025,h,'aca094')
}
function ribs(w,h,baseY,z){
 plane(0,baseY,z,w,h,'683933')
 const count=Math.floor(w/.413)
 for(let i=0;i<count;i++){
  const x=w*((i+.5)/count-.5)
  const c=[cinnabar,'a65e49','8b453a','ac6552','9a5343'][i%5]
  plane(x,baseY,z+.054,w/count-.053,h,c)
  if(i%3===1){
   box(x,baseY,z+.178,.096,h,.326,c)
   if(i%9===4)plane(x,baseY+((i*7.3)%1)*(h-2.8),z+.35,.109,2.77,'f1c385','lit')
  }
 }
}
function mediaWall(w){
 glazing(w,6.55,9.63,.11,2.54)
 box(w*.207,10.3,.65,w*.586,19.75,1.36,ashlar)
 at(w*.214,1.37,0,()=>sandstone(w*.57,10.41,19.51,.02))
 joy(w*.355,22.52,1.67,13.17)
 box(-w*.157,15.35,1.3,w*.687,15.24,3.02,basalt)
 at(0,2.86,0,()=>ribs(w*.367,13.15,17.42,0))
 box(-w*.157,15.69,2.76,w*.687,1.75,.63,cinnabar)
 plane(-w*.157,15.84,3.09,w*.687,.089,'fde3a8','lit')
 // An original abstract mountain panorama for the two outdoor displays.
 label(-w*.34,17.44,2.89,w*.321,13.116,(c,W,H)=>{
  const grad=c.createLinearGradient(0,0,W,H)
  grad.addColorStop(0,'#062046');grad.addColorStop(.58,'#345f93');grad.addColorStop(1,'#ff7c55')
  c.fillStyle=grad;c.fillRect(0,0,W,H)
  c.fillStyle='#fbc774';c.beginPath();c.arc(W*.7,H*.405,H*.21,0,2*PI);c.fill()
  for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(0,H)
   for(let j=0;j<=100;j++){
    const t=j/100
    c.lineTo(W*t,H*(.42+i*.116+.135*Math.sin(5*t+i*.6)+.053*Math.sin(t*15+i)+.014*Math.sin(t*75+i)))
   }
   c.lineTo(W,H);c.closePath();c.fillStyle=['#efe3c4','#e88257','#ad4347','#591f40','#142847'][i];c.fill()
  }
  text(c,'海 淀 大 悦 城',W*.284,H*.216,H*.092,'#fff')
  text(c,'H A I D I A N   J O Y   C I T Y',W*.28,H*.316,H*.026,'#fff')
 },768,458)
 box(0,9.8,1.84,12.43,.61,5.4,'a8906a')
 for(let k=-5;k<=5;k++)box(k*1.09,9.54,1.85,.118,.37,5.1,lightGold)
 vestibule(8.22)
 box(0,4.52,.66,10.04,2.78,.88,'574d44')
 joy(0,4.86,1.16,5.92)
 for(let s of [-1,1])box(s*5.22,.04,.31,.85,9.9,1.59,brass)
}
function mallWall(w,i){
 if(i===7)return joyEntry(w,joy)

 plane(0,-.09,0,w,28.89,'c0b9aa')
 block(0,-.25,w,.57,29.25,0,false)
 if(i===3){entrance(w);return}
 if(i===8){
  at(-11.55,0,0,()=>shops(w-23.1))
  at(w/2-11.55,0,0,()=>kkvReturn())
 }else if(i===12){
  at(-w*.5+18.65,0,0,()=>shops(37.3))
 }else shops(w,i===13)
 if(i===2||i===4){gable(w,i===2);return}
 if(i===13){mediaWall(w);return}
 if(i===8||i===12){campusWing(w,i===8);return}
 if(i>=9&&i<=11){atriumFront(w);return}
 if(i===1||i===5){
  glazing(w,6.5,22.3,.13,2.1)
  const s=i===1?-1:1
  const a=[s*w/2,6.59,.32],b=[-s*w/2,6.59,.32],c=[s*(w/2-24),28.8,.32],d=[s*w/2,28.8,.32]
  face(s>0?[b,a,d,c]:[a,b,c,d],ashlar)
  for(let j=0;j<17;j++){
   let h=j*1.29,L=w-(w-24)*h/22.21
   plane(s*(w-L)/2,6.7+h,.36,L,.052,base)
  }
  return
 }
 if(i===0||i===6){
  sandstone(w,6.72,22.1,.12)
  for(let j=0;j<2;j++){
   const y=14.2+j*7.55
   plane(0,y,.19,w*.54,1.5,frame)
   for(let k=-4;k<5;k++)plane(w*.058*k,y,.215,.08,1.51,rim)
  }
 }else{
  glazing(w,6.62,10.23,.129)
  box(0,10.87,.37,w,.65,1.51,'50483e')
  ribs(w,12.9,16.71,.39)
  box(0,15.94,.92,w,.81,2.37,'834035')
  plane(0,15.97,2.116,w,.11,lightGold,'lit')
  if(w>50)joy((i===8?1:-1)*w*.32,21.1,.92,16.25)
 }
 box(0,28.68,.14,w,.53,.49,'b6afa5')
}
// The street-facing shopfronts flank the upper walk, not the twin gables.
const deckY=9.32
const redCopper='a96641'
function insetRibs(x,w,y,h){
 if(w<.01)return
 box(x,y,.324,w,h,.61,'282d34')
 const n=Math.ceil(w/.48)
 for(let k=0;k<n;k++){
  const u=x+w*((k+.5)/n-.5),c=['a75045','98534a','97433b','bd6759','9d5147'][k%5]
  box(u,y+.022,.738,w/n-.046,h-.048,.118+(k%4)*.057,c)
  for(let v=1.43+(k%3)*.48;v<h-.2;v+=2.67)plane(u,y+v,.895,w/n-.047,.025,'754239')
 }
}
function campusWing(w,right){
 const H=28.8,Y=18.71
 glazing(w,6.56,Y-6.56,.092,2.07,'395567')
 for(let i=1;i<w/4.13;i++)box(i*4.13-w/2,6.58,.22,.148,10.1,.34,'566470')
 // Horizontal limestone courses and thin bronze shadow gaps step back
 // where they meet the terracotta panels at the two outside corners.
 plane(0,Y,.103,w,H-Y,'65584e')
 for(let j=0;j<6;j++){
  const edge=right?(j<3?.45:.22):(j<3?.26:.47)
  const l=w*(1-edge),s=right?1:-1,y=Y+(H-Y)*j/6
  box(-s*(w-l)/2,y+.05,.259,l-.037,(H-Y)/6-.13,.274,'dcd2c5')
  for(let k=1;k<l/3.56;k++)plane(s*(-w/2+k*3.56),y+.065,.416,.028,(H-Y)/6-.17,'b5aca2')
  plane(-s*(w-l)/2,y+.011,.44,l-.04,.048,'b9a08d')
 }
 for(let j=0;j<2;j++){
  const l=w*(right?(j?.22:.45):(j?.47:.26)),s=right?1:-1
  const ad=right?10.78:0
  insetRibs(s*((w-l)/2-ad/2),l-ad-.3,Y+j*(H-Y)/2,(H-Y)/2)
 }
 if(!right)joy(-w*.366,22.48,1.02,12.44)
 if(right){
  box(w*.5-5.41,Y,.63,10.66,H-Y,1.21,'423346')
  label(w*.5-5.41,Y+.1,1.28,10.48,H-Y-.2,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,W,H)
   g.addColorStop(0,'#244286');g.addColorStop(.4,'#1c2980');g.addColorStop(1,'#493684')
   c.fillStyle=g;c.fillRect(0,0,W,H)
   for(let k=0;k<27;k++){
    c.fillStyle=['#b8105b32','#704da233','#0d1a6b46'][k%3]
    c.fillRect(.014*k*W,0,.01*W,H)
   }
   text(c,'ICAIS 2026',W/2,H*.424,H*.101,'#f9ebdc','Arial',600,W*.81)
   text(c,'NORTH LATITUDE DIALOGUE',W/2,H*.552,H*.028,'#f6e8db','Arial',500,W*.84)
   text(c,'BEIJING   ·   2026',W/2,H*.906,H*.023,'#f4dbba')
  },512,576)
 }
 box(0,Y-1.24,.83,w,1.16,1.97,'a84d3e')
 box(0,Y-.13,1.07,w,.09,1.89,'ceb1a0')
 plane(0,Y-1.08,1.84,w,.065,'f4ac73','lit')
 box(0,28.81,.05,w,.24,.57,'cec6b9')
 if(!right)return
 const doorX=-11.87
 at(doorX,.21,0,()=>{
  for(let k=-2;k<=2;k++){
   plane(k*1.66,deckY+.018,.308,1.628,3.66,'2b4256','glass')
   for(let s of [-1,1])box(k*1.66+.81*s,deckY,.372,.036,3.72,.1,'bfada0')
   box(k*1.66+.706,deckY+.69,.45,.04,1.92,.06,'d3c6b9')
  }
  box(0,deckY+3.71,.93,10.61,.25,2.47,'877369')
  plane(0,deckY+3.76,2.192,10.47,.074,'ffda96','lit')
 })
}
function atriumFront(w){
 glazing(w,6.64,22.16,.13,1.65,'304c5c')
 for(let h of [9.03,15.79,21.56,28.5])box(0,h,.13,w,.34,.87,'788186')
 box(0,27.63,3.8,w,1.09,7.7,'858387')
 for(let i=0;i<w;i+=1.84)box(i-w/2,27.52,4.22,.093,.14,7.54,'504e51')
}
function rounded(points,r){
 const out=[]
 points.forEach(([x,z],i)=>{
  function towards([a,b]){
   const k=r/Math.hypot(x-a,z-b)
   return [x+(a-x)*k,z+(b-z)*k]
  }
  const p=towards(points[(i+points.length-1)%points.length]),q=towards(points[(i+1)%points.length])
  for(let j=0;j<=8;j++){
   const u=j/8,v=1-u
   out.push([v*v*p[0]+2*v*u*x+u*u*q[0],v*v*p[1]+2*v*u*z+u*u*q[1]])
  }
 })
 return out
}
function walls(points,fn){
 for(let i=0;i<points.length;i++){
  const p=j=>points[(points.length+j)%points.length]
  const angle=j=>Math.atan2(p(j)[1]-p(j+1)[1],p(j)[0]-p(j+1)[0])
  const tilt=j=>(angle(j)-angle(i))/2
  const normal=v=>{
   const a=Math.atan2(Math.sin(2*v),Math.cos(2*v))*.5
   return [-Math.sin(a),0,Math.cos(a)]
  }
  const l=normal(tilt(i+1)),r=normal(tilt(i-1))
  span(p(i+1),p(i),length=>fn(length,i,[...l,...r,...r,...l]))
 }
}
function tradeDoors(x,y,z,w){
 const n=4
 box(x,y,z,w+.19,3.59,.07,'344049')
 for(let i=0;i<n;i++){
  let u=x+(i-1.5)*w/n
  plane(u,y+.05,z+.074,w/n-.036,3.38,'304654','glass')
  box(u+w/n*.49,y+.02,z+.103,.048,3.47,.084,'bebeb9')
  box(u,y+1.25,z+.136,w/n-.03,.053,.051,'b9b7ad')
  box(u+(i%2?-.34:.34),y+.81,z+.176,.043,1.53,.058,'d3d3d0')
 }
 box(x,y+3.5,z+.137,w+.28,.16,.32,'d0c9bf')
}
const huaweiShell=[[35.4,3.42],[53.1,-11.7],[71.14,1.21],[70.18,20.25],[49.4,18.43]]
function huawei(){
 const pts=rounded(huaweiShell,3.8)
 footprints.push(pts.map(p=>to(...p)))
 poly(pts,16.64,'d5d1c8','roof',0,5)
 walls(pts,(w,i,normals)=>{
  const side=Math.floor(i/9)
  const straight=w>5
  block(0,-.27,w,.64,16.84,0,false)
  if((side===2||side===3)&&straight)return cycleShop(w,normals,side===2)
  if(side===3||side===2&&i%9>3||side===4&&i%9<4){
   face([[-w/2,.025,0],[w/2,.025,0],[w/2,16.64,0],[-w/2,16.64,0]],'335468','glass',undefined,normals)
   box(0,.04,.046,.068,16.56,.109,'a7afb0')
   const [nx,,nz,mx,,mz]=normals
   // Adjacent segments share their outer corners even on the tight return.
   const l=[-w/2+1.6*nx,1.6*nz],r=[w/2+1.6*mx,1.6*mz]
   face([[-w/2,6.022,0],[l[0],6.022,l[1]],[r[0],6.022,r[1]],[w/2,6.022,0]],'66aba2','rail')
   span(l,r,L=>box(0,5.92,0,L,.16,.098,'909fa5'))
   return
  }
  face([[-w/2,.04,0],[w/2,.04,0],[w/2,13.18,0],[-w/2,13.18,0]],'395463','glass',undefined,normals)
  const n=Math.ceil(w/2.28)
  for(let j=0;j<n;j++)plane(w*(j/n-.5),.063,.027,.052,13.18,'878f92')
  plane(0,.05,.036,w,.29,'827f7c')
  plane(0,6.41,.041,w,.13,'b6b7b3')
  plane(0,deckY-.32,.059,w,.34,'b2afa8')
  // Pale champagne aluminium fascia rolls continuously around each corner.
  face([[-w/2,13.18,0],[w/2,13.18,0],[w/2,16.79,0],[-w/2,16.79,0]],'eee5dd','solid',undefined,normals,[.87,.87,1,1])
  plane(0,16.79,.042,w,.098,'bcb8b6')
  plane(0,13.16,.063,w,.054,'eeeae4','lit')
  if(straight){
   for(let j=1;j<w/1.82;j++)plane(j*1.82-w/2,13.24,.074,.014,3.54,'bcb4ae')
   if([0,4].includes(side)){
    label(side===0?-.93:0,14.18,.116,5.14,1.37,(c,W,H)=>{
     c.shadowColor='#403b39';c.shadowOffsetX=4;c.shadowOffsetY=7;c.shadowBlur=6
     text(c,'HUAWEI',W/2,H*.473,H*.817,'#fffdfa','Arial',600,W*.932)
    },768,204)
   }
   if(side===0){
    const x=w/2-2.64
    tradeDoors(x,deckY,.098,4.39)
    for(let s of [-1,1])box(x+2.5*s,deckY,.11,.48,3.84,.37,'d6d9d8')
    box(x,12.84,.16,5.56,.37,.46,'c9c8c3')
   }
   if(side===4||side===1)tradeDoors(.18,.057,.098,4.29)
   for(let x=-w*.5+1;x<w*.5;x+=2.6){
    if(side===0&&x>w*.5-5.7)continue
    plane(x,10.15,.066,1.71,.11,'b4a795')
    plane(x,12.52,.069,1.68,.033,'fff2d7','lit')
   }
  }
 })
 for(let i=0;i<2;i++){
  box(54.52+7*i,16.66,4.7,5.74,1.92,6.31,'c7c3bf')
  plant(54+6.6*i,11,16.66,4.3,3.5)
 }
}
function luna(){
 // The other pavilion is set parallel to the branch leading into the mall.
 at(14.8,-26.62,-Math.atan(.8),()=>{
  const pts=rounded([[11.52,10.12],[-11.52,10.12],[-11.52,-10.12],[11.52,-10.12]],4.91)
  footprints.push(pts.map(p=>to(...p)))
  poly(pts,15.6,'d7d3cb','roof',0,6)
  walls(pts,(w,i,normals)=>{
   face([[-w/2,.053,0],[w/2,.053,0],[w/2,15.33,0],[-w/2,15.33,0]],'39525e','glass',undefined,normals)
   block(0,-.31,w,.68,15.78,0,false)
   const n=Math.ceil(w/1.55)
   for(let k=0;k<n;k++)plane((k/n-.5)*w,.05,.065,.086,15.21,'403e3c')
   plane(0,.024,.086,w,.27,basalt)
   plane(0,8.83,.113,w,.48,'82756d')
   plane(0,14.77,.045,w,.92,'4c4746')
   for(let v of [4.75,9.34,15.68]){
    box(0,v,.12,w+.035,.14,.43,'c5bdb1')
    plane(0,v+.021,.353,w,.038,'ffd796','lit')
   }
   if(w<4)return
   if(i===8||i===17){
    tradeDoors(.04,.071,.22,4.19)
    if(i===8)tradeDoors(.04,deckY,.22,4.19)
   }
  })
  plant(-2,0,15.67,7.1,4.2)
  box(4,15.67,-4,4.31,2.3,4.52,'bbbbaf')
 })
}
function guard(a,b,copper=false){
 span(a,b,L=>{
  if(L<.2)return
  const y=deckY,c=copper?redCopper:'8d8170'
  const off=copper?.105:0
  block(0,off,L,.08,y+1.3,y,false)
  box(0,y,off,L,.158,.192,'e6ddd4')
  box(0,y+1.259,off,L,.068,.104,c)
  const n=Math.ceil(L/2),s=L/n
  for(let j=0;j<n;j++){
   const x=j*s-L/2
   box(x,y+.147,off,.074,1.128,.076,c)
   if(copper){
    box(x,y+.157,off,.123,.048,.112,'69452f')
    plane(x+s*.5,y+.207,off,s,1.052,'ffffff','pickets')
   }else box((j+.5)*s-L/2,y+.155,0,s-.05,1.08,.018,'8db1c3','rail')
  }
 })
}
function arcadeFloor(outline,L){
 // The two branches and running track share a single top face. Rasterize
 // the irregular edges into walking strips so no phantom floor spans the void.
 poly([...outline,[0,1.8],[L,1.8],[L,-.56],[0,-.56]],deckY,'f3f4f6','pave',0,5)
 slab(L/2,deckY,.62,L,2.36,'ffffff','rubber',2.36)
 const low=deckY-.95
 for(const triangle of ShapeUtils.triangulateShape(outline.map(v=>new Vector2(...v)),[])){
  face(triangle.map(i=>[outline[i][0],low,outline[i][1]]),'746353','solid',undefined,[0,-1,0])
 }
 for(let i=0;i<180;i++){
  const u=.25+.5*i, cuts=[]
  outline.forEach(([x,z],j)=>{
   const [X,Z]=outline[(j+1)%outline.length]
   if((x>u)!==(X>u))cuts.push(z+(Z-z)*(u-x)/(X-x))
  })
  cuts.sort((a,b)=>a-b)
  for(let j=0;j<cuts.length;j+=2)path(u,(cuts[j]+cuts[j+1])*.5,.5,cuts[j+1]-cuts[j],deckY)
 }
 for(let i=0;i<outline.length-1;i++)span(outline[i],outline[i+1],w=>{
  at(0,0,PI,()=>{
   plane(0,low,0,w,.05,'cdbda7')
   plane(0,low+.05,0,w,.835,'c16a3c')
   plane(0,deckY-.065,0,w,.065,'e0d6c8')
   for(let j=1.88;j<w;j+=1.88)plane(j-w/2,low+.05,.014,.017,.835,'985331')
  })
 })
}
function promenade(){
 const p=[[0,-3.75],[1.6,-3.75],[44.8,-38.31],[44.8,-51.7],[52.8,-51.7],[52.8,-37],[47.6,-31],[13.9,-3.75],[27.5,-3.75],[43.7,-17],[53,-19],[66,-17.6],[89.84,-17.6],[89.83,-9.6],[66,-9.6],[55,-12.2],[53,-11.7],[35.4,3.42],[35.4,3.75],[0,3.75]]
 const y=deckY,L=30.36
 arcadeFloor(p,L)
 for(let i of [0,2,4,5,6,7,8,9,10,11,14,18])guard(p[i],p[i+1],i===18||i===0||i===7)
 guard(p[13],[80.1,-9.6])
 guard([76.7,-9.6],p[14])
 guard(p[1],[13.8,-13.51])
 guard([29.45,-26.07],p[2])
 // The ochre strip terminates at the pedestrian landing in front of Huawei.
 slab(L-.035,y+.029,.62,.069,2.35,'f8f3e9')
 for(let i=0;i<7;i++)slab(L-3+i*.44,y+.027,.62,.037,2.05,'eee4d7')
 slab(15.16,y+.017,-2.155,30.32,.39,'977157')
 for(let x=.18;x<L;x+=.31)slab(x,y+.026,-2.155,.019,.385,'76563f')
 for(let [u,v] of [[10,0],[25,.08],[25.9,-19.26],[38,-29.6],[37,-7],[58,-15],[73.8,-13.6]]){
  pole(u,.025,v,.418,deckY-2.21,'b7ad9c',12)
  block(u,v,.772,.772,deckY-1.7,0,false)
  for(let s of [-1,1])beam([u,deckY-3.83,v],[u,deckY-.93,v+s*2.67],.275,'b7ad9c')
 }
}
function forecourt(){
 section('Joy City · Skywalk')
 at(...joyPose,()=>{
  promenade()
  section('Joy City · HUAWEI')
  huawei()
  section('Joy City · West pavilion')
  luna()
  joyCourt(joy)
  shopSquare()
  section('Joy City · South plaza')
  for(let [x,z,w,d,h] of [[8,13.8,12,7,10.9],[24,14.3,9,11,10.6],[.4,-13.2,7,6,9.3],[24,-9.23,8,4,5.71],[31,28,11,9,9.5]]){
   block(x,z,w,d,.77,0,false)
   box(x,.025,z,w,.35,d,'c7bdb2')
   slab(x,.382,z,w-.23,d-.23,'adbd84','lawn',4)
   for(let s of [-1,0,1]){
    const u=x+s*(w*.277),v=z+Math.sin(x*s)*d*.216
    tree(u,v,canopyHeight(u,v,h*(1+s*.14),.396),.396,s===0?2:0,0)
   }
   for(let k=0;k<3;k++)box(x+(k-1)*1.55,.354,z+d*.5,1.52,.132,.48,'9d6d45')
  }
  for(let [x,z] of [[5,5.43],[19,5.78],[33.2,8.42],[31,-22.7],[66,-7]]){
   pole(x,.03,z,.149,8.77,'66635c',10,.081)
   for(let s of [-1,1]){
    beam([x,7.81,z],[x+s*.62,9.07,z],.056,'716c65')
    box(x+s*.65,9.04,z,.56,.083,.2,'d9d3c7')
   }
  }
 })
 section('North · Joy City')
}
function plaza(){
 forecourt()
 for(const [x,z] of [[462,78],[479,154]])at(x,z,.06,()=>{
  for(let i=0;i<4;i++){
   const x=i*3.24
   box(x,.027,0,2.95,.26,1.1,'a99981')
   box(x,.29,0,2.94,.18,1.04,'b87c49')
   for(let k=-2;k<=2;k++)slab(x,.48,k*.187,2.92,.026,'835633')
  }
 })
 // The open forecourt in front of KKV / GAP has a clear sightline to
 // the entrance. Keep the trees along the sides, outside its glass bays.
 at(318,219,Math.atan2(38,50),()=>{
  for(let k=0;k<6;k++){
   for(let j=-12;j<=12;j++){
    if(Math.abs(j)-k>8)continue
    slab(j*1.57+(k%2)*.78,.037,6+k*1.57,.48,.48,(j+k)%3?'bbafa4':'cfc2b7')
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<12;j++)pole((j+2)*2.2*s,.03,30.88,.083,.72,'767576',7)
   for(let k=0;k<3;k++){
    const x=32.3*s,z=12.2+k*7.7
    box(x,.03,z,3.45,.285,6.81,'a69c8f')
    slab(x,.326,z,3.06,6.43,'abba88','lawn',3.2)
    tree(x,z,6.66+k*.62,.33,0,0)
    for(let j=-2;j<=2;j++)box(x-s*(1.63+j*.088),.364,z,.083,.107,3.45,'986743')
   }
  }
 })
 for(let [x,z,a] of [[291,31,2.174],[459,117,-1.633]]){
  at(x,z,a,()=>{
   // The east sidewalk narrows towards the corner. Trim the paving
   // pattern and pull the outer row of tree pits off the carriageway.
   const east=x>400
   for(let k=0;k<5;k++)slab(0,.036,9.3+k*(east?2.32:4.2),42,.106,'a6a29b')
   for(let j=0;j<11;j++)slab(j*3.24-16.2,.035,east?11.89:17,.13,east?18.48:28.7,'b0aaa0')
   for(const r of [5.7,6.32,9.88])for(let k=0;k<56;k++){
    const arc=(i,d)=>[Math.cos(i*PI/28)*d,.041,(east?13.52:18)+Math.sin(i*PI/28)*d]
    face([arc(k,r),arc(k+1,r),arc(k+1,r+.134),arc(k,r+.134)],'877b68')
   }
   for(let s of [-1,1]){
    for(let i=0;i<4;i++)slab(s*(8+i*3.12),.034,east?11.8:17,.18,east?18:28,'aa9e8f')
    for(let j=0;j<2;j++){
     const X=s*(21.4+j*(east?8.68:4.2)),Z=east?(s===1?12.08:12.04+j*11.84):13+j*14.5
     pole(X,.029,Z,3.54,.45,'b6a995',24)
     pole(X,.48,Z,3.21,.065,'699148',24)
     for(let k=0;k<26;k++){
      const t=k*PI/13
      if(Math.sin(t)*s>.5)continue
      at(X+3.49*Math.cos(t),Z+3.49*Math.sin(t),t-PI/2,()=>{
       box(0,.476,0,.79,.073,.57,'a36e47')
       box(0,.254,.057,.74,.046,.072,'ffe4a3','lit')
      })
     }
     tree(X,Z,6.22+j*1.47,.55,0,0)
     pole(X-s*4.1,.023,Z,.089,5.16,frame,7)
     pole(X-s*4.1,5.18,Z,.54,.16,'f9d7a9',12,.69,'lit')
     pole(X-s*4.1,5.34,Z,.72,.084,frame,12)
    }
    for(let i=1;i<=8;i++){
     pole(s*i*1.86,.029,9,.104,.74,'706b68',8)
     pole(s*i*1.86,.653,9,.107,.066,'d9cdb2',8)
    }
   }
  })
 }
}
// East garden. The oval lawn, surrounding walk and curved beds follow the
// aerial outline. The event stage, ice slides and temporary stalls change
// with the season, so only the permanent landscape is modelled here.
function breezeLawn(){
 section('Joy City · 微风草坪')
 poly([[365,203],[375,193],[466,191],[515,204],[517,227],[365,263]],.027,'ddd7cd','pave',0,6)
 at(428.4,220,-.235,()=>{
  const arc=(a,b,start=0,stop=2*PI,n=64)=>Array.from({length:n},(_,i)=>{
   const t=start+(stop-start)*i/n
   return [a*Math.cos(t),b*Math.sin(t)]
  })
  const ribbon=(a,b,c,d,y,col,start=0,stop=2*PI,m='solid')=>{
   const n=64,p=arc(a,b,start,stop,n),q=arc(c,d,start,stop,n)
   p.push([a*Math.cos(stop),b*Math.sin(stop)]);q.push([c*Math.cos(stop),d*Math.sin(stop)])
   for(let i=0;i<n;i++){
    const row=[p[i],p[i+1],q[i+1],q[i]]
    face(row.map(([x,z])=>[x,y,z]),col,m,row.flatMap(([x,z])=>[x/5,z/5]),[0,1,0])
   }
  }
  poly(arc(35.7,21.42),.091,'99ab79','lawn',.055,5)
  poly(arc(32.37,18.01),.123,'e8e3db','pave',0,4.6)
  poly(arc(22.41,11.32),.136,'b5d282','lawn',0,5.16)
  ribbon(22.45,11.34,22.78,11.67,.147,'827a6e')
  ribbon(25.9,14.68,26.44,15.14,.149,'aba092')
  for(let i=0;i<4;i++){
   const a=22.7+i*.78,b=11.67+i*.83,t=1.075+i*.07,y=.315+i*.176
   const p=[...arc(a,b,-t,t,27),...arc(a+.79,b+.85,t,-t,27)]
   poly(p,y,'d2c4b5','solid',.196)
   ribbon(a,b,a+.09,b+.09,y+.009,'97806f',-t,t)
  }
  for(let i=0;i<39;i++){
   const t=i*2*PI/39
   if(Math.abs(Math.sin(t))<.3||Math.abs(Math.cos(t))<.15)continue
   at(30.12*Math.cos(t),16.35*Math.sin(t),Math.atan2(16.35*Math.cos(t),-30.12*Math.sin(t)),()=>{
    box(0,.126,0,3.27,.437,1.82,'b6ada0')
    box(0,.569,0,3.1,.28,1.68,['75945c','8b9e52','719255'][i%3],'lawn')
    if(i%4===2)tree(0,0,4.3+.71*(i%3),.69,0,0)
    if(i%3===1){
     box(0,.134,1.15,2.74,.25,.41,'716c62')
     for(let k=-2;k<=2;k++)box(0,.388,1.15+.104*k,2.78,.091,.096,'a5764d')
    }
   })
  }
  for(let i=0;i<21;i++){
   const a=i*2*PI/21
   if(Math.abs(Math.cos(a))<.16)continue
   const x=Math.cos(a)*34.19,z=Math.sin(a)*19.67
   pole(x,.094,z,.074,4.2,'474944',6)
   pole(x,4.28,z,.36,.08,'ffdfae',9,.39,'lit')
   pole(x,4.36,z,.39,.08,'494b44',9)
  }
 })
 // The small, pale curved recreation court lies south of the oval.
 at(385.4,234,-.235,()=>{
  const shape=rounded([[-11,6],[-12,-1],[-4,-7],[4,-9],[9,-6],[8,6]],3)
  poly(shape,.198,'d9d6cf','pave',.16,4)
  for(const [x,z,r] of [[3,-3,4.65],[-2,-1,3.34]]){
   for(let j=0;j<36;j++){
    const p=(k,d,y)=>[x+d*Math.cos(k*PI/18),y,z+d*Math.sin(k*PI/18)]
    const h=.28+Math.sin(j*PI/36)*.45
    face([p(j,r-1.38,.209),p(j+1,r-1.38,.209),p(j+1,r,h),p(j,r,h)],'ccc4be')
    beam(p(j,r,h),p(j+1,r,h),.062,'ada9a4')
   }
  }
 })
}
function pickup(x,z,a,name){
 at(x,z,a,()=>{
  for(const s of [-1,1]){
   const bed=s*3.14
   block(bed,0,4.2,1.54,.91,0,false)
   box(bed,.034,0,4.2,.136,1.54,'bfb7ab')
   slab(bed,.18,0,4.03,1.39,'b2bf7c','lawn',3)
   for(let j=-3;j<=3;j++){
    pole(bed+j*.522,.192,.283*Math.cos(j*2),.442,.25+(1+Math.cos(j))*.11,j%2?'729050':'92aa5e',8,.27)
   }
  }
  box(0,.034,0,.87,2.54,.22,'d85d1a')
  box(0,.043,0,.94,.12,.36,'535044')
  for(const side of [0,PI])at(0,0,side,()=>{
   label(0,.168,.129,.847,2.38,(c,W,H)=>{
    c.fillStyle='#f7741d';c.fillRect(0,0,W,H)
    c.fillStyle='#fffcf0';c.fillRect(0,0,W,.31*H)
    c.strokeStyle='#fd7210';c.lineWidth=W*.119;c.beginPath()
    c.moveTo(W*.225,H*.091);c.lineTo(W*.225,H*.16)
    c.bezierCurveTo(.225*W,.281*H,.775*W,.281*H,.775*W,.16*H)
    c.lineTo(.775*W,.091*H);c.lineTo(.23*W,.091*H);c.stroke()
    text(c,'滴滴车站',W/2,.403*H,W*.182,'white')
    text(c,'海淀大悦城',W/2,.605*H,W*.158,'white')
    text(c,name,W/2,.702*H,W*.143,'white')
    text(c,'上车点',W/2,.896*H,W*.146,'white')
   },256,720)
  })
  block(0,0,.87,.24,2.56,0,false)
 })
}
function pickupPoints(){
 section('Joy City · Street')
 // Locations recorded in the mall's opening-day ride pick-up diagram.
 pickup(507.6,223.3,-.24,'东北侧')
 pickup(272.7,20.35,2.187,'西南侧入口')
}
function mall(){
 section('North · Joy City')
 const shape=[[309,3],[374,57],[453.5,51.4],[456.6,97.6],[459.2,137.1],[462.5,186.7],[379,190],[343,238],[293,200],[340.7,135.8],[359.1,132.2],[357.5,116.1],[337.4,113],[270.2,60]]
 // Cut the same opening through the plaza paving and landscape substrate.
 const edge=[[281,-22],[474,15],[515,43],[514,213],[353,257],[321,265],[284,277],[261,248],[235,189],[225,147],[220,35]]
 const loop=points=>points.map(p=>new Vector2(...p))
 const points=edge.concat(joyVoid)
 for(const ids of ShapeUtils.triangulateShape(loop(edge),[loop(joyVoid)])){
  const tri=ids.reverse().map(i=>points[i])
  face(tri.map(([x,z])=>[x,.021,z]),'e6dfd1','pave',tri.flatMap(([x,z])=>[x/5,-z/5]),[0,1,0])
 }
 footprints.push(shape)
 poly(shape,28.8,'dfdcd7','roof',0,8)
 for(let i=0;i<shape.length;i++)span(shape[(i+1)%shape.length],shape[i],w=>mallWall(w,i))
 plaza()
 for(const [x,z,a,L,D] of [[331,64,.68,75,34],[415,121,1.504,80,53],[341,180,-.95,57,35]]){
  at(x,z,a,()=>{
   box(0,28.82,0,L-6,1.73,D-7,'d0cbc2')
   box(0,30.55,0,L*.37,1.62,D*.43,'6e7e88','glass')
   for(let i=-5;i<=5;i++)box(i*L*.037,32.17,0,.19,.11,D*.43,'e6e4dd')
   for(const s of [-1,1]){
    for(let i=0;i<5;i++)plant((i-2)*L*.154,s*(D/2-5.7),30.55,5.7,3.03)
    box(s*L*.32,30.55,0,L*.14,3.82,D*.34,'bdbcb7')
    box(s*L*.32,34.37,0,L*.15,.27,D*.35,'e3e1de')
   }
  })
 }
 breezeLawn()
 pickupPoints()
 for(const row of [
  [265,12,27,12,-.94,6],[247,68,30,12,1,6],[249,96,23,8,1,5],
  [430,21,46,16,.07,7],[462,56,39,7,1.321,7],[490,180,54,12,1.27,8],
  [443,239,35,5,-.23,7]
 ])grove(...row)
 section('East · gardens')
 for(const row of [
  [-112,112,35,11,1.55,7],[-87,104,15,8,-.64,5],[-59,168,9,5,-.9,3],
  [-47,111,22,8,.71,6],[5,125,27,9,.66,8],[63,145,30,10,1.07,5],
  [91,134,22,12,.67,5],[104,159,41,16,1.03,10]
 ])grove(...row)
}
export function surround(){
 homes()
 mall()
}
