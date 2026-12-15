import {at,span,block,box,poly,plane,slab,PI,label,text,pole} from './geometry.js'
import {dGarden,dBasement as F,dPond} from './dPlan.js'
import {glassEdge,flight} from './dAtrium.js'
import {tree,hedge,shrub} from './garden.js'

function hub(c,W,H,reflect=false){
 if(reflect){c.translate(0,H);c.scale(1,-1)}
 const g=c.createLinearGradient(0,0,W,64)
 for(const [x,color] of [[0,'#f3f5fc'],[.26,'#aeb7c6'],[.36,'#646e84'],[.5,'#fffdf4'],[.76,'#f8f6ea'],[.945,'#8f9cac'],[1,'#f3f6fd']])g.addColorStop(x,color)
 c.save()
 c.beginPath()
 c.moveTo(117,314)
 c.bezierCurveTo(-45,265,10,88,103,26)
 c.bezierCurveTo(155,-5,265,42,339,50)
 c.bezierCurveTo(296,151,239,196,210,212)
 c.lineTo(168,222);c.lineTo(154,257);c.lineTo(114,259);c.closePath()
 c.lineWidth=13;c.strokeStyle='#222c41';c.stroke()
 c.lineWidth=8;c.strokeStyle='#ebf3ff';c.stroke()
 c.clip()
 c.fillStyle='#24365a';c.fillRect(0,0,350,H)
 c.fillStyle=g
 for(let j=0;j<23;j++)c.fillRect(0,j*14.6,345,8)
 c.restore()
 c.fillStyle=g;c.fillRect(117,12,18,247);c.fillRect(227,40,18,171)
 for(const [x,y,w] of [[228,225,24],[190,251,15],[173,275,20],[129,301,27]])c.fillRect(x,y,w,11)
 for(const [line,size,y,weight,font] of [
  ['中关村AI北纬社区',159,154,900,'"PingFang SC",sans-serif'],
  ['ZGC AI NORTH LATITUDE HUB',85,287,800,'Arial']
 ]){
  c.font=weight+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  c.strokeStyle='#212938';c.lineWidth=10;c.strokeText(line,1001,y+4,1220)
  c.strokeStyle='#e0e7f2';c.lineWidth=3;c.strokeText(line,1001,y,1220)
  c.fillStyle=g;c.fillText(line,1001,y,1220)
 }
}

// A distant, inverted backdrop is visible only through the cut in the paving.
// Its frames lie beyond the mirrored letters, keeping the water free of a
// visible junction between the basin walls and the bottom.
function reflectedCourt(c,W,H){
 c.fillStyle='#090e17';c.fillRect(0,0,W,H)
 const bands=['#412b52','#672844','#372552','#6c234a','#41204d','#612825']
 for(let j=0;j<6;j++){
  const x=W/2+(j-3)*38
  const g=c.createLinearGradient(0,37,0,H)
  g.addColorStop(0,'#121b29');g.addColorStop(.52,bands[j]);g.addColorStop(1,'#111722')
  c.fillStyle=g;c.fillRect(x,0,36,H)
 }
 for(const s of [-1,1]){
  c.save();c.translate(W/2,0);c.scale(s,1)
  for(let k=0;k<35;k++){
   c.fillStyle=['#1a2431','#303940','#161e20','#0e1824','#0c1016'][k%5]
   const x=118+k*10
   c.fillRect(x,0,3+(k*11)%14,H*(.51+.33*Math.cos(k*3.51)))
  }
  for(let j=0;j<190;j++){
   c.fillStyle=j%3?'#09161bab':'#1e2b2390'
   c.beginPath();c.arc(126+(j*19.3)%307,H*(.74+.21*Math.sin(j*11.6)),4+j%16,0,2*PI);c.fill()
  }
  c.restore()
 }
 for(let i=0;i<96;i++){
  c.fillStyle=i%2?'#a2a7ad28':'#0909094d'
  c.fillRect((i*73.53)%W,(i*22.52)%H,1+(i*5)%68,1.05)
 }
}
export function dWater(){
 const {x,z,a,w,d}=dPond
 at(x,z,a,()=>{
  const r=w/2,t=d/2
  // The secondary sign below the partially transparent sheet is a planar
  // virtual image, so reflections remain aligned as the viewer moves.
  label(0,-5.62,-5.72,23.4,5.624,reflectedCourt,1536,368)
  slab(0,-5.678,0,28,24,'0c121e','paint')
  slab(0,.128,0,w,d,'11131a','rail')
  for(const s of [-1,1]){
   box(0,-.036,t*s,w+.25,.171,.15,'12171e')
   box(r*s,-.036,0,.15,.171,d+.04,'12171e')
   box(0,.028,t*s,w+.45,.136,.242,'4d555c')
   box(r*s,.028,0,.243,.136,d,'4d555c')
   for(let i=-5;i<=5;i++){
    slab(i*.854,.166,s*t,.011,.242,'161d25')
    slab(r*s,.166,i*.958,.242,.011,'161d25')
   }
  }
  for(let i=0;i<66;i++)slab(4.6*Math.sin(i*2.6),.13,t*.93*Math.cos(i*2.37),.09+.14*(i%4),.006+.003*(i%3),'405065','rail')
  for(let i=-6;i<=6;i++){
   box(i*.602,-.28,-4.235,.038,.817,.063,'697580')
   box(i*.602,.121,-4.198,.14,.059,.165,'8a8f90')
  }
  for(let i=0;i<39;i++)slab(4.68*Math.cos(i*2.79),.134,-3.98+1.83*Math.sin(i*5.14),.035+i%4*.009,.042,['705931','b89853','948455'][i%3])
  for(let i=-2;i<=2;i++)pole(i*1.59,.11,-3.973,.065,.17,'747b85',7)
  for(const s of [-1,1]){
   box(0,.128+.186*s-.024,-4.24,8.5,.048,.106,'697d89')
   label(0,s===1?.345:-1.907,-4.18,8.76,1.818,(c,W,H)=>hub(c,W,H,s<0),1632,344)
  }
  block(0,0,w+.2,d+.2,2.17,0,false)
  for(const s of [-1,1]){
   tree(5.98*s,-6.66,8.76,0,0,1)
   tree(5.54*s,-12.37,7.26,0,1,1)
   hedge(6.15*s,-8.94,2.16,8.07,.035,.49,'76933c')
  }
 })
}

