import * as T from 'three'
import {at,section,box,slab,beam,block,span,pole,face,poly,canvas,mats,PI,tau} from './geometry.js'
import {bench,tree,shade,shrub,lamp} from './garden.js'

const chalk='eeede0',steel='345b50',base=.055
const line=.066
const fieldX=-57.5,fieldZ=-165.61,bearing=-.14
const halfX=17.4,halfZ=11.85
let seed
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

// Square knotted netting on the goals, diamond chain link on the taller
// enclosure. Cutouts keep the grid open from the pitch and the garden.
function meshMaterial(name,diamond){
 const map=canvas(256,256,c=>{
  c.lineWidth=diamond?1.42:1.96
  c.strokeStyle='#ffffff'
  c.beginPath()
  for(let j=-8;j<=16;j++){
   const y=j*32
   if(diamond){
    c.moveTo(0,y);c.lineTo(256,y+256)
    c.moveTo(0,y);c.lineTo(256,y-256)
   }else{
    c.moveTo(0,y);c.lineTo(256,y)
    c.moveTo(y,0);c.lineTo(y,256)
   }
  }
  c.stroke()
 },true)
 mats[name]=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,
  alphaTest:.023,transparent:true,depthWrite:false,forceSinglePass:true})
}
function mesh(verts,w,h,diamond=false){
 const k=diamond?1.02:.84
 face(verts,diamond?'386155':'e6e8dc',diamond?'fieldFence':'goalNet',[0,0,w/k,0,w/k,h/k,0,h/k])
}
function arc(x,z,r,a,b,n,y=line,c=chalk,width=.087){
 const pt=(t,d)=>[x+(r+d)*Math.cos(t),y,z+(r+d)*Math.sin(t)]
 for(let i=0;i<n;i++){
  const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
  face([pt(u,width/2),pt(u,-width/2),pt(v,-width/2),pt(v,width/2)],c,'solid',undefined,[0,1,0])
 }
}
function goal(){
 for(const s of [-1,1]){
  pole(0,base,s*1.54,.045,2.087,chalk,9)
  pole(1.27,base,s*1.54,.028,1.04,'dadcd7',7)
  beam([0,2.1,s*1.54],[.66,2.09,s*1.54],.041,chalk)
  beam([.66,2.09,s*1.54],[1.27,1.096,s*1.54],.032,'d5d9d3')
  beam([0,.086,s*1.54],[1.27,.086,s*1.54],.039,'d5d9d3')
  block(.624,s*1.54,1.34,.09,2.16,0,false)
  mesh([[0,.09,s*1.54],[1.27,.09,s*1.54],[1.27,1.096,s*1.54],[0,1.096,s*1.54]],1.28,1.02)
  mesh([[0,1.096,s*1.54],[1.27,1.096,s*1.54],[.66,2.09,s*1.54],[0,2.09,s*1.54]],1.04,1.04)
 }
 for(const [x,y,r] of [[0,2.1,.061],[.66,2.09,.029],[1.27,1.096,.028],[1.27,.09,.039]])
  beam([x,y,-1.59],[x,y,1.59],r,chalk)
 mesh([[0,2.09,-1.54],[0,2.09,1.54],[.66,2.09,1.54],[.66,2.09,-1.54]],3.08,.68)
 // A shallow sag between the rear struts.
 const rows=[[1.27,.09],[1.323,.58],[1.27,1.096],[1.022,1.54],[.66,2.09]]
 for(let j=1;j<rows.length;j++){
  const [x,y]=rows[j-1],[u,v]=rows[j]
  mesh([[x,y,-1.54],[x,y,1.54],[u,v,1.54],[u,v,-1.54]],3.08,Math.hypot(u-x,v-y))
 }
 block(1.28,0,.098,3.15,2.11,0,false)
}
function fence(a,b){
 span(a,b,w=>{
  block(0,0,w,.116,4.18,0,false)
  box(0,.019,0,w,.107,.156,'92948c')
  for(const y of [.19,2.14,4.12])box(0,y,0,w,.047,.047,steel)
  const n=Math.ceil(w/3.04)
  for(let j=0;j<=n;j++){
   const x=w*(j/n-.5)
   pole(x,.072,0,.056,4.12,steel,7)
   pole(x,4.192,0,.061,.038,'728579',7,.03)
   box(x,.13,0,.17,.057,.17,'496258')
   if(j===n)continue
   mesh([[x,.17,0],[x+w/n,.17,0],[x+w/n,4.14,0],[x,4.14,0]],w/n,3.97,true)
  }
 })
}
function pitch(){
 meshMaterial('fieldFence',true)
 meshMaterial('goalNet',false)
 at(fieldX,fieldZ,bearing,()=>{
  box(0,-.081,0,34.86,.129,23.81,'4c6050')
  for(let i=-6;i<=6;i++)slab(i*2.675,base,0,2.676,23.69,i%2?'5da277':'549a71','lawn',3.34)
  for(const s of [-1,1]){
   slab(0,line,s*9.69,31,.092,chalk)
   slab(15.46*s,line,0,.093,19.42,chalk)
   at(15.46*s,0,s===1?0:PI,()=>{
    goal()
    slab(-4.57,line,0,.089,3.1,chalk)
    arc(0,1.55,4.57,PI/2,PI,15)
    arc(0,-1.55,4.57,PI,PI*1.5,15)
    pole(-5.98,line-.005,0,.118,.012,chalk,10)
    for(const sign of [-1,1])arc(0,sign*9.69,.42,sign===1?PI:PI/2,sign===1?PI*1.5:PI,6)
   })
   fence([s*halfX,-halfZ],[s*halfX,halfZ])
   fence([s*halfX,halfZ],[s*9.04,halfZ])
   const mid=s*8.03
   box(mid,2.42,halfZ,2.06,.087,.075,steel)
   mesh([[mid-1,2.5,halfZ],[mid+1,2.5,halfZ],[mid+1,4.14,halfZ],[mid-1,4.14,halfZ]],2,1.64,true)
   box(mid,4.13,halfZ,2.05,.039,.051,steel)
   slab(mid,.068,halfZ,1.96,.44,'abaaa1')
   for(const k of [-1,1]){
    const x=s*(halfX+.35),z=k*(halfZ+.37)
    lamp(x,z,.03,6.68)
    block(x,z,.29,.29,6.72,0,false)
   }
  }
  fence([-7.02,halfZ],[7.02,halfZ])
  fence([-halfX,-halfZ],[halfX,-halfZ])
  slab(0,line,0,.089,19.42,chalk)
  arc(0,0,2.46,0,tau,48)
  pole(0,line,0,.102,.01,chalk,10)
  slab(0,.043,14.29,32.56,4.88,'d4d1c4','pave',4.55)
  for(const s of [-1,1]){
   slab(s*8.03,.05,14.16,2.42,4.62,'c0b9a9','pave',3.52)
   slab(s*8.03,.055,13.04,2.39,.107,'606862')
   for(let i=0;i<16;i++)slab(s*8.03+i*.14-1.05,.058,13.04,.019,.089,'a9aeaa')
  }
 })
}

