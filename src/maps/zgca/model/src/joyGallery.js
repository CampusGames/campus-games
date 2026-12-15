import {beam,block,box,face,label,path,plane,pole,slab,tau,text} from './geometry.js'
import {joyBottom as F} from './joyPlan.js'

// The north shops are seen from the foot of the broad stair. Only the
// window returns and the external seating are visible in the courtyard views.
const graphite='293238',silver='bcbfc0',light='ffe5af'

function storefront(a,b,y,h,z,bays,door=-1){
 const x=(a+b)/2,w=b-a,p=w/bays,back=-57.94,depth=z-back
 block(x,(z+back)/2,w,depth+.15,y+h,y,false)
 plane(x,y,back,w,h,'344d60','glass')
 plane(x,y+.08,z,w,h-.12,'8daeb7','rail')
 for(const side of [-1,1]){
  box(x+side*(w/2-.065),y,(z+back)/2,.13,h,depth+.08,'525758')
 }
 for(let i=0;i<bays;i++){
  const u=a+(i+.5)*p
  if(i>0)box(u-p/2,y,z+.022,.065,h,.127,graphite)
  if(door>=0&&(i===door||i===door+1)){
   const dir=i===door?1:-1
   box(u,y+2.95,z+.065,p-.06,.096,.105,silver)
   box(u+dir*(p/2-.175),y+.74,z+.165,.045,1.56,.052,silver)
   for(const v of [.85,2.19])box(u+dir*(p/2-.175),y+v,z+.095,.036,.042,.146,graphite)
  }else{
   box(u,y+.02,z-.12,p-.055,.21,.34,'4c4c49')
  }
  plane(u,y+3.11,z-.83,p-.21,.056,light,'lit')
 }
 for(const v of [.05,3.24,h-.19])box(x,y+v,z+.036,w,.103,.12,graphite)
}

function parasol(x,z){
 const y=F+.067,r=1.74
 block(x,z,.46,.46,y+2.87,y,false)
 box(x,y,z,.49,.08,.49,'464642')
 pole(x,y+.08,z,.037,2.95,'74533b',8)
 const corners=[[-r,-r],[-r,r],[r,r],[r,-r]]
 const apex=[x,y+2.92,z],hub=[x,y+2.04,z]
 for(let i=0;i<4;i++){
  const tip=j=>[x+corners[j%4][0],y+2.35,z+corners[j%4][1]]
  const a=tip(i),b=tip(i+1)
  face([a,b,apex],i%2?'fcf8f3':'eee7d8')
  face([b,a,apex],'eae2d5')
  const rib=[a[0],a[1]-.03,a[2]]
  beam(rib,[x,y+2.88,z],.025,'827867')
  beam(hub,[(a[0]+x)/2,y+2.57,(a[2]+z)/2],.02,'867d70')
  const [u,v]=corners[i],[q,t]=corners[(i+1)%4]
  box(x+(u+q)/2,y+2.22,z+(v+t)/2,Math.abs(q-u)||.022,.134,Math.abs(v-t)||.022,'e9e5d9')
 }
}

function coffeeTerrace(joy){
 box(48.56,F+2.99,-51.54,7.12,1.29,.29,'343635')
 joy(48.56,F+3.03,-51.346,3.34)
 // The adjoining amber cornice is clear, its lettering less so.
 box(55.43,F+2.97,-51.5,6.62,1.31,.32,'855034')
 for(let i=0;i<18;i++)plane(52.34+i*.364,F+3.04,-51.321,.057,1.13,'653622')
 for(const h of [3,4.17])plane(55.43,F+h,-51.285,6.62,.065,'ffa463','lit')
 box(65.87,F+3.02,-51.5,14.22,1.26,.32,'242c29')
 label(65.87,F+3.16,-51.286,10.92,.98,(c,w,h)=>{
  text(c,'STARBUCKS COFFEE',w*.454,h*.527,h*.93,'white','Arial',800,w*.885)
  c.beginPath();c.arc(w-h*.52,h*.5,h*.455,0,tau)
  c.fillStyle='#007249';c.fill();c.lineWidth=h*.045;c.strokeStyle='white';c.stroke()
 },672,60)
 for(const x of [52.12,58.75,72.88]){
  box(x,F,-51.53,.23,4.42,.37,'85817b')
  block(x,-51.53,.23,.37,F+4.42,F,false)
 }
 box(65.85,F,-49.36,13.52,.059,4.38,'88684e')
 path(65.85,-49.36,13.52,4.38,F+.066)
 for(let i=0;i<27;i++){
  slab(65.85,F+.066,-51.46+i*.162,13.52,.152,['b8916e','ad8564','c09a78'][i%3])
 }
 for(const x of [62.43,69.24]){
  parasol(x,-49.56)
  box(x,F+.067,-47.55,4.36,.54,.59,'50493e')
  box(x,F+.536,-47.55,4.4,.068,.63,'957054')
  block(x,-47.55,4.4,.63,F+.97,F,false)
  for(let j=-4;j<=4;j++){
   pole(x+j*.464,F+.594,-47.55,.335,.26+.091*Math.sin(j*3.8+x),j%2?'668645':'839955',6,.224)
  }
 }
}

