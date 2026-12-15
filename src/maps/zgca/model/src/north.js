import {avenues} from './streetGrid.js'
import {northVoid,lowerNorth} from './lowerNorth.js'
import {at,section,box,plane,pole,span,face,beam,slab,poly,block,label,text,tint,PI,footprints} from './geometry.js'
import {bed,hedge,shrub,tree,shade,lamp,bench} from './garden.js'

// Approximate roof outlines in site metres. Each exterior runs clockwise in x,z.
// The opening between the wings of C2 narrows to a short passage.
const east=[[211.7,-129.8],[256.7,-123.1],[252.1,-96.3],[242.1,-97.6],[243.6,-107.6],[227.8,-109.6],[224.3,-90.6],[248.6,-70.2],[212,-25.2],[176.7,-52.7],[193.8,-73.9],[202,-67.2],[195.2,-58.7],[207.3,-48.9],[222.6,-68],[205,-82]]
const west=[[130.8,-142.3],[189,-133.4],[182.4,-90.3],[143.8,-97.5],[152.7,-103.8],[166.6,-102.2],[167.9,-119.3],[145,-122.7],[141,-98.5],[97.6,-81.1],[80.9,-124.1],[106,-133.1],[109.5,-123.4],[100.6,-119.5],[106.8,-104.1],[125.4,-111.6]]
const south=[[142.4,-72.4],[160.9,-28.8],[144.9,-9],[162.6,6.4],[172.9,-6.1],[163.9,-13.8],[170.7,-21.8],[192.3,-3.6],[163.6,32.5],[116.3,-7.4],[135.8,-31.5],[128.9,-48.2],[115.8,-43],[119.8,-33.4],[110.4,-29.7],[100.8,-56.8]]

