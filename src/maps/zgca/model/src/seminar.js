import * as T from 'three'
import {at,section,box,plane,pole,face,beam,slab,block,path,label,text,canvas,mats,PI,tau} from './geometry.js'
import {shade} from './garden.js'
import {academy,ceilingUnit} from './academy.js'

// Interior studies after the Academy's two films. The floor plan is illustrative.
// The aisle meets the angled C7 vestibule in courtWings.js at (8, -84).
const room='C7-interior', lit='C7-strip', slide='C7-screen', carpet='C7-carpet'
const steel='85919b', black='232932', white='fafafa', blue='14549b', trim='54493e'
const B=(x,y,z,w,h,d,c,ao=.77)=>box(x,y,z,w,h,d,c,room,ao)
const stop=(x,z,w,d,h=1.25)=>block(x,z,w,d,h,0,false)
const led=(x,y,z,w,h,d,c='fffaf1')=>box(x,y,z,w,h,d,c,lit)
const wood='C7-oak'
const W=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,wood,.62)
function materials(){
 // Keep the indirect interior light independent of the exterior day/night cycle.
 const indoor=options=>{
  const m=new T.MeshLambertMaterial({vertexColors:true,...options})
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight = min(outgoingLight, diffuseColor.rgb * .51) + diffuseColor.rgb * (.49 + .12 * dot(normal, viewMatrix[1].xyz));\n#include <opaque_fragment>')}
  return m
 }
 mats[room]=indoor({})
 mats[lit]=new T.MeshBasicMaterial({vertexColors:true})
 let seed=237938
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 mats[wood]=indoor({map:canvas(256,512,(c,W,H)=>{
  const im=c.createImageData(W,H)
  const grain=Array.from({length:W},()=>noise()*15)
  for(let i=0;i<W;i++)for(let j=0;j<H;j++){
   const k=(j*W+i)*4,l=i+2*Math.sin(j*.012+i*.08)+.7*Math.sin(j*.021+i*.13)
   const v=238+Math.sin(l*.34)*4+Math.sin(l*.074)*5+grain[Math.floor(l+W)%W]+noise()*5
   im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255
  }
  c.putImageData(im,0,0)
 },true)})
 mats[carpet]=indoor({map:canvas(256,256,(c,W,H)=>{
  const im=c.createImageData(W,H)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const k=(j*W+i)*4,alt=((i>>6)+(j>>6))%2
   const weave=alt?i:j
   const v=207+Math.sin(weave*2.7)*6+Math.sin(weave*.8)*4+noise()*39+alt*7
    +Math.sin((alt?j:i)*.42+Math.sin(weave*.37))*5
   im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255
  }
  c.putImageData(im,0,0)
 },true)})
 // One original graphic for all three synchronised displays. No video stills.
 mats[slide]=new T.MeshBasicMaterial({map:canvas(960,540,(c,W,H)=>{
  c.fillStyle='#edf5fa';c.fillRect(0,0,W,H)
  c.fillStyle='#0a477e';c.fillRect(0,0,W,10)
  text(c,'北京中关村学院',W*.5,70,39,'#164269')
  text(c,'ZHONGGUANCUN ACADEMY',W*.5,117,18,'#5480a8')
  for(let i=0;i<5;i++){
   const x=(i<2?350:480)+(i<2?i:i-3)*260,y=i<2?240:421
   for(let j=0;j<7;j++){
    c.beginPath();c.arc(x,y,59,j*tau/7+.016,(j+1)*tau/7-.016)
    c.strokeStyle=['#22598a','#2487c7','#59b7d6','#98cfdd','#64caca','#299fbb','#2876a6'][(i+j)%7]
    c.lineWidth=23;c.stroke()
   }
   for(let j=0;j<3;j++){
    c.fillStyle=j===0?'#5283ac':'#a5c9dc';c.fillRect(x-28,y-10+j*9,56-7*j,4)
   }
  }
 },false)})
}