function bakery(){
 storefront(25,38.9,0,8.48,-55.36,9,3)
 storefront(38.9,53.2,0,8.48,-55.32,10,4)
 storefront(65.9,73,0,8.48,-55.33,5)
 box(46.05,3.4,-55.21,14.33,1.74,.4,'192f45')
 label(46.05,3.49,-54.956,8.86,1.56,(c,w,h)=>{
  text(c,'PARIS BAGUETTE',w/2,h*.322,h*.48,'#fffdf5','Arial',700,w*.989)
  text(c,'巴 黎 贝 甜',w/2,h*.791,h*.324,'#fffdf5')
 },616,108)
 for(const x of [31.95,46.05,69.45])box(x,6.43,-55.21,x>60?7.1:13.9,.091,.18,'717677')
 // Silver-grey cladding continues into the glazed corner beyond the sign.
 box(59.55,.02,-56.55,12.7,8.46,2.88,'686c70')
 block(59.55,-56.55,12.7,2.88,8.48,0,false)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  plane(53.2+(i+.5)*1.5875,.055+j*2.11,-55.08,1.566,2.08,j%2?'b9b9b6':'b7b7b4')
 }
}

function terrace(joy){
 const y=9.32,z=-55.46
 storefront(25,44.8,y,4.7,z,14,10)
 storefront(44.8,52.8,y,4.7,z,6,2)
 box(40.58,y+3.15,z+.17,8.35,1.49,.42,'413e3a')
 joy(40.58,y+3.2,z+.441,3.78)
 box(48.8,y+3.24,z+.19,7.88,1.32,.453,'ffe7b2','lit')
 label(48.8,y+3.37,z+.46,5.18,1.06,(c,w,h)=>{
  text(c,'DL HOPE',w/2,h*.525,h*.888,'#543829','Georgia',600,w*.965)
 },384,80)
 // Keep the furniture in the recess, clear of the bridge landing.
 for(const x of [29.18,33.49]){
  const Z=-54.77
  pole(x,y,Z,.23,.71,'554944',8,.068)
  pole(x,y+.71,Z,.49,.062,'b99474',12)
  pole(x,y+.772,Z,.031,1.94,'827767',7)
  pole(x,y+1.02,Z,.218,1.53,'dfd7c7',9,.088)
  pole(x,y+1.46,Z,.191,.063,'a99b8c',9)
  for(const s of [-1,1]){
   box(x+s*.84,y,Z,.44,.43,.46,'635145')
   box(x+s*1.044,y+.43,Z,.063,.45,.46,'886851')
  }
  block(x,Z,2.16,.98,y+1.1,y,false)
  block(x,Z,.32,.32,y+2.71,y,false)
 }
}

function pizzeria(){
 const y=14.82,z=-56.36
 storefront(25,52.8,y,5.48,z,18,7)
 box(32.2,y+.12,z+.28,1.31,5.21,.74,'674231')
 block(32.2,z+.28,1.31,.74,y+5.33,y,false)
 label(32.2,y+.29,z+.697,1.12,4.88,(c,w,h)=>{
  c.translate(w,0);c.rotate(tau/4)
  text(c,'Pizza Hut',h*.5,w*.52,w*.93,'#fff6dc','Georgia',700,h*.946)
 },96,416)
 label(39.68,y+3.44,z+.186,4.62,1.19,(c,w,h)=>{
  text(c,'必 胜 客',w*.5,h*.54,h*.87,'#fff9ec')
 },384,100)
 label(50.96,y+2.41,z+.26,2.37,2.37,(c,w,h)=>{
  c.fillStyle='#c72830';c.beginPath();c.arc(w/2,h/2,w*.484,0,tau);c.fill()
  c.fillStyle='#fff';c.beginPath()
  for(const [u,v] of [[.09,.566],[.289,.456],[.32,.34],[.629,.268],[.702,.403],[.906,.431],[.898,.469],[.514,.526],[.232,.648]])c.lineTo(w*u,h*v)
  c.closePath();c.fill()
 },192,192)
}

function conference(){
 const x=62.7,z=-54.24
 box(x,9.44,z-1.89,19.8,10.86,3.68,'1a202a')
 block(x,z-1.89,19.8,3.78,20.3,9.32,false)
 label(x,9.57,z,19.54,10.6,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h)
  g.addColorStop(0,'#472b98');g.addColorStop(.28,'#234bd5')
  g.addColorStop(.76,'#213ab5');g.addColorStop(1,'#3e2996')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<92;i++){
   c.globalAlpha=.038+.84*Math.abs((i-45.5)/45.5)**7
   c.fillStyle=['#63baff','#dc53a1','#ac78e1','#6d98ff'][i%4]
   c.fillRect(w*i/92,0,w*(i%3?.005:.01),h)
  }
  c.globalAlpha=1
  text(c,'ICAIS',w*.368,h*.37,h*.18,'#ffcb90','Arial',800)
  text(c,'2026',w*.641,h*.37,h*.18,'#f4f4ff','Arial',300)
  text(c,'北纬诺贝巅峰对话',w*.5,h*.566,h*.076,'#fff')
  text(c,'North Latitude Dialogue',w*.5,h*.675,h*.047,'#e0efff','Arial',500)
 },896,488)
}

export function joyGallery(joy){
 coffeeTerrace(joy)
 bakery()
 terrace(joy)
 pizzeria()
 conference()
}
