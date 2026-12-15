import {avenues,atRoad,onRoad,opening,nodes} from './streetGrid.js'
import {at,face,slab,poly,section,PI,paths,obstacles} from './geometry.js'
import {lamp,tree} from './garden.js'

const sides=[-1,1],tracks=[0,...sides]

// Each arm has one crossing. Check the full width, including both landings,
// before placing the stop bar, median nose and break in the kerb.
function crossings(run){
 const result=[]
 for(const row of run.rows)for(const dir of sides){
  const node=dir>0?row.a:row.b
  if(!nodes.includes(node))continue
  const start=dir>0?row.from:row.from+row.l
  for(let d=19.6;d<row.l-3.2;d+=.25){
   const t=start+dir*d
   let free=true
   for(let i=-6;i<=6;i++){
    const [x,z]=atRoad(run,t,i*run.width/12)
    if(opening(x,z,2.5)||onRoad(x,z,3,run.id)){free=false;break}
   }
   if(!free)continue
   const end=t+dir*3.8
   result.push({row,node,t,dir,lo:Math.min(start,end),hi:Math.max(start,end)})
   break
  }
 }
 return result
}

function markings(run,{row,node,t,dir},lanes,y){
 const h=run.width/2
 const [x,z,a]=atRoad(run,t)
 at(x,z,a+(dir>0?0:PI),()=>{
  const count=Math.floor((run.width-.5)/.9)
  for(let i=0;i<count;i++)slab(0,y,(i-(count-1)*.5)*.9,4.12,.413,'e5e4dd','line')
  const inner=run.width>=20?.69:.35,outer=h-.67
  slab(3,y,-(inner+outer)/2,.24,outer-inner,'ebebe7','line')
 })
 // In an incoming driver's frame +X is forward and +Z is right.
 const u=-dir*row.c,v=-dir*row.s,turns=new Set()
 for(const other of avenues)for(const r of other.rows){
  if(r===row)continue
  const s=r.a===node?1:r.b===node?-1:0
  if(!s)continue
  turns.add(s*(u*r.c+v*r.s)>.82?0:Math.sign(s*(u*r.s-v*r.c)))
 }
 for(let j=0;j<lanes;j++){
  const left=turns.has(-1)&&(j===0||turns.size===1)
  const right=turns.has(1)&&(j===lanes-1||turns.size===1)
  const ahead=turns.has(0)&&(!left&&!right||lanes===1||turns.size>lanes&&right)
  const flank=(s,bend)=>[[-2.13,.1*s],...(bend?[
   [-.22,.1*s],[.17,.46*s],[.17,.59*s],[-.15,.48*s],[.27,1.27*s],
   [.69,.48*s],[.37,.59*s],[.37,.36*s],[.09,.1*s]
  ]:[])]
  const tip=ahead?[[.81,.1],[.65,.47],[2.08,0],[.65,-.47],[.81,-.1]]:
   [[.16,.1*(Number(left)-Number(right))]]
  const [X,Z,r]=atRoad(run,t+dir*8,-dir*h*(j+.5)/lanes)
  at(X,Z,r+(dir>0?PI:0),()=>{
   poly([...flank(1,right),...tip,...flank(-1,left).reverse()],y,'e9e7e0','line')
  })
 }
}

// The shared mitres are the exact edges of the asphalt and paving. All
// smaller strips use the same cross sections and continuous metre-based UVs.
function station(t,x,z,nx,nz){
 return {t,nx,nz,point:(r,y)=>[x+r*nx,y,z+r*nz]}
}
function band(a,b,l,r,y,color,kind='solid',tile=8){
 if(l>r)[l,r]=[r,l]
 const q=[a.point(r,y),b.point(r,y),b.point(l,y),a.point(l,y)]
 face(q,color,kind,[a.t,r,b.t,r,b.t,l,a.t,l].map(k=>k/tile),[0,1,0])
 return q
}
function wall(a,b,bottom,color){
 face([[a[0],bottom,a[2]],[b[0],bottom,b[2]],b,a],color,'solid',undefined,null,[.7,.7,1,1])
}