function aisi(){
 box(0,.085,0,5.99,.359,.41,'c01933')
 for(const s of [-1,1]){
  box(s*2.69,.019,0,.175,.086,.208,'424349')
  box(0,.444,s*.106,5.83,.026,.095,'e3303f')
 }
 block(0,0,6.17,.47,1.43,0,false)
 label(0,.087,.219,6.1,1.49,(c,W,H)=>{
  const red='#ec1234'
  c.fillStyle=red;c.beginPath();c.roundRect(0,H*.733,W,H*.252,H*.126);c.fill()
  text(c,'BEIJING–AISI',W*.581,H*.535,H*.349,red,'Arial',750,W*.752)
  text(c,'北京前瞻人工智能安全与治理研究院',W*.553,H*.806,H*.081,'white')
  text(c,'Beijing Institute of AI Safety and Governance',W*.553,H*.914,H*.067,'white')
  c.strokeStyle=red;c.lineWidth=10
  for(let i=0;i<4;i++){
   c.beginPath();c.ellipse(163,214-i*47,123-i*28,26-i*5,0,0,2*PI);c.stroke()
  }
  c.beginPath();c.moveTo(129,235);c.lineTo(161,14);c.lineTo(198,234);c.stroke()
 },1250,305)
}

export function gardenCourt(){
 poly(dGarden,F,'c2c0ba','pave',.12,4.6)
 poly([[-59,-13],[-52,-13],[-51,8],[-61,10],[-67,5]],F+.049,'92aa53','lawn',.05,3.8)
 // The descending flight runs beside the angled D4 frontage.
 // Its mouth takes the western part of the south return.
 for(let i=0;i<dGarden.length;i++){
  const a=dGarden[i],b=dGarden[(i+1)%dGarden.length]
  span(a,b,w=>{
   box(0,F,-.092,w+.116,-F,.191,'cdc6bc')
   block(0,-.092,w,.15,.08,F,false)
   box(0,-.693,0,w+.12,.696,.12,'b7ad9e')
   if(i===1||i===5||i===0){
    const n=Math.round(w/1.54),pitch=w/n
    for(let j=0;j<n;j++){
     let x=(j+.5)*pitch-w/2
     plane(x,F+.055,.032,pitch-.066,3.18,j%5?'33454e':'39556a','glass')
     box(x+pitch*.47,F,.072,.051,3.22,.083,'5f696b')
     if(j%6===0)box(x,F,.051,.518,4.11,.33,'c1bbae')
    }
   }
   if(i!==3)glassEdge([-w/2,0],[w/2,0],0)
  })
 }
 glassEdge([-52,17],[-60.44,17],0)
 glassEdge([-63.57,17],[-64,17],0)
 // Retaining wall around the stair entry is split at its head.
 flight([-62,6.64],[-62,17],3.11,F,0)
 for(let x of [-48.5,-58,-64])shrub(x,x===-64?3:-15,.93,F+.02)
 at(-55.6,17.436,0,aisi)
 for(let j=-5;j<=5;j++)for(let i=0;i<9;i++){
  const x=-56+j*1.401,z=17.12+(i+.5)*.88
  if(x< -60.35&&i===0)continue
  slab(x+((i%2)*.295),.028,z,1.392,.866,['d8d6d9','a3a4a8','dddde1','eaeaea','ebeaea','dfdee4','b1b1b4'][(i*9+Math.abs(j)*3)%7],'pave',2.98)
 }
}
