import * as T from 'three'
import {at,box,span,face,plane,block,pole,label,text,PI} from './geometry.js'

// All three elements share the stair landing as their datum. The outline and
// clearances are fitted to photographs, not survey measurements.
export const start=[76.9,23.614],a=Math.atan2(10.286,40.2)
const C=Math.cos(a),S=Math.sin(a)
export function onSite(s,t){return [start[0]+s*C-t*S,start[1]+s*S+t*C]}
function local(x,z){const u=x-start[0],v=z-start[1];return [u*C+v*S,v*C-u*S]}
// The level landing fans out to receive the oblique stairs. Their far
// edge and the two glazed returns share the same transverse coordinates.
export const stairFoot=[53.2,17.55],stairHead=onSite(-2.52,-8.5)
export const stairAngle=Math.atan2(stairHead[1]-stairFoot[1],stairHead[0]-stairFoot[0])
export const cheek=t=>[-2.52-t*Math.sin(stairAngle-a),-8.5+t*Math.cos(stairAngle-a)]
const y=9.305,bottom=8.32,iron='373639',bronze='654538',clad='d5cec6'
export const axis=Math.atan(1.155),lift=[15.5,-21.35]
const round=(p,q,r,n=18)=>Array.from({length:n},(_,j)=>{
 const v=j/n,u=1-v
 return p.map((k,i)=>k*u*u+2*q[i]*u*v+r[i]*v*v)
})
// The crown is an annular slab. Do not put a second roof over the shop.
export const opening=[...round([8.5,-11.7],[8.5,-6.17],[14.03,-6.17]),[14.03,-6.17],
 ...round([24.62,-6.17],[30.65,-6.17],[26.74,-10.68]),[26.74,-10.68],
 ...round([12.6,-27.01],[8.5,-31.75],[8.5,-25.47]),[8.5,-25.47]]
const fan=[...round([0,5.9],[-3.3,5.86],[-1.65,1.4],12),
 ...round([-1.65,1.4],[-.16,-1.65],cheek(6),12),cheek(6)]
