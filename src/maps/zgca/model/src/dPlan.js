// Both below-grade spaces use coordinates along D5's skylight, +z towards D5-1.
export const dAngle=Math.atan2(.971,.24)-.471
const c=Math.cos(dAngle),s=Math.sin(dAngle)
export const dOrigin=[-311.9831162675,-99.702231314]
export function dPoint(x,z){return [dOrigin[0]+x*c-z*s,dOrigin[1]+x*s+z*c]}
export const dBasement=-4.78
export const dGarden=[[-59,-21],[-46.45,-21],[-46.45,12],[-52,17],[-64,17],[-74,9]]
export const dPond={x:2.11,z:113.76,a:-.026,w:10.2,d:11.72}
const pondCorners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
 const {x,z,a,w,d}=dPond
 return [x+i*w/2*Math.cos(a)-j*d/2*Math.sin(a),z+j*d/2*Math.cos(a)+i*w/2*Math.sin(a)]
})
export const dVoids=[
 [[-8.35,-24.8],[8.35,-24.8],[8.35,24.8],[-8.35,24.8]],dGarden,pondCorners
].map(poly=>poly.map(p=>dPoint(...p)))
export function dFloor(x,z,feet=100){
 const u=x-dOrigin[0],v=z-dOrigin[1]
 if(Math.abs(u)>89||Math.abs(v)>89)return 0
 const a=u*c+v*s,b=v*c-u*s
 if(Math.abs(a)<8.35&&Math.abs(b)<24.8){
  // A pedestrian crossing above the audience leaves a clear passage at B1.
  if(feet>=-.6&&Math.abs(b+4.8)<=1.82)return 0
  return dBasement
 }
 if(a< -46.45&&a> -74&&b> -21&&b<17){
  for(let i=0;i<dGarden.length;i++){
   const [p,q]=dGarden[i],[r,t]=dGarden[(i+1)%dGarden.length]
   if((r-p)*(b-q)<(t-q)*(a-p))return 0
  }
  return dBasement
 }
 return 0
}
