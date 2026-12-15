// D5's event configuration. Distances are fitted to the two wings and to
// the visible gallery bays, not taken from construction drawings.
import {MeshLambertMaterial} from 'three'
import {at,span,box as rawBox,face as rawFace,plane as rawPlane,slab as rawSlab,beam,pole,block,path,label,text,mats,PI} from './geometry.js'
import {dBasement as F} from './dPlan.js'
export const dLevels=[0,4.3,8.6,11.45,14.3,17.15]

// Diffuse light from the roof and lit offices keeps the atrium legible
// beneath the shadowed cross-galleries, including after sunset.
const hall='D5-interior'
function galleryLight(){
 const m=mats[hall]=new MeshLambertMaterial({vertexColors:true})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight = min(outgoingLight, diffuseColor.rgb * .63) + diffuseColor.rgb * (.435 + .092 * dot(normal, viewMatrix[1].xyz));\n#include <opaque_fragment>')
 }
}
const box=(x,y,z,w,h,d,c,k=hall)=>rawBox(x,y,z,w,h,d,c,k)
const plane=(x,y,z,w,h,c,k=hall)=>rawPlane(x,y,z,w,h,c,k)
const slab=(x,y,z,w,d,c,k=hall,t)=>rawSlab(x,y,z,w,d,c,k,t)
const face=(v,c,k=hall)=>rawFace(v,c,k)
const bone='e9e6df',trim='bbc6c7',steel='6d797e',dark='2b333a',oak='c8965c'
export function glassEdge(a,b,y,t=y){
 span(a,b,L=>{
  const n=Math.ceil(L/1.55),r=L/2
  const left=h=>[-r,y+h,0],right=h=>[r,t+h,0]
  face([left(.09),right(.09),right(1.09),left(1.09)],'85c7cc','rail')
  beam(left(.06),right(.06),.064,steel)
  beam(left(1.105),right(1.105),.043,trim)
  for(let i=0;i<=n;i++)box(L*(i/n-.5),y+(t-y)*i/n,0,.027,1.09,.055,steel)
  block(0,0,L,.075,Math.max(y,t)+1.11,Math.min(y,t),false)
 })
}

// Paths use threshold-to-threshold elevations; risers and tread nosings
// are drawn separately, so the camera does not bounce on each tread.
export function flight(a,b,width,y,t,kind='stone',n=30){
 span(a,b,L=>{
  path(0,0,L,width,y,t)
  const moving=kind==='escalator', timber=kind==='timber'
  const h=(t-y)/n,d=L/n,top=moving?'737778':timber?'ead6b6':'d5d3ce'
  for(let i=0;i<n;i++){
   const x=(i+.5)*d-L/2,bottom=y+i*h
   box(x,bottom-.21,0,d+.005,h+.21,width,top)
   slab(x-.5*d+.022,bottom+h+.003,0,.044,width-.04,moving?'e2be61':timber?'c1945e':'939798')
  }
  for(const s of [-1,1]){
   const z=s*width/2
   if(moving){
    beam([-L/2,y+.1,z],[L/2,t+.1,z],.128,steel)
    beam([-L/2,y+1.143,z],[L/2,t+1.143,z],.064,'262d2c')
    for(const k of [-1,1]){
     const x=k*L/2,h=k>0?t:y
     box(x+k*.289,h+.015,z,.578,1.083,.097,trim)
     box(x+k*.289,h+1.084,z,.612,.09,.115,'252827')
     block(x+k*.289,z,.59,.11,h+1.15,h,false)
    }
   }
   glassEdge([-L/2,z],[L/2,z],y,t)
  }
 })
}