function seat(x,z,angle=0,office=false){
 at(x,z,angle,()=>{
  const c=office?'343b43':'252b33'
  B(0,.448,0,.482,.086,.456,c)
  shade(0,.043,.89,.021,.862)
  if(office){
   B(0,.128,0,.066,.321,.068,black)
   for(const t of [0,PI/2])at(0,0,t,()=>{
    B(0,.078,0,.527,.052,.044,'454b52')
    for(const s of [-1,1])beam([s*.229,.033,0],[s*.229,.085,0],.044,'21262d',room)
   })
   B(0,.913,.271,.051,.165,.046,black)
   B(0,1.038,.261,.337,.145,.078,'222832')
  }else for(const s of [-1,1])for(const t of [-1,1]){
   beam([s*.215,.04,t*.189],[s*.215,.476,-t*.139],.021,'202331',room)
  }
  // Curved, reclined mesh back with clipped shoulders and a tubular surround.
  const side=[[.207,.46,.184],[.244,.87,.25],[.199,.942,.25]]
  for(let i=0;i<2;i++){
   const [a,y,u]=side[i],[b,Y,v]=side[i+1]
   const points=[[-a,y,u],[a,y,u],[b,Y,v],[-b,Y,v]]
   face(points,'414954',room,undefined,null,[.5,.52,1,.88])
   face([...points].reverse(),'414954',room)
   for(const s of [-1,1])beam([s*a,y,u],[s*b,Y,v],.028,black,room)
  }
  B(0,.924,.25,.417,.036,.043,black)
  if(office)for(const s of [-1,1]){
   B(s*.258,.45,.08,.036,.208,.043,black)
   B(s*.258,.65,.027,.052,.036,.257,c)
  }
 })
}
function frontStage(){
 B(0,.032,-6.2,20.38,.267,1.89,'bd9366')
 W(0,.298,-6.2,20.4,.045,1.91,'edd2a7')
 path(0,-6.2,20.4,1.91,.343)
 for(let i=-11;i<=11;i++)slab(.9*i,.345,-6.2,.008,1.87,'d7b887',room)
 for(let i=-10;i<=10;i++)B(i*.967,.35,-7.135,.96,3.722,.109,i%2?'c6b9a6':'cabeab')
 for(const i of [-1,0,1]){
  const w=i?3.903:6.12,h=w*9/16,y=3.912-h,x=i*8
  B(x,y-.078,-7.002,w+.29,h+.155,.105,black)
  plane(x,y,-6.943,w,h,white,slide)
 }
 for(const x of [-5.2,5.2]){
  B(x,3.205,-6.855,.616,.405,.39,black)
  plane(x,3.24,-6.656,.54,.331,'161b20',room)
  B(x,.045,-4.916,.663,.135,.49,'202329')
  B(x,.176,-5.093,.659,.197,.129,'22262d')
  const a=[x-.331,.374,-5.034],b=[x+.331,.374,-5.034]
  const c=[x+.331,.178,-4.67],d=[x-.331,.178,-4.67]
  face([d,c,b,a],'15181c',room)
  face([a,[a[0],.179,b[2]],d],'22262d',room)
  face([c,[b[0],.179,b[2]],b],'22262d',room)
  stop(x,-4.916,.663,.49)
 }
 // A blue lectern with two gooseneck microphones.
 const p=-4.2
 B(p,.343,-5.978,.86,1.101,.623,'12638b')
 B(p,1.44,-5.978,.944,.046,.71,'2d99bd')
 for(const s of [-1,1]){
  beam([p+s*.256,1.46,-5.87],[p+s*.211,1.75,-6.10],.013,black,room)
  beam([p+s*.211,1.75,-6.10],[p+s*.203,1.77,-6.181],.025,'161920',room)
 }
 label(p,.35,-5.661,.855,1.09,(c,W,H)=>{
  const g=c.createLinearGradient(0,0,W,H)
  g.addColorStop(0,'#11b9da');g.addColorStop(1,'#035da4')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.beginPath();c.arc(W*1.28,H*.93,H*.51,0,tau);c.fillStyle='#7fc6d5';c.fill()
  text(c,'北京中关村学院',W*.5,H*.224,W*.098,'#ffffff')
  text(c,'ZHONGGUANCUN ACADEMY',W*.5,H*.303,W*.039,'#ffffff')
 },384,488)
 stop(p,-5.978,.89,.65,1.75)
}
function lecture(){
 // The chamfered outer wall shortens the stage and rear return. The
 // original aisle and seating positions remain fixed.
 slab(-.8,.035,.9,20.62,16.36,'a5a49e',carpet,2.12)
 at(-.8,0,0,frontStage)
 for(let j=0;j<6;j++)for(const s of [-1,1]){
  const x=s*4.885,z=-3.576+1.728*j
  stop(x,z+.31,7.64,1.239,1.16)
  shade(x,z+.32,1.98,.023,8.91)
  for(let k=-1;k<=1;k++){
   const u=x+k*2.537
   B(u,.223,z-.186,2.438,.514,.042,'d1d6d8')
   B(u,.743,z,2.522,.055,.631,'f7f5ee')
   for(const side of [-1,1])for(const s of [-1,1]){
    const v=u+side*1.168
    beam([v,.114,z+s*.259],[v,.741,z-s*.119],.041,'e8edf0',room)
    B(v,.038,z+s*.259,.075,.083,.076,'525c66')
   }
  }
  for(let i=-3;i<=3;i++){
   const u=x+i*1.06
   seat(u,z+.657,(i*j+s)*.007)
   if(Math.cos(2.95*i+.81*j-.14*s)>.69){
    B(u,.8,z+.016,.30,.014,.218,'286a94')
    slab(u,.815,z+.016,.23,.164,'d4e5ef',room)
   }
   if(Math.sin(3.718*i+1.273*j-.91*s)>.49){
    pole(u+.312,.798,z-.118,.04,.199,'cbe1e6',7,.031,room)
    pole(u+.312,.872,z-.118,.041,.05,'b13339',7,.039,room)
    pole(u+.312,.994,z-.118,.024,.029,'c12734',7,.024,room)
   }
  }
 }
 // Suspended acoustic rafts alternate with recessed black tracks.
 for(let j=0;j<14;j++){
  const z=-6.66+j*1.16
  B(-.8,4.01,z,20.52,.16,j%2?1.144:1.061,'f4f5f4')
  if(j%2)led(-.8,3.977,z,20.26,.039,.115)
  else{
   B(-.8,3.996,z+.569,20.4,.08,.148,'262c32')
   for(let i=-4;i<=4;i++)ceilingUnit(i*2.27,3.991,z+.57,.119)
   if(j%4===2)for(const x of [-7.85,-3.64,3.64,7.85])ceilingUnit(x,4.003,z-.04,.72,.278,2)
  }
 }
 for(let x of [-6.37,6.37])B(x,3.963,1.141,.249,.165,15.718,'e9e8e6')
 for(let j=0;j<14;j++)W(9.483,.04,(j-6.5)*1.16+.9,.064,3.958,1.149,j%3?'cea87f':'cb9f75')
}
function foliage(x,z,y=0){
 B(x,y+.04,z,.718,.541,.718,'f2f2ef')
 slab(x,y+.583,z,.624,.624,'524b3c',room)
 shade(x,z,1.21,y+.026)
 stop(x,z,.73,.73,y+1.51)
 for(let i=0;i<19;i++){
  const a=i*2.39996,k=Math.cos(a),l=Math.sin(a),h=y+1.49-i*.034,r=.219+i*.016
  const mid=[k*r*.61,h,l*r*.61],edge=[k*r,h-.138,l*r],low=[0,h-.237,0]
  beam([x,y+.57,z],[x+mid[0],h,z+mid[2]],.014,'50764b',room,.009)
  for(let j of [-1,1]){
   const p=[mid[0]+l*.091*j,h-.077,mid[2]-k*.091*j]
   const vertices=[low,mid,edge,p].map(([u,y,v])=>[x+u,y,z+v])
   const c=['498143','337044','6e9b4c','698840'][(i+j+1)%4]
   for(const pts of [vertices,[...vertices].reverse()])face(pts,c,room)
  }
 }
}
function workstation(x,z){
 at(x,z,0,()=>{
  stop(0,0,5.79,3.033,1.38)
  shade(0,0,3.72,.028,7.06)
  for(const u of [-2.8,0,2.8]){
   B(u,.048,0,.07,.699,1.522,'d1d9de')
   B(u,.05,0,.134,.043,1.62,steel)
  }
  B(0,.739,0,5.79,.061,1.67,white)
  B(0,.799,0,5.741,.543,.034,'e6ebed')
  for(const u of [-1.447,0,1.447])B(u,.801,0,.024,.399,1.34,'e9edec')
  for(let s of [-1,1])at(0,0,s<0?PI:0,()=>{
   for(let i=0;i<4;i++){
    const u=(i-1.5)*1.447
    B(u,.802,.261,.251,.026,.195,black)
    B(u,.825,.22,.058,.238,.046,'515a61')
    B(u,.942,.265,.626,.372,.047,'20252e')
    plane(u,.963,.291,.591,.334,'304052',room,undefined,[.36,.32,.85,1])
    B(u,.802,.622,.414,.021,.14,'333b43')
    if((i+s)%3===0){
     pole(u-.429,.801,.396,.048,.122,'cbdbdf',8,.052,room)
     pole(u-.429,.923,.396,.044,.003,'735a46',8,.044,room)
    }
    if((i+s)%4===0){
     B(u+.498,.802,.301,.284,.016,.213,'a7c9d5')
     slab(u+.498,.821,.301,.259,.195,'fbfbfa',room)
     B(u+.478,.822,.341,.011,.011,.14,'30476f')
    }
    for(let k=-2;k<=2;k++)slab(u,.824,.623+k*.024,.378,.006,'67737e',room)
    B(u+.286,.801,.626,.066,.037,.105,black)
    B(u-.22,.979,.296,.034,.006,.004,'a5b4ba')
    seat(u,1.207,i*.051-.079,true)
   }
  })
 })
}
function meeting(){
 W(0,.734,-15.27,1.966,.085,5.023,'f5dec1')
 B(0,.047,-15.27,.445,.688,4.312,'dcc1a0')
 B(0,.82,-15.27,.119,.012,4.383,'a79888')
 shade(0,-15.27,6.351,.025,4.485)
 stop(0,-15.27,3.232,5.06)
 for(let i=0;i<4;i++)for(let s of [-1,1]){
  const z=-17.09+i*1.21
  seat(s*1.35,z,-s*PI/2,true)
  if((i+s+2)%3!==0)at(s*.612,z,-s*PI/2,()=>{
   B(0,.82,0,.36,.022,.247,'a5a9af')
   B(0,.842,-.108,.357,.228,.018,black)
   plane(0,.85,-.097,.326,.209,'385976',room)
   slab(0,.843,-.01,.308,.127,'555e65',room)
  })
 }
 B(0,1.03,-20.506,3.699,2.156,.178,'20262d')
 plane(0,1.115,-20.411,3.504,1.971,white,slide)
}
function studio(){
 slab(0,.035,-10.4,18.18,20.64,'c7d0d8',carpet,3.1)
 for(let x of [-4.53,4.53])workstation(x,-6.919)
 workstation(4.53,-15.254)
 at(-4.53,0,0,meeting)
 for(let x of [-7.99,7.99])for(let z of [-2.05,-10.95,-20.143]){
  B(x,.036,z,.899,4.106,.899,blue)
  B(x,.036,z,.95,.098,.95,'5a6a7e')
  for(let s of [-1,1])B(x+s*.292,.136,z+.464,.062,3.959,.061,'2572bd')
  stop(x,z,.96,.96,4.2)
  foliage(x-Math.sign(x)*1.005,z)
 }
 for(let z of [-3.1,-7.51,-11.8,-16.21,-19.46]){
  B(0,3.843,z,18.09,.365,.398,'e2e7e9')
  B(0,3.92,z+.45,18.09,.174,.184,'c9d5d9')
 }
 for(let i=0;i<7;i++)for(let x of [-4.45,4.45]){
  const z=-2.31-i*2.882
  B(x,3.221,z,7.856,.103,.138,'35424e')
  led(x,3.186,z,7.843,.036,.117,'effbff')
  for(let s of [-1,1])B(x+s*3.379,3.321,z,.012,.886,.012,'697583')
 }
 // Recessed blue-backed shelving between the column bays.
 for(let z of [-5.958,-15.84])at(8.91,z,PI/2,()=>{
  stop(0,.18,5.763,.457,2.66)
  B(0,.041,0,5.762,2.671,.17,'356493')
  for(let i=0;i<=6;i++){
   B((i-3)*.943,.043,.227,.057,2.631,.408,'f0f1eb')
   if(i===6)break
   const x=(i-2.5)*.943
   B(x,.048,.389,.898,.834,.052,'e1e6ec')
   B(x,.73,.428,.112,.018,.031,'8293a5')
   for(let j=0;j<4;j++){
    if(Math.cos(2.08*i+j*1.717)<-.06)continue
    for(let k=0;k<6;k++)B(x-.31+k*.064,.925+j*.429,.195,.06,.282+.026*Math.sin(3*k+i),.212,['f5efe8','5882b7','41648b','c1bdb2','ebc292'][(i+j+k)%5])
   }
  }
  for(let j=0;j<=4;j++)B(0,.887+j*.429,.229,5.73,.037,.432,'e4d4bd')
 })
 // Study boards with storage along the base.
 for(let i=0;i<5;i++){
  const x=1.478+i*1.342
  B(x,.04,-20.281,1.333,.758,.721,'eff2f1')
  B(x,.8,-20.266,1.338,.066,.769,'dfc6ab')
  B(x,.508,-19.9,.226,.03,.045,steel)
  B(x,1.121,-20.514,1.322,1.999,.047,'f0f4f6')
 }
 stop(4.16,-20.249,6.73,.793)
}
function passage(){
 slab(0,.036,-10.4,4.607,20.79,'d0cec7',room)
 for(let i=0;i<17;i++)slab(0,.039,-.54-i*1.262,4.29,.011,'888c92',room)
 for(const s of [-1,1]){
  const x=s*2.22,c=s<0?'c49d77':'d5dce3'
  for(const [a,b] of [[-.04,-1.92],[-5.437,-16.809],[-20.26,-20.75]]){
   const w=a-b,z=(a+b)*.5
   if(s<0){
    const n=Math.ceil(w/.742)
    for(let i=0;i<n;i++)W(x,.035,a-w*(i+.5)/n,.16,4.23,w/n,c)
   }else B(x,.035,z,.16,4.23,w,c)
   B(x,.035,z,.19,.131,w,trim)
   stop(x,z,.19,w,4.21)
   for(let i=1;i<Math.ceil(w/.742);i++)B(x,.16,a-w*i/Math.ceil(w/.742),.17,3.949,.013,s<0?'916d51':'9ca6b0')
  }
  for(const z of [-3.681,-18.531]){
   B(x,3.12,z,.194,1.121,3.57,c)
   B(x,3.013,z,.301,.125,3.59,trim)
   for(let k of [-1,1])B(x,.038,z+k*1.701,.273,3,.13,trim)
  }
  for(let z of [-2.1,-6.28,-10.46,-14.64,-18.82])led(s*1.34,3.99,z,.119,.024,3.817)
  slab(s*1.934,.041,-10.4,.044,20.68,s<0?'ab7e58':blue,room)
 }
 // Single freestanding overhead directional panel, clear of the walking volume.
 B(0,2.841,-2.197,3.438,.53,.134,'243b52')
 for(let x of [-1.35,1.35])B(x,3.37,-2.197,.027,.823,.027,steel)
 label(0,2.865,-2.124,3.373,.483,(c,W,H)=>{
  text(c,'←  报告厅',W*.231,H*.504,59,'#ffffff')
  text(c,'共享学习区  →',W*.729,H*.504,59,'#ffffff')
  c.fillStyle='#95b3d3';c.fillRect(W*.485,H*.185,2,H*.63)
 },1024,146)
}
export function seminar(){
 section('C7 · seminar')
 materials()
 at(8,-84,-.09,()=>{
  B(.9,4.169,-10.404,39.544,.212,20.8,'f3f4f6')
  B(.9,.027,-20.8,39.56,4.23,.177,'e5e5e1')
  B(.9,.038,-20.693,39.46,.117,.086,'75726e')
  stop(.9,-20.8,39.56,.177,4.23)
  for(const [x,l,r] of [[-18.8,-20.79,0],[20.6,-20.79,-11],[20.6,-8.95,0]]){
   B(x,.027,(l+r)/2,.213,4.212,r-l,x<0?'b8ac9a':'d9e0e6')
   stop(x,(l+r)/2,.213,r-l,4.21)
  }
  passage()
  at(-11.38,-11.2,-PI/2,lecture)
  at(11.38,0,0,studio)
 })
 academy(foliage)
}
