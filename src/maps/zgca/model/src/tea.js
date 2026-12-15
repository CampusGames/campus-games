import {a,start,teaDeck,cheek} from './teaDeck.js'
import {at,section,box,plane,poly,pole,span,face,beam,slab,block,label,text,PI,tau,path} from './geometry.js'
import {shade} from './garden.js'

const bronze='866343',gold='c29860',ink='393633',cedar='684330'
const porcelain='dadfd4',walnut='4d3329',lamp='ffe6b1'
const script='"STKaiti","Kaiti SC",KaiTi,"Songti SC",serif'

// Looking from the lift towards the open door, the red service wing
// continues underneath the stair on the left. See the photo log in CREDITS.
const frame='242629',rust='874a38'
function nameplate(w,h){
 label(0,6.43,.129,w,h,(c,W,H)=>{
  const paint='#eee9e3'
  c.shadowColor='#210f06';c.shadowBlur=5;c.shadowOffsetY=6
  c.strokeStyle=paint;c.lineWidth=6;c.beginPath()
  c.arc(.079*W,H*.47,H*.345,0,tau);c.stroke()
  text(c,'HH',.079*W,H*.47,H*.414,paint,undefined,500)
  for(const [i,ch] of Array.from('抱朴诚之茶舍').entries())text(c,ch,W*(.236+i*.127),H*.411,H*.727,paint,script,540)
  text(c,'Tea House',W*.809,H*.861,H*.211,paint,'Georgia,serif',500)
  text(c,'名',W*.96,H*.33,H*.26,paint,script)
  text(c,'茶',W*.96,H*.63,H*.26,paint,script)
 },1280,204)
}
function fascia(w){
 box(0,6.12,0,w,2.2,.18,rust)
 box(0,7.349,.094,w,.014,.01,'613a32')
 box(0,6.106,.069,w,.05,.102,frame)
 for(let i=1;i<w/1.6;i++)box(i*1.6-w/2,6.17,.091,.012,2.14,.007,'613a32')
}
// The shop photos show two top-hung leaves on the return facing the lift.
// Replace just the middle pane so there is no reflected "second window"
// under the open sash. The sill is below the lettering strip.
function awning(w){
 const l=w/2-.043,hinge=3.06,sill=1.127
 const corner=(s,t)=>[s*l,sill+t*(hinge-sill),.566-.496*t]
 const glass=[corner(-1,0),corner(1,0),corner(1,1),corner(-1,1)]
 face(glass,'567381','glass')
 face([...glass].reverse(),'53666a','rail')
 for(let i=0;i<4;i++)beam(glass[i],glass[(i+1)%4],.041,frame)
 for(const s of [-1,1]){
  beam([s*l,1.51,.044],corner(s,.32),.022,'948e84')
  box(s*(l-.126),3.031,.074,.17,.056,.064,'736e65')
 }
 block(0,.279,w,.51,2.13,.98,false)
}
function windowBay(w,curtain,words,open=false){
 box(0,.062,0,w,.112,.136,frame)
 for(let y of [1,3.085,3.456,4.785])box(0,y,0,w,.049,.117,frame)
 if(open){
  plane(0,.161,0,w,.857,'4c606a','rail')
  plane(0,3.11,0,w,3.012,'526974','rail')
  awning(w)
 }else plane(0,.161,0,w,5.961,'526974','rail')
 box(-w*.5,.132,0,.057,6,.135,frame)
 box(0,3.12,.01,w,.331,.075,'75372c')
 if(words)ribbonText(w,words)
 if(curtain){
  const n=Math.ceil(w/.123)
  for(let i=0;i<n;i++){
   const x=i*w/n-w/2
   const f=(j)=>-.238+.042*Math.cos(j*2.01)
   face([[x,.19,f(i)],[x+w/n,.19,f(i+1)],[x+w/n,6.12,f(i+1)],[x,6.12,f(i)]],
    i%3?'acb4ab':'959c95','solid',undefined,null,[.69,.69,1,1])
  }
 }
 block(0,0,w,.14,8.29,0,false)
}
function ribbonText(w,words){
 label(0,3.137,.064,w*.86,.29,(c,W,H)=>text(c,words,W/2,H/2,H*.86,'#f3e7dc',script,540,W*.91),256,56)
}
function windows(w,words,liftSide=false){
 const n=words.length
 for(let i=0;i<n;i++)at((i+.5-n/2)*w/n,0,0,()=>{
  const open=liftSide&&(i===1||i===n-1)
  windowBay(w/n,!open&&(i===0||i===n-1||i===1),words[i],open)
 })
}
// Each return has three broad panes of bent glass. The reveal, dark
// sill and burgundy band follow the same radius, with no stacked boxes.
function roundedShop(side){
 const center=6.37,depth=2.37
 const xyz=(a,r,h)=>[side*(center+r*Math.sin(a)),h,depth+r*Math.cos(a)]
 const normal=a=>[side*Math.sin(a),0,Math.cos(a)]
 const atArc=(a,fn)=>{
  const [x,,z]=xyz(a,1.63,0)
  at(x,z,-side*a,fn)
 }
 for(let i=0;i<21;i++){
  const a=i*PI/42,b=(i+1)*PI/42
  const [p,q]=side>0?[a,b]:[b,a]
  const shell=(r,lo,hi,color,k='solid')=>face([
   xyz(p,r,lo),xyz(q,r,lo),xyz(q,r,hi),xyz(p,r,hi)
  ],color,k,undefined,[...normal(p),...normal(q),...normal(q),...normal(p)])
  shell(1.63,.16,6.12,'526974','rail')
  const dr=(i%2?.035:-.035)*side
  face([xyz(p,1.4+dr,.175),xyz(q,1.4-dr,.175),xyz(q,1.4-dr,6.12),xyz(p,1.4+dr,6.12)],
   i%2?'acb4ab':'959c95')
  shell(1.72,6.12,8.32,rust)
  shell(1.73,7.349,7.363,'5a352f')
  shell(1.678,3.12,3.451,'75372c')
  for(const h of [.1,1,3.085,3.456,4.785,6.09])shell(1.69,h,h+.05,frame)
 }
 const words=side>0?['水果','饮品','水果']:['名酒','烟酒','名茶']
 for(let i=0;i<3;i++){
  atArc((i+.5)*PI/6,()=>ribbonText(.85,words[i]))
  atArc(i*PI/6,()=>box(0,.109,0,.048,6.02,.142,frame))
  atArc((i+.5)*PI/6,()=>block(0,0,.88,.19,8.29,0,false))
 }
 atArc(PI/2,()=>box(0,.109,0,.048,6.02,.142,frame))
}
function entrance(){
 plane(0,2.99,0,2.42,3.13,'394851','glass')
 for(const y of [2.97,4.79])box(0,y,0,2.43,.059,.124,frame)
 // Three separate glass lights between the canopy ribs.
 for(let j=-1;j<=1;j++)slab(j*1.04,3.162,.671,.996,1.278,'6c818d','rail')
 for(let j=-1.5;j<=1.5;j++)box(j*1.04,3.09,.67,.054,.098,1.357,frame)
 for(const z of [.036,1.33])box(0,3.068,z,3.21,.139,.079,'202024')
 for(const s of [-1,1]){
  box(s*1.21,.099,0,.092,6.025,.164,frame)
  box(s*1.318,.098,1.067,.07,3,.07,frame)
  block(s*1.318,1.067,.07,.07,3.098,.098,false)
  slab(s*1.318,.102,1.067,.19,.19,'56534f')
  at(s*1.152,.007,s*1.425,()=>{
   const x=-.572*s
   for(let i of [0,2])box(i*x,.117,0,.052,2.844,.066,frame)
   for(let y of [.11,2.92])box(x,y,0,1.19,.076,.074,frame)
   plane(x,.19,0,1.09,2.732,'769fb0','rail')
   for(let z of [-.086,.086])pole(s*-.974,.827,z,.021,1.07,gold,7)
   for(let y of [.916,1.791])box(s*-.974,y,0,.033,.031,.19,gold)
   block(x,0,1.197,.115,2.97,.06,false)
  })
 }
 box(0,3.049,.059,1.63,.022,.045,lamp,'lit')
 slab(0,.102,1.206,2.337,2.375,'812829')
}
function storefront(){
 at(0,4,0,()=>{
  fascia(12.74);nameplate(10.12,1.566);entrance()
 })
 for(const side of [-1,1]){
  at(3.79*side,4,0,()=>windows(5.16,side<0?['品茶','茶礼','茶具','茶叶']:['品茗','体验','茶文化','饮品']))
  roundedShop(side)
  at(8*side,-.815,-side*PI/2,()=>{
   fascia(6.37)
   windows(6.37,['名茶','茶器','茶礼','名酒','饮品'],side>0)
   // Secondary shop lettering on the stair and elevator returns.
   label(0,6.659,.119,5.04,.794,(c,W,H)=>{
    text(c,'抱朴诚之茶舍',W*.55,H*.53,H*.78,'#e6ddd5',script,530,W*.85)
    c.strokeStyle='#e6ddd5';c.lineWidth=4;c.beginPath();c.arc(.071*W,H*.5,H*.32,0,tau);c.stroke()
    text(c,'HH',.071*W,H*.51,H*.33,'#e6ddd5',undefined,500)
   },768,124)
  })
 }
}