function conference(c,w,h,small=false){
 const b=c.createLinearGradient(0,0,w,h)
 b.addColorStop(0,'#322361');b.addColorStop(.39,'#2542c4');b.addColorStop(.82,'#1933a8');b.addColorStop(1,'#70499c')
 c.fillStyle=b;c.fillRect(0,0,w,h)
 for(let j=0;j<82;j++){
  const x=j*w/81
  c.fillStyle=['#63baff','#db459d','#ac78e1','#6d98ff'][j%4]
  c.globalAlpha=.045+.79*Math.pow(Math.abs(j-40.5)/40.5,7)
  c.fillRect(x,0,w*(j%3?.006:.011),h)
  c.globalAlpha=1
 }
 const white='#fbfbf7'
 c.save();c.translate(w*.5,h*.412)
 for(const [str,x,color,weight] of [['IC',-.433,white,700],['AIS',-.207,'#ffb16f',700],['2026',.293,'#e9e9ff',300]]){
  text(c,str,x*h,0,h*.172,color,'Arial',weight)
 }
 c.restore()
 text(c,'国际人工智能科学家大会',w*.5,h*.586,h*.063,white)
 text(c,'INTERNATIONAL CONFERENCE ON AI SCIENTISTS',w*.5,h*.665,h*.037,white)
 if(!small)text(c,'北纬诺贝巅峰对话   /   North Latitude Dialogue',w*.5,h*.831,h*.031,'#b5cde4')
}

function screen(x,z,a,w,h,wing=0){
 at(x,z,a,()=>{
  if(wing){
   // The outer half stands directly on B1. The inner half rests on the deck.
   box(-wing*.76,F,0,1.41,.47,.26,dark)
   box(0,F+.466,0,w+.07,.03,.266,dark)
  }
  box(0,F+.49,0,w+.07,h+.13,.266,wing?bone:'24272b')
  label(0,F+.55,.14,w,h,conference,832,460)
  block(0,0,w+.08,.274,F+.55+h,F,false)
 })
}
function stage(){
 // Screens face the north-facing presentation aisle. The south end of the
 // room remains open to the stair landing behind the temporary set.
 box(0,F,10.24,10.84,.466,4.65,'f0efeb')
 path(0,10.24,10.84,4.65,F+.466)
 for(let i=0;i<2;i++){
  const z=7.412+i*.332,y=F+(i+1)*.155
  box(-1.2,F,z,6.3,y-F,.336,'e6e3df')
  path(-1.2,z,6.3,.336,y)
 }
 box(0,F+.466,12.27,10.84,3.86,.27,'eeeee9')
 box(0,F,12.418,10.89,4.317,.014,'252629')
 block(0,12.28,10.89,.30,F+4.326,F,false)
 for(let i=-18;i<=18;i++)plane(i*.29,F+.012,12.43,.054,4.30,'141419')
 screen(0,12.041,PI,6.94,3.59)
 at(-4.368,12.125,PI,()=>label(0,F+2.89,0,1.51,1.25,(c,w,h)=>{
  c.strokeStyle='#cfceda';c.lineWidth=3;c.font='700 115px Arial';c.strokeText('AI',18,124)
 },180,149))
 for(const s of [-1,1])screen(s*5.51,10.35,PI-s*.566,2.91,2.24,s)
 box(3.58,F+.466,8.79,.6,1.08,.43,'3e4352')
 box(3.58,F+1.546,8.79,.72,.062,.53,'c4cad1')
 block(3.58,8.79,.7,.53,F+1.59,F,false)
 at(3.58,8.564,PI,()=>label(0,F+.64,0,.507,.79,(c,W,H)=>{
  c.fillStyle='#293681';c.fillRect(0,0,W,H)
  text(c,'ICAIS 2026',W/2,H*.158,21,'#f3e8dd')
  text(c,'国际人工智能科学家大会',W/2,H*.23,10,'#fff')
 },153,240))
 for(const s of [-1,1])beam([3.58+s*.18,F+1.59,8.75],[3.58+s*.126,F+1.83,8.93],.013,'292b30')
 for(const s of [-1,1]){
  box(4.05*s,F,6.31,1.24,.24,.54,'283037')
  block(4.05*s,6.31,1.24,.54,F+.32,F,false)
 }
}