const wall='ebe8e2', sill='c1bbb1', joint='bab6b0', frame='313d44', brass='8b5e46'
const lobby=4.6, storey=3.66, top=lobby+5*storey+.48
const sky=['365263','446576','405968','344f61','3b5668','4a6773']
const bays={C1:[[3,10],[6],[2,7],[5,9],[1,8]],C2:[[4,12],[1,9],[4,10],[2,11],[5,10]],C3:[[3,9],[1],[6],[3,11],[5,10]]}
let seed
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function sign(x,id){
 at(x,0,0,()=>{
  const y=top-.28
  face([[-2,y,.35],[2.3,y,.35],[.45,y+2.18,.35],[-2,y+2.18,.35]],'a48474')
  face([[-2,y,.29],[-2,y+2.18,.29],[.45,y+2.18,.29],[2.3,y,.29]],'937a68')
  beam([.45,y+2.18,.32],[2.3,y,.32],.052,'ceb59e')
  box(-.77,y+2.15,.32,2.51,.049,.101,'ceb59e')
  for(let i=0;i<29;i++)plane(-1.934+.144*i,y,.37,.028,Math.min(2.15,(4.18-.144*i)*1.14),'bb9b88')
  label(-.62,y+.43,.42,2.5,1.6,(c,w,h)=>{
   text(c,id,w*.52,h*.56,h*.94,'#614834')
   text(c,id,w*.5,h*.53,h*.94,'#fffdfa')
  },280,179)
  for(const i of [-1.8,.4])beam([i,y+.05,-1.65],[i,y+1.93,.31],.053,'4c4744')
 })
}
function canopy(cantilever){
 box(0,3.39,1.55,7.6,.23,3.65,'6a5346')
 box(0,3.57,1.57,7.7,.09,3.72,'c6bcac')
 for(const s of [-1,1]){
  if(cantilever){
   box(s*2.98,3.22,1.52,.109,.17,3.27,'564b43')
   box(s*2.98,2.91,.154,.144,.49,.33,brass)
  }else{
   box(s*3.5,.03,3.05,.14,3.37,.14,brass)
   block(s*3.5,3.05,.14,.14,3.4,0,false)
  }
  box(s*1.78,.02,.04,.55,3.38,.48,brass)
  plane(s*.76,.12,.06,1.38,2.84,'405565','glass')
  box(s*.12,.89,.21,.045,1.32,.052,'dbc9af')
  box(s*1.56,3.365,1.64,2.69,.036,.108,'fff1d7','lit')
 }
 box(0,2.96,.09,3.12,.075,.07,frame)
 box(0,.11,.09,.074,2.85,.07,frame)
 slab(0,.052,1.43,3.54,2.23,'545354')
 shade(0,1.6,6,.035,10)
}
function roofPlant(w){
 const y=top-.29
 // Walkway, roof curb and the two parallel runs of condenser cabinets.
 // The units stand clear of the perimeter and the narrow courtyard slots.
 const long=w-14.6
 box(0,y-.016,-7,long,.066,6.53,'c0bfb9')
 for(const z of [-10.32,-3.68])box(0,y,z,long,.164,.126,'d5d4d0')
 for(let j=-1;j<=1;j++)slab(0,y+.058,-7+j*.44,long-.26,.41,j?'b1afab':'c7c5bc')
 box(0,y,-7,7.45,2.15,5.36,'dcd7ce')
 box(0,y+2.15,-7,7.65,.14,5.56,sill)
 for(let j=-2;j<=2;j++)slab(0,y+2.3,-7+j*.95,7.38,.913,j%2?'d7d3c9':'dcd8d2')
 for(const x of [-2.3,2.3]){
  plane(x,y+.6,-4.3,1.9,1.21,frame)
  for(let j=0;j<8;j++)plane(x,y+.65+j*.14,-4.275,1.86,.044,'858587')
 }
 for(const x of [-.21,.21])box(x,y,-4.1,.055,3.04,.05,frame)
 for(let i=0;i<10;i++)box(0,y+.2+.29*i,-4.09,.45,.039,.04,frame)
 for(let s of [-1,1]){
  const len=long/2-3.8
  if(len<=1.3)continue
  for(let i=0;i<3;i++)box(s*(3.8+len/2),y+.135,-8.44-i*.21,len,.193,.158,i===1?'8f9291':'b7b8b5')
  for(let i=5.36;i<long/2-1.04;i+=2.92){
   const x=s*i
   box(x,y+.06,-5.32,2.26,1.03,1.32,'b6b4ae')
   box(x,y+1.09,-5.32,2.33,.07,1.4,'d2cebf')
   for(const j of [-.513,.513]){
    pole(x+j,y+1.16,-5.32,.421,.049,'4e5657',8)
    pole(x+j,y+1.209,-5.32,.133,.025,'949790',6)
   }
   for(let j=0;j<3;j++)plane(x,y+.283+j*.21,-4.65,1.99,.089,'777c78')
  }
 }
}
// A folded metal reveal has a visible underside, a drip cap and recessed jambs.
function surround(x,y,w,c){
 const l=x-w/2,r=x+w/2,h=2.83,d=.54
 plane(x,y,.028,w,h,c)
 for(const s of [-1,1]){
  const a=x+s*w/2
  box(a,y+.02,d/2,.087,h,d,c)
 }
 box(x,y+h-.06,.32,w+.12,.1,.69,c)
 box(x,y-.05,.32,w+.23,.12,.71,sill)
 plane(x,y+.08,.031,r-l-.15,.048,tint(c,.65))
 if(w>4.2&&Math.cos(x*.4+y)>.49){
  plane(x,y+.084,.627,w-.1,.946,'80acb4','rail')
  box(x,y+1.033,.626,w-.1,.042,.051,'797b76')
  for(let j=-1;j<=1;j++)box(x+j*(w/2-.674),y+.077,.625,.032,.96,.05,'888783')
 }
}
function windowBay(x,y,width,accent,vent){
 const w=width*(vent?.57:.81),h=1.98,z=accent?.07:-.15
 if(vent)x-=width*.12
 if(!accent){
  const a=x-w/2,b=x+w/2
  face([[a,y,0],[a,y,z],[a,y+h,z],[a,y+h,0]],'d3cfc8')
  face([[b,y,z],[b,y,0],[b,y+h,0],[b,y+h,z]],'d3cfc8')
 }
 const glass=sky[Math.floor(random()*sky.length)]
 plane(x,y,z,w,h,frame)
 plane(x,y+.063,z+.01,w-.15,h-.134,glass,'glass')
 const split=x+(random()<.5?-.14:.14)*w
 plane(split,y,z+.029,.058,h,frame)
 plane(split+(split>x?1:-1)*.176*w,y+.98,z+.033,.35*w,.058,frame)
 if(random()<.21)plane(x,y+1.83,z+.023,w-.17,.08,'8e9698')
 if(vent){
  const vx=x+width*.422
  plane(vx,y,z+.014,width*.255,h,'373435')
  for(let j=0;j<13;j++)plane(vx,y+.074+j*.152,z+.046,width*.238,.061,accent?'ac9680':'837b73')
 }
}
// Pairs of projecting windows visible from the top of the court.
const courtBays={
 C2:{2:[8,10,7,9,6]},
 C3:{0:[7,4,9,6,10]},
 C1:{9:[3,null,2,null,1],15:[13,9,12,null,12]}
}
// At the plaza the orange wing has a bronze curtain wall. The other
// ground floors are grey stone with much narrower, recessed openings.
function plinth(w,entry,h,d,color){
 if(!entry){box(0,.01,-.05,w,h,d,color);return}
 // Return the stone upstand into the jambs, clear of the door leaves.
 const width=(w-3.12)/2
 for(const sign of [-1,1])box(sign*(1.56+width/2),.01,-.05,width,h,d,color)
 box(0,.025,-.05,3.12,.09,.38,'99928a')
}
function arcade(w,n,id,entry){
 const curtain=id==='C3',pitch=w/n,stone=curtain?'b18162':'b8b4af'
 plane(0,-.06,-.314,w,lobby+.06,'263036')
 plane(0,.17,-.21,w,4.09,'384c55','glass')
 plinth(w,entry,curtain?.21:.66,.25,stone)
 box(0,4.29,-.05,w,.31,.32,curtain?'977660':'ada9a6')
 for(let j=0;j<n;j++){
  const x=(j+.5-n/2)*pitch
  if(curtain){
   for(const u of [x,x-pitch/2])box(u,.17,-.161,.065,4.15,.103,frame)
   for(const y of [1.13,3.25])plane(x,y,-.137,pitch,.079,frame)
   plane(x,.19,-.153,pitch-.09,.76,'6f5444')
   if(j%4===0)box(x-pitch/2,.08,-.071,.138,4.37,.24,stone)
  }else{
   const pier=pitch*(j%4===3?.19:j%2?.61:.43)
   if(entry&&x-pitch/2<1.57&&x-pitch/2+pier>-1.57)continue
   box(x-pitch/2+pier*.5,.67,-.06,pier,3.62,.26,stone)
   plane(x+pier*.5,.65,-.154,.067,3.64,frame)
   for(const y of [1.29,3.81])plane(x+pier*.5,y,-.148,pitch-pier,.062,frame)
   plane(x-pitch/2+.012,.032,.085,.024,4.49,'8e8883')
  }
 }
 if(curtain){
  box(0,.02,.18,w,.138,.49,'b58563')
  box(0,4.468,.084,w,.105,.51,'8e654d')
 }else if(!entry)plane(0,.67,.082,w,.021,'908a85')
}
function elevation(w,id,entry,badge,plant,returnWall,side){
 const n=Math.max(3,Math.round((w-.6)/2.73)),pitch=(w-.6)/n
 const feature=courtBays[id]?.[side]
 block(0,-.25,w,.57,top,0,false)
 if(feature||id==='C2'&&side===8)arcade(w,n,id,entry)
 else{
  plane(0,-.08,-.22,w,lobby+.09,'18242c')
  plane(0,.11,-.143,w,3.64,'344a56','glass')
  plinth(w,entry,.18,.45,'615c55')
  box(0,3.52,-.06,w,1.09,.37,'504f4d')
  for(let i=0;i<=n;i++){
   const x=(i-n/2)*pitch
   if(entry&&Math.abs(x)<1.8)continue
   if(i%3===0||i===n)box(x,.08,-.025,.46,4.56,.58,i%2?brass:'716962')
   else plane(x,.13,-.09,.09,3.46,frame)
   if(i>0)plane(x-pitch*.25,.14,-.114,.06,3.42,frame)
  }
  plane(0,2.84,-.087,w,.094,frame)
 }
 if(entry)canopy(id==='C2')
 plane(0,lobby,-.26,w,top-lobby,'283238')
 // Bands, jambs and sills make continuous wall returns around the inset glass.
 plane(0,lobby,0,w,.84,wall)
 for(let j=0;j<=n;j+=2)plane((j-n/2)*pitch,lobby,.007,.025,top-lobby,joint)
 for(let f=0;f<5;f++){
  const y=lobby+f*storey
  plane(0,y+2.82,0,w,f===4?top-y-2.82:storey-1.98,wall)
  slab(0,y+.84,-.059,w,.2,'ccc9c3')
  face([[-w/2,y+2.82,-.16],[w/2,y+2.82,-.16],[w/2,y+2.82,0],[-w/2,y+2.82,0]],'b8b1a8')
  for(let j=0;j<=n;j++){
   const edge=j===0?-.15:j===n?.15:0
   plane((j-n/2)*pitch+edge,y+.84,0,pitch*.19+2*Math.abs(edge),1.98,wall)
  }
  plane(0,y+.06,.009,w,.029,joint)
  plane(0,y+.53,.009,w,.023,'cdc8c2')
  const corner=(badge||returnWall||id==='C3'&&side===0)&&f%2===0
  let remaining=0
  for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*pitch
   const turn=corner&&(badge?j===n-1:j===0)
   if(turn){
    const side=badge?1:-1
    const c=f===2||id==='C3'&&side!==0&&f===4?'af7859':id==='C3'?'df9b35':id==='C1'?'adb76c':'468aa9'
    remaining=1
    surround(x+side*.406,y+.48,pitch+.812,c)
   }else if(feature&&j===feature[f]){
    remaining=id==='C2'&&(f===1||f===4)?1:2
    const color=f===2?'a47661':id==='C2'?'368ba8':id==='C3'?'daa248':'acb568'
    surround(x+pitch*.5*(remaining-1),y+.48,pitch*remaining-.06,color)
   }else if(!feature&&!remaining&&(j<n-2||!corner)&&(badge?bays[id][f].includes(j):random()<.092)){
    remaining=j<n-1&&(badge||random()<.76)?2:1
    const c=random()<.68?(id==='C3'?'c68d46':id==='C1'?'afbb6c':'438da8'):'986d54'
    surround(x+(remaining-1)*pitch*.5,y+.48,pitch*remaining-.06,c)
   }
   windowBay(x,y+.84,pitch,remaining>0,j<n-1&&(j%(feature?2:3)===1||remaining===2))
   if(remaining)remaining--
  }
 }
 box(0,top-.36,-.12,w,.36,.24,'dedad1')
 box(0,top,-.11,w+.035,.049,.33,'aaa79f')
 if(id==='C3'?returnWall:badge)sign((id==='C1'?1:-1)*(w/2-2.1),id)
 if(plant)roofPlant(w)
}
function escapeStair(){
 at(-8.62,.12,0,()=>{
  const w=5.62,d=3.28
  block(0,d/2,w+.43,d,top,0,false)
  box(0,0,.2,w,top,.27,'484748')
  for(const s of [-1,1]){
   box(s*2.88,0,d/2,.29,top,d+.18,'b1a9a0')
   box(s*2.88,0,d+.108,.29,top,.09,'ac7763')
   for(let j=0;j<6;j++)box(s*3.029,lobby-.04+storey*j,d/2,.021,.046,d+.18,'8a857e')
   box(s*3.041,.031,d-.075,.039,top-.02,.27,'88604e')
  }
  box(0,top-.37,d/2,w+.12,.38,d+.24,'c6c1bd')
  // The lobby and the five residential floors require five storey rises.
  // Stop on level six, with a proper landing beneath the roof.
  box(-2.16,lobby+4*storey-.192,1.8,1.33,.191,2.81,'adaba4')
  for(let k=0;k<5;k++){
   const a=k===0?0:lobby+(k-1)*storey,dy=(k===0?lobby:storey)/2
   box(-2.16,a-.192,1.8,1.33,.191,2.81,'adaba4')
   box(2.16,a+dy-.192,1.8,1.33,.191,2.81,'aaa7a0')
   for(const s of [1,-1]){
    const z=s===1?1.03:2.49,y=s===1?a:a+dy
    for(let j=0;j<11;j++)box(s*((j+.5)*3.07/11-1.535),y+dy*(j+1)/11-.204,z,.281,.213,1.3,'d0ccc5')
    face([[-1.535*s,y-.169,z+.65],[1.535*s,y+dy-.169,z+.65],[1.535*s,y+dy-.169,z-.65],[-1.535*s,y-.169,z-.65]],'a7a3a2')
    for(const t of [-1,1]){
     const edge=z+.63*t
     beam([-1.535*s,y-.23,edge],[1.535*s,y+dy-.23,edge],.118,'bcb8b1')
     for(let k=0;k<5;k++)beam([-1.535*s,y+.19+k*.197,edge],[1.535*s,y+dy+.19+k*.197,edge],k===4?.035:.016,'86847e')
     for(let j=0;j<=3;j++)box(s*(j*3.07/3-1.535),y+dy*j/3,edge,.036,.98,.037,'71716f')
    }
   }
  }
  for(let k=-9;k<=9;k++)box(k*.285,.055,d,.056,top-.29,.157,'a39e95')
  box(3.83,0,d/2,1.8,top,d+.18,'c4c0bc')
  block(3.83,d/2,1.8,d+.18,top,0,false)
  box(3.28,0,d+.098,.36,top,.137,'a66f56')
  for(let k=0;k<6;k++)plane(3.83,lobby-.12+storey*k,d+.094,1.79,.026,'948f88')
  // Bronze lettering on the stone pier at the stair landing.
  at(4.075,d+.098,0,()=>{
   label(0,1.86,.009,1.32,1.02,(c,w,h)=>{
    for(const dx of [5,0]){
     const gold=dx?'#483626':'#bf9666'
     text(c,'YL',w*.5+dx,65+dx,115,gold,'Arial',800)
     for(let i=0;i<2;i++){
      const y=122+12*i+dx
      c.beginPath();c.moveTo(139+dx,y);c.bezierCurveTo(201+dx,y+13,206+dx,y-22,267+dx,y)
      c.strokeStyle=gold;c.lineWidth=7;c.stroke()
     }
     text(c,'悦力游泳健身',w*.5+dx,190+dx,63,gold)
     text(c,'Yueli Fitness',w*.5+dx,239+dx,36,gold)
    }
   },408,292)
  })
 })
}
function complex(pts,id,doors,badge,plants){
 section(id+' · Apartments')
 footprints.push(pts)
 poly(pts,top-.31,'fbf7f0','roof',0,7.2)
 pts.forEach((p,i)=>{
  const next=(i+1)%pts.length
  span(pts[next],p,w=>{
   elevation(w,id,doors.includes(i),badge===i,plants.includes(i),badge===next,i)
   if(id==='C1'&&i===9){
    // The slim blank stair-end panel marks the return of the green wing.
    box(-w/2-.36,0,-.61,1.49,top-.08,2.57,'b8b3af')
    box(-w/2-1.14,0,-.61,.19,top-.22,2.48,'8c6754')
    block(-w/2-.36,-.61,1.49,2.57,top,0,false)
    for(let k=0;k<6;k++)plane(-w/2-.36,lobby-.12+storey*k,.682,1.5,.027,'958981')
   }
   box(0,top-.32,-.24,w,.215,.133,'bdb9af')
   for(const z of [-.54,-1.26])slab(0,top-.298,z,w-.095,.033,'adaa9f')
   for(let x=1.45-w/2;x<w/2-1;x+=2.72)slab(x,top-.297,-.893,.028,.72,'aaa89f')
   if(id==='C2'&&i===2)escapeStair()
  })
 })
}
function courtyardReturns(){
 // The narrow throats between the wings have a lower glazed return.
 // Above it the two roof edges stay separate around the planted courts.
 for(const [id,a,b] of [['C1',east[15],east[10]],['C2',west[3],west[8]]]){
  section(id+' · Apartments')
  span(a,b,w=>{
   const n=Math.max(2,Math.ceil(w/1.42))
   box(0,.016,0,w,lobby-.086,.243,frame)
   block(0,0,w,.31,lobby,0,false)
   for(let s of [-1,1])at(0,s*.145,s<0?PI:0,()=>{
    for(let i=0;i<n;i++){
     const x=(i+.5-n/2)*w/n
     plane(x,.18,.014,w/n-.082,3.81,sky[i%sky.length],'glass')
     box(x,1.56,.022,w/n,.056,.042,frame)
    }
   })
   box(0,lobby-.36,0,w+.11,.39,.93,sill)
   box(0,lobby+.03,0,w+.17,.104,.99,'dfded7')
  })
 }
}
function grove(x,z,angle,w,d){
 at(x,z,angle,()=>{
  bed(0,0,w,d,.034)
  hedge(0,-d*.5+.68,w-.7,.85,.19,.68,'79904d')
  for(let i=-w/2+1.5;i<w/2-.48;i+=4.75){
   tree(i,random()-.6,5.2+random()*3.6,.19,random()<.23?1:0,w<16?1:0)
   shrub(i+.35,d/2-.85,1.09,.19,'819b42')
  }
  if(w>8)bench(0,d/2+.58,.041)
 })
}
function court(x,z,a,w,d){
 at(x,z,a,()=>{
  slab(0,.033,0,w,d,'d1cbc4','pave',4.8)
  for(let s of [-1,1]){
   slab(0,.037,s*(d*.5-.28),w,.29,'857f78')
   slab(s*(w*.5-.28),.038,0,.29,d,'857f78')
   grove(s*w*.281,0,PI/2,d-4,3.42)
   lamp(s*w*.25,s*(d/2-1.24),.04,3.63)
  }
 })
}
function tableTennis(){
 const legs='a42932'
 block(0,0,1.54,2.74,.94,.03,false)
 shade(0,0,3.64,.046,2.54)
 box(0,.729,0,1.53,.078,2.74,'24468a')
 slab(0,.81,0,1.517,2.736,'405b9f')
 face([[-.856,.814,0],[.856,.814,0],[.856,.968,0],[-.856,.968,0]],'b14d52','rail')
 for(let s of [-1,1]){
  slab(s*.748,.812,0,.018,2.712,'ddd8cd')
  slab(0,.812,s*1.35,1.496,.021,'ddd8cd')
  pole(s*.862,.76,0,.017,.212,legs,7)
  box(s*.71,.677,0,.05,.051,2.37,'333a4b')
  const point=t=>[s*.567,.058+.526*(1-t*t),t*1.006]
  for(let j=0;j<12;j++)beam(point(j/6-1),point((j+1)/6-1),.033,legs)
  for(let t of [-1,1]){
   beam(point(t*.58),[s*.567,.731,t*.857],.028,legs)
   box(s*.567,.046,t*1.011,.129,.018,.139,'434448')
  }
  beam([-.567,.365,s*.64],[.567,.365,s*.64],.026,legs)
 }
 slab(0,.813,0,.012,2.69,'dedcd6')
 box(0,.964,0,1.73,.012,.021,'ca4147')
 for(let i=-39;i<=39;i++)plane(i*.0216,.816,.004,.008,.152,'ad333b')
}
// Sparsely foliated trees behind the tables, with whitewashed trunks.
function autumnTree(x,z,h){
 const y=.052
 pole(x,y,z,.142,.83,'d8d3c7',7,.118)
 pole(x,y+.83,z,.118,h*.82-.83,'5e5246',7,.034)
 block(x,z,.25,.25,h,y,false)
 shade(x,z,3.1,y)
 for(let j=0;j<18;j++){
  const u=j/18,a=j*2.4,r=1.58-.86*u,c=Math.cos(a),s=Math.sin(a)
  const p=[x+c*r*.74,h*(.44+u*.42),z+s*r*.5]
  const q=[x+c*r,h*(.53+u*.5),z+s*r*.65]
  beam([x,h*(.27+u*.54),z],p,.047,'574b40','solid',.025)
  beam(p,q,.028,'584b41','solid',.012)
  for(let t of [-1,1]){
   const tip=[q[0]+s*.61*t,q[1]-.32,q[2]-c*.47*t]
   beam(p,tip,.014,'514135','solid',.005)
   const [X,Y,Z]=t===1?q:tip
   for(let k=0;k<3;k++){
    const w=.36+(j%3)*.079,u=a+t*.71+k*1.92
    const dx=w*Math.sin(u),dz=w*.67*Math.cos(u)
    const px=X+dz,py=Y+.36*(k-1),pz=Z-dx
    face([[px-dx,py-w,pz-dz],[px+dx,py-w,pz+dz],[px+dx,py+w,pz+dz],[px-dx,py+w,pz-dz]],
     j%3===1?'ae5c3e':t===1?'a95a44':'ac7451','leaf',undefined,[-dz,.52,dx])
   }
  }
 }
}
function exercise(){
 const cobalt='1a48a0',yellow='eba939'
 // A planted strip on the C3 side frames the pedestrian route to the courts.
 at(122.8,-68.11,-.36,()=>{
  bed(0,0,26.8,3.72,.035)
  hedge(0,-1.16,26.37,.79,.182,.48,'784736')
  for(let i=-3;i<=3;i++){
   const x=i*3.82
   if(i%2)autumnTree(x,.25,6.47+i*.21)
   else tree(x,.43,4.96+i*.16,.175,1)
   for(let s of [-1,1])shrub(x+s*.89,.34,1.52,.17,s<0?'70824a':'858c4e')
  }
  for(let x of [-8.2,4.7]){
   bench(x,-2.36,.037)
   block(x,-2.36,2.21,.61,.59,0,false)
  }
 })
 at(111.6,-79.7,-.38,()=>{
  slab(0,.045,0,16.7,9.4,'ccc7bc','pave',3.51)
  for(let s of [-1,1]){
   at(s*3.62,0,0,tableTennis)
   at(s*8.08,0,PI/2,()=>hedge(0,0,8.92,.58,.04,.39,'664636'))
   bench(s*4.01,-3.56,.051)
   block(s*4.01,-3.56,2.22,.63,.58,0,false)
   for(let j=0;j<4;j++)shrub(s*(1.42+j*1.88),-4.87,1.38,.04,'667443')
   autumnTree(s*1.92,-4.71,7.4+s*.44)
   autumnTree(s*6.75,-4.79,8.2-s*.26)
  }
 })
 // C2's roadside exercise court runs along the curb. The three pairs
 // of parallel bars are arranged across it, with the higher bars behind.
 at(83.02,-98.3,1.438,()=>{
  slab(0,.044,0,15.9,6.72,'dbd6cb','pave',3.62)
  for(const s of [-1,1]){
   const x=s*3.83
   slab(x,.051,0,6.4,5.06,'414a43')
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)slab(x+j*.91,.055,i*.72,.9,.707,i%2?'536554':'4a5d51')
  }
  autumnTree(7.39,2.85,7.3)
  autumnTree(-7.42,-2.66,7.52)
  for(let z of [-1.42,1.42]){
   for(let i=-1;i<=1;i++){
    const x=-3.83+i*1.62,h=i===1?1.74:2.34
    pole(x,.054,z,.072,h,cobalt)
    pole(x,h+.054,z,.075,.044,'c64444',8,.044)
    if(i)beam([x,h,z],[-3.83,h,z],.021,yellow)
   }
   block(-3.83,z,3.34,.19,2.41,.034,false)
  }
  for(let row=-1;row<=1;row++){
   for(let s of [-1,1]){
    const x=3.83+row*1.87+s*.31
    for(let z of [-.86,.86]){
     pole(x,.054,z,.068,1.22,cobalt)
     // Form the rounded elbow below the handrail.
     const side=Math.sign(z)
     pole(x,1.274,z,.027,.064,yellow)
     const arc=a=>[x,1.338+.12*Math.sin(a),z+side*.12*(1-Math.cos(a))]
     for(let j=0;j<4;j++)beam(arc(j*PI/8),arc((j+1)*PI/8),.028,yellow)
     pole(x,.059,z,.106,.052,'29354a')
    }
    beam([x,1.458,-1.24],[x,1.458,1.24],.028,yellow)
    block(x,0,.136,2.48,1.474,.038,false)
   }
  }
  at(4.82,2.22,-.32,()=>{
   for(const s of [-1,1]){
    pole(s*.58,.046,0,.061,1.72,cobalt)
    pole(s*.58,1.758,0,.065,.037,'c54242')
   }
   box(0,.66,0,1.15,.994,.058,'d8d6cd')
   label(0,.693,.041,1.092,.926,(c,w,h)=>{
    text(c,'健身器材安全使用须知',w/2,43,41,'#963c32')
    const lines=['请在使用前检查器材是否完好','运动前请充分热身','请保持安全距离，依次使用','请勿在器材上悬挂物品','爱护公共设施，保持场地整洁']
    lines.forEach((s,i)=>text(c,s,w/2,115+i*52,24,'#544f47'))
    c.fillStyle='#a84a42';c.fillRect(15,h-61,w-30,51)
    text(c,'文明锻炼　安全健身',w/2,h-35,26,'#fff1da')
   },512,434)
   block(0,0,1.23,.17,1.74,.043,false)
  })
  // Keep the walk-through opening opposite the gap between the mats.
  block(0,-3.05,15.72,.56,.92,0,false)
  hedge(0,-3.05,15.72,.56,.07,.48,'6e4233')
  for(const s of [-1,1]){
   block(s*4.37,3.02,6.97,.54,.92,0,false)
   block(s*7.52,0,.76,6.26,.92,0,false)
   hedge(s*4.37,3.02,6.97,.54,.051,.43,'6d4835')
   at(s*7.52,0,PI/2,()=>hedge(0,0,6.26,.76,.04,.59,'6e4c3a'))
   tree(7.5,s*1.84,5.34,.05,1)
   pole(7.5,.054,s*1.84,.119,.72,'e5e0cd',7,.105)
   for(let i=0;i<3;i++)shrub(3.62*s+i*1.66,-3.03,1.23,.17,'647543')
  }
 })
}
// Project the centre of a door along the outside normal of its facade.
// The C1 path meets the pavement inside the bend of the avenue.
function approachLength([x,z],[u,v],street){
 const w=Math.hypot(u-x,v-z),nx=(z-v)/w,nz=(u-x)/w
 const dx=(x+u)/2,dz=(z+v)/2
 for(const {a:[X,Z],c,s,l} of street.rows){
  const cos=nz*c-nx*s
  if(Math.abs(cos)<.001)continue
  const d=((dx-X)*s-(dz-Z)*c-street.width/2-1.8)/cos
  const t=(dx+nx*d-X)*c+(dz+nz*d-Z)*s
  if(d>0&&t>=0&&t<=l)return d
 }
 throw new Error('No pavement in front of the apartment entrance')
}
function residencePaths(){
 // Leave both door approaches and the diagonal route to the B1 landing
 // clear. Retain the staggered evergreen screen seen from the road.
 for(const [x,z,w,d,a] of [[129.92,-87.05,13.64,4.05,-.38],
                            [81.16,-110.89,7.74,3.68,1.438],
                            [91.12,-86.08,3.91,2.82,-.38]]){
  at(x,z,a,()=>{
   bed(0,0,w,d,.034)
   block(0,0,w-.32,d-.32,.78,.034,false)
   hedge(0,d/2-.43,w-.22,.64,.181,.434,'786643')
   for(let i=1.3-w/2;i<w/2-.28;i+=3.86){
    shrub(i+.76,-.115,1.38,.181,'6b8047')
    tree(i,-.44,5.26+.36*Math.sin(i),.181,1)
   }
   if(w>8){
    bench(0,d/2+.54,.041)
    block(0,d/2+.54,2.22,.65,.56,0,false)
   }
  })
 }
 // C2 corner pavement, linear slot drains and the light granite bands
 // running between the entrances and the two planted strips.
 at(95.64,-77.12,-.38,()=>{
  for(const z of [-1.94,1.94]){
   slab(-1.08,.049,z,10.52,.177,'aeaba4')
   slab(-1.08,.053,z,10.52,.059,'5c5d58')
   for(let i=0;i<7;i++)slab(i*1.52-5.62,.056,z,.023,.17,'dfdbd0')
  }
  for(let i=-3;i<4;i++)slab(i*1.6-1.08,.052,0,.047,3.71,'bdbab4')
 })
 at(130.06,-87.34,-.38,()=>{
  for(const z of [-3.44,3.44]){
   slab(.44,.044,z,15.58,.181,'a5a39f')
   slab(.44,.048,z,15.58,.06,'5f605a')
   for(let j=-6;j<=6;j++)slab(.44+j*1.25,.051,z,.034,.181,'d4cec0')
  }
  for(const x of [-9.19,8.85]){
   slab(x,.038,0,2.79,7.45,'cec9bd','pave',3.86)
   for(const side of [-1,1])slab(x+side*1.38,.045,0,.133,7.45,'a7a59e')
  }
 })
 // C3 faces the internal street. Its eastern wall has a perimeter
 // walk only. Keep the gates through the hedges centred on the doors.
 span(south[8],south[7],w=>slab(0,.042,2.11,w+.15,4.55,'d4cfc4','pave',4.25))
 for(const [p,q,d] of [[east[8],east[7],approachLength(east[8],east[7],avenues[4])],
                      [south[9],south[8],7.69]]){
  span(p,q,w=>{
   slab(0,.043,2.11,w+.15,4.55,'d4cfc4','pave',4.25)
   slab(0,.046,4.32,w,.118,'a19c95')
   slab(0,.048,4.32,w,.043,'5a5752')
   slab(0,.05,d*.5,5.82,d,'c9c5bc','pave',3.9)
   // Drainage slots and transverse saw cuts continue to the avenue.
   for(let j=6.1;j<d-1.1;j+=2.4)slab(0,.054,j,5.54,.024,'8c8882')
   for(let s of [-1,1]){
    slab(s*2.86,.053,d*.5,.125,d,'88857f')
    for(let x=3.35;x<w*.5;x+=1.26)slab(s*x,.054,4.32,.024,.125,'d6d3cb')
   }
  })
 }
}
function walks(){
 // The diagonal pedestrian street connects the three residences and forks
 // towards the mall. The southwestern end meets the stair from the high line.
 const junction=[139.2,-79]
 for(const line of [[[82.5,-67],[103,-68],junction,[144.8,-86.63]],[[190.2,-74],[196,-82],[205,-137]],
                    [[157.5,-48.2],[161.3,-45.6],[165,-34],[179,-23],[202,-5]],
                    [[94,-66],[104,-26],[98,-2]],[[121,-155],[112,-178]]]){
  for(let i=1;i<line.length;i++)span(line[i-1],line[i],w=>{
   const y=.031+.0002*i
   slab(0,y,0,w+.11,5.46,'cbc8bf','pave',3.84)
   for(const s of [-1,1])slab(0,y+.001,s*2.47,w-.82,.18,'93918a')
  })
 }
 // The exercise paving ends at the C2 entrance apron.
 at(86.48,-85.2,-.133,()=>{
  slab(0,.038,0,10.14,7.62,'c8c3bb','pave',3.7)
  for(const s of [-1,1]){
   slab(0,.039,s*2.96,9.41,.12,'888781')
   for(let j=-1;j<2;j++){
    const x=-4.3,z=(2.38+j*.87)*s
    pole(x,.038,z,.082,.83,'49545b',8)
    pole(x,.736,z,.087,.058,'e9e6d2',8)
   }
  }
 })
}
function serviceLane(){
 // The approach road already covers the segment south of the junction.
 const links=[[72,-124],[125,-158],[265,-139],[279,-139]]
 for(let i=1;i<links.length;i++)span(links[i-1],links[i],w=>{
  const y=.038+.002*i
  slab(0,y,0,w+.17,7.68,'babac0','road',6)
  pole(-w/2,.02,0,3.84,y-.021,'55545c',18)
  for(let x=2-w/2;x<w/2-1;x+=5)slab(x,y+.012,0,2.16,.122,'ecb24c')
  for(let s of [-1,1]){
   box(0,y,s*3.96,w-.39,.138,.23,'c5c3b7')
   if(i===1&&s===1||i===3)continue
   for(let x=7-w/2;x<w/2-5;x+=11){
    tree(x,s*6.5,6.2+random()*3.1,.04,0,0)
   }
  }
 })
 at(86,-73,-.128,()=>{
  bed(0,0,3.66,6.25,.02)
  hedge(0,2.48,3.1,.81,.18,.6,'6c8449')
  for(let j=0;j<5;j++)shrub(-1,-2+j,.89,.16,'839248')
 })
 at(82,-46,-.128,()=>{
  for(let k=0;k<9;k++)slab(0,.037,-24+k*.71,7.25,.34,'eeeae0')
  for(let s of [-1,1]){
   if(s===-1)box(-3.97,.023,-33,.22,.125,42,'c9c6be')
   else box(3.97,.023,-15.5,.22,.125,7,'c9c6be')
   // Keep the corner post clear of the exercise information board.
   for(let j=0;j<3;j++)lamp(s*4.4,s===1&&j===2?-42.37:-12-17*j,.03,5.3)
  }
 })
}
export function north(){
 seed=551
 section('North · Courts')
 const [a,b,c,d,e,f,g,h]=northVoid
 poly([[88,-36],[77,-124],[126,-151],[265,-133],b,a,h,g,f],.028,'e3dfd7','pave',0,5.76)
 poly([[265,-133],[261,-87],[215,-23],[164,40],[106,-6],[88,-36],f,e,d,c,b],.028,'e3dfd7','pave',0,5.76)
 complex(east,'C1',[0,7],8,[0,7,8,15])
 complex(west,'C2',[8,9],9,[0,1,2,8,9])
 complex(south,'C3',[8],15,[0,8,9,15])
 courtyardReturns()
 section('North · Courts')
 court(154,-112,.15,16,11)
 court(116.5,-120,.15,14,13)
 court(209.2,-63,.68,16,16)
 court(234.5,-94,.15,15,17)
 court(159,-8,.68,15,14)
 grove(125,-39,-.36,7.2,4.1)
 grove(173.85,-44.8,.72,12.5,4.32)
 grove(193,-100,-1.42,11,4)
 grove(198,-121,-1.42,21,4)
 grove(90,-135,-.36,25,4)
 grove(142,-146,.15,21,3.7)
 grove(225,-131,.15,33,4)
 grove(254,-80,-1.1,12,4)
 grove(226,-30.5,-.89,17.7,3.6)
 grove(196,-16,.66,18,3.8)
 grove(116,-2,.72,14,3.2)
 grove(96,-33,1.24,18,4)
 grove(111,8,.68,19,5)
 span(south[9],south[8],()=>{
  for(const x of [-8.6,8.6])grove(x,5.66,0,10,2.7)
 })
 grove(180,-38,-.88,12,4)
 walks()
 serviceLane()
 exercise()
 residencePaths()
 lowerNorth()
}
