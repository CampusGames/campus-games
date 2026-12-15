import {ShapeUtils,Vector2} from 'three'
import {at,beam,box,face,label,plane,slab,tau,text} from './geometry.js'

const steel='909fa5',silver='cad1cf',dark='20292f',gold='ffcb08',bronze='89611b'

// A shallow metal return behind the illuminated face keeps the letters
// and hoops legible from the side as the visitor rounds the pavilion.
function arches(x,y){
 const points=[]
 function arch(cx,r,h,start,end){
  for(let i=0;i<=14;i++){
   const t=start+(end-start)*i/14
   points.push(new Vector2(x+cx+r*Math.cos(t),y+h*Math.sin(t)))
  }
 }
 const split=Math.acos(.61/.78)
 arch(-.61,.78,3.06,Math.PI,split)
 points.pop() // Both outer arcs meet at the same centre notch.
 arch(.61,.78,3.06,Math.PI-split,0)
 arch(.61,.49,2.75,0,Math.PI)
 arch(-.61,.49,2.75,0,Math.PI)
 const p=(i,z)=>[points[i].x,points[i].y,z]
 for(const t of ShapeUtils.triangulateShape(points,[])){
  face(t.map(i=>p(i,.56)),gold,'lit')
  face(t.reverse().map(i=>p(i,.324)),bronze)
 }
 for(let i=0;i<points.length;i++){
  const j=(i+1)%points.length
  face([p(i,.56),p(j,.56),p(j,.324),p(i,.324)],bronze)
 }
 for(const h of [.44,2.28])box(x,y+h,.22,2.7,.083,.238,dark)
}

function hoop(x,y,r){
 const n=36
 const p=(i,w,z)=>[x+Math.cos(tau*i/n)*(r+w),y+Math.sin(tau*i/n)*(r+w),z]
 for(let i=0;i<n;i++){
  const j=i+1
  face([p(i,0,.44),p(j,0,.44),p(j,-.084,.44),p(i,-.084,.44)],gold,'lit')
  face([p(i,0,.44),p(i,0,.27),p(j,0,.27),p(j,0,.44)],dark)
  face([p(i,-.084,.44),p(j,-.084,.44),p(j,-.084,.27),p(i,-.084,.27)],bronze)
  if(i%6===0){
   const [u,v]=p(i,-.042,0)
   box(u,v-.036,.166,.078,.072,.29,dark)
  }
 }
}

function bicycle(x,z,angle,color){
 at(x,z,angle,()=>{
  const tyre='191c21',rim='b3b9b9'
  for(const u of [-.51,.51]){
   const p=(i,r,d)=>[u+r*Math.cos(i*tau/20),.568+r*Math.sin(i*tau/20),d]
   for(let i=0;i<20;i++){
    const j=i+1
    face([p(i,.34,.021),p(j,.34,.021),p(j,.29,.021),p(i,.29,.021)],tyre)
    face([p(i,.34,.021),p(i,.34,-.021),p(j,.34,-.021),p(j,.34,.021)],tyre)
    if(i%2===0)beam([u,.568,0],p(i,.302,0),.005,rim)
   }
  }
  const rear=[-.51,.568,.028],crank=[-.087,.497,.028],seat=[-.21,.99,.028]
  const stem=[.338,1.05,.028],fork=[.384,.884,.028]
  for(const [a,b,r] of [[rear,seat,.013],[rear,crank,.017],[seat,crank,.023],
   [seat,stem,.023],[crank,fork,.034],[fork,stem,.027],[fork,[.51,.568,.028],.017]]){
   beam(a,b,r,color)
  }
  beam(seat,[-.25,1.143,.028],.018,tyre)
  box(-.25,1.136,.028,.21,.038,.13,tyre)
  beam(stem,[.451,1.082,.028],.016,tyre)
  box(.451,1.07,.028,.04,.032,.416,tyre)
  for(const d of [-.17,.22])beam([.451,1.085,d],[.397,.983,d],.021,tyre)
  beam(crank,[-.15,.38,.046],.016,rim)
  box(-.15,.363,.082,.067,.021,.121,tyre)
  box(-.51,.23,-.056,.05,.36,.069,steel)
 })
}

