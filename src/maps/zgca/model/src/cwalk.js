import {stairFoot,stairHead} from './teaDeck.js'
import {bridge,stairs} from './site.js'
import {section,at,PI,plane,box,slab,label,text,block} from './geometry.js'
import {lamp} from './garden.js'

// Crossings and alignment follow the municipal greenway diagram (p. 191)
// and roof outlines. Heights and individual landing dimensions are estimates.
// The two ends also occur in D's walk and in the Joy City forecourt.
const deck=9.32, width=7.5
const districtLine=[-173.7494432675,-111.74616786400003]
const mall=[244.2,114.9]
const southGate=[-94.8,-101.5]
const c2=[62.6,-79.6]
const court=[76.5,-49.7]
const stairJoin=[67.99403,-67.997015]
const c5=[88.5,-23.4]
const fork=[117.1,33.9]

// Keep the running line on the outside of the C8 / C7 group. Crossing the
// inner court would put an elevated deck directly above its glass bridges.
const spine=[
 districtLine,[-146.2,-94.4],[-137.2,-88.85],[-130.6,-87.92],[-120.5,-90.13],
 southGate,[-77.5,-103.55],[-26.1,-110],[23.5,-115.4],
 [36.6,-117.3],[42,-116.1],[46.42,-111.5],
 c2,stairJoin,court,c5,fork,[147.5,44.9],[157.7,48.7],[167.9,56.62],mall
]
const southLanding=[-98.4,-64.37]
const northLanding=[82,-78.1]
// The C5 stair and its broad timber landing share one axis. The landing
// meets the through route almost squarely, between C2 and the court bend.
const gardenLanding=[51,-59.5]
const eastLanding=[76.9,23.614]
const approaches=[
 {points:[southGate,[-93.5,-77],[-93.5,-69.5],[-94.5,-65.3],southLanding],w:5.2,foot:[-120.4,-69.17]},
 {points:[c2,[74.2,-81.8],northLanding],w:5.64,foot:[102.28,-68.48]},
 {points:[stairJoin,gardenLanding],w:13.2,foot:[30,-49]},
 {points:[c5,[70.74,-21.06]],w:6.45},
 {points:[fork,eastLanding],w:12,foot:stairFoot,head:stairHead}
]
const corridors=[]
function reserve([x,z],[u,v],w,stair=false){
 const dx=u-x,dz=v-z
 corridors.push({x,z,dx,dz,half:w/2,stair,inv:1/(dx*dx+dz*dz)})
}
for(const {points,w,foot,head,stair} of [{points:spine,w:width},...approaches]){
 for(let i=1;i<points.length;i++)reserve(points[i-1],points[i],w)
 if(foot)reserve(foot,head||points.at(-1),stair||w,true)
}
export function underCWalk(x,z,h){
 if(x<-190||x>260||z<-136||z>131)return false
 const crown=h*.44+.38
 for(const s of corridors){
  if(!s.stair&&h*1.32<deck-1.5)continue
  const a=x-s.x,b=z-s.z
  const t=Math.min(1,Math.max(0,(a*s.dx+b*s.dz)*s.inv))
  const r=s.half+crown+.7
  if((a-t*s.dx)**2+(b-t*s.dz)**2>=r*r)continue
  const low=s.stair?deck*Math.max(0,t-crown*Math.sqrt(s.inv)):deck
  if(h*1.32>=low-1.5)return true
 }
 return false
}
function link(pts,w=5.2,track=false){
 for(let i=1;i<pts.length;i++)bridge(pts[i-1],pts[i],w,deck,true,track)
}
function threshold(){
 // Trim the bridge into the third-storey curtain wall, normal to its grid.
 at(69.81,-20.94,-PI/2-.128,()=>{
  box(0,deck-.17,.32,6.47,.17,1.47,'b5aea8')
  box(0,deck,.34,5.16,4.08,.61,'493e39')
  for(let i=0;i<4;i++){
   let x=(i-1.5)*1.134
   plane(x,deck+.04,.666,1.085,3.16,'315067','glass')
   plane(x,deck+.91,.684,1.093,.04,'cbc9bc')
   plane(x,deck+.07,.687,1.093,.11,'9f8f7e')
   box(x+(i%2===0?.411:-.411),deck+.64,.78,.04,1.64,.054,'d5c0a8')
  }
  for(const s of [-1,1]){
   box(s*2.47,deck,.73,.24,4.1,1.52,'ad6f47')
   box(s*2.47,deck,1.505,.081,4.14,.04,'e1b07f')
   box(s*1.51,deck+3.969,1.56,1.99,.046,.094,'f7dba7','lit')
  }
  box(0,deck+4.02,1.04,5.38,.161,2.28,'b47c56')
  label(0,deck+3.31,.705,1.46,.59,(c,w,h)=>text(c,'C5',w/2,h/2,h*.92,'#f3ecdb'),256,96)
  slab(0,deck+.016,1.42,4.61,1.43,'504b45')
 })
}
export function cwalk(){
 section('C · High line')
 link(spine,width,true)

 for(const {points,w,foot,head,stair} of approaches){
  link(points,w)
  if(foot)stairs(foot,head||points.at(-1),stair||w,0,deck,true)
 }
 threshold()
 for(let i=-3;i<4;i++){
  const x=73.62+i*.7,z=-22+i*5.5
  lamp(x,z,0,3.14)
  block(x,z,.21,.2,3.14,0,false)
 }
}
