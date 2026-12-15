import {at,section,box,plane,pole,span,face,beam,slab,poly,block,label,text,rnd,tint,pick,PI,tau,path,mats} from './geometry.js'
import {lite,roofJoints} from './courtDetail.js'
import {bed,hedge,shrub,tree,shade,lamp,bench} from './garden.js'
const ivory='eee6da',limestone='dfddda',bronze='b77851',copper='cb8a5f',steel='4b4946',black='2c343a'
const panes=['375262','405864','426176','354953','4b6172','3b5969']
const brass=['c38b68','cf9469','b87951','d19e78','c48c63']
export const ang=.128
export function letters(x,y,z,w,h,str,color='#ffffff',shadow=true){
 label(x,y,z,w,h,(c,W,H)=>{
  if(shadow){c.shadowColor='#172131';c.shadowBlur=5;c.shadowOffsetY=5}
  text(c,str,W/2,H*.54,H*.88,color,undefined,650,W*.95)
 },512,Math.round(512*h/w))
}
function doors(x,side){
 at(x,0,0,()=>{
  for(let a of [-1,1]){
   box(a*2.24,.04,.63,.15,4.04,1.42,'965934')
   box(a*2.24,.02,1.35,.045,4.1,.042,'f1c397')
   // Transom and sidelights belong to this doorway, not the curtain wall.
   plane(a*1.893,.034,.118,.571,3.234,'304756','glass')
   if(side===1)for(let y of [1.13,1.74]){
    box(a*1.897,y,.166,.542,.578,.054,'c7a771')
    label(a*1.897,y+.093,.196,.51,.374,(c,W,H)=>{
     c.fillStyle='#efe0b7';c.fillRect(0,0,W,H)
     text(c,y<1.7?'北京中关村学院':'中关村人工智能研究院',W/2,H*.51,H*.162,'#4e4237',undefined,550,W*.93)
    },384,256)
   }
   box(a*1.87,2.93,.17,.56,.025,.21,'fdf2be','lit')
  }
  for(let i=-1;i<=1;i++)plane(i*1.439,3.335,.135,1.429,.63,'324b57','glass')
  for(let k of [-.72,.72])box(k,3.335,.143,.032,.63,.054,steel)
  plane(0,4.113,.133,4.61,.519,'384f61','glass')
  box(0,3.97,.65,4.64,.15,1.46,'915737')
  box(0,4.07,1.39,4.65,.047,.048,'fcd5a8')
  box(0,3.91,.72,3.46,.036,.079,'fff7dd','lit')
  for(let i=0;i<4;i++){
   let u=(i-1.5)*.79
   box(u,.04,.155,.78,3.18,.1,'243741','glass')
   for(let j of [-1,1])box(u+j*.38,.04,.225,.041,3.24,.054,'9c9a91')
   box(u,.05,.22,.78,.14,.045,'696c6e')
   box(u,.98,.23,.77,.055,.06,'b0b7b9')
   let v=u+((i%2)?-.27:.27)
   box(v,.55,.309,.042,1.85,.054,'d8d4c7')
   for(let b of [.61,2.34])box(v,b,.27,.04,.035,.085,'b6b2ae')
  }
  box(0,3.27,.22,3.27,.14,.09,'afb1ac')
  for(const side of [-1,1]){
   box(side*1.613,.035,.189,.054,3.289,.148,'827e78')
   box(side*1.898,3.264,.152,.58,.058,.083,steel)
  }
  slab(0,.023,.88,3.21,1.24,'373c40')
  for(let i=0;i<15;i++)slab(0,.027,.34+i*.076,3.15,.026,'525454')
  letters(0,4.134,1.316,2.56,.757,side===1?'C5-1':'C9-1')
 })
}
// Split the actual glass, frame and spandrel geometry around openings.
// A tilted sash projects beyond the glazing, so it must fit an uncut bay.
export function outsideOpening(left,right,gap){
 if(!gap||right<=gap[0]||left>=gap[1])return [[left,right]]
 return [[left,gap[0]],[gap[1],right]].filter(([lo,hi])=>hi-lo>.016)
}
function windows(w,h,y,module,deep,style,edge=true,gap=null,masked=[]){
 const n=Math.max(2,Math.round(w/module)),s=w/n
 for(let j=0;j<n;j++){
  const start=j*s-w/2,end=start+s,p=pick(panes)
  const vent=deep&&rnd()<.047
  for(const [a,b] of outsideOpening(start,end,gap)){
   const x=(a+b)*.5,width=b-a
   // Never hinge a pane through an opaque insert or into a door.
   const open=vent&&y>=4&&j>0&&j<n-1&&Math.abs(width-s)<.001&&
    !masked.some(([u,d])=>Math.abs(u-x)<d/2+width*.46)
   const shade=deep&&!open&&y>4&&(j*13+Math.floor(y*3))%11<3
   if(deep)lite(a,b,y,h,.014,p,open,shade ? .757+.322*(j%4):0)
   else plane(x,y,.014,width,h,p,'glass',undefined,[.67,.67,1,1])
   box(a+.026,y,.074,.052,h,.145,style===0?'6b6159':black)
  }
 }
 if(deep)crosspiece(w,y+h*.64,.073,.051,.085,'514f4d',gap)
 if(edge)box(w/2,y,.077,.06,h,.154,black)
}
function crosspiece(w,y,z,h,d,color,gap){
 for(const [l,r] of outsideOpening(-w/2,w/2,gap))box((l+r)*.5,y,z,r-l,h,d,color)
}
function mainFront(w,side,rear=false,short=false,building=side){
 // Four storeys set between a continuous sill and a coping line.
 const h=18.9
 // Reserve the third-storey link behind the recessed glass entrance.
 const link=rear&&!short&&building===1?[-28.35,-23.59]:null
 if(link){
  box(0,0,-.35,w,9.29,.655,'bdb8ae')
  crosspiece(w,9.29,-.35,4.32,.655,'bdb8ae',link)
  box(0,13.61,-.35,w,h-13.61,.655,'bdb8ae')
 }else box(0,0,-.35,w,h,.655,'bdb8ae')
 const entry=side*(-w/2+5.35)
 const threshold=!short&&!rear?[entry-2.3,entry+2.3]:null
 // Only the outer short face of C5 faces the running deck. Its
 // counterpart across the flag court is a complete window wall.
 const landing=short&&side===1&&building===1?[-6.21,-.99]:link
 const mid=short?0:(rear?2.1*side:-.3*side),sw=short?w*.56:w*.47
 const lower=[[-sw/2-.84+mid,1.25],[sw/2+.84+mid,1.25]]
 if(threshold&&side===1)lower.push([entry+4.33,1.49],[entry-3.74,.1])
 if(rear&&!short&&building<0)lower.push([w/2-6.92,1.54])
 if(!short)for(let j=0,n=Math.round(sw/3.46);j<=n;j++)
  lower.push([mid-sw/2+j*sw/n,j%3===0?1.04:.62])
 const n=Math.round((w-2.4)/1.53),pitch=(w-2.4)/n
 const infill=idx=>!short&&[1,4,7,11,14,17,20,22,25,28,31,35,38,41].includes(idx)
 const upper=[]
 for(let j=0;j<n;j++){
  const u=-w/2+1.2+(j+.5)*pitch,idx=side===1?j:n-1-j
  if(infill(idx)||!short&&idx%8===6)upper.push([u,1.76])
 }
 windows(w,4.61,0,1.62,true,1,true,threshold)
 windows(w,4.61,4.62,1.62,true,1,true,null,lower)
 windows(w,4.43,9.36,1.54,true,0,true,landing,upper)
 windows(w,4.43,13.8,1.54,true,0,true,null,upper)
 for(let y of [4.05,8.59,13.09])crosspiece(w,y,.072,.55,.092,'374650',y===4.05?threshold:y===13.09?landing:null)
 for(let y of [0,4.61,9.25,13.76])crosspiece(w,y,.123,.085,.16,'726b62',y===0?threshold:y===9.25?landing:null)
 at(mid,0,0,()=>{
  if(!short)for(let y of [0,3.64,8.14])box(0,y,.155,sw,y===0?.57:1.41,.25,limestone)
  const n=Math.round(sw/3.46)
  if(!short)for(let j=0;j<=n;j++)box(-sw/2+j*sw/n,0,.147,j%3===0?1.04:.62,9.22,.267,limestone)
  for(let i of [-1,1])box(i*(sw*.5+.84),0,.15,1.25,9.24,.27,'b77450')
 })
 if(threshold){
  doors(entry,side)
  if(side===1){
   // The C5-1 portal has a lower return of dark mullions on the
   // pergola side, and one broad copper pier before the planted bays.
   box(entry+4.33,0,.113,1.49,8.97,.274,'bd8058')
   for(let y of [2.12,4.24,6.36,8.48])plane(entry+4.33,y,.253,1.493,.018,'97684c')
   box(entry-3.74,.025,.138,.091,8.882,.298,'5c6161')
   box(entry-3.757,.054,.169,1.347,2.881,.095,'a7aba7')
   plane(entry-3.755,1.549,.219,1.332,.023,'767778')
   box(entry-1.1,8.452,.224,8.54,.411,.497,'706257')
  }
 }
 if(rear&&!short&&building<0){
  // Bronze corner bay of the lower curtain wall, seen from the light well.
  const x=w/2-6.92
  box(x,0,.148,1.537,8.97,.313,'bc764c')
  box(x+3.85,4.17,.153,6.17,.816,.261,'a38b78')
  for(let j=0;j<4;j++)plane(x,1.83+j*1.914,.309,1.536,.015,'925e40')
 }
 for(let j=0;j<n;j++){
  const u=-w/2+1.2+(j+.5)*pitch,idx=side===1?j:n-1-j
  const a=infill(idx)
  if(a||!short&&idx%8===6){
   let width=a?1.08:.54,shift=pick([-.32,0,.32])
   for(let f=0;f<2;f++){
    const t=u+(f?-shift:shift),y=f?13.76:9.37
    const c=pick(brass)
    if(link&&!f&&t+width/2>link[0]&&t-width/2<link[1])continue
    box(t,y,.16,width,f?4.42:4.39,.19,c)
    plane(t,y+1.1,.258,width-.006,.017,'986049')
    plane(t,y+3.21,.258,width-.006,.016,'a26c50')
   }
  }
  // Folded copper blades: a slender full-height stem plus one stepped
  // projecting fold. Alternate the projecting segment across the transom.
  const x=(j+1)*w/(n+1)-w/2
  const base=landing&&x>landing[0]-.08&&x<landing[1]+.08?13.71:9.32
  const dep=short?.187:idx%4===1?.421:.329
  box(x,base,.116+dep*.5,.074,18.16-base,dep,'a36c4c')
  plane(x,base+.014,.119+dep,.073,18.104-base,short?'755035':'dbac84')
  if(!short&&idx%3!==0){
   const size=pick([3.47,4.18,5.12,6.19])
   if(link&&base>9.32)continue
   const y=idx%4===1?18.12-size:idx%4===0?13.73-size*.5:9.39
   const projection=idx%5===0?.39:.488
   box(x,y,.114+dep+projection*.5,.077,size,projection,'976044')
   plane(x,y,.118+dep+projection,.078,size,'d49d78')
  }
 }
 for(let i of [-1,1]){
  box(i*(w/2-.76),9.24,.205,1.52,9.61,.73,ivory)
  for(let y of [12.29,15.44,18.14])box(i*(w/2-.76),y,.571,1.52,.023,.009,'aa9987')
 }
 if(landing){
  crosspiece(w+.38,8.92,.23,.7,1.6,'decebb',landing)
  box((landing[0]+landing[1])/2,8.92,.23,landing[1]-landing[0],.36,1.6,'decebb')
 }else{
  box(0,8.92,.23,w+.38,.7,1.6,'decebb')
 }
 box(0,8.9,.963,w+.42,.044,.11,'c4a581')
 box(0,18.13,.27,w+.42,.91,1.74,'efdfcc')
 box(0,19.04,.24,w+.45,.073,1.81,'e6d9ca')
 for(let i=1;i<w/2.55;i++){
  let u=i*2.55-w*.5
  box(u,18.16,1.145,.017,.87,.014,'b6a491')
  if(!link||u<link[0]||u>link[1])box(u,8.93,1.036,.019,.67,.014,'ab9583')
 }
 if(!short&&!rear){
  letters(side*(w/2-1.62),17.0,.93,2.57,1.6,building===1?'C5':'C9')
  if(building===1)label(side*(w/2-.8),9.98,.68,1.26,.58,(c,W,H)=>{
    c.fillStyle='#172c6e';c.fillRect(0,0,W,H);c.fillStyle='white';c.fillRect(W*.69,0,W*.31,H)
    text(c,'大牛房二环路',W*.34,55,43,'white');text(c,'17 号 院',W*.34,159,92,'white');text(c,'5',W*.84,H*.51,170,'#c3392e')
  },512,232)
 }
}
// The street-facing end at C9 steps back. The terrace rail, lower
// storefront band and stone return are visible from the far court stair.
function terraceEnd(){
 const depth=24.4,width=9.46
 at(-30-width/2,-depth/2,0,()=>{
  block(0,0,width,depth,9.39)
  box(0,.013,0,width-.16,9.18,depth-.17,'484b50')
  slab(0,9.326,0,width,depth,'dbd8d2','pave',4.23)
  for(let side of [-1,0,1])at(side?0:-width/2,side*depth/2,side?(side>0?0:PI):PI/2,()=>{
   const w=side?width:depth,n=Math.round(w/1.48),pitch=w/n
   for(let j=0;j<n;j++){
    const x=-w/2+(j+.5)*pitch
    for(let k=0;k<2;k++)lite(x-pitch/2,x+pitch/2,k?4.9:0,k?3.54:4.14,.012,'425568',false,(j+3*k)%7===2?.976:0)
    box(x-pitch/2+.017,.02,.051,.061,8.47,.113,'373a3f')
    if(j)for(const y of [4.165,8.42])plane(x-pitch/2,y,.165,.016,.729,'705943')
   }
   for(const y of [4.129,8.405])box(0,y,.048,w,.805,.213,'a3876e')
   for(const y of [3.23,7.55])box(0,y,.037,w,.053,.113,'31363b')
   box(0,9.193,.079,w+.054,.13,.314,'cfbca8')
   box(0,9.337,-.238,w,.091,.129,'787b7c')
   box(0,10.432,-.238,w,.045,.077,'b7b8b8')
   plane(0,9.41,-.238,w,1.022,'a4c9cf','rail')
   for(let j=0;j<n;j++)box(-w/2+.062+j*pitch,9.417,-.238,.044,1.023,.045,'a7a6a0')
  })
  // Recessed corner of the upper volume; the end terrace remains open.
  const x=1.02,z=3.32
  box(x,9.32,z,6.21,8.52,15.74,'d6d2cc')
  block(x,z,6.21,15.74,17.9,9.26,false)
  box(x,17.82,z,6.44,.191,15.98,'efebe3')
  for(let side of [-1,1])at(x,z+side*7.87,side<0?PI:0,()=>{
   for(let j=1;j<=4;j++)plane((j-2.5)*1.242,9.36,.004,.017,8.45,'b0ada6')
   for(let y of [10.74,12.37,13.99,15.62,17.25])plane(0,y,.004,6.192,.019,'b9b6ad')
  })
  at(x-3.105,z,PI/2,()=>{
   for(let j=0;j<10;j++){
    const u=(j-4.5)*1.57
    if(j===0||j===9||j===4||j===5)continue
    for(let y of [9.46,13.79])lite(u-.752,u+.752,y,3.87,.015,'3d5464',false)
    box(u-.761,9.455,.026,.067,8.23,.075,'494f52')
   }
  })
 })
}
function roof(w,d,Y,side){
 const west=side<0
 slab(0,Y,-d/2,w-.36,d-.36,'fafafa','roof',9.6)
 roofJoints([[-w/2,-d],[w/2,-d],[w/2,0],[-w/2,0]],Y,0)
 for(let s of [-1,1]){
  box(s*(w/2-.21),Y,-d/2,.35,.66,d,'c1bcb1')
  box(0,Y,-d/2+s*(d/2-.22),w,.66,.35,'d9d2c4')
  box(0,Y+.65,-d/2+s*(d/2-.22),w,.08,.47,'f1ece7')
 }
 // The long service enclosures are offset on the two roofs. The plant
 // groups are diagrammatic; counts and profiles are not surveyed.
 const dx=west?-3.65:-.69,dz=west?-18.4:-17.03,W=west?30.1:31.46,D=west?8.95:9.1
 at(dx,dz,0,()=>{
  box(0,Y,0,W,2.24,D,'cfccc5')
  box(0,Y+2.24,0,W+.28,.19,D+.36,'ece7de')
  for(let s of [-1,1]){
   box(0,Y+2.427,s*D*.5,W+.223,.102,.14,'e1ddd4')
   box(s*W*.5,Y+2.427,0,.14,.102,D-.018,'e1ddd4')
   box(0,Y+.214,s*(D*.5+.009),W-.9,1.756,.036,'777a77')
   for(let j=0;j<7;j++)box(0,Y+.285+j*.268,s*(D*.5+.064),W-.66,.072,.121,'b8b9b5')
  }
  const n=west?7:4
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*(W-.74)/n
   slab(x,Y+2.434,0,(W-.88)/n-.091,D-.57,west?(j%2?'b6bcbb':'bfc4c2'):'e2e0d9')
   if(!west)continue
   slab(x,Y+2.442,-.58,(W-.88)/n-.264,.248,'aeb2b0')
  }
  const z=west?D*.5+1.944:-D*.5-1.996
  const x0=west?1.42:-6.84,units=west?4:5
  for(let i=0;i<units;i++){
   const x=x0+i*2.603
   box(x,Y,z,2.261,.181,2.492,'999b99')
   box(x,Y+.18,z,2.119,1.452,2.26,'b6bcbd')
   pole(x,Y+1.632,z,.819,.064,'797d7d',12)
   pole(x,Y+1.691,z,.715,.021,'4a5356',12)
   for(let j=0;j<4;j++)at(x,z,j*PI*.25,()=>slab(0,Y+1.72+j*.001,0,1.511,.044,'a3aaaa'))
   for(let s of [-1,1])box(x,Y+.324,z+s*1.133,1.92,.921,.037,'858e90')
  }
  const v=z+Math.sign(z)*1.541
  for(const gap of [0,.286]){
   const q=v+gap
   beam([x0-.69,Y+.916,q],[x0+units*2.603,Y+.916,q],.108,'acb4b6')
   beam([x0+units*2.603,Y+.916,q],[x0+units*2.603,Y+.917,z>0?D/2:-D/2],.108,'b5bab9')
  }
  for(let j=0;j<units;j++)box(x0+2.603*j,Y,v+.139,.163,.911,.56,'919697')
 })
}
// Each projecting belt stops just beyond the face. Close the remaining
// outside quadrant once, here at the common corner of its two elevations.
function cornerReturns(w,d){
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*w/2,z=(sz-1)*d/2
  for(const [base,h,start,end,c] of [
   [8.921,.698,.184,1.026,'decebb'],
   [9.609,8.531,-.005,.566,ivory],
   [18.136,.902,.202,1.137,'efdfcc'],
   [19.043,.064,.217,1.141,'e6d9ca']
  ]){
   const q=(start+end)/2
   box(x+sx*q,base,z+sz*q,end-start,h,end-start,c)
  }
 }
}
export function c5(){
 for(let s of [1,-1]){
  section(s===1?'C5-1':'C9')
  let w=60,d=34
  at(s*12,0,-ang*s,()=>at(s*w/2,0,0,()=>{
   if(s===1){
    box(0,.01,-d/2,w-.34,9.23,d-.34,'433f40')
    box(0,13.61,-d/2,w-.34,4.64,d-.34,'433f40')
    block(0,-d/2,w+.26,d+.26,9.24)
    block(0,-d/2,w+.26,d+.26,19.39,13.61,false)
   }else{
    box(0,.01,-d/2,w-.34,18.24,d-.34,'433f40')
    block(0,-d/2,w+.26,d+.26,19.39)
   }
   mainFront(w,s)
   at(0,-d,PI,()=>mainFront(w,-s,true,false,s))
   for(let j of [-1,1])at(j*w/2,-d/2,-j*PI/2,()=>mainFront(d,j,true,true,s))
   cornerReturns(w,d)
   roof(w,d,18.37,s)
   if(s<0)terraceEnd()
   at(-s*w/2,-d*.5,s*PI/2,()=>{
    for(let j=0;j<7;j++)box(-12+j*4,0,.31,.51,9,.51,'b88459')
   })
   for(let j=0;j<2;j++){
    let x=s*(1+j*17.3)
    bed(x,2.27,16.75,3.59)
    hedge(x,3.78,16.3,.55,.14,.47)
    for(let i=0;i<4;i++){
     let X=x-6.22+i*4.06
     if(i%2===0)shrub(X,2.47,1.8,.16,pick(['8aaf4c','799048']))
     else tree(X,2.37,4.63+rnd(),.16)
    }
   }
   for(let x of [-20,0,22])lamp(x,4.22,0,3.96)
  }))
 }
 section('C5 · pergola')
 for(let j=0;j<20;j++){
  let z=.3-j*1.79,w=24+z*Math.tan(ang)*2+.13
  box(0,18.29,z,w,.71,j===0||j===19?1.6:.52,j%3?'dfc7af':'e5d2ba')
  if(j===0||j===19)box(0,19,z,w,.112,1.72,'eedece')
 }
 for(let s of [-1,1])at(s*12,0,-s*ang,()=>{
  box(.03,18.19,-17,1.48,.9,34,'efe4d5')
  box(0,8.92,-17,1.39,.7,34,'e3d5be')
 })
}
export function companion(x,z,a,w,d,style=0){
 at(x,z,a,()=>{
  const h=18.6
  const hall=style==='C7'
  if(hall){
   // C7's ground floor is a walkable interior study. Keep only the
   // upper storeys solid and preserve the clear opening between jambs.
   box(0,4.46,-d/2,w-.32,h-4.74,d-.32,'505563')
   block(0,-d/2,w,d,h+.7,4.46)
   for(let sign of [-1,1]){
    block(sign*(w/4+1),0,w/2-2,.18,4.46,0,false)
    block(sign*(w/2-.2),-d/2,.22,d,4.46,0,false)
    box(sign*2.12,.02,.18,.24,3.58,.68,'8e6848')
    box(sign*2.032,.04,.532,.041,3.53,.042,'dfc89b')
   }
   block(0,-d,w,.16,4.46,0,false)
   box(0,3.58,.63,4.74,.27,1.66,'79573f')
   box(0,3.52,.9,3.45,.059,.09,'fff0dc','lit')
   letters(0,3.88,1.41,2.91,.56,'C7')
  }else{
   box(0,0,-d/2,w-.32,h-.28,d-.32,'505563')
   block(0,-d/2,w,d,h+.7)
  }
  for(let j=0;j<4;j++){
   let l=j%2?d:w
   at(j===1?w/2:j===3?-w/2:0,j%2?-d/2:j===2?-d:0,-PI/2*j,()=>{
    for(let f=0;f<4;f++){
     let y=f*4.5
     windows(l,4.5,y,1.86,false,0,true,hall&&j===0&&f===0?[-2.08,2.08]:null)
     box(0,y+3.81,.09,l,.7,.19,f===1?bronze:'566678')
    }
    for(let s of [-1,1])box(s*(l/2-.55),0,.27,1.24,h,1.09,'eaded0')
    box(0,17.78,.29,l+.33,.95,1.41,ivory);box(0,8.14,.25,l+.31,1.24,1.2,bronze)
    for(let j=1;j<l/4.63;j++){
     let px=j*4.63-l/2
     if(!hall||Math.abs(px)>2.48)box(px,0,.2,.52,8.14,.48,limestone)
     box(px,9.25,.27,1.02,8.58,.62,j%3===1?'dbac84':limestone)
    }
    if(j===0)letters(-l*.36,16.84,.94,2.7,1.31,style)
   })
  }
  roof(w,d,18.35,1)
 })
}