function audience(){
 // Two banks and a straight accessible centre aisle, plus an open
 // cross aisle underneath the short bridge. Thin shells keep the
 // cost of the repeating seats independent of the lighting detail.
 for(const s of [-1,1])for(let j=0;j<16;j++){
  const z=5.13-j*.98-(j>=8?1.26:0)
  for(let k=0;k<9;k++){
   const x=s*(1.12+k*.594),l=x-.229,r=x+.229,a=z-.18,b=z+.25
   const y=F+.47,c='627492'
   slab(x,y,z+.035,.458,.43,c)
   plane(x,y-.059,b,.458,.061,dark)
   const back=[[l,y,a],[r,y,a],[r,y+.421,a-.082],[l,y+.421,a-.082]]
   face(back,c);face([...back].reverse(),'363c46')
   slab(x,y+.422,a-.081,.45,.031,'a5a49e')
   for(const u of [l+.025,r-.025]){
    for(const leg of [a+.037,b-.037]){
     const q=[[u,F,leg],[u,F,leg+.027],[u,y,leg+.024],[u,y,leg]]
     face(q,dark);face([...q].reverse(),dark)
    }
   }
   if(j%2===0)slab(x,y+.006,z+.02,.211,.279,'213b82')
  }
  block(s*3.49,z,5.23,.63,F+.932,F,false)
 }
}

