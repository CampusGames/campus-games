import {DoubleSide,MeshBasicMaterial} from 'three'
import {at,span,section,box,plane,slab,face,pole,beam,path,block,label,text,canvas,mats,PI,tau} from './geometry.js'

// Photographic studies of 5301, the C7 assembly and the exhibition rooms.
// Seating counts, internal routes and placement of the C8 rooms are estimates.
// Draw every screen and exhibition board from scratch without event photos.
const indoor='C7-interior',wood='C7-oak',carpet='C7-carpet',led='C7-strip'
const black='252931',silver='a7abae',oak='edca9f',white='f6f5f3'
const third=9.32
let floor=0
const B=(x,y,z,w,h,d,c=white,k=indoor,ao=.78)=>box(x,floor+y,z,w,h,d,c,k,ao)
const stop=(x,z,w,d,h=1.15)=>block(x,z,w,d,floor+h,floor,false)
const panel=(x,y,z,w,h,k)=>plane(x,floor+y,z,w,h,'ffffff',k)
const tile=(x,z,w,d,c='e0d9d2',y=.021)=>slab(x,floor+y,z,w,d,c,indoor)
// The three ceiling fittings share an atlas. The horizontal face points
// down, so a recessed spot stays round when viewed directly from below.
export function ceilingUnit(x,y,z,w,d=w,unit=0){
 if(!mats.ceilingUnits)mats.ceilingUnits=new MeshBasicMaterial({alphaTest:.36,map:canvas(384,128,c=>{
  const disc=(x,r,color)=>{
   c.beginPath();c.arc(x,64,r,0,tau);c.fillStyle=color;c.fill()
  }
  disc(64,61,'#111417');disc(64,53,'#a09990');disc(64,47,'#585660')
  disc(64,39,'#fffff3');disc(64,27,'#ffffff')
  for(const [r,col] of [[62,'#bab7b2'],[59,'#252331'],[54,'#5b606a'],[42,'#262832'],[38,'#737780'],[27,'#22242e'],[23,'#848693'],[13,'#39383f']])disc(192,r,col)
  c.fillStyle='#868990';c.fillRect(258,3,124,122)
  c.fillStyle='#141924';c.fillRect(260,8,120,112)
  c.fillStyle='#4c505c'
  for(let i=1;i<9;i++)c.fillRect(260,7+i*12.5,120,3)
  for(const u of [301,339])c.fillRect(u,8,2,112)
 })})
 const a=unit/3,b=(unit+1)/3
 face([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],'ffffff','ceilingUnits',[a,0,b,0,b,1,a,1])
}
function zone(x,z,w,d,c='ddd8d3',rug=false){
 if(floor)path(x,z,w,d,floor)
 slab(x,floor+.016,z,w,d,c,rug===true?carpet:rug||indoor,2.1)
 B(x,4.008,z,w,.153,d,'edeef0')
}
function wall(x,z,w,d,c='f3f0ed',k=indoor){
 B(x,.006,z,w,4.081,d,c,k)
 B(x,.023,z,w+.014,.104,d+.014,'746c68')
 stop(x,z,w,d,4.1)
}
function sign(x,y,z,w,h,title){
 label(x,floor+y,z,w,h,(c,W,H)=>{
  c.fillStyle='#163353';c.fillRect(0,0,W,H)
  text(c,title,.5*W,.514*H,H*.56,'#ffffff',undefined,500,.935*W)
 },640,Math.round(640*h/w))
}
function screen(key,title,sub,w,h){
 mats[key]=new MeshBasicMaterial({map:canvas(w,h,(c,W,H)=>{
  if(H>W){
   if(key==='assemblyColumn'||key==='assemblyWall'){
    const g=c.createLinearGradient(0,0,W,H)
    g.addColorStop(0,'#04082b');g.addColorStop(.65,'#142070');g.addColorStop(1,'#05092c')
    c.fillStyle=g;c.fillRect(0,0,W,H)
    text(c,'北京中关村学院',W/2,54,21,'#ffffff')
    text(c,'Zhongguancun Academy',W/2,81,12,'#d9eaff')
    const t=title.replaceAll(' ','')
    for(let i=0;i<t.length;i++)text(c,t[i],W/2,H*(.17+.73*(i+.5)/t.length),46,'#f3f5ff')
    return
   }
   c.fillStyle='#141450';c.fillRect(0,0,W,H)
   for(let j=0;j<4;j++){
    const g=c.createLinearGradient(0,H*.56,W,H)
    g.addColorStop(0,'#307ed8');g.addColorStop(.52,'#7947e6');g.addColorStop(1,'#e03489')
    c.strokeStyle=g;c.lineWidth=58;c.beginPath()
    c.arc(W*(j%2?.88:.23),H*(j<2?.716:.939),W*.32,0,tau);c.stroke()
   }
   text(c,'北京中关村学院',W/2,54,24,'#ffffff')
   text(c,'ZHONGGUANCUN ACADEMY',W/2,84,11,'#c9ddf4')
   text(c,title,W/2,234,37,'#ffffff',undefined,600,W*.918)
   text(c,sub,W/2,287,21,'#ecf4ff')
   for(const [i,a] of [...'ZGCA'].entries()){
    c.save();c.translate(W*(i%2?.735:.29),H*(i<2?.695:.872));c.rotate(.22)
    text(c,a,0,0,148,['#20cdff','#4f9af8','#ff47a5','#fe9d6b'][i]);c.restore()
   }
   return
  }
  const g=c.createLinearGradient(0,H,W,0)
  ;['#10248f','#1087e7','#7348e2','#ff5ada','#ffad4c'].forEach((k,j)=>g.addColorStop(j/4,k))
  c.fillStyle=g;c.fillRect(0,0,W,H)
  for(let i=0;i<7;i++){
   c.beginPath()
   c.moveTo(W*(.57+i*.021),H)
   c.bezierCurveTo(.86*W,H*.58,.41*W,H*.57,W*.82,H*(-.21+i*.025))
   c.lineTo(W*(1.13-i*.027),H*.67);c.lineTo(W*.78,H*1.12)
   c.fillStyle=['#fff3','#e5aeff34','#33209b32'][i%3];c.fill()
  }
  for(let j=0;j<4;j++){
   c.beginPath();c.lineWidth=H*.153;c.strokeStyle=['#b2e3fb4a','#96faff45'][j%2]
   c.arc(.167*W,(j-1)*.43*H,H*.337,.1*PI,1.8*PI);c.stroke()
  }
  text(c,'北京中关村学院',W/2,H*.162,H*.079,'#f8faff')
  c.shadowColor='#26094199';c.shadowBlur=6;c.shadowOffsetY=3
  text(c,title,W*.5,H*.481,H*(key==='assemblyRelay'?.112:.217),'#ffffff',undefined,600,W*.82)
  text(c,sub,W*.5,H*.692,H*.078,'#ffffff',undefined,500,W*.621)
 })})
}
function pennant(){
 mats.pennant=new MeshBasicMaterial({alphaTest:.5,side:DoubleSide,map:canvas(6*192,245,(c,_,H)=>{
  const W=192
  for(let k=0;k<6;k++){
   c.save();c.translate(k*W,0)
   c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,H*.784)
   c.lineTo(W/2,H);c.lineTo(0,H*.784);c.fillStyle='#080d23';c.fill()
   const color=['#81bcf1','#e6b778','#8acbd0','#b8a4e7','#daddf2','#da7267'][k]
   c.translate(W/2,H*.395)
   c.strokeStyle=color;c.lineWidth=2
   for(const r of [43,51,58]){
    c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   }
   for(let j=0;j<k+3;j++){
    c.beginPath();c.arc(0,15,15,0,tau);c.stroke();c.rotate(tau/(k+3))
   }
   c.restore()
  }
 })})
}
// Bent plywood backs carry a coloured upholstery lip on the seat side.
// A shared row rail and paired end brackets avoid a box under every chair.
function seats(x,z,n,blue){
 const pitch=blue?.621:.649,w=n*pitch,color=blue?'1055ce':'405777'
 stop(x,z,w,.604)
 tile(x,z+.05,w+.14,.734,'656674',.023)
 B(x,.327,z,w-.146,.094,.093,black)
 if(!blue)for(const [y,d] of [[.453,.235],[.614,.272]])B(x,y,z+d,w-.008,.025,.028,'131821')
 for(let i=0;i<=n;i++){
  const u=x+(i-n/2)*pitch
  if(!blue||i%2===0||i===n){
   B(u,.043,blue?z:z+.089,blue?.051:.029,.582,blue?.066:.032,black)
   B(u,.022,z,blue?.072:.055,.037,.61,black)
  }
  if(blue)B(u,.179,z+.038,.081,.465,.418,'ab7847',wood)
  else{
   B(u,.594,z+.029,.05,.035,.416,'181b22')
   B(u,.354,z+.24,.026,.276,.029,black)
  }
  if(i===n)continue
  const v=u+pitch/2,r=pitch*.448,h=blue?1.076:.946
  B(v,.388,z,2*r,.106,.43,blue?color:'b9c0c9')
  const a=[v-r,floor+.279,z+.18],b=[v+r,floor+.279,z+.18]
  const c=[v+r-.018,floor+h,z+.331],d=[v-r+.018,floor+h,z+.331]
  const p=[a,b,c,d],q=p.map(([u,y,v])=>[u,y,v-(blue?.124:.073)])
  if(blue){
   // Upholstery folds over the upper edge of the bent wood shell.
   const lip=p.slice(2).map(([u,y,v])=>[u,y+.047,v-.008])
   face([d,c,lip[0],lip[1]],'125de0',indoor)
   for(let j=2;j<=3;j++)q[j][1]+=.043
   p[2]=lip[0];p[3]=lip[1]
  }
  face([a,b,c,d],blue?'d59552':'d6ac80',wood,undefined,null,[.57,.57,.99,.99])
  face([q[3],q[2],q[1],q[0]],color,indoor)
  for(const j of [1,2,3]){
   const k=(j+1)%4
   face([p[j],q[j],q[k],p[k]],color,indoor)
  }
 }
}
function lectern(x,z,y,blue){
 B(x,y,z,.89,1.12,.55,blue?'b48560':'edefef',blue?wood:indoor)
 B(x,y+1.12,z,1.034,.063,.619,blue?'9f6745':'53659a')
 B(x,y,z,.976,.082,.638,blue?'946c50':'adb3c3')
 for(const s of [-1,1]){
  beam([x+s*.29,floor+y+1.17,z+.116],[x+s*.22,floor+y+1.481,z-.094],.014,black,indoor)
  beam([x+s*.22,floor+y+1.481,z-.094],[x+s*.18,floor+y+1.497,z-.181],.023,black,indoor)
 }
 stop(x,z,1,.62,1.96)
}
function stage(big){
 const z=big?-9.84:-10.99,w=big?9.48:6.45,h=big?.434:.305
 B(0,0,z+1.173,w*2,h,2.349,big?'827b75':'c08b5f',wood)
 path(0,z+1.175,w*2,2.35,third+h)
 B(0,h,z+1.177,w*2,.018,2.371,big?'a19a99':'e1b788',wood)
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const x=s*(w+.45-.312*i),y=h*(i+1)/3
   B(x,0,z+1.203,.325,y,2.295,'b2a69a')
   path(x,z+1.203,.321,2.295,third+y)
  }
  const x=(big?11.36:9.134)*s
  B(x,.038,z,.106+1.78,2.82,.264,'74593e')
  B(x,.039,z+.118,1.674,2.688,.08,'c39b77',wood)
  B(x,.039,z+.168,.022,2.678,.014,'675746')
  for(const t of [-.077,.077])B(x+t,.824,z+.228,.031,1.04,.071,silver)
  B(x,2.928,z+.161,.42,.142,.089,'16815a',led)
  for(const t of [-1,1])beam([x+s*1.374+t*.221,floor+3.375,z+.417],[x+s*1.374,floor+4.008,z+.417],.01,silver,indoor)
  B(x+s*1.374,2.486,z+.411,.467,.918,.424,black)
  B(x+s*1.374,2.53,z+.631,.389,.831,.034,'121821')
 }
 const W=big?14.31:11.84,H=big?2.836:2.931
 B(0,h+.144,z+.12,W+.167,H+.159,.281,'202128')
 panel(0,h+.221,z+.267,W,H,big?'assembly':'convocation')
 lectern(big?-6.71:-5.19,z+1.571,h+.022,!big)
 if(big){
  B(0,.022,z+2.511,5.127,.441,.351,'565055')
  label(0,third+.058,z+2.695,4.739,.382,(c,W,H)=>{
   text(c,'北 京 中 关 村 学 院',W/2,H*.326,H*.54,'#ffffff')
   text(c,'Zhongguancun Academy',W/2,H*.778,H*.27,'#ffffff')
  },1024,84)
  for(const s of [-1,1])for(const j of [0,1]){
   const x=s*(8.027+j*1.552)
   B(x,.031,z+.254,1.521,3.878,.11,white)
   const title=['爱国','集体科研','实践','强健修身'][j+(s>0?2:0)]
   label(x,.217+third,z+.317,1.358,3.524,(c,W,H)=>{
    text(c,j?'星海共赴':'2026',W*.5,H*.09,W*.117,'#1a2956')
    text(c,j?'无界启航':'新生开学典礼',W*.5,H*.15,W*.117,'#1a2956')
    for(let i=0;i<title.length;i++){
     const x=j?(i<2?.288:.712):.5
     text(c,title[i],W*x,H*(.34+.135*i),W*.29,'#172453')
    }
   },192,494)
  }
 }
}
function lamp(x,z,w){
 B(x,3.362,z,w,.088,.126,'41424a')
 B(x,3.337,z,w-.01,.031,.106,'fffcf4',led)
 for(const s of [-1,1])B(x+s*(w/2-.316),3.426,z,.014,.589,.014,'515457')
}
function hall5301(){
 zone(0,0,24.06,22.4,'a4a2aa',true)
 wall(0,-11.17,24.13,.23,oak,wood)
 for(let i=-10;i<=10;i++)B(i*1.131,.114,-11.044,.023,3.889,.032,'a68367')
 for(const side of [-1,1]){
  wall(side*12,0,.194,22.4,'cfac85',wood)
  for(let i=-9;i<=9;i++)B(side*11.89,.05,i*1.138,.039,3.921,.015,'a07a5b')
  wall(side*10.602,11.2,2.796,.199,oak,wood)
  B(side*8,2.776,11.2,2.436,1.242,.201,oak,wood)
  B(side*8,2.731,11.2,2.489,.098,.268,'815f49')
  for(const t of [-1,1]){
   B(side*8+t*1.18,.026,11.2,.126,2.792,.268,'815f49')
   B(side*8+t*1.122,.026,11.779,.08,2.72,1.172,'c19671',wood)
   B(side*8+t*1.122,.036,12.354,.089,2.701,.034,'91694a')
   for(const s of [-1,1]){
    B(side*8+t*1.122+s*.093,.826,12.197,.029,.904,.032,'645344')
    for(const y of [.89,1.651])B(side*8+t*1.122+s*.064,y,12.197,.066,.019,.025,silver)
   }
   stop(side*8+t*1.122,11.779,.08,1.172,2.72)
  }
  sign(side*8,2.943,11.31,2.72,.432,'5301   第二报告厅')
  for(let j=0;j<13;j++){
   const z=-6.88+1.174*j
   seats(side*2.94,z,7,true)
   seats(side*8.87,z,6,true)
  }
  const u=side*5.769
  B(u,.018,-.96,1.087,4.011,1.087,'c0926d',wood)
  stop(u,-.96,1.144,1.144,4.01)
  for(const a of [0,side*PI/2]){
   at(u,-.96,a,()=>{
    B(0,.076,.556,1.112,3.821,.061,'1d2452')
    panel(0,.114,.591,1.064,3.739,'education')
   })
  }
 }
 wall(0,11.2,13.593,.199,oak,wood)
 for(const z of [-8.11,-5.29,-2.48,.34,3.16,5.98,8.8]){
  B(0,3.813,z,23.88,.206,.864,'d6e4ee')
  B(0,3.793,z,23.86,.026,.084,'fbfdff',led)
  B(0,3.957,z+.662,23.88,.062,.258,black)
  for(let i=-5;i<=5;i++){
   ceilingUnit(i*2.018,third+3.951,z+.668,.14)
   if(i%2===0)ceilingUnit(i*2.018+.899,third+3.951,z+.668,.71,.217,2)
  }
 }
 B(0,3.612,-6.526,13.3,.058,.093,'1f2330')
 for(const x of [-6.4,0,6.4])B(x,3.66,-6.526,.034,.354,.034,silver)
 B(0,3.699,-5.541,2.65,.204,.29,'313841')
 for(const x of [-6,-3.6,-1.2,1.2,3.6,6]){
  B(x,3.432,-6.526,.176,.194,.146,black)
  B(x,3.226,-6.481,.313,.262,.475,'20242d')
  B(x,3.207,-6.213,.254,.176,.09,'393e4d')
  for(const s of [-1,1])B(x+s*.167,3.292,-6.529,.036,.291,.071,'151a29')
 }
 stage(false)
}
function foyer(){
 // The splayed bay turns from the timber apron into the long lobby.
 at(51,-59.5,-Math.atan(.5),()=>{
  zone(5.551,16.506,8.092,4.902)
  zone(2.79,21.266,2.572,4.622)
  wall(1.49,18.31,.116,8.476)
  wall(9.61,16.496,.151,4.931)
  wall(6.834,18.94,5.537,.162,oak,wood)
  wall(4.07,21.287,.123,4.777)
  at(7.24,18.836,PI,()=>sign(0,1.53,0,3.457,.505,'5301   第二报告厅  →'))
  lamp(5.639,16.57,7.199)
  at(2.801,21.221,PI/2,()=>lamp(0,0,3.8))
 })
 at(12,0,-.128,()=>{
  zone(54.347,-18.423,7.493,29.654,'d9d7d0')
  wall(58.109,-18.367,.162,29.807)
  wall(54.373,-3.529,7.543,.158)
  wall(50.6,-31.123,.174,4.343)
  wall(50.6,-4.65,.17,1.18)
  wall(52.84,-33.253,4.653,.127)
  for(let j=0;j<15;j++){
   const z=-32.211+1.949*j
   tile(54.355,z,7.278,.017,'afa79a')
   B(58.017,.117,z,.04,3.886,.024,'c6b9b0')
   if(j%2===0)lamp(54.392,z,6.736)
  }
  at(39.4,-17,-PI/2,hall5301)
 })
}
function assembly(){
 // Auditorium local z=0 is the middle of C7's rectangular upper bay.
 zone(0,0,34,19.99,'b7b4b4',true)
 wall(0,-10.014,34,.162,'dabea4',wood)
 wall(0,10.018,34,.165)
 wall(-17,0,.16,20.08)
 wall(17,-5,.16,10.11)
 wall(17,6.41,.16,7.21)
 B(17,2.871,1.422,.16,1.181,2.91)
 B(17,2.789,1.427,.247,.097,2.91,'ae947e')
 for(const z of [.082,2.786])B(17,.023,z,.247,2.78,.086,'ac9079')
 for(let i=0;i<17;i++){
  const z=-9.339+1.163*i
  B(0,3.944,z,33.821,.083,.393,black)
  for(let j=-7;j<=7;j++){
   const x=j*2.172
   if(i%3===0&&Math.abs(j)%4===2)ceilingUnit(x,third+3.938,z,.793,.327,2)
   else if(i%2===0&&j%2===0)ceilingUnit(x,third+3.938,z,.282,.282,1)
   else ceilingUnit(x,third+3.938,z,.163)
  }
  if([3,6,8].includes(i)){
   for(let j=-9;j<=9;j++){
    const x=(j+(i===6?.5:0))*1.646,u=((j+i*3+11)%6)/6
    B(x,3.897,z+.082,.683,.027,.029,'a4a8b2')
    plane(x,third+3.189,z+.082,.656,.715,'ffffff','pennant',[u,0,u+1/6,0,u+1/6,1,u,1])
   }
  }
 }
 for(const s of [-1,1]){
  at(10.758*s,9.887,PI,()=>{
   B(0,0,0,2.013,2.827,.137,'b3a797')
   for(const t of [-1,1]){
    B(t*.479,.035,.069,.936,2.695,.057,'c6bcae',wood)
    B(t*.078,.988,.131,.036,.581,.057,'a5a6a7')
   }
   B(0,2.982,.032,.44,.151,.08,'407c60',led)
  })
  for(let j=0;j<5;j++){
   const x=s*(1.114+1.547*j)
   B(x,.182,-5.782,1.098,.295,.832)
   B(x,.026,-5.782,.941,.162,.766,'5d6063')
   B(x,.416,-5.43,1.08,.554,.184)
   for(const t of [-1,1])B(x+t*.474,.385,-5.791,.161,.346,.749)
   stop(x,-5.78,1.114,.84)
   if(j<4){
    B(x+s*.78,.034,-5.865,.412,.375,.61)
    tile(x+s*.78,-5.798,.22,.291,'5945a1',.414)
   }
  }
  for(let row=0;row<10;row++){
   const z=-4.209+row*1.106+(row>4?1.176:0)
   seats(s*4.171,z,9,false)
   seats(s*11.305,z,8,false)
  }
  for(const z of [-4.41,4.84]){
   const x=s*8.089
   B(x,.035,z,1.052,3.989,1.084,'e6e5e4')
   stop(x,z,1.083,1.108,4.1)
   B(x,.467,z+.55,.906,2.972,.044,'111638')
   panel(x,.488,z+.581,.886,2.931,'assemblyColumn')
   if(z>0){
    const u=x-s*1.865
    for(const t of [-1,1])B(u+t*.72,3.719,z,.021,.298,.021,black)
    B(u,2.581,z,2.074,1.187,.118,black)
    panel(u,2.628,z+.068,1.995,1.093,'assemblyRelay')
   }
  }
  for(let i=-6;i<=6;i++){
   if(s===1&&(i===1||i===0))continue
   B(s*16.907,.135,i*1.428,.034,3.869,.013,'b3aea9')
  }
  for(const z of [-6.44,-2.126,5.23,8.136])at(s*16.834,z,s*PI/2,()=>{
   B(0,.39,0,1.04,2.875,.038,'20233e')
   panel(0,.421,.029,.993,2.81,'assemblyWall')
  })
  for(const z of [-4.31,3.578])B(s*16.731,2.711,z,.372,.568,.365,'1e232e')
 }
 stage(true)
}
function switchback(){
 // Two straight flights with a common landing. The slab cut-out in
 // courtWings uses the same limits. Avoid placing a 3F path over the well.
 const z=-9.709
 floor=0
 zone(24.608,z,7.827,3.218)
 wall(24.611,-11.3,7.84,.116)
 wall(28.501,z,.125,3.251)
 wall(21.243,-8.045,1.319,.121)
 wall(26.848,-8.071,3.339,.112)
 at(20.474,-9.963,PI/2,()=>{
  B(0,2.79,0,2.172,1.398,.224,'e5e5e1')
  B(0,2.714,0,2.194,.087,.247,'a6abae')
  sign(.207,2.908,.126,1.571,.316,'3F   大报告厅  ↗')
 })
 for(const x of [21.88,28.541]){
  B(x,0,-1.713,.132,13.39,12.885,'f5f4ef')
  stop(x,-1.713,.132,12.885,13.39)
  for(let i=0;i<12;i++)B(x,0,-7.826+i*1.09,.143,13.27,.017,'bcb7af')
 }
 B(25.219,0,4.69,6.687,13.314,.142,'dfdbd4')
 stop(25.219,4.69,6.687,.142,13.32)
 B(25.215,0,-2.829,.209,10.593,10.754,'eeece9')
 stop(25.215,-2.829,.209,10.754,10.611)
 B(25.229,4.432,3.648,6.608,.218,2.097,'d9d4ce')
 B(25.229,13.317,-1.717,6.608,.196,12.764)
 path(25.229,3.648,6.608,2.097,4.65)
 for(const [x,a,b,h,H] of [[23.578,-8.1,2.6,0,4.65],[26.854,2.6,-8.1,4.65,third]]){
  span([x,a],[x,b],w=>{
   path(0,0,w,3.207,h,H)
   const d=w/31
   for(let i=0;i<31;i++){
    const y=h+(H-h)*(i+1)/31,u=-w/2+d*(i+.5)
    B(u,y-.382,0,d,.382,3.176,'c6c0ba')
    B(u-d*.388,y,.0,.019,.005,3.155,'786c5f')
   }
   for(const s of [-1,1]){
    const v=s*1.421
    beam([-w/2,h+.94,v],[w/2,H+.94,v],.031,'9a674c',indoor)
    for(let i=0;i<=9;i++)B(w*(i/9-.5),h+.121+(H-h)*i/9,v,.031,.827,.031,silver)
   }
   for(const u of [-3.91,-.25,3.41]){
    const y=h+5.516+.434*u
    B(u,y,0,.146,.053,3.152,'fff4db',led)
    B(u,y+.053,0,.157,.079,3.215,'696f76')
   }
  })
 }
 at(23.64,4.605,PI,()=>sign(0,5.983,0,2.68,.424,'3F   大报告厅   ←'))
 at(26.85,-11.205,0,()=>sign(0,10.753,0,2.774,.417,'←   3F   大报告厅'))
 floor=third
 zone(22.774,z,11.459,3.221)
 wall(22.746,-11.31,11.5,.133)
 wall(28.486,z,.125,3.254)
 wall(19.489,-8.112,4.994,.148)
 B(23.568,.015,-8.102,3.191,1.113,.131,'c2c0bb')
 B(23.568,1.128,-8.102,3.205,.087,.152,'926646')
 stop(23.568,-8.102,3.191,.131)
 lamp(23.488,z,8.911)
 at(17.108,-9.418,-PI/2,()=>sign(0,3.001,0,2.45,.452,'3F   大报告厅'))
 at(0,-10.821,0,assembly)
}

