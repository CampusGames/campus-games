// The shop wings, the stair and the bridge share the axes of the incoming
// high line. Plan dimensions are fitted to the aerial and oblique views.
export const joyPose=[244.2,114.9,Math.atan2(114.9-56.62,244.2-167.9)]
export const joyBottom=-5.28
const [x0,z0,angle]=joyPose,c=Math.cos(angle),s=Math.sin(angle)
export function joyPoint(x,z){return [x0+x*c-z*s,z0+x*s+z*c]}
export const joyOpening=[[44,-51.7],[83,-51.7],[85.6,-48],[85.6,-26]]
for(let i=1;i<=6;i++){
 const a=i*Math.PI/12
 joyOpening.push([80.6+5*Math.cos(a),-26+5*Math.sin(a)])
}
joyOpening.push([44,-21])
export const joyVoid=joyOpening.map(p=>joyPoint(...p))
export function joyFloor(x,z){
 const u=x-x0,v=z-z0,X=u*c+v*s,Z=v*c-u*s
 if(X<44||X>85.6||Z< -51.7||Z> -21)return 0
 for(let i=1;i<joyOpening.length-1;i++){
  const [p,q]=joyOpening[i],[r,t]=joyOpening[i+1]
  if((r-p)*(Z-q)<(t-q)*(X-p))return 0
 }
 // The two upper galleries and the inclined routes are registered as
 // height-limited paths so pedestrians at B1 can pass underneath.
 return joyBottom
}