function wordmark(c,x,y,w,h){
 c.save()
 c.translate(x,y)
 c.transform(1,0,-.237,1,0,0)
 text(c,'SPECIALIZED',0,0,h,'#f7fafa','Arial',900,w*.952)
 text(c,'®',w*.484,-h*.254,h*.218,'#fff','Arial',700,w*.034)
 c.restore()
}

// The photograph shows cycles just behind the shopfront. End cheeks
// close the display recess without assigning the rest of the store a plan.
function display(w,front){
 plane(0,.021,-2.09,w,5.961,'263e46','glass')
 slab(0,.059,-1.05,w,2.09,'6b7876')
 box(0,5.71,-1.05,w,.22,2.09,dark)
 plane(0,.062,.004,w,5.828,'45869a','rail')
 const count=front?6:8,pitch=w/count
 for(let i=0;i<=count;i++){
  const x=(i-count/2)*pitch
  if(i===count/2&&front)continue
  box(x,.036,.032,.075,5.873,.117,steel)
 }
 for(const s of [-1,1]){
  box(s*(w/2-.064),.021,-1.057,.128,5.691,2.076,dark)
  const center=s*w*.309
  box(center,.06,-.959,2.32,.161,.875,'525e62')
  plane(center,.183,-.507,2.27,.027,'d8eee8','lit')
  plane(center,.224,-1.925,2.602,2.41,'809598','solid',undefined,[.49,.49,1,1])
  plane(center,2.632,-1.881,2.602,.061,'f9eac9','lit')
  bicycle(center,-.949,s*.184,s<0?'e04637':'d5dcdd')
 }
 if(front){
  for(const s of [-1,1]){
   box(s*.026,.06,.056,.046,3.537,.089,silver)
   box(s*.16,.54,.198,.044,2.422,.056,silver)
   for(const h of [.674,2.84])box(s*.16,h,.112,.038,.042,.184,silver)
  }
  box(0,3.59,.041,pitch*2,.103,.137,steel)
  slab(0,.047,.74,pitch*2+.26,1.381,'292d30')
  label(0,.906,.129,w-.19,1.014,(c,W,H)=>{
   for(let j=0;j<count;j++)wordmark(c,W*(j+.5)/count,H*.831,W*.089,H*.142)
   c.fillStyle='#e92421'
   c.beginPath()
   for(const [x,y] of [[.964,.033],[.872,.288],[.935,.312],[.882,.67],[.979,.252],[.918,.228]])c.lineTo(x*W,y*H)
   c.closePath();c.fill()
  },1536,144)
 }
 const offset=front?-w*.076:0
 for(let i=0;i<2;i++)box(offset,4.372+i*.446,.206,7.67,.074,.263,dark)
 label(offset,4.008,.356,8.12,1.219,(c,W,H)=>wordmark(c,W*.49,H*.531,W*.965,H*1.036),1024,152)
}

export function cycleShop(w,normals,front){
 display(w,front)
 face([[-w/2,5.83,0],[w/2,5.83,0],[w/2,16.64,0],[-w/2,16.64,0]],'314e6d','glass',undefined,normals)
 for(const h of [6.21,10.16,14.65])plane(0,h,.035,w,.049,'495e68')
 box(0,16.473,-.008,w,.167,.218,steel)
 const n=front?6:7
 for(let i=0;i<=n;i++){
  const x=w*(i/n-.5)
  box(x,6.026,.062,.111,10.448,.154,steel)
  box(x,5.936,.829,.073,.123,1.603,'4c6369')
  if(i<n)slab(x+w/(2*n),6.022,.835,w/n-.05,1.578,'66aba2','rail')
 }
 box(0,5.92,1.601,w,.16,.098,steel)
 box(0,5.835,.037,w,.277,.213,'435a61')
 arches(w*.147,12.124)
 hoop(-w*.242,12.526,w*.225)
 hoop(w*.148,7.976,1.67)
 hoop(w*.392,10.116,.892)
}
