import {onRoad} from './streetGrid.js'
import {at,section,span,slab,face,box,poly,pole,beam,tau,tint,obstacles,to} from './geometry.js'
import {tree,bench,shade} from './garden.js'

// Exterior planting is reproducible even when the offline exporter replaces trees.
let seed
const walks=[]
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const choose=a=>a[Math.floor(rand()*a.length)]
const grass=['9ba976','adbb84','a3b778','8caa6c','a6b477']
const leaves=['65854d','759651','67865d','87a44e','658c49','83a267','90a956']

// Keep parallel banks and pavement markings continuous through the bends.
function ribbon(points,left,right,y,color,kind='solid',tile=8){
 let distance=0,prev
 const tangent=i=>{
  const a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
  return [-dz/l,dx/l,l]
 }
 points.forEach(([x,z],i)=>{
  const [ax,az,len]=tangent(Math.max(0,i-1)),[bx,bz]=tangent(Math.min(points.length-2,i))
  const d=1+ax*bx+az*bz,nx=(ax+bx)/d,nz=(az+bz)/d
  const a=[x+nx*left,y,z+nz*left],b=[x+nx*right,y,z+nz*right]
  if(i){
   const l=distance/tile,r=(distance+len)/tile,h=(right-left)/tile
   face([prev.b,b,a,prev.a],color,kind,[l,0,r,0,r,h,l,h],[0,1,0])
   distance+=len
  }
  prev={a,b}
 })
}
function trail(points,width,y=.065,c='d9d2c2'){
 ribbon(points,-width*.5,width*.5,y,c,'pave',6.6)
 if(points.some(p=>p[1]>-260))points.slice(1).forEach(([X,Z],i)=>{
  const [x,z]=points[i]
  walks.push([x,z,X-x,Z-z,width/2])
 })
}
function onPath(x,z){
 return walks.some(([a,b,dx,dz,w])=>{
  const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return (x-a-dx*t)**2+(z-b-dz*t)**2 < (w+1.72)**2
 })
}
// Distant shelterbelts use crossed, inclined leaf clusters with a shared atlas.
// Only the trees nearest to the grounds use full botanical assets in Blender.
function copse(x,z,h,y=0){
 if(onRoad(...to(x,z),.75))return
 const c=choose(leaves),a=rand()*tau
 for(let j=0;j<5;j++){
  const ang=a+j*1.97,dx=Math.cos(ang),dz=Math.sin(ang),r=(.33+.13*rand())*h
  const X=x+dz*r*.32,Z=z-dx*r*.32
  const lo=y+h*(.13+.23*rand()),hi=y+h*(.77+.26*rand())
  const u=r*dx,v=r*dz,tx=dz*r*.33,tz=-dx*r*.33
  face([[X-u-tx,lo,Z-v-tz],[X+u-tx,lo,Z+v-tz],[X+u+tx,hi,Z+v+tz],[X-u+tx,hi,Z-v+tz]],
   tint(c,.83+.34*rand()),'leaf',undefined,[-dx,.45,-dz,dx,.45,dz,dx,.9,dz,-dx,.9,-dz],[.51,.52,1,1])
 }
 for(const a of [0,Math.PI*.5])at(x,z,a,()=>{
  let w=h*.021
  face([[-w,y,0],[w,y,0],[.42*w,y+h*.62,0],[-.42*w,y+h*.62,0]],'574d37')
 })
}
function plant(x,z,h,base=.04,evergreen=false){
 const [u,v]=to(x,z)
 for(const b of obstacles){
  const dx=u-b.x,dz=v-b.z
  if(Math.abs(dx*b.c+dz*b.s)<b.w+2.5&&Math.abs(dz*b.c-dx*b.s)<b.d+2.5)return
 }
 tree(x,z,h,base,evergreen?1:0,0)
 shade(x,z,h*.96,base+.002)
}
function horizon(){
 section('West · distant meadows')
 // Frame the high aerial view beyond the original square ground plane.
 for(let [x,z,w,d] of [[0,-1540,4400,1540],[0,1480,4400,1540],[-1465,0,1430,1600],[1465,0,1430,1600]]){
  slab(x,-.19,z,w,d,'9aaa7f','lawn',16)
 }
 // Gentle relief beyond the cultivated ground, fading into the distant hills.
 let previous
 for(let band=0;band<7;band++){
  const next=[]
  for(let i=0;i<=102;i++){
   const x=(i-51)*41.5,z=-790-218*band
   const height=band===0?-.21:band*(8+4*Math.cos(x*.009+band)+2*Math.sin(x*.007)+rand()*3.4)
   const p=[x,height,z]
   if(i&&previous){
    face([previous[i-1],previous[i],p,next[i-1]],tint(['a0b082','899d78','899e80','839981','829a8d','8ba2a0','8299a2'][band],.94+rand()*.12),
     'solid',undefined,[0,.97,.23])
   }
   next.push(p)
  }
  previous=next
 }
}
function farms(){
 section('West · field parcels')
 // Long agricultural strips, broad headlands and narrow farm tracks.
 const lines=[-357,-413,-493,-557,-665,-790]
 for(let j=0;j<lines.length-1;j++){
  let a=-1040+rand()*31
  while(a<1030){
   const b=a+39+rand()*105
   const z0=lines[j]+Math.min(0,(a+210)*.084),z1=lines[j+1]+Math.min(0,(a+210)*.084)
   const c=choose(['9faa73','b5bd88','b0b579','9eac75','acb986','bbc090','9aa874','c0be91','b3b684','90ae78'])
   at((a+b)*.5,(z0+z1)*.5,0,()=>{
    let w=b-a-2.3,d=z0-z1-3
    slab(0,.012,0,w,d,tint(c,.75))
    if(rand()<.82){
     let step=4.8+rand()*6.4
     for(let u=-w*.5+step*.6;u<w*.5-step*.33;u+=step)slab(u,.056,0,step*.39,d,tint(c,.58+.12*rand()))
    }
    if(rand()<.61)slab(w/2+.98,.047,0,1.75,d+1.5,'bfb999','pave',8)
   })
   a=b
  }
  const z=lines[j+1]
  trail([[-1020,z-68],[-210,z],[1020,z]],3.9,.105,'b8b599')
  for(let x=-865;x<875;x+=14+rand()*9)if(rand()>.28){
   const g=z+Math.min(0,(x+210)*.084)
   copse(x,g+6+rand()*3,7+rand()*8,.1)
  }
 }
}
function canal(){
 section('West · canal')
 const axis=[[-1130,-395],[-788,-370],[-640,-357],[-486,-336],[-358,-318],[-223,-301],[-61,-287],[54,-284],[219,-288],[392,-298],[593,-310],[822,-316],[1160,-339]]
 ribbon(axis,-19.7,19.7,.036,'91a173','lawn')
 ribbon(axis,-11.3,11.3,.089,'687c55','lawn')
 ribbon(axis,-7.9,7.9,.118,'475d4d')
 ribbon(axis,-6.9,6.9,.136,'466f71')
 ribbon(axis,-3.6,5.1,.143,'507979')
 for(const s of [-1,1]){
  ribbon(axis,s*15.3-1.6,s*15.3+1.6,.107,s===1?'c0baac':'aea997','pave')
  ribbon(axis,s*7.9-.42,s*7.9+.42,.15,'7c8552','lawn')
 }
 axis.slice(1).forEach((b,i)=>span(axis[i],b,L=>{
  for(let x=-L*.5+3;x<L*.5-4;x+=2+rand()*4){
   slab(x,.173,rand()*10-5,1.2+rand()*4,.11+rand()*.38,choose(['71928a','517878','739592','426b6b']))
  }
  for(const s of [-1,1]){
   for(let x=-L*.5+3;x<L*.5-2;x+=4.4+rand()*4.7){
    let h=6+rand()*10,z=s*(9.6+rand()*3.3)
    const [u,v]=to(x,z)
    if(s===1&&Math.abs(u)<520&&v>-319&&rand()<.39)plant(x,z,h,.15)
    else copse(x,z,h,.15)
   }
  }
 }))
 // A public green path on the eastern bank and the widened planting beds near the bend.
 trail([[-802,-296],[-593,-292],[-508,-290],[-453,-281],[-362,-279],[-249,-274],[-96,-264],[200,-265],[388,-276],[818,-290]],3.3,.061)
}