// A raised median with two stone edges. Close the ends at every opening.
function median(p,q,lo,hi,y){
 const grass=band(p,q,-.34,.34,y+.078,'828c65','lawn',3)
 if(p.t===lo)wall(grass[3],grass[0],y,'948e87')
 if(q.t===hi)wall(grass[1],grass[2],y,'948e87')
 for(const side of sides){
  const lip=band(p,q,side*.34,side*.456,y+.105,'c3bdaf')
  wall(lip[0],lip[1],side>0?y:y+.078,'948e87')
  wall(lip[2],lip[3],side<0?y:y+.078,'948e87')
  if(p.t===lo)wall(lip[3],lip[0],y,'a7a098')
  if(q.t===hi)wall(lip[1],lip[2],y,'a7a098')
 }
}

function kerb(p,q,s,lo,hi,cut,h,y,pave,step){
 const left=p.t,right=q.t
 band(p,q,s*(h-.53),s*(h-.411),y+.009,'eeeae1','line')
 band(p,q,s*(h-.36),s*(h-.013),y+.004,'767479')
 const inner=s*(h-.013),outer=s*(h+.187),top=y+.117
 const l=Math.min(inner,outer),r=Math.max(inner,outer)
 wall(p.point(r,top),q.point(r,top),pave,'948e87')
 wall(q.point(l,top),p.point(l,top),pave,'948e87')
 if(left===lo)wall(p.point(l,top),p.point(r,top),pave,'a7a098')
 if(right===hi)wall(q.point(r,top),q.point(l,top),pave,'a7a098')
 // Infill each 14 mm joint with mortar. Split even a single joint or
 // drain grille if it straddles a bend.
 function stone(start,finish,color,d=inner,e=outer,level=top){
  const u=Math.max(left,start),v=Math.min(right,finish)
  if(v-u>1e-7)band(cut(u),cut(v),d,e,level,color)
 }
 for(let j=Math.floor(left/step);j*step<right;j++){
  const start=j*step,end=(j+1)*step
  const split=end===hi?end:end-.014
  stone(start,split,j%4?'c3bfb9':'b5b1ac')
  stone(split,end,'87827d')
  if(j%10!==2)continue
  const t=(start+end)/2
  stone(t-.32,t+.32,'413e3c',s*(h-.34),s*(h-.035),y+.012)
  for(let k=-3;k<=3;k++){
   const x=t+k*.077
   stone(x-.0135,x+.0135,'777570',s*(h-.325),s*(h-.05),y+.018)
  }
 }
}

