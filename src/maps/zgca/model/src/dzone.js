import {ShapeUtils,Vector2} from 'three'
import {gardenCourt,dWater} from './dGarden.js'
import {dVoids} from './dPlan.js'
import {dAtrium,dLevels} from './dAtrium.js'
import {d3Hall} from './d3Hall.js'
import {bridge,stairs} from './site.js'
import {at,section,span,plane,box,poly,slab,face,block,path,to,pole,label,text,pick,rnd,tint,PI} from './geometry.js'
import {bed,tree,shrub,hedge,lamp,bench,shade} from './garden.js'
import {letters} from './buildings.js'

// Survey grid aligned to the long axis of the three eastern pavilions.
const angle=Math.atan2(.971,.24), scale=.45685
function point(u,v){
 const a=(u-1246.64)*scale,b=(v-20.55)*scale
 return [.24*a-.971*b,.971*a+.24*b]
}
function place(u,v,a,fn){at(...point(u,v),angle+a,fn)}
const ivory='edeae2', ash='898886', charcoal='353a40', bronze='ad7249', metal='d4d3cc'
const glazing=['385464','426073','405969','3e5663','495f6a','374d5e']
function portal(id,w=7.4,open=false){
 box(0,.012,.85,w,.08,2.2,'676563')
 for(let s of [-1,1]){
  box(s*(w/2-.14),0,1.05,.28,4.13,2.18,'55443a')
  box(s*(w/2-.14),.025,2.15,.305,4.15,.052,'ae855d')
 }
 const d5=id==='D5-1',soffit=d5?3.96:3.41
 box(0,soffit,1.05,w,4.2-soffit,2.25,d5?'835031':'5c4a40')
 box(0,4.2,1.05,w+.12,.08,2.37,'b28e72')
 box(0,soffit-.026,1.87,w-.58,.03,.09,'fff1c5','lit')
 if(d5){
  plane(0,3.3,.44,w-.56,.68,'4f7377','rail')
  box(0,3.32,.53,w-.59,.107,.128,'55584f')
  for(const side of [-1,1]){
   box(side*(w/2-.272),.042,1.069,.076,3.92,2.08,'744623')
   box(side*1.433,.092,.835,.082,3.26,.234,'adb6b3')
   box(side*.826,4.25,2.119,.043,.225,.051,'8e8d83')
   for(let j=0;j<6;j++)box(side*(.37+j*.674),3.921,.665,.049,.044,1.241,'795438')
  }
  box(0,4.303,2.111,2.31,.049,.099,'a4a595')
 }
 for(let i=0;i<6;i++){
  if(open&&(i===2||i===3))continue
  let a=(w-.61)/6,x=(i-2.5)*a
  box(x,.1,.42,a-.02,3.22,.11,'254052','glass')
  for(let s of [-1,1])box(x+s*(a/2-.018),.1,.51,.04,3.24,.055,metal)
  box(x,.1,.52,a,.13,.066,ash)
  box(x,1.15,.525,a,.092,.05,'c7cdd1')
  box(x+(i%2?-1:1)*(a/2-.15),.55,.61,.033,1.52,.043,'e4d4bc')
 }
 if(id.endsWith('-1')){
  // The central pair of paired entrance doors sits inside the outer canopy.
  const lite=(w-.61)/6
  for(const i of (open?[-2,2]:[-2,0,2]))box(i*lite,.09,.647,.067,3.24,.079,'a7aba9')
  for(const i of [-1,1]){
   box(i*lite,3.18,.649,lite*2,.142,.082,'909898')
   for(const s of (open?[i]:[-1,1])){
    box(i*lite+.142*s,.69,.708,.042,1.31,.047,'c8c7c3')
    for(const y of [.73,1.96])box(i*lite+.142*s,y,.628,.042,.048,.19,'b7bcb9')
   }
  }
  slab(0,.10,2.68,4*lite+.39,1.12,'45484d')
  if(id==='D2-1')slab(0,.036,4.44,14.52,10.7,'edece7','pave',4.16)
 }
 if(d5)letters(0,4.306,2.19,2.633,.96,id)
 else letters(0,3.54,2.19,1.95,.51,id)
 if(id==='D3')path(0,.85,w,2.2,.092)
 if(!open)shade(0,1,5,.08,w*1.5)
}
// At the D3 bend the third and fourth storeys share a light stone surround.
// The wide piers here are visible from the deck on both sides of the corner.
function stoneCorner(w,h){
 const bays=Math.max(2,Math.round(w/11.7)),pitch=w/bays
 const sill=h/2+.35,cap=h-1.61,col='d9dad8',joint='a3a5a6'
 box(0,cap,.48,w+.26,h-cap+.51,.77,col)
 box(0,h+.5,.48,w+.34,.088,.81,'e7e6e1')
 const fence=w-2.3, bars=Math.floor(fence/.19)
 box(0,h+1.024,-.64,fence+.05,.046,.061,'bcc7cb')
 box(0,h+.699,-.64,fence+.05,.036,.045,'b2bcc1')
 for(let j=0;j<=bars;j++){
  const x=(j/bars-.5)*fence
  if(j%9===0||j===bars)box(x,h+.02,-.64,.045,1.03,.046,'b8c0c5')
  else plane(x,h+.705,-.64,.023,.32,'c3ccd0')
 }
 for(let j=0;j<=bays;j++){
  let end=j===0||j===bays
  let x=-w/2+j*pitch+(end?(j===0?.94:-.94):0)
  let b=end?2.1:2.73
  box(x,sill,.41,b,cap-sill,.89,col)
  for(let y=sill+.9;y<cap;y+=1.06)plane(x,y,.861,b,.021,joint)
  plane(x,sill,.862,.017,cap-sill,joint)
 }
 for(let j=1;j<bays*5;j++)plane(-w/2+j*pitch/5,cap,.871,.022,h-cap+.46,joint)
 plane(0,h-.61,.873,w,.022,joint)
 // Dark opaque spandrels alternate with the double-height glass bays.
 for(let j=0;j<bays;j++){
  const x=-w/2+(j+.5)*pitch
  for(let s of [-1,1])box(x+s*pitch*.19,sill,.13,1.04,cap-sill,.13,'465769')
 }
}
// The two storeys behind the stone base and the three copper courses are
// visible together from the eastern side of the entry court.
function wing(w,h,id,panes,copper){
 const dark='313f48',stone='c8beb1',field=w-2.08
 const n=Math.round(field/1.94),u=field/n
 const rows=[[0,4,7,11,14],[3,6,10,13],[1,5,8,11,14]]
 const low=id==='D5'?'98918b':'8c8985'
 for(let k=0;k<5;k++){
  const y=dLevels[k],top=dLevels[k+1],upper=k>=2
  const sill=y+(upper?.045:k?.31:.14),height=top-sill-(upper?.046:.64)
  for(let i=0;i<n;i++){
   const x=-field/2+(i+.5)*u
   const [color,curtain,cloth]=panes[(i+k*17)%panes.length]
   const opaque=upper&&rows[k-2].includes(i%16)
   if(opaque){
    box(x,sill,.07,u-.03,height,.185,copper[i%copper.length])
    plane(x,sill+.043,.167,u-.086,height-.086,'a16243')
   }else{
    plane(x,sill,.011,u-.027,height,color,'glass')
    if(curtain)plane(x,sill+height*.87-curtain,.027,u-.08,curtain,cloth,'solid',undefined,[.58,.62,.86,.9])
    if(upper){
     plane(x,sill+.72,.045,u,.038,dark)
     plane(x,sill+height*.71,.046,u,.041,dark)
    }else if(k===0&&id==='D5'&&(i===6||i===8)){
     box(x,sill,.22,.045,height,.04,dark)
     box(x,sill+.99,.23,u,.065,.047,'d0d5d4')
     for(const j of [-1,1])box(x+j*.127,.92,.304,.034,1.12,.04,metal)
    }
   }
   const half=upper&&i%4===1
   box(x-u*.5,sill,.124,upper?.069:i%3===1?.71:.158,height,.16,upper?'c38960':low)
   if(half)box(x,sill,.113,.057,height,.145,'b8815e')
  }
  if(upper)box(0,y-.04,.151,field,.089,.093,'ca946b')
  else box(0,top-.657,.111,w,.949,.297,low)
 }
 for(const s of [-1,1]){
  box((w/2-.483)*s,0,.135,1.04,8.62,.48,low)
  box((w/2-.473)*s,8.23,.513,1.13,h-7.98,1.21,stone)
  for(let j=0;j<4;j++)plane((w/2-.473)*s,9.26+2.19*j,1.126,1.1,.019,'928479')
 }
 for(const y of [8.14,h-.43]){
  box(0,y,.52,w+.18,.728,1.28,stone)
  for(let i=1;i<10;i++)plane(w*(i/10-.5),y,1.165,.019,.73,'90867c')
 }
 // Keep the full roof sign clear of the deep atrium post on the approach.
 if(id==='D5')letters(-w*.5+3.8,h-.451,1.225,3.85,1.865,id)
}
function facade(w,h,id,style,main,stone=false){
 const f=h/4, n=Math.round(w/1.48), p=w/n
 const hallDoor=id==='D3'
 const panes=Array.from({length:4*n},()=>{
  const color=pick(glazing)
  return rnd()<.32?[color,.7+rnd()*.65,pick(['898982','969996','727974','b4b2a0'])]:[color]
 })
 const copper=Array.from({length:Math.floor(n/2)+1+(n%2)},()=>tint(bronze,.83+.36*rnd()))
 if(main)return wing(w,h,id,panes,copper)
 for(let floor=0;floor<4;floor++){
  let y=f*floor
  for(let j=0;j<n;j++){
   const x=(j+.5)*p-w/2,[color,height,cloth]=panes[floor*n+j]
   if(hallDoor&&!floor&&Math.abs(x)<2.6)continue
   plane(x,y+.05,0,p,f-.08,color,'glass',undefined,[.78,.82,1,.97])
   if(height)plane(x,y+f-1.68,.012,p-.05,height,cloth,'solid',undefined,[.67,.67,.94,.94])
  }
  box(0,y+f-.73,.09,w,.72,.26,floor===3?ivory:floor===1?'b4b3ae':'6a6967')
  box(0,y+f-.81,.11,w,.085,.265,charcoal)
  if(hallDoor&&!floor){
   for(const s of [-1,1])plane(s*(w/4+1.1),y+2.43,.028,w/2-2.2,.066,'354146')
  }else plane(0,y+2.43,.028,w,.066,'354146')
 }
 for(let j=0;j<=n;j++){
  let x=j*p-w/2
  const base=hallDoor&&Math.abs(x)<2.6?3.42:0
  box(x,base,.05,.078,h-.49-base,.14,charcoal)
  let wide=j%4===0 || j===n
  if(j%2===0 || wide){
   box(x,base,.23,wide?.54:.155,f*2-base,.48,wide?'878887':'aaa9a2')
   if(!stone){
    box(x,2*f,.29,wide?.45:.22,f*2,.61,copper[Math.ceil(j/2)])
    box(x,2*f,.617,wide?.45:.22,f*2,.047,'d29e74')
   }
  }else if(!stone&&style===1)box(x,2*f,.27,.092,f*2,.49,'b77d52')
 }
 for(let y of stone?[2*f-.09]:[2*f-.09,h-.45])box(0,y,.45,w+1.54,.66,.85,ivory)
 for(let s of [-1,1]){
  if(!stone)box(s*(w/2-.13),f*2,.43,1.18,2*f,.87,ivory)
  box(s*(w/2-.16),0,.31,.94,2*f,.67,'9d9b96')
 }
 if(style===2){
  for(let j=-1;j<=1;j++)box(j*w*.31,f*2,.52,.56,2*f,.56,ivory)
 }
 if(stone)stoneCorner(w,h)
 if(id){
  if(stone)letters(w*.5-1.55,h-1.55,.944,4.14,2.18,id,'#edf3f8')
  else letters(-w*.5+2.66,h-2.65,.96,3.6,1.7,id)
  // The community directory puts D2-1 toward the western end of its long
  // elevation, and D1-1 near the south end of the east-facing elevation.
  const offset=id==='D2'?w*.254:id==='D1'?-16:0
  at(offset,.60,0,()=>portal(id==='D1'||id==='D2'?id+'-1':id,hallDoor?8.1:7.4,hallDoor))
 }
}
function pavilion(w,d,h,id,style,main=false){
 block(0,0,w+1.16,d+1.16,h+.3)
 box(0,-.06,0,w-.16,h+.05,d-.16,'434646')
 for(const [x,z,a,width] of [[0,d/2,0,w],[0,-d/2,PI,w],[w/2,0,-PI/2,d],[-w/2,0,PI/2,d]]){
  at(x,z,a,()=>{
   if(main&&a===(id==='D5'?PI/2:-PI/2))return
   facade(width,h,a===(id==='D1'?PI:0)?id:'',style,main)
   box(0,h,0,width,.62,.28,'bcbcb9')
   box(0,h+.61,0,width+.09,.075,.37,metal)
  })
 }
 slab(0,h+.02,0,w,d,'dbd9d3','roof',5)
 box(0,h+.026,-d*.15,w*.5,2.68,d*.31,'c6c6c0')
 box(0,h+2.72,-d*.15,w*.5+.27,.13,d*.31+.27,ivory)
 for(let x of [-w*.22,w*.22]){
  for(let i=0;i<4;i++){
   let z=d*.13+i*1.95
   box(x,h+.04,z,2.3,1.18,1.68,'a4a6a2')
   pole(x,h+1.22,z,.66,.11,'444a4c',10)
   pole(x,h+1.33,z,.24,.046,'afaead',7)
   for(let j=-2;j<=2;j++)box(x+j*.21,h+1.375,z,.025,.03,1.19,metal)
  }
 }
 for(let s of [-1,1]){
  box(s*w*.38,h+.07,-d*.11,.67,.52,d*.53,'abaeae')
  box(s*w*.38,h+.59,-d*.11,.73,.056,d*.53,'cdcecb')
 }
}
function frontBanners(){
 const colors=['#6238bb','#f34399','#492480','#ed2796','#5e2d9c','#c42b16']
 const names=['70 ∞ 2','北京中关村学院','中关村人工智能研究院','清华大学','西湖大学','UNIVERSITY OF CHICAGO']
 const pitch=2.73,height=10.07,base=5.716
 for(let i=0;i<6;i++){
  const x=(i-2.5)*pitch,w=pitch-.061
  // The shaded reverse faces the atrium through the glass fins.
  box(x,base,.556,w,height,.031,['241e36','322036','22182f','302232','211932','2d1d1c'][i])
  label(x,base,.579,w,height,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,W*.61,H)
   g.addColorStop(0,colors[i])
   g.addColorStop(.54,colors[i])
   g.addColorStop(1,['#ac2597','#ad238c','#261057','#be0b64','#341875','#8b2012'][i])
   c.fillStyle=g;c.fillRect(0,0,W,H)
   for(let j=0;j<W;j++){
    const v=.057*Math.sin(j*.054+i*3)+.024*Math.cos(j*.177)
    c.fillStyle='rgba(19,10,35,'+(.086+v)+')'
    c.fillRect(j,0,1,H)
   }
   const l=W*.127
   c.fillStyle='#fff3e2';c.textAlign='left';c.textBaseline='middle'
   if(i%2){
    c.lineWidth=2.3;c.strokeStyle='#fff6ef';c.font='300 93px Arial';c.strokeText('2026',l,H*.403,W*.72)
   }else{
    c.font='bold 89px Arial';c.fillText('ICAIS',l,H*.403,W*.748)
   }
   c.font='600 27px "PingFang SC",sans-serif'
   for(const [j,line] of ['国际人工智能','科学家大会'].entries())c.fillText(line,l,H*.462+j*32)
   c.font='600 17px Arial'
   c.fillText('INTERNATIONAL',l,H*.524)
   c.fillText('CONFERENCE ON AI SCIENTISTS',l,H*.541,W*.751)
   text(c,names[i],W*.5,H*.638,i===5?19:27,'#ffefd8',undefined,600,W*.774)
  },320,1208)
  for(let j=0;j<=6;j++)box(x+w/2+.01,base+j*height/6,.542,.083,.05,.104,'a0a29f')
 }
 for(const y of [base-.02,base+height+.02])box(0,y,.548,16.49,.057,.133,'3c4747')
}
function atrium(){
 const w=21.4,d=61,h=18.35
 for(let s of [-1,1])at(0,d*s/2,s===1?0:PI,()=>{
  for(let i=0;i<16;i++){
   let x=(i-7.5)*w/16
   for(let j=Math.abs(x)<2.68?2:0;j<9;j++)plane(x,j*h/9,0,w/16,h/9,'8aafbc','rail')
  }
  for(let j=2;j<=9;j++)box(0,j*h/9,.07,w,.076,.18,'64777d')
  for(let i=-8;i<=8;i++){
   const base=Math.abs(i)<=3?2*h/9:0
   box(i*w/16,base,.12,i%4?.082:.22,h-base,i%4?.18:.44,'9faba9')
  }
  for(const t of [-1,1]){
   block(t*6.06,.53,9.29,1.12,h,0,false)
   box(1.449*t,.067,.915,.073,3.35,.112,metal)
   box(4.46*t,0,1.49,.265,4.06,2.06,'70503b')
   block(4.46*t,1.49,.29,2.13,4.16,0,false)
  }
  box(0,h-.14,.2,w+.46,.41,.54,metal)
  at(0,.36,0,()=>portal(s===1?'D5-1':'D5',9.2,true))
  if(s===1)frontBanners()
  for(let i=-7;i<=7;i++){
   const x=i*w/16
   box(x,4.083,-.285,.066,h-4.08,.58,'5c9690','rail')
   box(x,4.083,-.568,.038,h-4.08,.04,'759c97')
   for(let j=2;j<9;j+=2)box(x,j*h/9,-.212,.105,.086,.493,'9cafae')
  }
 })
 slab(0,h,0,w,d,'b7d6d7','rail')
 for(let j=-9;j<=9;j+=2){
  box(0,h-.43,j*d/20,w,.388,.204,'dcdcd4')
  for(let x=-9;x<=9;x+=3)box(x,h-.46,j*d/20,.43,.035,.16,'f8f2d7','lit')
 }
 for(let i=-8;i<=8;i++)box(i*w/16,h+.025,0,.098,.135,d,'d6dcda')
 for(let j=-10;j<=10;j++)box(0,h+.026,j*d/20,w,.19,.136,'bcc7c7')
 for(let s of [-1,1]){
  box(s*w/2,16.2,0,1,2.23,d,ivory)
  box(s*9.56,17.46,0,1.34,.89,d,'90765e')
  for(let j=-9;j<=9;j++)box(s*8.68,17.52,j*d/20,.09,.31,.07,'cfcfc8')
 }
 for(let j=-9;j<=9;j++)box(0,18.189,j*d/20,w,.17,.129,'b9cacd')
 for(let i=-7;i<=7;i++)box(i*w/16,18.13,0,.079,.13,d,'c3d1cf')
}

