import {near} from '../../index-rects.js'
import {joyFloor} from './joyPlan.js'
import {dFloor} from './dPlan.js'
import {teaLevel} from './teaDeck.js'
import {northVoid,inLowerShop} from './lowerNorth.js'
import {floorY,inBasement,openToSky} from './courtPlan.js'
import {paths,obstacles} from './geometry.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function local(o,x,z){
 const a=x-o.x,b=z-o.z
 return [a*o.c+b*o.s,b*o.c-a*o.s]
}
export function hit(x,z,height){
 for(const b of near(obstacles,x,z)){
  if(height>b.top+1.05||height<b.base)continue
  if(Math.abs(x-b.x)>b.w+b.d+1||Math.abs(z-b.z)>b.w+b.d+1)continue
  let [a,c]=local(b,x,z)
  // Use a circular footprint at turns, especially where two rails meet.
  const radius=b.d<=.05&&b.base>0?.32:.45
  const dx=Math.max(0,Math.abs(a)-b.w),dz=Math.max(0,Math.abs(c)-b.d)
  if(dx*dx+dz*dz<radius*radius)return true
 }
 return false
}
export function inNorthCourt(x,z){
 if(inLowerShop(x,z))return true
 if(x<141||x>188||z< -91||z> -51)return false
 let inside=false
 for(let i=0,j=northVoid.length-1;i<northVoid.length;j=i++){
  const [a,b]=northVoid[i],[c,d]=northVoid[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
 }
 return inside
}
export function ground(x,z,feet=100){
 let floor=0
 if(inBasement(x,z)){
  if(feet<-.6||openToSky(x,z))floor=floorY
 }else if(inNorthCourt(x,z))floor=-4.65
 else if(x < -220)floor=dFloor(x,z,feet)
 else if(x>240)floor=joyFloor(x,z)
 if(feet>=8.72&&teaLevel(x,z))floor=9.305
 for(const p of near(paths,x,z)){
  let [a,b]=local(p,x,z)
  if(Math.abs(a)>p.w+.14||Math.abs(b)>p.d+.13)continue
  let y=p.y+(p.end-p.y)*clamp(.5+a/(2*p.w),0,1)
  if(y<=feet+.6&&floor<=y)floor=y
 }
 return floor
}