function draw(run,vehicle){
 const {width,rows,length,id}=run,h=width*.5,y=.078+id*.004,pave=.043+id*.003
 const lanes=width>=24?3:width>=16?2:1
 const stops=crossings(run)
 const reserved=(lo,hi)=>stops.some(c=>hi>c.lo&&lo<c.hi)
 const n=Math.ceil(length/2.28),step=length/n
 // Merge consecutive bays before tessellating. A gate can interrupt one
 // kerb independently of the other. No bay may straddle a crossing.
 const spans=[],last={}
 for(let j=0;j<n;j++){
  const lo=j*step,hi=j===n-1?length:(j+1)*step,t=(lo+hi)/2
  if(reserved(lo,hi))continue
  const [x,z]=atRoad(run,t)
  if(opening(x,z,step/2)||onRoad(x,z,3,id))continue
  for(const s of tracks){
   if(s){
    const [u,v]=atRoad(run,t,s*h)
    if(opening(u,v,step/2)||onRoad(u,v,2,id))continue
   }
   if(last[s]?.hi===lo)last[s].hi=hi
   else spans.push(last[s]={lo,hi,s})
  }
 }
 function edge(i){
  const p=rows[Math.max(i-1,0)],q=rows[Math.min(i,rows.length-1)]
  const f=1+p.c*q.c+p.s*q.s
  const [x,z]=i===0?p.a:p.b
  return station(i?p.from+p.l:0,x,z,-(p.s+q.s)/f,(p.c+q.c)/f)
 }
 let prev=edge(0)
 rows.forEach(({a,b,c,s:sin,from,l},i)=>{
  const next=edge(i+1),end=from+l
  const walk=band(prev,next,-h-2.8,h+2.8,pave,'dedbd5','pave')
  const road=band(prev,next,-h,h,y,'aaa9a9','road')
  for(const j of [0,2]){
   wall(walk[j],walk[j+1],-.08,'aba89f')
   wall(road[j],road[j+1],pave,'757476')
  }
  // A sharp corner at a junction is inside the unmarked area. Its long
  // mitre must not drag a stop line or a kerb back across the crosswalk.
  const startNormal=nodes.includes(a)?{nx:-sin,nz:c}:prev
  const endNormal=nodes.includes(b)?{nx:-sin,nz:c}:next
  function cut(t){
   if(t===from)return prev
   if(t===end)return next
   const k=(t-from)/l
   return station(t,a[0]+c*(t-from),a[1]+sin*(t-from),
    startNormal.nx*(1-k)+endNormal.nx*k,startNormal.nz*(1-k)+endNormal.nz*k)
  }
  for(const {lo,hi,s} of spans){
   const left=Math.max(from,lo),right=Math.min(end,hi)
   if(right-left<1e-7)continue
   const p=cut(left),q=cut(right)
   if(!s){
    if(width>=20)median(p,q,lo,hi,y)
    else for(const side of sides)band(p,q,side*.073,side*.163,y+.009,'dcb053','line')
    // Clip only at bends. Dashes keep their phase from the road origin.
    for(let t=4+Math.ceil((left-5.34)/6.4)*6.4;t-1.34<right;t+=6.4){
     if(t-1.34<lo||t+1.34>hi)continue
     const a=Math.max(left,t-1.34),b=Math.min(right,t+1.34)
     if(b-a<1e-7)continue
     for(const side of sides)for(let j=1;j<lanes;j++){
      const d=side*h*j/lanes
      band(cut(a),cut(b),d-.057,d+.057,y+.009,'eeeae1','line')
     }
    }
    continue
   }
   kerb(p,q,s,lo,hi,cut,h,y,pave,step)
  }
  prev=next
 })
 for(const stop of stops)markings(run,stop,lanes,y+.009)
 for(let t=8,j=0;t<length-7;t+=13.2,j++){
  const [x,z,a]=atRoad(run,t)
  if(reserved(t-1,t+1)||opening(x,z,4)||onRoad(x,z,6,id))continue
  for(const s of sides){
   const [u,v]=atRoad(run,t,s*(h+2.15))
   if(onRoad(u,v,1.6)||opening(u,v,3))continue
   const inside=o=>{
    let dx=u-o.x,dz=v-o.z
    return Math.abs(dx*o.c+dz*o.s)<o.w+2.25&&Math.abs(dz*o.c-dx*o.s)<o.d+2.25
   }
   if(obstacles.some(inside)||paths.some(inside))continue
   at(u,v,a+(s>0?PI:0),()=>{
    if(j%4===1)lamp(0,0,.058,7.6)
    else{
     slab(0,.073,0,1.32,1.27,'595549')
     for(let k of sides)slab(.53*k,.081,0,.21,1.22,'86847a')
     tree(0,0,6.14+Math.sin(t)*1.16,.07,0,0)
    }
   })
  }
  if((j+id)%8===1&&!reserved(t-9,t+9)){
   const s=j%3===1?1:-1
   const [u,v]=atRoad(run,t,s*h*(1-.5/lanes))
   vehicle(u,v,a+(s===1?0:PI),['d9d9d4','727b85','333942','f0f0ec','515d6a'][j%5])
  }
 }
}
export function streets(vehicle){
 section('District streets')
 for(const run of avenues)draw(run,vehicle)
}