export const outer=[...fan,cheek(-6),[0,-23],...round([0,-27],[0,-32.7],[3.89,-36.15]),[5.65,-37.76],[33,-6.17],[33,0]]
function inside([x,z],ring){
 let match=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [u,v]=ring[i],[s,t]=ring[j]
  if(v>z!==t>z && x<u+(s-u)*(z-v)/(t-v))match=!match
 }
 return match
}
export function teaLevel(x,z){
 if(x<71||x>121||z< -16||z>34)return false
 const p=local(x,z)
 return inside(p,outer)&&!inside(p,opening)
}
export function teaCut(x,z){
 const [s,t]=local(x,z)
 return s>=-.05&&s<33.2&&t<-5.65&&t> -38.2&&t>1.155*s-44.75
}
export function clearCourt(x,z){
 const [s,t]=local(x,z)
 return s>-3&&s<32&&t>-34&&t<7
}
function edge(p,q){
 span(p,q,d=>{
  const modules=Math.ceil(d/1.44)
  box(0,bottom,0,d+.007,y-bottom,.078,clad)
  box(0,y-.044,0,d+.015,.063,.11,'98877c')
  box(0,y+1.115,0,d+.011,.059,.072,bronze)
  block(0,0,d,.08,y+1.17,y-.06,false)
  for(let j=0;j<modules;j++){
   const x=(j/modules-.5)*d
   box(x,bottom,0,.014,y-bottom-.05,.085,'867e77')
  }
  const n=Math.ceil(d/.126)
  for(let i=0;i<n;i++)box((i/n-.5)*d,y+.019,0,.022,1.098,.028,bronze)
 })
}
function column(x,z){
 box(x,.052,z,.84,.235,.84,'777677')
 box(x,.28,z,.75,8.07,.75,'b19371')
 for(const s of [-1,1])box(x+.368,.29,z+.352*s,.025,8.03,.027,'987858')
 block(x,z,.8,.8,bottom,0,false)
}
export function teaDeck(){
 const ring=outer.concat(opening),points=p=>p.map(v=>new T.Vector2(...v))
 for(let ids of T.ShapeUtils.triangulateShape(points(outer),[points(opening)])){
  const v=ids.map(i=>ring[i]),uv=v=>v.flatMap(([x,z])=>[x/5,-z/5])
  face(v.map(([x,z])=>[x,bottom,z]),'b7afa6','solid',uv(v),[0,-1,0])
  v.reverse()
  face(v.map(([x,z])=>[x,y,z]),'ebe9e7','planks',uv(v),[0,1,0])
 }
 for(let i=0;i<opening.length;i++){
  const p=opening[i],q=opening[(i+1)%opening.length]
  // Leave the shaft landing clear of balusters and deck cladding.
  if(p[0]===26.74){
   const M=x=>[x,-10.68+(x-26.74)*1.155]
   edge(p,M(17.96));edge(M(15.26),q)
  }else edge(p,q)
 }
 for(let i=1;i<outer.length-2;i++){
  if(i===fan.length)continue
  edge(outer[i-1],outer[i])
  if(i===fan.length+1)span(outer[i-1],outer[i],w=>{
   at(-w/2+1.23,0,PI,()=>label(0,8.565,.048,1.284,.448,(c,w,h)=>{
    c.fillStyle='#394969';c.fillRect(0,0,w*.754,h)
    text(c,'C 区',w*.372,h*.525,h*.646,'#f4f2ec')
    text(c,'4',w*.876,h*.52,h*.896,'#963e38')
   },256,88))
  })
 }
 column(6.51,-20.72);column(9.36,3.58);column(28.89,-5.48)
 soffit()
 at(...lift,axis,tower)
}
// Clip every panel joint to the soffit, removing the light well on each
// row. The old strip of joints stopped abruptly on the shop side.
function soffit(){
 for(const d of [0,1]){
  const j=1-d
  for(let t=d?-36.28:-1.17;t<(d?5.9:33);t+=1.62){
   const cuts=[]
   for(const ring of [outer,opening])ring.forEach((p,i)=>{
    const q=ring[(i+1)%ring.length]
    if((p[d]>t)!==(q[d]>t))cuts.push(p[j]+(t-p[d])*(q[j]-p[j])/(q[d]-p[d]))
   })
   cuts.sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i+=2){
    const lo=cuts[i-1]+.028,hi=cuts[i]-.028
    if(hi<=lo)continue
    const l=t-.008,r=t+.008,h=bottom-.006-d*.003
    face(d?[[lo,h,l],[hi,h,l],[hi,h,r],[lo,h,r]]:
     [[l,h,lo],[r,h,lo],[r,h,hi],[l,h,hi]],'948b82','solid',undefined,[0,-1,0])
   }
  }
 }
 for(const [x,z] of [[11.04,-3.07],[15.9,-3.07],[20.76,-3.07],[25.62,-3.07],[6.12,-22.5],[6.12,-27.36]]){
  box(x,bottom-.032,z,.161,.041,.161,'4d4542')
  face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+.046*u,bottom-.037,z+.046*v]),
   'f6e4c4','lit',undefined,[0,-1,0])
 }
}
function tower(){
 const dark='263038',metal='737b7e'
 block(0,0,4.22,4.22,14.54,0,false)
 // The dark plinth returns to the jambs. A full-width base would leave
 // a shin-high barrier across the entrance and cover the first door panel.
 box(0,.048,-.168,4.27,.29,3.934,'52565a')
 for(const s of [-1,1])box(s*1.632,.048,1.967,1.005,.29,.336,'52565a')
 box(0,.048,1.969,2.236,.042,.364,metal)
 box(0,14.26,0,4.34,.184,4.34,dark)
 box(0,14.44,0,4.41,.045,4.41,metal)
 for(const k of [-1,1]){
  for(const l of [-1,1])box(1.856*k,.25,1.856*l,.215,14.03,.215,dark)
  for(let i=0;i<6;i++)pole(k*1.24+i*.071,.27,.21,.024,13.95,iron,6)
  box(k*1.56,.3,.02,.11,13.97,.111,metal)
 }
 // Through car with doors on the plaza and bridge sides.
 box(0,.035,0,3.19,.058,3.02,dark)
 for(const s of [-1,1]){
  box(1.567*s,.093,0,.05,3.218,3,'5f6e70')
  box(1.542*s,1.05,0,.062,.072,2.8,'b8c0be')
 }
 box(0,3.31,0,3.19,.269,3.02,dark)
 box(0,3.258,0,2.85,.06,2.85,'e8e3d5','lit')
 for(let j=0;j<4;j++)at(0,0,j*PI/2,()=>{
  for(const h of [3.55,6.41,9.24,12.02,13.82])box(0,h,1.854,3.72,.166,.162,dark)
  box(0,13.7,2.06,4.21,.56,.062,iron)
  for(let i=0;i<9;i++)box(0,13.713+i*.062,2.106,4.19,.022,.047,metal)
  const d=j===0?.079:j===2?9.33:null
  for(let i=0;i<=4;i++){
   const x=i*1.05-2.1
   for(let k=0;k<6;k++){
    const h=.32+k*2.23,door=d!==null&&h<d+2.62&&h+2.23>d
    const upright=(lo,hi)=>{
     if(hi>lo+.01)box(x,lo,2.08,.053,hi-lo,.087,dark)
    }
    if(!door||i===0||i===4)upright(h,h+2.23)
    else{upright(h,d);upright(d+2.65,h+2.23)}
    if(i===4)continue
    const pane=(lo,hi)=>{
     if(hi-lo<.05)return
     const reflect=j===2||j===3||j===1&&k>=3
     plane(x+.525,lo,2.086,1.049,hi-lo,(i+k)%3?'526974':'4e626e',reflect?'glass':'rail')
     box(x+.525,lo,2.09,1.047,.035,.065,dark)
    }
    if(!door)pane(h,h+2.23)
    else {
     pane(h,d);pane(d+2.65,h+2.23)
     if(i===0||i===3)plane(x+.525,Math.max(h,d),2.084,1.05,Math.min(h+2.23,d+2.65)-Math.max(h,d),'465862','glass')
    }
   }
  }
  if(d===null)return
  box(0,d+2.38,2.093,2.244,.28,.214,dark)
  box(0,d+.017,2.137,2.214,.031,.176,'7e8283')
  box(0,d+.047,2.197,2.194,.008,.016,'3d4244')
  for(let s of [-1,1]){
   box(1.064*s,d,2.105,.114,2.47,.235,dark)
   box(.496*s,d,2.069,.98,2.389,.062,metal)
   plane(.496*s,d+.27,2.109,.792,1.994,'344750','glass')
  }
  box(1.33,d+.91,2.131,.153,.43,.088,metal)
  box(1.33,d+1.031,2.185,.069,.069,.035,'dfefe1','lit')
  label(0,d+2.41,2.211,.65,.19,(c,w,h)=>text(c,j?'3F  ▾':'1F  ▴',w/2,h/2,h*.88,'#f3e6d4'),192,60)
 })
 box(0,9.086,-2.29,3.13,.222,.52,'a8a29b')
}
