import {stairHead,stairAngle} from './teaDeck.js'
import {at,box,face,plane,pole,poly,slab,span,PI,tau,section,block,label,text} from './geometry.js'
import {lamp,shrub} from './garden.js'

// The internal street turns by the tea house. Endpoints line up with the
// front wing, the back service lane and the eastern access on the city road.
const island=[99.05,-4.31]
export const roads=[
 [[72,-124],[74.8,-102],[79.45,-66],[83.3,-36],[84.57,-31.46],[87.61,-27.45],[93.19,-24.37],[96.35,-21.47],[98.12,-17.6],island],
 [[68.84,2.99],[70.33,2.79],[72.33,2.18],[74.42,.97],[76.46,-.74],[79.63,-3.11],
  [82.69,-4.85],[86.3,-5.93],[90.3,-6.46],[94.36,-6.03],island,[107.98,1.81],[116,9],[144,30],[162,46],[181,60],[190,71]],
 [[-87,1.14],[-90,-7],[-92.5,-27],[-94,-47],[-95.4,-72],[-96,-93],[-96,-111],[-95,-124]],
 [[27.3,8.28],[23.6,18],[20.8,29],[15.05,43],[12.5,51.6]]
]
function lane(points,y,width){
 let prev=null,s=0
 const normal=(a,b)=>{
  const d=Math.hypot(...[a[0]-b[0],a[1]-b[1]])
  return [(a[1]-b[1])/d,(b[0]-a[0])/d]
 }
 for(let i=0;i<points.length;i++){
  const p=points[i]
  const a=i?normal(points[i-1],p):normal(p,points[1])
  const b=i+1<points.length?normal(p,points[i+1]):a
  const k=1+a[0]*b[0]+a[1]*b[1]
  const edge=(offset,h)=>[p[0]+(a[0]+b[0])*offset/k,y+h,p[1]+(a[1]+b[1])*offset/k]
  if(prev){
   const L=Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])
   const band=(l,r,h,c,kind='solid')=>{
    face([prev(l,h),prev(r,h),edge(r,h),edge(l,h)],c,kind,
     [s/6,l/6,s/6,r/6,(s+L)/6,r/6,(s+L)/6,l/6],[0,1,0])
   }
   band(-width/2,width/2,0,'b0b0b4','road')
   for(const side of [1,-1]){
    const e=side*(width/2-.19)
    band(e-.052,e+.052,.004,'dddcd4')
   }
   if(points===roads[1]&&i<=8){
    // The kerb follows the arc instead of running into the shop apron.
    for(const side of [-1,1]){
     const dist=side*4.06
     const [x,,z]=prev(dist,0),[u,,v]=edge(dist,0)
     span([x,z],[u,v],length=>{
      const n=Math.ceil(length/1.16)
      for(let j=0;j<n;j++)box((j+.5)*length/n-length/2,.013,0,length/n-.009,.139,.27,j%2?'bcb9b3':'c5c2ba')
     })
    }
   }
   // Retain the spacing of the centre dashes across short curve segments.
   for(let j=Math.floor(s/4)*4+.64;j<s+L;j+=4){
    const a=Math.max(s,j),b=Math.min(s+L,j+1.74)
    if(b>a)span(points[i-1],p,len=>slab((a+b-len)/2-s,y+.005,0,b-a,.102,'e8b653'))
   }
   s+=L
  }
  prev=edge
 }
}
function stairApron(){
 // Aligned with the stair, leaving both long sides open as footpaths.
 // The shop apron and moving comb plates are separate, higher surfaces.
 at(76.9,23.614,Math.atan2(10.286,40.2),()=>{
  poly([[-27.17,-7.6],[-11.4,-13.95],[-7.34,-16.08],[-5,-18.31],[-3.32,-20.69],
   [-.98,-23.47],[-.98,.97],[8.45,.97],[8.45,10.16],[-27.17,10.16]],
   .029,'dad7d1','pave',0,4.3)
 })
 at(...stairHead,stairAngle,()=>{
  // Granite setts laid in staggered courses at the foot of the stairs.
  const colors=['cac7c1','d2cfc9','d7d4ce','c4c2be','c9c8c4']
  function course(start,end,z,row){
   for(let x=start-.41*(row%2),j=0;x<end;x+=.82,j++){
    const a=Math.max(start,x),b=Math.min(end,x+.82)
    if(b-a>.023)slab((a+b)/2,.035,z,b-a-.012,.393,colors[(row*17+j*13+j*row)%5])
   }
  }
  for(let r=0;r<39;r++){
   const z=r*.404-7.21
   if(Math.abs(z)<5.88)course(-27.17,-23.5,z,r)
   else course(-27.17,-.04,z,r)
  }
  slab(-13.5,.038,8.44,26.91,.231,'8e8c87')
  for(let t of [-1,1]){
   const end=-.05,len=end+26.83
   slab(end-len/2,.037,t*7.26,len,.129,'878580')
   slab(end-len/2,.039,t*7.26,len,.032,'4e5050')
   for(let j=1;j<len;j+=1.05)slab(end-j,.041,t*7.26,.028,.128,'b1b0aa')
  }
 })
 // Grates sit flush with the stone around the existing trees along the lawn.
 for(const [x,z] of [[71,32],[82,34]])at(x,z,Math.atan2(10.286,40.2),()=>{
  slab(0,.042,0,1.13,1.13,'494641')
  for(let side of [-1,1]){
   slab(side*.545,.044,0,.04,1.13,'939089')
   slab(0,.044,side*.545,1.05,.04,'939089')
   for(let j=-9;j<=9;j++){
    let length=Math.abs(j)<=4?.29:.514
    slab(j*.054,.048,side*(.52-length/2),.029,length,'827f76')
   }
  }
 })
}
function crossing(x,z,a){
 at(x,z,a,()=>{
  for(let j=-5;j<=5;j++)slab(0,.08,j*.64,2.96,.31,'e7e5de')
  for(let side of [-1,1])slab(side*2.32,.079,side*1.65,.25,3.16,'e9e8e2')
 })
}
function trafficCircle(){
 at(...island,0,()=>{
  const layers=[[8.91,.06,'6b6965'],[4.17,.082,'dfd8cd'],[3.92,.19,'8c9082'],[3.74,.212,'66794e']]
  for(const [r,h,c] of layers)pole(0,.03,0,r,h-.03,c,56)
  block(0,0,5.78,5.78,1.1,0,false)
  for(let j=0;j<36;j++){
   const angle=j*tau/36
   at(4.38*Math.cos(angle),4.38*Math.sin(angle),angle,()=>slab(0,.073,0,.11,.79,'e6cb90'))
   if(j%2===0)shrub(2.9*Math.cos(angle),2.9*Math.sin(angle),1.07,.21)
  }
  for(let j=0;j<7;j++)shrub(1.27*Math.cos(tau*j/7),1.27*Math.sin(tau*j/7),1.36,.22)
 })
}
function eastGate(){
 // The two sides of the entrance remain separated by a pedestrian passage.
 at(19.5,32.3,.344,()=>{
  for(const side of [-1,1]){
   const x=side*5.23
   box(x,.026,0,.84,1.14,5.6,'918a81')
   box(x,1.16,0,.9,.08,5.72,'d9cfbd')
   box(x,.032,3.02,.83,2.63,.56,'4b4b4c')
   plane(x,2.28,3.31,.69,.087,'e5ca99','lit')
   label(x,1.14,3.323,.67,.94,(c,w,h)=>text(c,'C',w/2,h/2,h*.7,'white'),128,184)
   block(x,0,.92,6.33,2.65,0,false)
  }
  for(let i=-3;i<=3;i++){
   if(i===0)continue
   pole(i*1.28,.063,2.69,.066,.72,'787c7d',12)
   pole(i*1.28,.641,2.69,.067,.054,'d9dbd2',12)
  }
  for(let i=0;i<2;i++)lamp((i?1:-1)*7.76,4,.08)
 })
}
export function approach(){
 section('C · Streets and forecourt')
 for(const [i,road] of roads.entries())lane(road,[.033,.044,.035,.054][i],i===3?9.4:7.67)
 trafficCircle();eastGate();stairApron()
 crossing(109.03,2.75,.702)
 crossing(90.78,-25.7,.504)
 crossing(-93.1,-35,PI/2)
 crossing(24,17,PI/2+.31)
}