// Curved translucent screens and recessed concentric light tracks. The
// segment centres stay on an arc even when the sofa's radius is changed.
function arc(r,a,b,n,fn){
 const da=(b-a)/n,width=2*r*Math.abs(Math.sin(da/2))
 for(let i=0;i<n;i++){
  at(0,0,-a-(i+.5)*da,()=>at(0,r*Math.cos(da/2),0,()=>fn(width,i)))
 }
}
function easel(x,z,a,title){
 at(x,z,a,()=>{
  for(const s of [-1,1])beam([s*.382,.03,0],[s*.24,1.565,-.127],.024,oak,wood)
  beam([0,.024,-.411],[0,1.914,-.038],.029,oak,wood)
  B(0,.495,-.019,.816,.038,.122,'cd9764',wood)
  B(0,.532,0,.752,1.072,.032,'4e34a8')
  const key='eventBoard'+title
  mats[key]=new MeshBasicMaterial({map:canvas(314,456,(c,W,H)=>{
   const g=c.createLinearGradient(0,H,W,0)
   g.addColorStop(0,'#1922c7');g.addColorStop(.55,'#7526cb');g.addColorStop(1,'#141694')
   c.fillStyle=g;c.fillRect(0,0,W,H)
   for(let i=0;i<=6;i++){
    c.beginPath();c.arc(.9*W,.26*H,(i+.5)*W*.126,0,tau)
    c.fillStyle='#ff82cf17';c.fill()
   }
   text(c,'北京中关村学院',W*.5,H*.072,15,'#fff')
   text(c,'2026 迎新交流晚会',W*.5,H*.297,24,'#fff')
   text(c,title,W*.5,H*.527,38,'#fff',undefined,600,W*.89)
   text(c,'ZHONGGUANCUN ACADEMY',W*.5,H*.902,10,'#fff')
  })})
  panel(0,.54,.02,.736,1.054,key)
  stop(0,-.086,.76,.56,1.614)
 })
}
function lounge(){
 // Warm, low-gloss panels pick up the concealed cove light.
 mats.cove=mats[indoor].clone()
 mats.cove.onBeforeCompile=mats[indoor].onBeforeCompile
 mats.cove.map=canvas(128,512,(c,W,H)=>{
  const g=c.createLinearGradient(0,H,0,0)
  for(const [k,col] of [[0,'#d8cfcb'],[.4,'#f1e8e2'],[.8,'#ead9c9'],[1,'#fff3cf']])g.addColorStop(k,col)
  c.fillStyle=g;c.fillRect(0,0,W,H)
 })
 mats.loungeGlass=new MeshBasicMaterial({side:DoubleSide,depthWrite:false,transparent:true,opacity:.71,map:canvas(32,256,(c,W,H)=>{
  const g=c.createLinearGradient(0,0,0,H)
  for(const [k,col] of [[0,'#a6a0a9'],[.16,'#dfd9df'],[.49,'#bab3ba'],[1,'#e7ddd6']])g.addColorStop(k,col)
  c.fillStyle=g;c.fillRect(0,0,W,H)
 })})
 for(let i=-3;i<=3;i++){
  B(i*1.412,.094,-5.021,1.403,3.761,.122,'ffffff','cove')
  B(i*1.412,.056,-4.945,1.412,.073,.047,'847469')
  if(i<3)B((i+.5)*1.412,.094,-4.965,.011,3.761,.014,'b3a6a0')
 }
 B(0,3.861,-4.849,9.85,.065,.095,'ffdfb0',led)
 B(0,3.919,-4.899,9.869,.087,.223)
 for(const s of [-1,1]){
  arc(3.482,s*.591,s*1.874,13,w=>{
   panel(0,.031,0,w,3.814,'loungeGlass')
   for(const y of [.023,3.815])B(0,y,0,w+.018,.045,.047,black)
   stop(0,0,w,.034,3.838)
  })
  for(const a of [.591,1.874])at(0,0,-s*a,()=>B(0,.016,3.482,.067,3.852,.068,black))
 }
 for(const r of [1.436,2.378,3.424])arc(r,0,tau,36,(w,i)=>{
  B(0,3.921,0,w+.015,.091,.178,black)
  if(i%3===1)ceilingUnit(0,3.915,0,.134)
 })
 arc(2.305,.833,3.867,15,(w,i)=>{
  const c=i%5?'eee4d5':'e7dfd6'
  B(0,.134,0,w+.079,.287,.931,c)
  B(0,.417,0,w+.081,.064,.932,'f5eddf')
  B(0,.439,.343,w+.081,.563,.207,c)
  B(0,.021,.171,.085,.129,.073,'be9365',wood)
  stop(0,0,w,.886,1.04)
  if(i%4===0)B(0,.469,.126,.454,.414,.176,i%8?'b0aaa0':'195f67')
 })
 pole(.69,.02,-.433,.772,.009,'aaa198',24,.772,indoor)
 for(let i=0;i<3;i++)at(.69,-.433,tau*i/3,()=>B(0,.03,.156,.181,.37,.346,'332f31'))
 pole(.69,.396,-.433,.606,.054,'f6f4ef',32,.618,indoor)
 B(.775,.457,-.498,.227,.267,.078)
 B(.793,.449,-.501,.281,.046,.109,'c1b8b2')
 for(const u of [.331,.489])pole(u,.45,-.369,.063,.123,'f2eeeb',10,.079,indoor)
 stop(.69,-.433,1.07,.992)
 for(const i of [-1,1])at(-1.941,i*.594,-1.58-.28*i,()=>{
  const c=i===1?'b76948':'5a4842'
  B(0,.047,0,.881,.463,.861,c)
  B(0,.429,.351,.881,.463,.161,c)
  for(const s of [-1,1])B(s*.38,.401,0,.144,.261,.835,c)
  stop(0,0,.913,.904)
 })
 easel(-1.135,2.22,.154,'院长有约')
}
// Eight illustrated subjects in a single atlas. No names or project data.
function posters(){
 const subjects=['机器视觉','多模态学习','智能机器人','自然语言处理','科学智能','图神经网络','强化学习','语音合成']
 const colors=['#07599a','#007e8e','#926d36','#32327e','#be4232','#443689','#2961ac','#168f95']
 mats.exhibits=new MeshBasicMaterial({map:canvas(1536,1536,(c)=>{
  c.fillStyle='#f7f7f4';c.fillRect(0,0,1536,1536)
  for(let j=0;j<8;j++){
   const col=j===3?'#9ad9ff':colors[j]
   c.save();c.translate(j%4*384,Math.floor(j/4)*768)
   c.fillStyle=['#ffffff','#fff9de','#edf7ff','#182338','#ffffff','#fffdf6','#eaf4ff','#ffffff'][j]
   c.fillRect(0,0,384,768)
   c.fillStyle=colors[j];c.fillRect(4,4,376,83)
   text(c,subjects[j],192,44,31,'#ffffff')
   text(c,'北 京 中 关 村 学 院',192,115,16,col)
   for(let l=0;l<4;l++){
    const y=146+l*144
    c.fillStyle=col;c.fillRect(14,y,356,14)
    for(let i=0;i<9;i++){
     c.fillStyle=i%4?'#a2aab7':col
     c.fillRect(18,y+26+i*11,151+18*Math.sin(i+j*3+l),4)
    }
    c.lineWidth=2
    for(let k=0;k<10;k++){
     const x=211+15*k
     c.fillStyle=colors[(j+k+l)%8]
     if((l+j)%2)c.fillRect(x,y+55+28*Math.sin(k*.872+j),10,68-28*Math.sin(k*.872+j))
     else{
      c.strokeStyle=col
      c.beginPath();c.moveTo(282,y+78);c.lineTo(x,y+77+42*Math.sin(k*3.91));c.stroke()
      c.beginPath();c.arc(x,y+77+42*Math.sin(k*3.91),9,0,tau);c.fill()
     }
    }
   }
   text(c,'ZHONGGUANCUN ACADEMY',192,741,14,col)
   c.restore()
  }
 })})
 let j=0
 for(const [x,z,a,n] of [[-11.02,-23.598,-.036,17],[-13.76,-17.09,.187,13],[-9.24,-10.536,PI-.083,12],[-2.69,-18.681,1.15,4]]){
  at(x,z,a,()=>{
   const pitch=1.162
   stop(0,0,n*pitch,.439,2.207)
   for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*pitch,k=(j++*3)%8,offset=(k%4)/4+.001,v=k<4?.501:.001
    const uv=[offset,v,offset+.248,v,offset+.248,v+.498,offset,v+.498]
    for(const t of [0,PI])at(u,0,t,()=>plane(0,.103,.013,1.091,2.14,white,'exhibits',uv))
    for(const y of [.061,2.243])B(u,y,0,1.119,.048,.061,silver)
    for(const s of [-1,1]){
     B(u+s*.553,.026,0,.022,2.258,.044,'acb6c1')
     B(u+s*.516,.024,0,.075,.047,.424,'2866a3')
    }
    tile(u,0,1.15,.224,'c8c1bd')
   }
  })
 }
 easel(-5.514,-11.869,-.787,'科研项目区')
}
function receptionStage(foliage){
 // The buffet is to the right of the audience. Keep a crossing aisle
 // from the exhibition doorway all the way to the refreshment table.
 mats.welcomeEvent=new MeshBasicMaterial({map:canvas(1536,360,(c,W,H)=>{
  const g=c.createLinearGradient(0,0,0,H)
  ;['#25a2fe','#bfdcff','#ff9164','#fff1df'].forEach((col,i)=>g.addColorStop(i/3,col))
  c.fillStyle=g;c.fillRect(0,0,W,H)
  const glow=c.createRadialGradient(W*.51,H*.3,0,W*.51,H*.3,350)
  glow.addColorStop(0,'#ffe989');glow.addColorStop(.53,'#ff8c31');glow.addColorStop(1,'#ff909100')
  c.fillStyle=glow;c.fillRect(0,0,W,H)
  c.shadowColor='#814023bb';c.shadowBlur=7;c.shadowOffsetY=3
  text(c,'金秋共拓  无界之夜',W/2,146,37,'#fff7e4')
  text(c,'迎新晚会暨师生见面交流会',W/2,225,51,'#fffdfa')
 })})
 const h=.428
 B(0,.016,-10.343,15.124,h-.016,2.427,'776e69')
 B(0,h,-10.343,15.148,.019,2.443,'c6b2a7',wood)
 path(0,-10.343,15.15,2.445,h+.019)
 B(0,.544,-11.49,13.346,3.092,.163,black)
 panel(0,.601,-11.397,13.228,2.978,'welcomeEvent')
 lectern(-5.171,-9.689,h+.02,false)
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const x=s*(7.714+.301*i),y=(2-i)*.149
   B(x,.012,-10.399,.303,y-.012,2.271,'87766e')
   path(x,-10.399,.303,2.271,y)
  }
  foliage(s*7.022,-10.818,h+.011)
  const x=s*6.285
  B(x,.032,2.25,1.231,3.996,1.071,'eae6e1')
  stop(x,2.25,1.231,1.071,4)
  for(let i=0;i<4;i++){
   const u=s*(1.109+i*1.599)
   B(u,.042,-7.717,.923,.394,.777,'fbfaf8')
   B(u,.401,-7.408,.941,.472,.181,'f6f3f0')
   for(const t of [-1,1])B(u+.479*t,.133,-7.711,.131,.516,.792,'f9f7f3')
   stop(u,-7.717,1.101,.811)
  }
 }
 // Keyboard and monitor at stage right.
 const x=4.911
 B(x,1.178,-9.721,1.555,.108,.422,'161622')
 B(x,1.261,-9.583,1.376,.045,.152,'f7f6ef')
 for(let i=0;i<34;i++)if(i%7!==2&&i%7!==6)B(x+(i-16.5)*.039,1.304,-9.617,.018,.024,.089,'141623')
 for(const s of [-1,1])beam([x+s*.53,.447,-9.699],[x-s*.319,1.191,-9.699],.034,black,indoor)
 stop(x,-9.721,1.55,.43,1.3)
 B(x-1.115,h+.02,-9.658,.391,.647,.416,'252431')
 stop(x-1.115,-9.658,.391,.416)
 for(const s of [-1,1])B(s*.786,3.85,2.25,.021,.167,.021,black)
 B(0,2.553,2.25,2.338,1.347,.129,black)
 plane(0,2.591,2.327,2.254,1.269,white,'welcomeEvent',[.261,0,.739,0,.739,1,.261,1])
}
function meetup(foliage){
 // Portable folding chairs, slatted tables and the buffet seen at a
 // welcome event. This display illustrates a temporary arrangement.
 zone(0,0,23.46,19.93,'ada6a6',true)
 wall(0,-10,23.55,.196)
 wall(11.772,0,.16,20.121)
 wall(-11.772,0,.16,20.121,'dabc9e',wood)
 for(const s of [-1,1])wall(s*6.843,10,9.824,.172)
 at(0,.62,-PI/2,()=>{
  receptionStage(foliage)
  for(const s of [-1,1]){
   const rows=[-6.12,-4.992,-3.41,-2.295,-1.184,1.223,2.39,4.175,5.289,6.403,7.517,8.631]
   for(const [j,z] of rows.entries()){
    for(let k=0;k<7;k++){
     if(k>4&&j===6)continue
     at(s*(1.235+k*.87),z,.136*Math.sin(k+7*j)*s,()=>{
      stop(0,0,.784,.779)
      const cloth=(k+j)%3?'d8a17f':'e1b495'
      B(0,.382,0,.632,.071,.462,cloth)
      B(0,.504,.253,.634,.369,.051,cloth)
      for(const t of [-.327,.327]){
       beam([t,.036,.272],[t,.552,-.214],.022,'75513b',indoor)
       beam([t,.036,-.25],[t,.896,.266],.021,'795138',indoor)
       beam([t,.036,.272],[t,.036,-.25],.016,'80543d',indoor)
       beam([t,.877,.262],[0,.912,.279],.014,'a8754d',indoor)
       B(t,.554,.012,.073,.046,.548,'b78255',wood)
      }
      tile(0,0,.773,.586,'776b64')
     })
    }
    if(j===2||j===7)for(const x of [s*2.539,s*5.128]){
     stop(x,z-.785,1.35,.731)
     for(let i=-4;i<=4;i++)B(x,.491,z-.785+i*.078,1.331,.039,.072,'dcaa72',wood)
     for(const t of [-.57,.57])for(const a of [-1,1])beam([x+t,.025,z-.785+a*.283],[x+t,.492,z-.785-a*.273],.026,'765848',indoor)
    }
   }
  }
 })
 B(0,2.805,10,3.921,1.205,.155)
 B(0,2.737,10.036,3.962,.083,.367,'a89783')
 for(const s of [-1,1])B(s*1.862,.026,10.036,.119,2.711,.367,'a89783')
 sign(0,2.986,10.092,2.236,.364,'迎新交流晚会')
 for(let i=0;i<19;i++){
  const x=-11.106+i*1.234
  B(x,3.951,0,.417,.089,19.758,'252229')
  for(let j=-4;j<=4;j++){
   if(j===0&&i===11)continue
   if(i%4===1&&Math.abs(j)===2)ceilingUnit(x,3.945,j*2.128,.324,.724,2)
   else if((i+j)%3===0)ceilingUnit(x,3.945,j*2.128,.278,.278,1)
   else ceilingUnit(x,3.945,j*2.128,.155)
  }
 }
 B(0,.072,-8.43,19.403,.918,1.261,'ede1e2')
 stop(0,-8.43,19.423,1.295)
 for(let i=-15;i<=15;i++){
  const x=i*.606
  B(x,.064,-7.798,.025,.914,.027,'d6c9c5')
  if(i===-3||i===-2)B(x,.051,-7.779,.604,.952,.027,i===-3?'f8b347':'8ba5dc')
  if(i%5===0){
   const c=i%3?'f29d38':'c85536'
   pole(x,.997,-8.387,.19,.392,c,10,.182,indoor)
   for(const y of [.997,1.384])pole(x,y,-8.387,.197,.044,silver,10,.212,indoor)
   B(x,1.33,-8.182,.044,.047,.154,black)
  }else{
   const rise=.076+.041*((i*i+3*i+10)%7)
   B(x,.991,-8.311,.53,rise,.419,i%2?'2b55b9':'dc7129')
   for(let j=0;j<5;j++)pole(x-.197+j*.098,.991+rise,-8.241,.043,.106,i%2?'f9ede5':'ffcf75',6,.05,indoor)
  }
 }
 const banners=[
  ['理想不会自己发光','但你可以'],['学习永不404'],['从这里','开启无限可能'],
  ['未来的公式','由你定义变量'],['科技启航梦想开机']
 ]
 banners.forEach((columns,i)=>{
  const x=1.59+i*1.841,h=[2.28,2.13,2.44,1.99,2.37][i],y=3.98-h
  B(x,y,-8.664,1.361,h,.052,white)
  label(x,y+.065,-8.624,1.204,h-.155,(c,W,H)=>{
   columns.forEach((t,j)=>{
    const u=columns.length===1?.5:j?.327:.673
    for(let k=0;k<t.length;k++)text(c,t[k],W*u,H*(k+1)/(t.length+1),44,'#165878')
   })
  },240,Math.round(200*(h-.155)))
 })
}
function exhibition(foliage){
 floor=0
 let seed=3375123
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 mats.terrazzo=mats[indoor].clone()
 mats.terrazzo.onBeforeCompile=mats[indoor].onBeforeCompile
 mats.terrazzo.map=canvas(512,512,(c,W,H)=>{
  c.fillStyle='#f7f5f4';c.fillRect(0,0,W,H)
  for(let i=0;i<16512;i++){
   const a=rng()*W,b=rng()*H,r=.325+rng()**4*2.1
   c.fillStyle=['#9b857f88','#ad9f8da1','#ffffff','#cbc0b8bb'][i%4]
   c.fillRect(a,b,r,r*.812)
  }
 },true)
 zone(-5.973,-12.743,33.884,24.742,'eeeae4','terrazzo')
 wall(-22.907,-20.017,.196,10.203)
 wall(-22.907,-5.719,.196,10.844)
 wall(-5.976,-25.163,33.912,.184,'e6d3bc',wood)
 wall(10.961,-12.765,.191,24.877,'f4f1ec')
 wall(-12.571,-.372,20.818,.141)
 wall(6.551,-.372,8.818,.141)
 tile(0,-.235,4.292,.454,'6e6a68')
 for(let x=-22;x<10;x+=1.42)B(x,.029,-25.056,.027,3.961,.058,'b8a38c')
 for(let i=0;i<11;i++){
  const x=-21.57+i*3.11,d=i<8?24.594:13.162,z=i<8?-12.712:-18.445
  B(x,3.954,z,.228,.062,d,black)
  for(let j=0;j<d/1.91;j++)ceilingUnit(x,3.945,z-d/2+.874+1.81*j,.138)
 }
 for(let i=0;i<14;i++)tile(-5.957,-1.456-i*1.733,33.713,.012,'cbc4bc')
 for(let x=-21;x<11;x+=1.733)tile(x,-12.761,.011,24.488,'d1c8bf',.022)
 at(5.74,-7,PI/2,lounge)
 posters()
 at(-33.014,-12.941,-PI/2,()=>{
  meetup(foliage)
  for(const s of [-1,1])foliage(s*10.392,-8.09)
 })
}
export function academy(foliage){
 section('C5 · 5301')
 floor=third
 screen('convocation','新生入学教育','星海共赴  无界启航',1536,384)
 screen('education','新生入学教育','星海共赴  无界启航',288,864)
 foyer()
 section('C7 · assembly')
 screen('assembly','2026 新生开学典礼','2026 OPENING CEREMONY',1536,336)
 screen('assemblyColumn','2026 新生开学典礼','',288,864)
 screen('assemblyWall','星海共赴 无界启航','',288,864)
 screen('assemblyRelay','2026 新生开学典礼','2026 OPENING CEREMONY',768,432)
 pennant()
 at(8,-84,-.09,switchback)
 section('C8 · exhibition')
 at(-36.05,-72.3,-Math.atan2(4.2,24.1),()=>exhibition(foliage))
}