function windowBox(y,l,h){
 const lip=.255
 box(0,y,.71,l,lip,1.57,oak)
 box(0,y+h-lip,.71,l,lip,1.58,oak)
 box(0,y+lip,.73,l,h-2*lip,1.48,'324852')
 for(const s of [-1,1])box(s*(l/2-.16),y+lip,1.47,.32,h-2*lip,.13,oak)
 for(let i=1;i<4;i++)box(l*(i/4-.5),y+lip,1.478,.044,h-2*lip,.063,dark)
 for(let i=0;i<4;i++)plane(l*((i+.5)/4-.5),y+lip,1.475,l/4-.058,h-2*lip,'96cbcd','rail')
}
function gallery(s){
 // The two lowest bays align with the stair landings. Three shorter
 // offices fill the space between the upper bridge and the roof edge.
 at(10.393*s,0,PI*s/2,()=>{
  for(let i=0;i<5;i++){
   const y=dLevels[i],h=dLevels[i+1]-y-.621
   box(0,y-.21,.026,60.4,.64,.197,bone)
   for(let j=0;j<38;j++){
    const x=(j-18.5)*1.589,base=y+.429
    const lit=(j+3*i)%13<3||(!i&&s<0&&j>7&&j<15)
    plane(x,base,.034,1.594,h,lit?'887d65':(j+i)%4?'22333b':'374c51')
    box(x+.771,base,.084,.059,h,.107,dark)
    plane(x,base+h*.71,.111,1.594,.061,'819496')
    if((j+4*i)%11===0)plane(x,base+h*.58,.097,1.495,h*.4,'727977')
    if((i+j)%3===0||lit)plane(x,base+h*.875,.117,1.24,.037,'e5e3d9','lit')
    if((i*3+j)%6===0){
     plane(x,base+.05,.111,1.42,h*.68,'5f6c6e')
     for(let k=-3;k<=3;k++)plane(x+k*.193,base+.05,.114,.054,h*.68,'535f62')
    }
    // Slim railings and the transoms remain visible behind the tinted glass.
    if(i&&i<=2){
     for(let k=0;k<9;k++)plane(x+(k-4)*.176,base,.119,.023,.87,'1f282e')
     plane(x,base+.86,.123,1.59,.046,'151c20')
    }
    if(i>=3){
     // Reflected skylight bars are interrupted at each mullion.
     const y=base+h*.71,dx=.733
     for(let k=0;k<3;k++){
      const a=y+k*.185
      face([[x-dx,a,.126],[x+dx,a-.079,.126],[x+dx,a+.055,.126],[x-dx,a+.134,.126]],
       k===2?'718e95':'4c6d79')
     }
    }
    plane(x,base,.136,1.521,h,'577c83','rail')
   }
   for(let j=-9;j<=9;j++)plane(j*3.16,y-.19,.129,.018,.61,'adaeaf')
  }
  box(0,16.96,.08,60.4,1.4,.53,'b4926c')
  for(const [z,i] of (s===1?[[9,1],[-13,2],[17,3],[-3,4]]:[[5,0],[19,2],[-17,2],[-4,3],[14,4]])){
   const y=dLevels[i]+.185,h=dLevels[i+1]-y-.18
   // Recess the ground-floor bay to keep the path beside the rail open.
   at(z*s,i===0?-.75:0,0,()=>{
    windowBox(y,5.28,h)
    if(i===0)block(0,.73,5.28,1.61,y+h,0,false)
   })
  }
  label(-4.8*s,3.98,.162,.94,.63,(c,w,h)=>text(c,s===1?'B':'A',w*.5,h*.52,h*.99,'#fff'),128,92)
 })
 at(8.356*s,0,PI*s/2,()=>{
  box(0,F-.03,-.168,49.62,-F,.33,'35404c')
  for(let j=0;j<31;j++){
   const x=(j-15)*1.6
   plane(x,F,.016,1.55,3.27,(j*5)%7===0?'5b6066':'303c45')
   box(x+.769,F,.052,.054,3.33,.072,'8b9495')
  }
  box(0,-1.51,.024,49.61,1.51,.19,'e4e4e2')
  for(let j=-8;j<=8;j++){
   at(j*2.75,0,0,()=>{
    for(let i=0;i<12;i++){
     const a=i*PI/6,b=(i+1)*PI/6
     const rim=(r,t,z)=>[r*Math.cos(t),-.83+r*Math.sin(t),z]
     face([rim(.108,a,.158),rim(.176,a,.132),rim(.176,b,.132),rim(.108,b,.158)],trim)
     face([rim(0,a,.153),rim(.109,a,.159),rim(.109,b,.159)],'202a32')
    }
   })
  }
  label(1.39,-1.24,.125,1.37,.85,(c,w,h)=>text(c,'B1',w*.5,h*.5,h*.77,'#8d3e2a'),196,112)
  block(0,-.09,49.7,.17,0,F,false)
  for(let j=0;j<6;j++){
   const x=s*(2.32+j*1.79)
   box(x,-1.774,.188,.24,.266,.316,'1e242d')
   for(let i=0;i<10;i++){
    const point=k=>[x+.079*Math.cos(PI*k/5),-1.643+.079*Math.sin(PI*k/5),.351]
    face([[x,-1.643,.351],point(i),point(i+1)],'667cff','lit')
   }
  }
  if(s===-1){
   label(s*7.5,F+.024,.102,13.21,3.14,(c,W,H)=>{
    c.fillStyle='#17235a';c.fillRect(0,0,W,H)
    for(let i=0;i<6;i++){
     c.fillStyle=i%2?'#313977':'#263b81';c.fillRect(i*W/6+2,0,W/6-4,H)
     text(c,'ICAIS  2026',(i+.5)*W/6,H*.268,H*.074,'#ecefff')
     for(let j=0;j<5;j++){
      c.fillStyle='#92afe0';c.fillRect((i+.204)*W/6,H*(.447+.042*j),W*(.066+.025*(j%2)),H*.009)
     }
    }
   },920,222)
  }
 })
 for(const [l,r] of [[-24.8,-6.62],[-2.98,24.8]])glassEdge([s*8.35,l],[s*8.35,r],0)
 // Short return: gallery level -> intermediate landing -> upper bridge.
 // At the lower end the stair is entered through the gallery end opening.
 const x=s*7.207
 flight([x,-24.8],[x,-16.55],2.215,0,4.3,'stone',26)
 box(x,4.031,-15.69,2.215,.269,1.72,bone)
 path(x,-15.69,2.215,1.72,4.3)
 for(const sign of [-1,1])glassEdge([x+sign*1.1075,-16.55],[x+sign*1.1075,-14.83],4.3)
 flight([x,-14.83],[x,-6.62],2.215,4.3,8.6,'stone',26)
}