function planting(x,z,w,d,a,count,close=false){
 at(x,z,a,()=>{
  const edge=[]
  for(let j=0;j<18;j++){
   const r=.43+rand()*.09
   edge.push([w*r*Math.cos(tau*j/18),d*r*Math.sin(tau*j/18)])
  }
  poly(edge,.019,choose(grass),'lawn',.1,5.8)
  for(let i=0;i<count;i++){
   const r=.39*Math.sqrt((i+.5)/count),t=2.4*i
   const u=w*r*Math.cos(t),v=d*r*Math.sin(t),h=5.1+rand()*5.9
   if(onPath(...to(u,v)))continue
   if(close)plant(u,v,h,.02,i%6===2)
   else copse(u,v,h,.02)
  }
 })
}
function basketball(x,z,a){
 at(x,z,a,()=>{
  const chalk='e5e8e0'
  slab(0,.03,0,18.4,17.8,'63859a')
  slab(0,.052,-.32,15,14.4,'79a5b7')
  const arc=[]
  for(let j=0;j<=44;j++)arc.push([Math.cos(j*Math.PI/44)*6.74,Math.sin(j*Math.PI/44)*6.74-5.9])
  poly(arc,.064,'486688')
  ribbon(arc,-.048,.048,.082,chalk)
  for(let s of [-1,1]){
   slab(s*7.5,.077,-.32,.09,14.4,chalk)
   slab(0,.077,-.32+s*7.2,15,.09,chalk)
   slab(s*2.45,.074,-4.56,.09,5.86,chalk)
  }
  slab(0,.077,-1.61,4.92,.1,chalk)
  pole(0,.08,-1.61,1.83,.014,chalk,28)
  pole(0,.094,-1.61,1.73,.012,'88b3bd',28)
  box(0,.026,-8.17,.17,3.27,.17,'43676c')
  beam([0,2.38,-8.17],[0,3.4,-6.5],.093,'43676c')
  box(0,2.89,-6.45,1.84,1.09,.065,'dadfe0')
  box(0,3.08,-6.39,.64,.49,.049,'96462c')
  box(0,3.14,-6.35,.54,.37,.031,'f2f2eb')
  for(let j=0;j<14;j++){
   const u=tau*j/14,v=tau*(j+1)/14
   beam([.23*Math.sin(u),3.05,-6.12+.23*Math.cos(u)],[.23*Math.sin(v),3.05,-6.12+.23*Math.cos(v)],.023,'ca5b38')
  }
 })
}
function westGarden(){
 section('West · recreation')
 basketball(-170.42,-174.21,1.33)
 basketball(-197.4,-175.2,1.33+Math.PI)
 trail([[-143,-176],[-157,-166],[-162,-159],[-188,-160],[-218,-172],[-246,-205],[-276,-225]],3.38,.052)
 trail([[-184,-161],[-183,-142],[-171,-123],[-163,-107]],3.74,.053)
 trail([[-185,-189],[-195,-199],[-248,-218],[-278,-225],[-305,-233]],2.9,.052)
 for(let i=0;i<3;i++)bench(-165-i*9,-157,.01)
 for(let args of [
  [-179,-210,59,17,.12,11],[-209,-192,11,23,-.52,5],[-232,-184,32,12,.79,4],
  [-202,-156,24,8,.32,4],[-162,-145,12,26,-.21,4],[-386,-216,62,15,.08,9],
  [-450,-193,65,31,.65,14],[-471,-161,21,49,-.2,7],[-469,-220,34,12,-.13,5],
  [-80,-211,58,19,.18,11],[-12,-199,46,15,-.31,8],[55,-206,66,21,-.26,11],
  [127,-193,76,18,.17,11],[198,-176,61,21,.21,10],[250,-197,29,49,.47,8]
 ])planting(...args,args[0]>-235&&args[0]<-146)

}
function dGarden(){
 section('D · approach')
 // The entrance forecourt sits beside the reflecting pool. The eastern
 // path stays inside the curve, connecting to the three pavilions.
 trail([[-352,38],[-319,32],[-267,23],[-211,9],[-177,10]],4.15,.062)
 trail([[-212,9],[-211,-4]],3.5,.064)
 trail([[-176,10],[-161,9],[-161,17]],3.4,.065)
 for(let args of [[-263,10,37,10,-.25,8],[-342,22,35,11,-.25,5],[-176,-5,28,9,.13,6]])planting(...args,true)

}
function outerOrchards(){
 section('West · groves')
 trail([[299,-177],[347,-193],[404,-188],[479,-152],[521,-148]],3.7,.075)
 trail([[487,-67],[470,-110],[479,-152],[495,-188],[494,-233]],3.7,.069)
 trail([[312,-66],[353,-104],[410,-108],[470,-110]],3.7,.068)
 for(const spec of [
  [341,-217,65,16,-.2,10],[399,-212,59,17,.08,11],[503,-209,12,40,.01,4],
  [332,-148,25,39,.39,9],[392,-161,56,24,.13,11],[447,-142,39,18,.41,9],
  [454,-207,58,17,-.16,10],[419,-86,64,14,.03,11],[337,-79,22,13,.01,4],
  [387,0,56,12,.12,9],[488,-31,53,12,.04,10],[496,10,31,21,-.2,8],
  [-626,-217,88,16,.03,10],[-519,308,49,91,-.13,12],[-389,314,58,110,-.13,14],
  [-307,346,47,82,1,13],[-295,454,126,83,1,18],[-427,432,54,84,.1,12],
  [-170,460,87,104,.6,21],[-40,521,122,38,.12,14],[141,530,225,65,.12,23]
 ])planting(...spec)

}
export function greenbelt(){
 seed=2603
 walks.length=0
 horizon()
 farms()
 canal()

 westGarden()
 dGarden()
 outerOrchards()
}
