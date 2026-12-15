import {at,block,box,beam,face,label,path,plane,pole,poly,section,slab,span,text,PI} from './geometry.js'
import {tree,hedge,shade} from './garden.js'
import {joyEscalators} from './joyShops.js'
import {joyBottom as F,joyOpening} from './joyPlan.js'
import {joyGallery} from './joyGallery.js'

const edge='4b5256',metal='a8a9a7',cap='d5cebf',lamp='ffe3a4',deck=9.32
// The silver fascia is below the walking plane. Above it, separate panes
// allow the sign on the level behind to show through the parapet.
function glass(a,b,y,base=true){
 span(a,b,w=>{
  if(base){
   box(0,y-.81,0,w,.77,.22,'a8aaad')
   box(0,y-.12,0,w,.11,.27,cap)
   box(0,y-.83,0,w,.073,.24,edge)
  }
  block(0,0,w,.087,y+1.23,y-.06,false)
  box(0,y,0,w,.132,.143,edge)
  box(0,y+1.195,0,w,.063,.082,edge)
  const n=Math.ceil(w/1.62),p=w/n
  for(let i=0;i<n;i++){
   const x=-w/2+i*p
   plane(x+p/2,y+.127,0,p-.028,1.077,'b5d0da','rail')
   box(x,y+.1,0,.037,1.117,.063,'928471')
   box(x,y+.137,0,.084,.149,.108,metal)
   if(base)box(x,y-.72,0,.017,.577,.226,'797d81')
  }
 })
}

function retaining(){
 poly(joyOpening,F,'e6e2dc','pave',0,5.4)
 function wall(a,b){
  span(a,b,w=>{
   plane(0,F,0,w,-F+.024,'595654')
   block(0,-.12,w,.237,.02,F,false)
   plane(0,F+.05,.032,w,-F-.86,'344957','glass')
   const n=Math.ceil(w/1.56)
   for(let j=0;j<n;j++){
    const x=w*(j/n-.5)
    box(x,F,.063,.074,-F-.8,.104,'4c5152')
    if(w>8)plane(x+w/n/2,-1.084,.093,w/n-.15,.051,lamp,'lit')
   }
   plane(0,F+.068,.052,w,.205,'72706a')
  })
  glass(a,b,0)
 }
 // Leave the stair heads and comb plates clear. The second pair is in
 // the slot between the wings, beside the sheltered crossing.
 wall([44,-40.3],joyOpening[0])
 wall(joyOpening[0],[75.9,-51.7])
 wall([79.3,-51.7],joyOpening[1])
 for(let i=1;i<joyOpening.length-1;i++)wall(joyOpening[i],joyOpening[i+1])
 // Below the upper combs the retaining wall continues behind the
 // inclined soffit. Omit only the glass railing at the landing itself.
 for(const [x,z,a,w] of [[77.6,-51.7,0,3.4],[44,-38.48,-PI/2,3.66]]){
  at(x,z,a,()=>{
   box(0,F,-.109,w,-F-.031,.207,'777d81')
   block(0,-.109,w,.207,-.031,F,false)
  })
 }
 at(77.6,-37,-PI/2,()=>joyEscalators(14.7,-F,'joyRear',F))
}