function plant(x,y,z,h){
 for(let i=0;i<4;i++){
  const t=i*2.31+z*.78,w=h*.91,dx=Math.cos(t)*w,dz=Math.sin(t)*w
  face([[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz]],
   i%2?'697e3d':'869e5c','leaf',undefined,[0,.91,.25],[.55,.55,1,1])
 }
}
function vase(x,z){
 const c='3f5650'
 pole(x,.072,z,.198,.45,c,14,.328)
 pole(x,.522,z,.328,.118,c,14,.29)
 pole(x,.64,z,.307,.044,'566c62',14)
 pole(x,.682,z,.257,.014,'605140',12)
 for(let i=-2;i<=2;i++){
  const a=i*2.68,dx=Math.cos(a)*.293,dz=Math.sin(a)*.293,h=1.05+i*.176
  beam([x,.671,z],[x+dx,h+.23,z+dz],.018,'6a6337','solid',.012)
  plant(x+dx,h,z+dz,.562)
 }
 block(x,z,.655,.655,1.53,.001,false)
 shade(x,z,1.55,.052)
}

function pendant(x,z,drop){
 const y=3.62-drop
 pole(x,y+.33,z,.012,drop+2.16,ink,5)
 pole(x,y-.277,z,.114,.046,bronze,10)
 pole(x,y-.232,z,.136,.105,lamp,12,.235,'lit')
 pole(x,y-.127,z,.235,.316,lamp,12,.245,'lit')
 pole(x,y+.189,z,.245,.112,lamp,12,.122,'lit')
 pole(x,y+.297,z,.108,.071,bronze,10)
 for(let j=0;j<4;j++)pole(x,y-.092+.078*j,z,.24+j*.002,.008,'c19b65',12)
}
function teaSet(x,y,z){
 at(x,z,.09,()=>{
  box(0,y,0,.64,.037,.32,'46332a')
  for(let j=-4;j<=4;j++)slab(j*.062,y+.038,0,.033,.274,'a37c53')
  for(const s of [-1,1]){
   pole(s*.224,y+.041,.055,.032,.039,porcelain,9,.048)
   pole(s*.224,y+.081,.055,.043,.002,'985c28',9)
  }
  const clay='955137'
  pole(0,y+.042,-.04,.063,.051,clay,10,.094)
  pole(0,y+.093,-.04,.094,.067,clay,10,.062)
  pole(0,y+.16,-.04,.072,.018,'b26940',10,.024)
  pole(0,y+.178,-.04,.015,.022,clay,7)
  beam([-.065,y+.09,-.04],[-.139,y+.161,-.04],.032,clay,'solid',.013)
  beam([.065,y+.137,-.04],[.126,y+.157,-.04],.012,clay)
  beam([.126,y+.157,-.04],[.139,y+.103,-.04],.012,clay)
  beam([.139,y+.103,-.04],[.069,y+.08,-.04],.012,clay)
 })
}
function chair(){
 for(let s of [-1,1]){
  for(let t of [-1,1])beam([s*.216,.09,t*.214],[s*.197,.514,t*.192],.032,walnut)
  box(s*.197,.238,0,.031,.021,.39,cedar)
  beam([s*.197,.477,-.192],[s*.225,.963,-.262],.026,cedar)
 }
 box(0,.462,0,.514,.065,.492,cedar)
 box(0,.531,.008,.461,.057,.44,'97825f')
 box(0,.739,-.23,.372,.095,.045,walnut)
 box(0,.908,-.27,.582,.083,.079,cedar)
}
function setting(x,z){
 at(x,z,0,()=>{
  box(0,.77,0,1.52,.093,.86,cedar)
  for(let j=-2;j<=2;j++)slab(0,.865,j*.165,1.49,.159,j%2?'95643f':'845338')
  box(0,.663,0,1.394,.111,.73,walnut)
  for(let s of [-1,1]){
   for(let t of [-1,1])box(s*.608,.092,t*.298,.079,.679,.078,walnut)
   at(s*1.105,0,s*PI/2,chair)
  }
  shade(0,0,1.55,.09,3.36)
  block(0,0,2.72,.84,1.03,.04,false)
  teaSet(0,.866,0)
  pendant(0,0,1.095)
 })
}
// The counter photograph shows an ash cabinet, a square framed poem,
// a small pine, and an inclined till. Their exact offsets are inferred.
function reception(){
 box(0,.108,-3.867,3.34,4.011,.11,'e7dbc9')
 box(-.15,1.674,-3.775,.923,.923,.057,'632e24')
 label(-.15,1.703,-3.736,.861,.861,(c,w,h)=>{
  c.fillStyle='#f1eee6';c.fillRect(0,0,w,h)
  c.fillStyle='#c9ab7c';c.fillRect(51,51,w-102,h-102)
  c.fillStyle='#e7d3af';c.fillRect(56,56,w-112,h-112)
  const verse='茶香叶嫩芽慕诗客爱僧家碾雕白玉罗织红纱铫煎黄蕊色碗转曲尘花'
  for(const [i,ch] of Array.from(verse).entries()){
   text(c,ch,390-Math.floor(i/7)*72,111+(i%7)*47,43,'#423329',script,470)
  }
  c.fillStyle='#93402d';c.fillRect(91,341,26,26)
 },512,512)
 box(.45,1.483,-3.77,.154,.134,.039,'dfd5c6')
 plane(.45,1.52,-3.747,.112,.077,'657779')
 box(0,.118,-3.49,3.303,.781,.588,'988476')
 box(0,.899,-3.49,3.34,.046,.658,'d6c0a7')
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.548
  box(x,.163,-3.184,.542,.716,.024,'b8a493')
  box(x+(i%2?-.223:.223),.695,-3.157,.025,.025,.052,'907756')
 }
 // Irregular, flattened clusters on a bent trunk.
 box(.739,.945,-3.458,.41,.143,.294,'55392e')
 slab(.739,1.089,-3.458,.386,.274,'5b4d30')
 beam([.71,1.087,-3.48],[.827,1.388,-3.42],.052,'574334','solid',.04)
 beam([.827,1.388,-3.42],[.752,1.764,-3.49],.04,'4b3729','solid',.015)
 for(let i=0;i<8;i++){
  const x=.76+Math.cos(i*3.72)*(.317-.032*i),y=1.384+i*.069,z=-3.443+Math.sin(i*3.72)*.146
  beam([.786,y-.118,-3.452],[x,y,z],.018,'60422d','solid',.008)
  for(let j=0;j<5;j++){
   const t=j*2.4,X=x+.089*Math.sin(t),Z=z+.078*Math.cos(t)
   pole(X,y-.014+.024*Math.sin(t),Z,.092,.078,j%2?'465434':'5e6c41',6,.037)
  }
 }
 at(1.38,-2.31,-.49,()=>{
  box(0,1.144,0,.34,.132,.273,'817e78')
  box(0,1.27,-.006,.083,.227,.062,'464644')
  const screen=[[-.19,1.314,.1],[.19,1.314,.1],[.19,1.59,-.048],[-.19,1.59,-.048]]
  face(screen,'413f40');face([...screen].reverse(),'464746')
  for(let i=0;i<4;i++)beam(screen[i],screen[(i+1)%4],.014,'262526')
 })
}
// Planting and weathered stone near the foot of the stairs. The photos
// do not establish the full outline of the room behind the shopfront.
function rockGarden(){
 box(0,.089,0,1.794,.253,.867,'987457')
 slab(0,.345,0,1.722,.798,'62584a')
 for(let j=0;j<9;j++){
  const x=(j-4)*.161,z=.096*Math.sin(j*2.14),h=.41+.69*Math.sin((j+1)*.333)+.139*Math.cos(j*2.54)
  pole(x,.346,z,.228,h,'5b4c3b',7,.128)
  for(let k=0;k<4;k++)pole(x+.104*Math.sin(k*2.14),.286+h*.93,z+.112*Math.cos(k*2.14),.124,.132,
   ['646433','75814e','5b6c42','564732'][k],6,.061)
 }
 for(let j=0;j<3;j++){
  const x=-.563+j*.539,h=1.79+j*.204
  beam([x,.32,-.198],[x-.158,h,-.19],.017,'716640')
  for(let k=0;k<4;k++)plant(x-.133+.126*Math.sin(k*2.41+j),h-.55+.14*k,-.172,.27)
 }
 block(0,0,1.79,.856,1.8,.08,false)
}
function bar(){
 box(0,.084,-4.025,11.42,4.12,.186,'ae8561')
 block(0,-4.057,11.46,.26,4.21,.02,false)
 reception()
 at(-6.6,-2.972,-.07,rockGarden)
 for(let s of [-1,1]){
  at(s*3.512,-3.68,0,()=>{
   box(0,.15,0,3.43,.81,.58,cedar)
   for(let j=-2;j<=2;j++)box(j*.667,.22,.303,.656,.693,.034,'936545')
   for(let j=-1;j<=1;j++)box(j*1.66,.978,0,.044,2.58,.49,walnut)
   for(let i=0;i<4;i++){
    const y=.955+.657*i
    box(0,y,0,3.44,.051,.538,walnut)
    box(0,y-.014,.189,3.22,.018,.031,lamp,'lit')
    for(let j=0;j<8;j++){
     const x=(j-3.5)*.386,h=.253+.036*(j%3)
     const c=['859580','6d4440','c39858','506263'][((j>>1)+i)%4]
     pole(x,y+.052,0,.098,h,c,8)
     pole(x,y+.052+h,0,.103,.037,gold,8)
     plane(x,y+.142,.098,.088,.122,'e6d2a5')
    }
   }
  })
  pendant(s*1.383,-2.34,.874)
 }
 box(0,.084,-2.25,4.49,.976,.816,'bbaa94')
 for(let i=-2;i<=2;i++)box(i*.887,.158,-1.825,.88,.87,.048,'c0afa0')
 box(0,.161,-1.794,4.43,.038,.037,'ab9785')
 box(0,1.062,-2.25,4.61,.082,.95,'d5c6ac')
 block(0,-2.25,4.62,.96,1.18,0,false)
 teaSet(-.846,1.144,-2.18)
}
export function tea(){
 section('C4 · Tea house and glass lift')
 at(...start,a,()=>{
  slab(11.5,.067,-11,25,24,'e0dcd6','pave',4.48)
  path(11.5,-11,25,24,.067)
  // Broad bands of grey setts in the forecourt. Match the running bond
  // of the adjacent pavers and stop at the sill rather than inside the room.
  for(let j=0;j<5;j++){
   const z=-10+4.25*(j-2)
   const start=j===0||j===4?-.98:8.09,end=23.98
   slab((start+end)/2,.074,z,end-start,1.12,'898b8c','pave',4.48)
   for(let k=0;k<14;k++){
    const x=start+.56+k*1.68
    if(x>end-.36)break
    slab(x,.08,z+(k%2?.28:-.28),.542,.271,k%3?'b4b3ac':'a5a2a2')
   }
  }
  teaDeck()
  // Continue the two stair-side windows to the curved shop corners.
  // There is no exposed blank wall between the shop and the rear door.
  const right=cheek(-5.85),left=cheek(5.85)
  const returns=[left,[0,-2],[0,-18],right]
  poly(returns,.084,'d0bda3','pave')
  for(const [a,b,n] of [[left,returns[1],1],[returns[2],right,5]]){
   span(a,b,w=>{
    fascia(w)
    for(let i=0;i<n;i++)at(w*((i+.5)/n-.5),0,0,()=>windowBay(w/n,true,'品茗'))
   })
  }
  for(let s of [-1,1])span(s===1?[0,-2]:[0,-18],s===1?[0,-4]:[0,-16],w=>block(0,0,w,.21,8,0,false))
  at(4,-10,-PI/2,()=>{
   box(0,.033,0,15.82,.05,7.97,'77746e')
   slab(0,.088,-.58,15.885,6.82,'ccba9e','pave',4.64)
   slab(0,.088,3.42,13.81,1.18,'ccba9e','pave',4.64)
   path(0,0,15.89,8,.088)
   storefront()
   for(const s of [-1,1]){
    box(6.77*s,.085,-3.92,2.43,6.05,.192,'815548')
    for(const z of [-1.411,1.684])setting(4.23*s,z)
    vase(s*6.49,2.235)
    box(s*7.53,5.91,0,.28,.055,5.26,'d4b382','lit')
   }
   box(0,6.11,-.78,15.85,.175,6.38,'bda484')
   box(0,6.11,3.22,13.09,.175,1.62,'bda484')
   box(0,4.161,-3.965,15.88,4.16,.184,cedar)
   for(let i=-23;i<=23;i++)box(i*.294,6.048,0,.055,.067,7.84,'8c6444')
   // Framed tea verse and an ink-red seal, inspired by the photo essay.
   for(const s of [-1,1])for(const i of [0,1]){
    const x=s*(5.99+i*.932)
    box(x,1.157,-3.765,.83,2.41,.068,walnut)
    label(x,1.224,-3.724,.735,2.277,(c,W,H)=>{
     c.fillStyle='#e8dbbf';c.fillRect(0,0,W,H)
     const lines=['茶香叶嫩芽','慕诗客爱僧家','碾雕白玉罗织红纱','铫煎黄蕊色碗转曲尘花']
     const phrase=lines[(s<0?2:0)+i]
     for(const [j,ch] of Array.from(phrase).entries())text(c,ch,W*.5,H*(.11+.758*j/(phrase.length-1)),Math.min(116,H*.71/phrase.length),'#382720',script,500)
     c.fillStyle='#a43229';c.fillRect(W*.18,H*.883,31,31)
    },256,768)
   }
   bar()
  })
 })
}