// Crooked edges follow the garden setbacks. The three stepped blocks are not rectangles.
function terrace(id,outline,body,entry,style=0){
 let pts=outline.map(p=>point(...p)), h=17.1
 // Clockwise in the plan, so reverse each edge for outward-facing walls.
 poly(pts,h,'dbdbd7','roof')
 pts.forEach((p,i)=>span(pts[(i+1)%pts.length],p,w=>{
  if(id==='D3'){
   if(i===entry){
    // Both the curtain wall and its collision volume leave the centre pair open.
    for(const s of [-1,1]){
     plane(s*(w/4+.625),-.1,-.065,w/2-1.25,h+.1,'393e40')
     block(s*(w/4+.625),.45,w/2-1.25,1.42,h,0,false)
     block(s*3.91,1.68,.31,2.17,4.19,0,false)
    }
    plane(0,3.37,-.065,2.5,h-3.37,'393e40')
    block(0,.94,2.5,2.9,h,3.35,false)
   }else{
    plane(0,-.1,-.065,w,h+.1,'393e40')
    block(0,.14,w+.1,.61,h,0,false)
   }
  }else plane(0,-.1,-.065,w,h+.1,'393e40')
  facade(w,h,i===entry?id:'',style,false,id==='D3'&&i<=1)
  box(0,h,0,w,.54,.27,'c7c8c3')
  box(0,h+.54,0,w,.073,.32,ivory)
 }))
 for(const [u,v,a,w,d] of body)place(u,v,a,()=>{
  block(0,0,w,d,h+.55,id==='D3'?6.4:0)
  // On D3's narrow return the plant is screened behind the parapet.
  const low=id==='D3'&&w<20,plant=low?1.13:2.4
  box(0,h+.03,0,w*.45,plant,d*.7,'c0bcb6')
  box(0,h+plant+.03,0,w*.45+.38,.17,d*.7+.37,'dcdad1')
  for(let k of [-1,1]){
   box(k*w*.32,h+.05,0,.74,.55,d*.85,'a1a5a2')
   for(let j=0;j<3;j++){
    let z=(j-1)*1.8
    box(k*w*.32,h+.62,z,1.56,low?.56:1.24,1.55,'c4c4bf')
    pole(k*w*.32,h+(low?1.18:1.86),z,.63,.06,'555958',10)
   }
  }
 })
}
function pavilions(){
 // Roof shapes follow the aerial image. Building numbers follow the
 // current community map, starting at the northeast corner with D1.
 section('D9')
 place(755,864,-.47,()=>pavilion(34.2,60.5,17.1,'D9',2))
 section('D4')
 place(686,713,0,()=>pavilion(34,46.5,17.1,'D4',0))
 section('D3')
 terrace('D3',[[648,535],[724,507],[752,556],[724,572],[724,633],[648,633]],[
  [686,584,0,34,45.5],[720,543,-.4,18,19]],1,1)
 place(686,584,PI,d3Hall)
 section('D2')
 terrace('D2',[[816,444],[911,351],[950,391],[897,452],[914,491],[854,520]],[
  [883,418,-.776,58,25],[866,476,-.47,24,27]],0,2)
 section('D5')
 place(871,631,-.471,()=>{
  for(let s of [-1,1])at(27.36*s,0,0,()=>pavilion(32.8,59.6,17.1,s===1?'D5':'',1,true))
  atrium()
  dAtrium()
  gardenCourt()
  dWater()
  for(let side of [-1,1]){
   const x=side*11.61
   box(x,8.134,30.8,1.33,9.115,2.21,'c8beb1')
   box(x,8.116,31.84,1.36,9.15,.18,'d8cdbf')
   for(let y of [8.86,10.46,12.64,14.88])box(x,y,31.96,1.35,.026,.018,'958674')
   box(side*8.06,.07,31.03,.08,5.35,.075,'537078')
  }
  box(12.83,8.147,31.186,1.64,.713,1.436,'c7bcaa')
  label(12.83,8.158,31.918,1.56,.68,(c,w,h)=>{
   c.fillStyle='#f6f3ed';c.fillRect(0,0,w,h)
   c.fillStyle='#16305e';c.fillRect(8,8,w*.67,h-16)
   text(c,'大牛房二环路',w*.36,h*.34,28,'white')
   text(c,'19 号院',w*.36,h*.71,36,'white')
   text(c,'5',w*.847,h*.52,89,'#ae382e')
  },286,128)
  // D5-1 has a second pair of doors on each side of the bronze portal.
  for(const s of [-1,1])at(8.04*s,30.96,0,()=>{
   box(0,.035,0,2.83,3.36,.38,'8a9195')
   for(const side of [-1,1]){
    plane(.64*side,.18,.21,1.21,3.01,'2d5265','glass')
    box(.126*side,.71,.27,.035,1.19,.052,'c9cacf')
    box(.64*side,.18,.235,1.22,.12,.045,'879299')
   }
   block(0,0,2.84,.48,3.38,0,false)
  })
  // A pale apron with staggered dark strips continues into the paved avenue.
  slab(0,.049,38.23,22.36,14.79,'e7e7e9','pave',4)
  for(let j=-17;j<=17;j++){
   let x=j*.615,base=Math.abs(x)<4.7?33.13:31.32
   for(let i=0;i<8;i++){
    const a=base+i*1.82
    if(a>44.73)break
    const shade=(13*i+7*j+160)%17
    if(shade<5||Math.abs(j)===5||Math.abs(j)===13)
     slab(x,.058,a+.824,.599,1.646,shade<3?'9d9e9e':'bbbcc1','pave',3)
   }
  }
 })
 section('D8')
 terrace('D8',[[838,765],[904,732],[932,792],[904,878],[850,862],[836,844],[843,798]],[
  [878,777,-.465,30,27],[880,827,.28,30,35]],1,0)
 place(885,819,.28,()=>{
  box(0,19.65,0,15,.23,32.4,'6c6e6d')
  for(let i=-3;i<=3;i++)for(let j=-8;j<=8;j++){
   slab(i*2,19.92,j*1.87,1.92,1.81,pick(['35464f','3f515f','404f55']),'glass')
  }
 })
 for(const [i,id] of ['D1','D6','D7'].entries()){
  section(id)
  place(1056,448+i*151,PI/2,()=>pavilion(55.5,34,17.1,id,i%2?1:2))
 }
}