function stairSeat(x,z,y){
 box(x,y,z,1.13,.41,3.77,'a19f9c')
 box(x,y+.41,z-.93,1.02,.07,1.84,'635548')
 for(let k=-4;k<=4;k++)box(x+k*.109,y+.477,z-.93,.099,.066,1.8,k%2?'af7349':'bd8453')
 hedge(x,z+.91,1.01,1.78,y+.416,.42)
 for(let k=-3;k<=3;k++){
  const X=x+.317*Math.sin(2.3*k),Z=z+.91+k*.237
  pole(X,y+.594,Z,.014,.242,'658044',5)
  for(const s of [-1,1])pole(X+s*.054,y+.793,Z,.031,.045,k%2?'df7f45':'ebbe55',5,.064)
 }
 block(x,z,1.13,3.77,y+1,y-.15,false)
}
function stair(){
 // Two landings divide 33 equal steps. The escalator sits on the left
 // looking down the flight, from the open passage between the pavilions.
 const run=3.84,land=1.59,z=-28.84,w=15.64,n=11
 for(let j=0;j<3;j++){
  const x=44+j*(run+land),y=j*F/3
  path(x+run/2,z,run,w,y,y+F/3)
  for(let k=0;k<n;k++){
   const X=x+k*run/n,Y=y+k*F/(3*n)
   box(X+run/(2*n),F-.066,z,run/n,Y-F+.066,w,k%2?'83878a':'898c8e')
   slab(X+run/n-.038,Y+.007,z,.054,w-.035,'c4c3bc')
   for(let q=-4;q<=4;q++)slab(X+run/(2*n)-.034,Y+.005,z+1.62*q,run/n-.075,.014,'696e73')
  }
  for(let Z of [-36.64,-32.06,-26.35,-21.08]){
   const point=t=>[x+run*t,y+1.05+t*F/3,Z]
   beam(point(0),point(1),.046,'585758')
   for(let t of [.017,.5,.983]){
    const [u,v]=point(t)
    pole(u,v-1.07,Z,.032,1.075,edge,7)
   }
   block(x+run*.5,Z,run,.074,y+1.11,y+F/3-.18,false)
  }
  if(j<2){
   const Y=y+F/3,a=x+run+land/2
   box(a,F-.03,z,land,Y-F+.03,w,'b6b6b5')
   path(a,z,land,w,Y)
   stairSeat(a,j?-23.7:-34.2,Y)
  }
 }
 at(58.7,-38.48,PI,()=>joyEscalators(14.7,-F,'joy',F))
 // Enclose the wedges between the escalator and the two retaining walls.
 for(const Z of [-40.25,-36.73]){
  for(const s of [-1,1]){
   const row=[[44,F,Z],[58.7,F,Z],[44,0,Z]]
   face(s>0?row:row.reverse(),metal)
  }
 }
}

function gallery(joy){
 joyGallery(joy)
 for(const [y,end,z] of [[deck,73,-51.7],[14.82,52.8,-53.6]]){
  const x=(25+end)/2,w=end-25,d=z+58.47
  box(x,y-.836,z-d/2,w,.818,d,'797b7c')
  slab(x,y,z-d/2,w,d,'e7dfd6','pave',4.65)
  path(x,z-d/2,w,d,y)
  if(y===deck){
   glass([25,z],[29,z],y)
   glass([44,z],[44.8,z],y)
   glass([52.8,z],[end,z],y)
  }else glass([25,z],[end,z],y)
  glass([25,z],[25,-58.44],y,false)
  if(y===deck){
   glass([end,z],[end,-52.39],y,false)
   glass([end,-56.53],[end,-58.44],y,false)
  }else glass([end,z],[end,-58.44],y,false)
  for(let u=26.2;u<end;u+=2.04)box(u,y-.865,z-1.05,.64,.034,.106,lamp,'lit')
 }
 // The band at the top rolls back into the glazed slot between the wings.
 const points=[[24.94,-51.43],[72.68,-51.43]]
 for(let j=1;j<=9;j++){
  const a=PI*j/18
  points.push([72.68+4.95*Math.sin(a),-56.38+4.95*Math.cos(a)])
 }
 points.push([77.63,-60.65])
 const roof=points.concat([[72.74,-58.55],[24.94,-59.24]])
 poly(roof,28.96,'dbd5cc','roof',8.64)
 for(let i=1;i<points.length;i++)span(points[i-1],points[i],w=>{
  plane(0,20.36,.035,w,1.12,'ab352c')
  plane(0,20.31,.044,w,.084,cap)
  for(let j=0;j<7;j++){
   plane(0,21.48+j*1.058,.03,w,1.058,'dcd2c3')
   plane(0,21.49+j*1.058,.059,w,j%2?.09:.047,'ae9077')
   for(let x=1.54+1.51*(j%2);x<w;x+=3.14)plane(x-w/2,21.61+j*1.058,.062,.027,.93,'b9ab99')
  }
 })
 box(48.81,20.26,-54.99,47.82,.073,7.13,'74777a')
 // Branching supports frame a sheltered crossing at the back of the court.
 for(const x of [79.65,85.5]){
  pole(x,.023,-54.18,.343,6.12,'a8a293',12,.41)
  for(const s of [-1,1])beam([x,4.84,-54.18],[x+s*2.06,8.42,-54.18],.19,'b4ab9f')
  block(x,-54.18,.7,.7,8,0,false)
 }
 // Terminate the bridge against the oblique glazed back wall.
 const walk=[[73,-52.39],[98.64,-52.39],[101.82,-56],[101.33,-56.53],[73,-56.53]]
 poly(walk,deck,'e6e1dd','pave',.89,5)
 box(85.68,8.429,-54.46,25.36,.77,4.12,'494a4d')
 path(85.82,-54.46,25.64,4.14,deck)
 for(let j=0;j<10;j++){
  const len=(j+.5)*.31
  path(98.64+len/2,-52.597-j*.414,len,.414,deck)
 }
 glass(walk[0],walk[1],deck,false)
 glass(walk[3],walk[4],deck,false)
 // Glazed fan above the narrow passage. Use adjacent quadrilaterals
 // between the steel ribs so that there is no solid lid over the plaza.
 const ends=i=>[[77.68+i*.91,25.78,-59.8+i*.08],[89.6+i*.94,25.61,-42.6-i*1.18]]
 for(let i=0;i<=9;i++){
  const [p,q]=ends(i)
  beam(p,q,.152,'4a5056')
  if(i===9)break
  const [u,v]=ends(i+1)
  face([p,q,v,u],'a6c2ca','rail')
 }
}

