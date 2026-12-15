import {joyVoid} from './joyPlan.js'
import {streets} from './streets.js'
import {westField} from './westField.js'
import {dVoids} from './dPlan.js'
import {basement} from "./courtPlan.js"
import {groundPlate} from './geometry.js'
import {northVoid} from './lowerNorth.js'
import {greenbelt} from './greenbelt.js'
import {surround} from './surround.js'
import {at,section,box,plane,pole,span,face,beam,slab,poly,block,label,text,rnd,tint,pick,PI,tau,path,mats,model} from './geometry.js'
import {bed,hedge,shrub,tree,shade,lamp,bench} from './garden.js'
function vehicle(x,z,theta,c){
 at(x,z,theta,()=>{
  shade(0,0,3.32,.05,6.21)
  box(0,.32,0,4.52,.63,1.82,c)
  box(-.13,.95,0,2.66,.53,1.64,'354451','glass')
  box(-.14,1.46,0,2.76,.08,1.72,c)
  for(let s of [-1,1]){
   box(-.27,.93,.84*s,.14,.57,.07,'45474a')
   for(let t of [-1,1]){
    box(2.269*t,.68,.63*s,.04,.18,.47,t===1?'fff5da':'b45247')
    box(1.53*t,.109,.846*s,.64,.52,.26,'303335')
    box(1.53*t,.21,.987*s,.38,.31,.02,'aeada6')
    box(-.14+1.3*t,.97,.83*s,.09,.54,.08,c)
   }
  }
 })
}
function skyline(){
 for(let j=0;j<3;j++){
  let D=903+j*123
  const point=i=>{
   let a=i*.008
   return [Math.cos(a)*D,5+(Math.cos(a+1.41)*.45+.6)*(34+11*j+11*Math.sin(a*14+j*41)+6*Math.cos(a*39+j)+rnd()*4.5+Math.sin(a*5)*15),Math.sin(a)*D]
  }
  let p=point(0)
  for(let i=1;i<788;i++){
   let q=point(i)
   face([[p[0],-12,p[2]],[q[0],-12,q[2]],q,p],['7495a2','7092a6','6483a1'][j],'hill',undefined,[0,.68,.4])
   p=q
  }
 }
}
export function district(){
 section('Edges')
 // Keep a continuous ground plane outside the lower courtyard.
 groundPlate(0,-7.5,1600,1453,-.078,'b4c396','lawn',9,[
  basement,northVoid,...dVoids,joyVoid
 ])
 slab(23,.013,-140,479,51,'bfd29e','lawn',8)
 slab(12,.012,45,407,35,'c3cc9f','lawn',8)
 slab(-128,.01,-41,62,151,'c0ce9a','lawn',8)
 for(let i=-5;i<=5;i++){
  for(let z of [-126,32,58]){
   let x=i*17+3
   const gate=i===1&&z!==-126
   tree(gate?x+9:x,z+(Math.abs(x)<25&&z===32?3:0),7+rnd()*4,.02,0,0)
   tree(gate?x-12:x-6,z+2,6+rnd()*4,.02,0,0)
  }
 }
 for(let i=0;i<12;i++){
  let x=-109+rnd()*6,z=-117+i*11
  tree(x,z,7+rnd()*3,.02,0,0)
  tree(-101+rnd()*4,z+4,6+rnd()*3,.02,0,0)
 }
 for(let [x,z,w,d] of [[-39,-111,91,6],[-66,-49.6,14,3.78],[63,-87,13,46],[37,26,14,4],[18,-26,3,6]]){
  if(x===18)continue
  bed(x,z,w,d)
  for(let i=0;i<Math.max(2,Math.round(Math.max(w,d)/5.8));i++)tree(x+(rnd()-.5)*w*.93,z+(rnd()-.5)*d*.92,5.52+rnd()*3,.17)
 }
 for(let i=0;i<11;i++)if(i!==7)tree(-60+i*11,36+rnd()*7,6+rnd()*5,0,0,0)
 for(let j of [-1,1])for(let i=0;i<3;i++){
  at(j*11,-21-i*6,0,()=>{
   bench(-4*j,0);shrub(-4*j,1.58,1.36,0)
  })
 }
 for(let i=1;i<6;i++)tree(85+i*1.4,-87+i*14,7.86,0,0,0)
 for(const [x,z] of [[-71,-46],[-52,-46.9],[66,-75],[61,-109],[-19,-75]])lamp(x,z)
 for(let x of [-16.1,16.1]){
  bed(x,20.4,1.35,6.1)
  hedge(x,20.4,1.12,5.77,.14,.44,'799949')
 }
 for(let [x,z,w,d] of [[-53.6,-50.6,6,2],[-46.45,-59,1.93,8],[-.67,-74.91,8,1.52],[-34.6,-40.23,4.25,1.11]]){
  bed(x,z,w,d)
  hedge(x,z,w-.46,d-.53,.14,.42)
  tree(x+.31*w,z,5.58,.17)
  tree(x-.31*w,z,4.42,.17)
 }
 for(let i=0;i<12;i++)tree(-122+rnd()*40,-33+i*4.8,6+rnd()*6,0,0,0)
 section('District')
 // West service street joins the north-south lane on the apartment side.
 span([-95,-124],[72,-124],l=>{
  slab(0,.039,0,l,8,'aaa9af','road',6)
  for(let s of [-1,1])box(0,.016,4.09*s,l,.128,.18,'b9b6af')
  for(let x=3-l/2;x<l/2;x+=4.3)slab(x,.049,0,1.7,.098,'e7bb6c')
 })
 surround()
 streets(vehicle)
 westField()
 section('Outer tree belt')
 for(let i=0;i<405;i++){
  let x=rnd()*837-414,z=rnd()*640-393
  if(z<183||x>210)continue
  tree(x,z,6+rnd()*13,0,0,0)
 }
 skyline()
 greenbelt()
}