function gardenIsland(u,v,a,w,d,count,full=false){
 place(u,v,a,()=>{
  bed(0,0,w,d,.014)
  for(let i=0;i<count;i++){
   let x=(rnd()-.5)*w*.68,z=((i+.5)/count-.5)*d
   tree(x,z,4.7+3.6*rnd(),.18,i%5===0?1:0,full?1:0)
   if(full||i%2===0)shrub(x+.55,z+.85,1.1+rnd(),.18,pick(['869b43','92ab54','668345']))
  }
  if(full){
   hedge(-w*.5+.5,0,.65,d-.44,.17,.61,'799144')
   bench(w*.5+1,0)
  }
 })
}
function boulevard(){
 const end=point(1017,904),start=point(903,694)
 span(start,end,L=>{
  // Split the pavers around the actual water aperture.
  const left=75.35-L/2,right=87.64-L/2
  const strip=(y,z,w,c,tile)=>{
   const f=left+L/2,r=L/2-right
   slab(left-f/2,y,z,f,w,c,'pave',tile)
   slab(right+r/2,y,z,r,w,c,'pave',tile)
  }
  strip(.018,0,22.2,'edeceb',5.7)
  for(const s of [-1,1])slab((left+right)/2,.018,8.085*s,right-left,6.03,'edeceb','pave',5.7)
  for(let i=-6;i<=6;i++){
   strip(.028,i*1.56,i===0?1.95:.92,i%2?'c5baa6':'969593',5.3)
   if(Math.abs(i)>=4)slab((left+right)/2,.028,i*1.56,right-left,.92,i%2?'c5baa6':'969593','pave',5.3)
  }
  for(let i=0;i<14;i++){
   let x=-L/2+i*9.24
   if(x>L/2-2)break
   if(x<left||x>right)slab(x,.037,0,.22,21,'c4c3c0')
   for(let side of [-1,1]){
    if(i%2===0)lamp(x,side*9.85,.04)
    else bench(x,side*9.85,.04)
   }
  }
  for(let s of [-1,1]){
   for(let i=0;i<9;i++){
    let x=-L/2+8+i*12.1,z=s*11.39
    if(x>L/2-4)break
    bed(x,z,7.91,1.84,.02)
    hedge(x,z,7.4,1.25,.165,.4,'7b9846')
    tree(x,z,5+rnd()*2,.18,i%4===0?1:0,0)
   }
  }
 })
}