function crossing(){
 for(const y of [0,8.6]){
  const w=y?20.81:16.71
  box(0,y-.61,-4.8,w,.61,3.64,bone)
  if(y)path(0,-4.8,w,3.64,y)
  for(let i=-80;i<=80;i++)box(w*i/162,y-.705,-4.8,.046,.095,3.624,'654b40')
  glassEdge([-w/2,-2.98],[w/2,-2.98],y)
  if(!y)glassEdge([-w/2,-6.62],[w/2,-6.62],y)
  else{
   glassEdge([-6.1,-6.62],[6.1,-6.62],y)
   for(let s of [-1,1])glassEdge([s*8.315,-6.62],[s*w/2,-6.62],y)
  }
  for(let s of [-1,1])at(0,-4.8+s*1.858,s>0?0:PI,()=>{
   label(0,y+.025,0,y?20.75:16.6,1.037,(c,W,H)=>{
    const g=c.createLinearGradient(0,0,y?0:W,H)
    g.addColorStop(0,y?'#103eaf':'#181775')
    g.addColorStop(.53,y?'#437ed1':'#2847bd')
    g.addColorStop(1,y?'#cae8e9':'#151578')
    c.fillStyle=g;c.fillRect(0,0,W,H)
    c.save();c.transform(1,0,-.92,1,H,0)
    for(let j=0;j<13;j++){
     c.fillStyle=j%3?'#9ab4ff29':'#f5cf6a40'
     c.fillRect(W*j/13,0,H*.58,H)
    }
    c.restore()
    if(y){
     text(c,'从这里，定义 AI 的千万种可能',W*.5,H*.359,H*.421,'#fff')
     text(c,'FROM HERE, DEFINE THE MYRIAD POSSIBILITIES OF AI',W*.5,H*.758,H*.175,'#fff')
    }else{
     text(c,'ICAIS  2026',W*.404,H*.52,H*.452,'#fff')
     text(c,'国际人工智能科学家大会',W*.579,H*.395,H*.219,'#fff')
     text(c,'INTERNATIONAL CONFERENCE ON AI SCIENTISTS',W*.579,H*.671,H*.106,'#fff')
     text(c,'North Latitude Dialogue',W*.846,H*.531,H*.203,'#eee6ff')
    }
   },1750,108)
  })
 }
 // Twin lighting posts flank the clear centre of the bridge.
 for(const s of [-1,1]){
  const x=s*5.62,z=-3.319
  box(x,.012,z,.426,.083,.421,dark)
  pole(x,.091,z,.069,3.19,dark,8)
  box(x,3.09,z,1.32,.071,.092,dark)
  for(let j=-2;j<=2;j++){
   const u=x+j*.271
   box(u,3.16,z,.21,.24,.242,'20222c')
   for(let i=0;i<10;i++){
    const point=k=>[u+.082*Math.cos(PI*k/5),3.279+.082*Math.sin(PI*k/5),z+.124]
    face([[u,3.279,z+.124],point(i),point(i+1)],'e8efff','lit')
   }
  }
  block(x,z,.446,.433,3.4,0,false)
 }
 const words=[['先进','ADVANCED','#235abb'],['雄心','AMBITIONS','#1894ba'],['坚定','ADAMANT','#833da8'],['理想','IDEAL','#3e2c88'],['创新','INNOVATION','#3a2028'],['勤勉','INDUSTRY','#262467']]
 for(let i=0;i<words.length;i++){
  const x=(2.5-i)*2.8,[a,b,col]=words[i]
  box(x,1.978,-4.8,1.225,5.94,.026,col.slice(1))
  label(x,1.986,-4.781,1.227,5.933,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,col);g.addColorStop(1,'#152460')
   c.fillStyle=g;c.fillRect(0,0,W,H)
   text(c,'ICAIS 2026',W*.5,H*.074,W*.116,'#fff')
   for(let k=0;k<2;k++)text(c,a[k],W*.5,H*(.291+k*.061),W*.229,'#fff')
   c.save();c.translate(W*.5,H*.595);c.rotate(PI/2)
   text(c,b,0,0,W*.192,'#fff');c.restore()
   c.fillStyle='#e6b369';c.beginPath();c.arc(W*.5,H*.418,W*.022,0,2*PI);c.fill()
  },144,696)
 }
}
function lowerSteps(){
 // The south entrance looks over the timber seating platforms towards
 // the black backdrop of the stage. Two escalators flank the platforms.
 flight([0,15.2],[0,24.8],3.16,F,0,'timber')
 for(const x of [-7.395,-5.914])flight([x,15.2],[x,24.8],1.466,F,0,'escalator',31)
 for(const [l,r] of [[-5.15,-1.58],[1.58,8.35]]){
  const x=(l+r)/2
  for(let i=0;i<10;i++){
   const z=15.68+i*.96,y=F+(i+1)*(-F/10)
   box(x,F,z,r-l,y-F,.96,'ddc29e')
   path(x,z,r-l,.96,y)
   for(let u=l+.43;u<r-.44;u+=.974)if((i+Math.floor(u))%4){
    box(u,y,z-.135,.833,.041,.44,'516b60')
   }
  }
 }
 // The other end has a second flight, visible beyond the audience.
 flight([0,-14.9],[0,-24.8],3.32,F,0,'stone',30)
 for(const s of [-1,1]){
  glassEdge([s*1.66,-24.8],[s*6.1,-24.8],0)
  box(s*5.005,F,-24.865,6.69,-F,.13,'afa89c')
  block(s*5.005,-24.865,6.69,.13,0,F,false)
 }
}