function sushi(){
 // Single-storey projecting bay on the approach side of the plaza.
 // The balcony looks across the opening, with the blue display behind it.
 const a=29,b=44,z=-41.05,w=b-a,x=(a+b)/2
 box(x,.028,z-4.18,w,8.48,8.36,'303138')
 block(x,z-4.18,w,8.36,8.5,0,false)
 box(x,8.49,z-4.08,w+.26,.81,8.93,'999da1')
 slab(x,deck,z-4.08,w+.26,8.93,'e6dfd5','pave',5)
 path(x,z-4.08,w+.26,8.93,deck)
 // Open the back onto the upper gallery. The bakery walk passes below.
 box(x,8.513,-50.645,w,.78,2.11,'919597')
 slab(x,deck,-50.645,w,2.11,'e6dfd5','pave',5)
 path(x,-50.645,w,2.11,deck)
 glass([a,z+.3],[b,z+.3],deck,false)
 for(const X of [a,b])glass([X,z+.3],[X,-51.7],deck,false)
 for(let i=0;i<9;i++)plane(a+1.67*i,8.55,z+.404,.026,.67,'767a7f')
 plane(x,.049,z+.023,w,8.4,'243947','glass')
 plane(x,5.7,z+.061,w,2.745,'211f1e')
 plane(x,8.02,z+.132,w,.107,'ffc86c','lit')
 for(let i=0;i<20;i++){
  const X=a+(i+.5)*w/20
  box(X,.07,z+.208,.104,8.4,.246,'2e2c2a')
  if(i<15)for(let j=-2;j<=2;j++)plane(X+j*.12,5.74,z+.104,.049,2.2,'744432')
 }
 for(let i=0;i<14;i++)box(b-1.83,5.76+i*.158,z+.153,3.57,.067,.183,'141a20')
 label(x+1.13,4.26,z+.464,6.13,1.41,(c,W,H)=>{
  text(c,'SUSHIRO',W/2,H*.54,H*.945,'#fff9e6','Arial',800,W*.97)
 },576,128)
 box(a+1.45,1.14,z+.4,1.67,5.59,.24,'191819')
 label(a+1.45,1.33,z+.556,1.54,5.36,(c,W,H)=>{
  c.beginPath();c.arc(W/2,H*.205,W*.362,PI,2*PI)
  c.strokeStyle='#fff8f2';c.lineWidth=W*.214;c.stroke()
  c.strokeStyle='#d43634';c.lineWidth=W*.15;c.stroke()
  for(let i=0;i<3;i++)text(c,'寿司郎'[i],W/2,H*(.342+i*.207),W*.66,'white')
 },128,448)
}

function grove(){
 // The curved island and seats leave a broad event floor in the middle.
 const x=74.23,z=-25.69
 pole(x,F,z,3.89,.53,'dfdbd2',32)
 pole(x,F+.535,z,3.73,.05,'799058',32)
 for(let j=0;j<6;j++)at(x,z,j*PI/6,()=>block(0,0,7.23,2.69,F+1,F,false))
 for(const dx of [-1.84,1.83])tree(x+dx,z,4.64,F+.58,0,0)
 for(let i=0;i<11;i++){
  const a=i*PI/12+.21
  at(x+3.72*Math.cos(a),z-3.72*Math.sin(a),PI/2-a,()=>{
   for(let j=-1;j<=1;j++)box(0,F+.531,j*.113,.89,.087,.103,'a9724e')
  })
 }
 shade(x,z,10,F)
}
export function joyCourt(joy){
 section('Joy City · Courtyard')
 retaining()
 gallery(joy)
 sushi()
 section('Joy City · Stairs')
 stair()
 grove()
}