// Gate locations come from the Hongfengqu East Road and Daniufang Second
// Ring Road driveways. The southern lane leads out to Daniufang 5th Alley.
// Taper the approach lengths to the street grid used by the wider scene.
const entries=[
 {outside:[-424.3,-201.2],inside:[-420.5,-180.4],w:8.2},
 {outside:[-297,41.15],inside:[-302,10.82],w:8.6},
 {outside:[-439,-24.8],inside:[-416.65,-30.55],w:4.45,exit:true}
]
function drivewayAt(x,z,pad){
 return entries.some(({inside:[a,b],outside:[u,v],w})=>{
  const dx=u-a,dz=v-b
  const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)<w/2+pad
 })
}
function driveways(){
 section('D · vehicle access')
 for(const {outside,inside,w,exit} of entries)span(outside,inside,L=>{
  const out=-L/2,end=L/2,r=w/2
  slab(0,.109,0,L,w+3.64,'d4d0c6','pave',4.8)
  slab(0,.117,0,L,w,'a2a4a8','road',6.7)
  for(const s of [-1,1]){
   box(-1.8,.106,s*(r+.094),L-5.14,.13,.19,'c7c2b8')
   slab(-1.57,.127,s*(r-.23),L-5.9,.096,'efece2')
   for(let k=0;k<3;k++){
    pole(out+1.1+k*1.32,.114,s*(r+.89),.076,.688,'7a7e83',8)
    pole(out+1.1+k*1.32,.72,s*(r+.89),.078,.05,'e6e8df',8)
   }
  }
  const laneArrow=(x,z,dir)=>at(x,z,dir,()=>{
   slab(-.54,.13,0,1.85,.163,'e9e8df')
   poly([[.31,-.439],[1.54,0],[.31,.439],[.49,0]],.131,'e9e8df')
  })
  if(exit)laneArrow(out+8,0,PI)
  else{
   for(let t=out+2;t<end-4;t+=4)slab(t,.126,0,1.9,.092,'efc55c')
   laneArrow(out+8,r*.49,0)
   laneArrow(out+8,-r*.49,PI)
  }
  // A low traffic island separates cars from the walking strip.
  const x=exit?out+15:Math.min(out+24,end-12),z=exit?r-.31:0
  box(x,.118,z,5.8,.165,.61,'c1bcb5')
  for(const s of [-1,1]){
   pole(x+s*2.9,.118,z,.305,.165,'c1bcb5',10)
   box(x+s*1.98,.283,z,.25,.91,.323,'464b4d')
   box(x+s*1.98,1.13,z,.276,.069,.342,'e3b457')
   box(x+s*1.98,1.199,z,.25,.158,.323,'52585c')
  }
  block(x,z,6.29,.63,1.36,0,false)
  for(let j=0;j<9;j++){
   const y=out+3.8,depth=(w-.65)/9
   slab(y,.132,(j-4)*depth,2.21,depth*.44,'e7e4db')
  }
  if(!exit){
   // The P plates are deliberately generic; no visitor access hours are assumed.
   at(x-2.44,r+.412,PI/2,()=>{
    pole(0,.11,0,.052,2.54,'737e87',8)
    box(0,1.93,0,.91,.91,.07,'e9ece7')
    label(0,1.975,.039,.82,.82,(c,W,H)=>{
     c.fillStyle='#285892';c.fillRect(0,0,W,H)
     text(c,'P',W*.5,H*.53,H*.85,'#fff')
    },112,112)
   })
  }
 })
}
function landscape(){
 section('D grounds')
 const outer=[[600,690],[606,517],[631,482],[735,442],[893,292],[1114,348],[1130,817],[1092,866],[788,977],[720,974],[600,755]]
 const edge=outer.map(p=>point(...p)),all=edge.concat(...dVoids)
 const vectors=points=>points.map(p=>new Vector2(...p))
 for(const indices of ShapeUtils.triangulateShape(vectors(edge),dVoids.map(vectors))){
  const tri=indices.map(k=>all[k]).reverse()
  face(tri.map(([x,z])=>[x,.002,z]),'f1f1ef','pave',tri.flatMap(([x,z])=>[x/6,-z/6]),[0,1,0])
 }
 const loop=[[612,750],[616,618],[617,519],[636,494],[742,451],[896,303],[1111,370],[1111,837],[770,959],[724,961],[704,931],[612,750]]
 for(let i=1;i<loop.length;i++){
  span(point(...loop[i-1]),point(...loop[i]),L=>{
   slab(0,.008+i*.001,0,L+2.3,6.58,'afafb1','road',5.2)
   for(let s of [-1,1]){
    let from=-L/2
    for(let x=from;x<L/2;x+=.45){
     if(!drivewayAt(...to(x,s*3.33),1.54))continue
     if(x-from>.44)box((from+x)/2,.01,s*3.33,x-from,.11,.19,'cfcfc8')
     from=x+.45
    }
    if(L/2-from>.44)box((from+L/2)/2,.01,s*3.33,L/2-from,.11,.19,'cfcfc8')
   }
   for(let j=2-L/2;j<L/2;j+=4)slab(j,.026,0,1.81,.102,'f5d799')
   for(let j=5-L/2;j<L/2-5;j+=10.8){
    // Keep the access stairs and their landings clear of trunks and lamp columns.
    if(!underWalk(...to(j,4.08),.8)&&!drivewayAt(...to(j,4.08),1.95))lamp(j,4.08,.01)
    if(!underWalk(...to(j,-5.24),2.4)&&!drivewayAt(...to(j,-5.24),3.47))tree(j,-5.24,6+rnd()*4,.01,0,0)
   }
  })
 }
 boulevard()
 for(let spec of [
  [804,805,-.47,10,24,4,true],[775,523,-.47,9,17,3,true],
  [788,487,-.47,8,14,3,false],[954,450,-.47,24,25,6,true],[984,567,0,10,31,6,false],
  [1000,745,0,8,42,7,false],[938,894,.28,13,16,3,false],[896,916,.28,14,22,4,false],
  [837,883,-.47,5,32,5,false],[684,918,-.47,8,16,3,false],[989,398,0,8,34,6,false],
  [1041,844,0,25,7,3,false],[946,360,-.785,9,14,3,false]
 ])gardenIsland(...spec)
 driveways()
}