function reception(){
 at(-9.65,26.86,-PI/2,()=>{
  box(0,.014,0,6.11,3.34,.147,'222d6c')
  label(0,.02,.09,6.05,3.31,conference,896,480)
  for(let i=-2;i<=2;i++){
   const x=i*1.13
   box(x,.728,.99,1.128,.059,.64,'ece9e1')
   box(x,.09,1.284,1.098,.64,.047,'c7cbd0')
   box(x,.788,.98,.43,.024,.278,dark)
   box(x,.812,.861,.431,.272,.021,'343b45')
   for(const s of [-1,1])box(x+s*.45,.024,.791,.056,.71,.058,trim)
  }
  block(0,.67,6.12,1.47,3.32,0,false)
 })
 for(const z of [25.48,27.697]){
  for(let j=0;j<3;j++){
   const x=2.72+1.53*j
   pole(x,.013,z,.161,.035,dark)
   pole(x,.048,z,.024,.9,dark,7)
   if(j>0)box(x-.765,.86,z,1.53,.055,.02,dark)
  }
  block(4.25,z,3.31,.25,.941,0,false)
 }
}

export function dAtrium(){
 galleryLight()
 slab(0,F,0,16.72,49.64,'cec3b7','pave',7.48)
 for(let s of [-1,1]){
  box(0,-.12,27.61*s,21.47,.134,5.62,'d8d5cc')
  box(s*9.55,-.119,0,2.4,.131,49.6,'c9c5bd')
  for(let i=0;i<24;i++)slab(9.55*s,.015,(i-11.5)*2.066,2.33,.012,'8e8d89')
  gallery(s)
 }
 lowerSteps()
 crossing()
 stage()
 audience()
 reception()
}