const paths=[]
// The path through the trees crosses the two short links from the pitch.
function walk(nodes,width,y,curb=false){
 let u=0,old
 const last=nodes.length-1,loop=Math.hypot(nodes[0][0]-nodes[last][0],nodes[0][1]-nodes[last][1])<.01
 for(let i=0;i<nodes.length;i++){
  const [x,z]=nodes[i]
  const dir=j=>{
   const a=nodes[j],b=nodes[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])
   return [(a[1]-b[1])/l,(b[0]-a[0])/l,l]
  }
  const [c,s,l]=dir(i===0&&loop?last-1:Math.max(0,i-1)),[C,S]=dir(i===last&&loop?0:Math.min(last-1,i))
  const h=width*.5/(1+c*C+s*S)
  const row=[-1,1].map(k=>[x+k*h*(c+C),y,z+k*h*(s+S)])
  if(i){
   const v=u+l/4.36
   face([old[1],row[1],row[0],old[0]],'c5c3b8','pave',[u,0,v,0,v,width/4.36,u,width/4.36],[0,1,0])
   if(curb)for(let j=0;j<2;j++)span([old[j][0],old[j][2]],[row[j][0],row[j][2]],w=>slab(0,y+.004,0,w+.024,.089,'96968e'))
   paths.push([nodes[i-1],nodes[i],width])
   u=v
  }
  old=row
 }
}
function roundWalk(x,z,r,a,b,n=22){
 return Array.from({length:n+1},(_,i)=>[x+r*Math.cos(a+i*(b-a)/n),z+r*Math.sin(a+i*(b-a)/n)])
}
function seat(x,z,r,a,b){
 const chain=roundWalk(x,z,r,a,b,Math.ceil((b-a)*r/.98))
 for(let i=1;i<chain.length;i++)span(chain[i-1],chain[i],w=>{
  box(0,.058,0,w+.027,.306,.51,'918d80')
  box(0,.367,0,w-.012,.14,.674,'e0dbcf')
  shade(0,0,1.28,.059,w*1.8)
  block(0,0,w,.672,.8,0,false)
 })
}
function walks(){
 paths.length=0
 walk([[-116,-193.95],[-105,-183.25],[-97.9,-170.6],[-93.4,-166.8],[-89.8,-160.7],[-87.6,-153],[-84,-145],[-83.8,-140.5]],2.7,.028,true)
 walk([[-98.5,-129.9],[-94.3,-133.5],[-90,-135.2],[-84,-137],[-80.2,-140],[-76.7,-140.4],[-72.45,-138.1],[-65.4,-132.3],[-60.2,-130.1],[-52,-129.6],[-43,-130.4],[-32.6,-132.2],[-18,-138.7],[-3.4,-149.3],[6,-156.4],[14,-166],[13.7,-170],[8,-176.3],[3.2,-183.6],[-1.16,-193.58]],2.65,.031,true)
 walk([[-80,-139.8],[-74.5,-141.7],[-70,-145.7],[-64.8,-148],[-59.8,-148.3],[-49,-149.6],[-43.1,-151.6],[-35.3,-144],[-30.1,-133.5],[-29,-129.2]],2.19,.037)
 walk([[13.8,-170],[22.1,-176.8],[32.9,-175.2],[44.9,-166.4],[55.1,-172.6],[66.7,-175]],2.26,.036)
 for(const [x,z,r] of [[-116,-193.67,1.33],[66.7,-175,1.16],[-1.16,-193.58,1.33]])
  pole(x,.022,z,r,.015,'c0bcae',20)
 // The small fan-shaped rest plaza has two planted islands.
 poly([[-94,-134],[-93.6,-140.2],[-91.1,-144.4],[-87.6,-147.4],[-80.7,-145.9],[-76.8,-141.7],[-76.7,-136.9],[-79,-133],[-84.7,-130.5],[-90.8,-131.1]],.046,'d3cbbb','pave',0,3.6)
 const p=[-85.1,-141.02]
 seat(...p,9.72,.78,1.458)
 seat(...p,9.72,1.637,2.39)
 arc(...p,8.99,.74,2.39,28,.058,'948e83',.158)
 for(const [x,z,r] of [[-81.23,-142.2,2.14],[-90.37,-140.14,1.79]]){
  pole(x,.048,z,r,.092,'ada69b',26)
  pole(x,.14,z,r-.16,.019,'768454',26)
  tree(x,z,6.41,.156,0,0)
  for(let i=0;i<6;i++)shrub(x+Math.cos(i*PI/3)*r*.636,z+Math.sin(i*PI/3)*r*.636,1.21,.167,i%2?'8a9750':'718c54')
 }
 // Large open glade and the smaller ring sharing its east perimeter.
 const glade=[30.71,-160.84],island=[34.74,-139.61]
 walk(roundWalk(...glade,15.89,1.94,7.123,40),2.19,.041,true)
 walk(roundWalk(...island,7.11,0,tau,32),3.82,.044,true)
 walk([[14.1,-166],[17.14,-165.64],[16.19,-160],[16.04,-155.9],[20.5,-149.5],[25.37,-146.11],[28.1,-142.25]],2.53,.038)
 walk([[42.52,-150.25],[41.13,-147.52],[40.67,-143.33]],2.39,.037)
 walk([[35.8,-132.69],[33.45,-129.56]],2.89,.042)
 seat(...glade,14.78,4.91,5.968)
 seat(...glade,14.78,.086,.681)
 seat(...glade,14.78,2.095,2.527)
 seat(...island,5.68,3.906,5.75)
 seat(...island,8.51,3.95,5.19)
 walk([[11.73,-168.21],[14,-170.63],[18.85,-171.64],[21.72,-173.8]],3.01,.043)
 for(const [x,z,r] of [[15.33,-171.88,2.32],[18.67,-171.31,2.81]])seat(x,z,r,3.67,5.31)
 for(const [x,z,a] of [[-55.37,-148.7,-.14],[-52.34,-149.14,-.14],[-95.5,-166,-1.09],[11.64,-169.34,.56]]){
  at(x,z,a,()=>{
   bench(0,0,.048)
   block(0,0,2.23,.64,.82,0,false)
  })
 }
}
function grove(){
 const nearPath=(x,z)=>paths.some(([[a,b],[u,v],d])=>{
  const dx=u-a,dz=v-b
  const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return (x-a-dx*t)**2+(z-b-dz*t)**2 < (d/2+1.28)**2
 })
 const planted=[]
 for(const [x,z,w,d,n] of [[-107,-157,20,17,8],[-97,-184,27,12,7],[-82,-160,8,21,4],
  [-61,-185,38,9,7],[-28,-174,15,20,8],[-7,-172,19,15,7],[0,-139,23,10,6],
  [30,-139,7,7,2],[45,-178,22,12,5],[59,-154,11,25,6],[-63,-137,17,9,5]]){
  for(let i=0,j=0;i<n&&j<n*6;j++){
   const X=x+(random()-.5)*w,Z=z+(random()-.5)*d
   if(nearPath(X,Z)||planted.some(([a,b])=>(a-X)**2+(b-Z)**2<10.24))continue
   const a=(X-fieldX)*Math.cos(bearing)+(Z-fieldZ)*Math.sin(bearing)
   const b=-(X-fieldX)*Math.sin(bearing)+(Z-fieldZ)*Math.cos(bearing)
   if(Math.abs(a)<20.2&&b>-14.54&&b<18.22)continue
   if((X-34.74)**2+(Z+139.61)**2<100||(X+85.1)**2+(Z+141.02)**2<119)continue
   planted.push([X,Z]);i++
   const h=5.17+random()*4.6
   tree(X,Z,h,-.057,random()<.24?1:0,0)
   shade(X,Z,h*.84,.019)
   if(j%3===0)shrub(X-.73,Z+.27,1.58,.025,'748447')
  }
 }
 for(const [x,z] of [[36.23,-137.3],[32.56,-140.43],[34.97,-142.45]]){
  tree(x,z,6.2+random()*1.56,0,1,0)
  shrub(x-.47,z+.67,1.36,.04,'667845')
 }
}
export function westField(){
 seed=413
 section('West field')
 pitch()
 walks()
 grove()
}