// The main deck follows D2, turns around D3, then runs past D4 to D9.
// The municipal greenway diagram establishes the southern extent. The
// radii and the two stair landings are estimates from the site imagery.
// The shorter connection turns into the forecourt facing D5. The junction
// is shared, including its exact end coordinates, with the continuous deck.
const walkLevel=9.32, throughWidth=7.5, branchWidth=5.2
const junction=point(790,446)
const westWalk=[
 point(918,331),point(893,345),point(813,425),junction,
 point(770,461),point(752,469),point(695,487),point(663,499),
 point(645,507),point(636,518),point(633,534),point(631,627),
 point(630,715),point(629,737),point(631,753),point(636,772),
 point(647,793),point(710,900)
]
const hallWalk=[junction,point(811,462),point(819,477)]
// Align each stair with its final span so the top tread meets the full
// deck cross-section without an open wedge below either handrail.
function stairFoot(stations,run){
 const [a,b]=stations.slice(-2)
 const dx=b[0]-a[0],dz=b[1]-a[1],k=run/Math.hypot(dx,dz)
 return [b[0]+k*dx,b[1]+k*dz]
}
const walks=[
 {stations:westWalk,foot:stairFoot(westWalk,22.69),width:throughWidth,stair:5.2,through:true},
 {stations:hallWalk,foot:stairFoot(hallWalk,21.46),width:branchWidth,stair:4.56,through:false}
]
function underWalk(x,z,clearance){
 for(const {stations,foot,width,stair} of walks){
  for(let j=0;j<stations.length;j++){
   const [u,v]=stations[j],[X,Z]=stations[j+1]||foot
   const dx=X-u,dz=Z-v
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
   if(Math.hypot(x-u-dx*t,z-v-dz*t)<clearance+(stations[j+1]?width:stair)/2)return true
  }
 }
 return false
}
function venueSign(){
 // The sign stands on the inner verge, ahead of the split, clear of the runners.
 span(westWalk[2],junction,L=>at(L/2-5.75,-2.8,PI/2,()=>{
  box(0,walkLevel+.002,0,.858,.019,.56,'7e828d')
  box(0,walkLevel+.021,0,.87,.088,.58,'dfdddb')
  box(0,walkLevel+.109,0,.748,.018,.133,'9ba5bc')
  box(0,walkLevel+.109,0,.73,2.12,.094,'283678')
  for(const s of [-1,1]){
   box(s*.361,walkLevel+.127,0,.012,2.11,.104,'34498a')
   for(const z of [-.178,.178])pole(s*.374,walkLevel+.109,z,.013,.009,'a9b3c0',6)
  }
  block(0,0,.87,.58,walkLevel+2.24,walkLevel,false)
  label(0,walkLevel+.127,.054,.718,2.098,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,w,h)
   g.addColorStop(0,'#3d4398');g.addColorStop(.24,'#18276b')
   g.addColorStop(.73,'#15135a');g.addColorStop(1,'#411a79')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<39;i++){
    c.fillStyle=['#4850a2','#4b3191','#a94f86'][i%3]
    c.fillRect(i*10,0,i%2?2:3,29+164*Math.pow(Math.abs(i/19-1),2))
   }
   text(c,'ICAIS 2026',w*.5,109,39,'#f7cf8d')
   text(c,'国际人工智能科学家大会',w*.5,151,17,'#e6e7ff')
   text(c,'INTERNATIONAL CONFERENCE ON AI SCIENTISTS',w*.5,194,11,'#b7bee5')
   for(let [y,cn,en,arrow] of [[313,'会场','Venue','↙'],[580,'餐厅','Dining Hall','→']]){
    text(c,cn,w*.776,y,31,'#ffffff')
    text(c,en,en==='Venue'?w*.744:w*.665,y+39,29,'#f1ebff','Arial',400)
    text(c,arrow,w*.786,y+91,63,'#ffffff')
   }
  },384,1114)
 }))
}
function highline(){
 section('D high line')
 for(const {stations,foot,width,stair,through} of walks){
  for(let i=1;i<stations.length;i++)bridge(stations[i-1],stations[i],width,walkLevel,true,through)
  stairs(foot,stations.at(-1),stair,0,walkLevel,true)
 }
 venueSign()
 // Covered pedestrian galleries from the glass hall to the two flanking wings.
 for(let [a,b,w] of [
  [[877,503],[899,546],27.8],[[846,715],[865,752],31.5],
  [[686,631],[686,665],8.2],[[701,763],[720,803],29],
  [[950,407],[1019,407],6.1],[[959,666],[1021,666],5.86],
  [[888,503],[1017,527],5.6],[[723,749],[824,750],5.8]
 ]){
  span(point(...a),point(...b),L=>{
   let h=w>20?17.15:4.32
   if(w<20)slab(0,h,0,L,w,'65808a','glass')
   for(let s of [-1,1]){
    box(0,h-.31,s*w*.5,L,.51,.23,ivory)
    if(w<20)for(let x=-L/2+3;x<L/2;x+=6.7){
     box(x,.01,s*(w/2-.21),.21,h,.21,'a8a39c')
    }
   }
   for(let x=-L/2;x<L/2;x+=1.65)box(x,h+.025,0,.15,.23,w,w>20?'c79d80':'aeb5b4')
   if(w<20)for(let z=-w/2;z<w/2;z+=3.1)box(0,h+.05,z,L,.13,.096,'afb5b4')
  })
 }
}
export function dzone(){
 landscape()
 pavilions()
 highline()
}
