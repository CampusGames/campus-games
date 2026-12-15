// C5 working plan in model metres. Roof traces fix the axes. The flight
// lengths, cheeks and corner radii are estimates from the campus photographs.
export const floorY=-5.24
export const basement=[[-54,-84],[36,-84],[36,-30],[-54,-30]]
export const inBasement=(x,z)=>x>basement[0][0]&&z>basement[0][1]&&x<basement[2][0]&&z<basement[2][1]
export function frame(x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const locate=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
 locate.pose=[x,z,a]
 return locate
}
export const diagonal=-Math.atan(.5)
export const east=frame(26,-47,diagonal),west=frame(-44,-47.5,Math.PI+.13)
export const hall=frame(...east(1.7,-13.84),diagonal+Math.PI/2)
export const books=frame(...west(1.7,13.84),-Math.PI/2+.13)
export const food=frame(-31.16,-41.92,Math.PI+.13)
export const bridgeAxis=frame(-8.62,-54.22,-Math.atan(.37))
export const coffee=frame(...bridgeAxis(2.28,-.7),bridgeAxis.pose[2]-Math.PI/2)
export const columns=[bridgeAxis(1.23,9.5),bridgeAxis(.82,-12.4),[-16.94,-53.28]]
export const lawns=[[3.61,-55.78,12.15,11.39],[-24.2,-48.85,7.71,5.64]]
export const runs=[[east,14.51,6.84],[west,13.66,6.84]]
export const lifts=frame(-18.85,-56.65,0),liftRun=14.23
// Each entry is the actual shop-front plane, its extent along the front,
// return depth and door offsets. Local +z faces the open courtyard.
export const rooms={
 police:[hall,-10.28,1.77,6.82,[-2.13]], harbor:[hall,1.77,8.6,6.82,[6.36]],
 dining:[food,-14.54,5.92,5.19,[-9.25,-2.2]], library:[books,-10.28,8.6,6.82,[-.56]],
 tims:[coffee,-4.28,4.28,5.19,[-1.11]]
}
function rounded(nodes){
 const pts=[]
 for(let i=0;i<nodes.length;i++){
  const [x,z,r]=nodes[i]
  if(!r){pts.push([x,z]);continue}
  const tangent=([a,b])=>{
   const k=r/Math.hypot(x-a,z-b)
   return [(a-x)*k,(b-z)*k]
  }
  const [dx,dz]=tangent(nodes[(i+nodes.length-1)%nodes.length])
  const [ex,ez]=tangent(nodes[(i+1)%nodes.length])
  const n=Math.max(4,Math.ceil(r*3.3))
  for(let j=0;j<=n;j++){
   const s=1-j/n,t=1-s
   pts.push([x+s*s*dx+t*t*ex,z+s*s*dz+t*t*ez])
  }
 }
 return pts.filter(([x,z],i)=>!i||Math.hypot(x-pts[i-1][0],z-pts[i-1][1])>1e-6)
}
// Ordered edges make the B1 opening continuous under the deck. The rounded
// light well has four unbroken sides, separate from the west escalators.
const arc=(p,r)=>[...p,r]
const c3=rounded([
 [-12.68,-71.18,2.08],[11.16,-75.03,2.31],hall(-10.28,0),
 arc(hall(10.42,0),1.7),east(0,-3.42),east(0,3.42),
 east(-14.51,3.42),[2.8,-35.88,1.73],arc(bridgeAxis(2.64,18.32),1.26)
])
const d=rounded([
 arc(books(8.56,0),1.68),[-22.34,-68.16,2.94],[-19.76,-65.61,1.23],
 [-20.15,-60.45,1.11],lifts(0,-1.66),lifts(0,1.66),
 [-19.06,-50.86,2.1],[-9.57,-45.5,2.21],[-5.27,-36.6,2.36],
 food(-14.54,0),food(5.92,0),west(0,-3.42),west(0,3.42),arc(books(-10.42,0),1.7)
])
const well=rounded([[-18.75,-65.47,1.38],[-13.71,-65.6,1.56],
 [-11.89,-61.11,1.47],[-14.27,-59.45,1.32],[-18.97,-61.02,1.55]])
export const voids=[d,c3,well]
export function openToSky(x,z){
 for(const loop of voids){
  let inside=false
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
   const [a,b]=loop[i],[c,d]=loop[j]
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
  }
  if(inside)return true
 }
 return false
}
