import {at,block,box,face,label,plane,slab,tau,text} from './geometry.js'

// 10 Design's opening-day view of the east entrance. The two shopfronts
// have different cornice heights. Only the shallow display bays are visible.
const silver='c3c2b9',mullion='30383d',warm='ffe3a2',amber='fbb810'
const back=-2.58

function doors(x,z,w,pairs){
 const d=w/pairs
 for(let i=0;i<pairs;i++){
  const u=x+d*(i+.5-pairs/2)
  box(u,.08,z+.038,.043,3.41,.077,'848d90')
  for(const s of [-1,1]){
   const p=u+s*.124
   box(p,.67,z+.192,.048,1.96,.064,silver)
   for(const y of [.86,2.38])box(p,y,z+.094,.036,.045,.173,'949798')
  }
 }
 box(x,3.48,z+.038,w+.13,.13,.21,silver)
 slab(x,.047,z+.77,w+.24,1.34,'373b3b')
}

// The suspended rings can be seen through the upper panes of KKV.
function ring(x,y,r){
 const p=(i,h,d)=>[x+d*Math.cos(tau*i/24),y+h,d*Math.sin(tau*i/24)]
 for(let i=0;i<24;i++){
  const a=p(i,0,r),b=p(i+1,0,r)
  face([a,p(i,.124,r),p(i+1,.124,r),b],warm,'lit')
  face([a,b,p(i+1,0,r-.146),p(i,0,r-.146)],warm,'lit')
 }
}

function shop(w,kkv){
 const z=kkv?2.05:1.07,h=kkv?13.38:10.14
 const bays=kkv?14:13,pitch=w/bays,door=kkv?0:-pitch/2
 const depth=z-back
 block(0,(z+back)/2,w,depth+.09,h,0,false)
 const outside=(kkv?-1:1)*(w/2+.265)
 box(outside,-.042,(z-.2)/2,.53,h+.042,z+.16,'8b8681')
 block(outside,z/2,.53,z,h,0,false)
 plane(0,.02,back,w,h,'334756','glass')
 slab(0,.064,(z+back)/2,w,depth,'bcb5a8')
 box(0,h-.101,(z+back)/2,w-.272,.101,depth-.05,'666767')
 box(0,4.71,(z+back)/2,w,.23,depth-.05,'565550')
 for(const s of [-1,1]){
  box(s*(w/2-.068),.023,(z+back)/2,.136,h-.023,depth-.05,mullion)
  box(door+s*pitch,.044,z-.29,.17,3.54,.35,kkv?amber:silver)
 }
 // Clear lower glass reveals a second plane set back behind the mullions.
 // The top row is mirror glass, as on the side return.
 plane(0,.083,z,w,4.795,'80aab9','rail')
 plane(0,4.88,z,w,1.43,kkv?'d69d14':'9cabae')
 if(kkv){
  plane(0,6.31,z,w,4.14,'89b3c3','rail')
  plane(0,10.45,z,w,h-10.45,'415864','glass')
  box(0,6.12,-.32,w-.28,.21,4.14,'826b3c')
  for(let k=-2;k<=2;k++)ring(k*4.59,9.56+Math.cos(k)*.26,k%2?1.23:1.62)
 }else plane(0,6.31,z,w,h-6.31,'45626e','glass')
 for(let i=0;i<=bays;i++){
  const x=i*pitch-w/2
  box(x,.06,z+.036,.076,h-.06,.118,mullion)
  if(i===bays)continue
  const u=x+pitch/2
  plane(u,4.96,z+.036,pitch-.107,1.25,kkv?'f7b817':'abb6b4')
  plane(u,4.47,-1.65,pitch-.26,.09,warm,'lit')
  if(Math.abs(u-door)<pitch)continue
  box(u,.06,z-.224,pitch-.026,.153,.52,'676967')
  if(kkv){
   box(u,.185,z-.78,pitch-.092,1.04,.74,i%3?'568d90':'3a7278')
   plane(u,1.22,z-.37,pitch-.088,.079,amber,'lit')
   for(let j=0;j<3;j++){
    const y=1.43+j*.58
    plane(u,y,-.45,pitch-.19,.46,['6eb6b6','8dc5b6','a6cebf'][(i+j)%3])
    plane(u,y-.057,-.24,pitch-.135,.045,'ffe6a9','lit')
   }
  }else if(i===4||i===8||i===11){
   box(u,.47,z-.84,1.24,2.44,.071,'b83237')
   plane(u,2.68,z-.765,1.08,.045,'f5e9d6')
  }
 }
 for(const y of [.069,4.83,6.28,h-.13])box(0,y,z+.05,w,.092,.135,mullion)
 doors(door,z+.028,pitch*2,2)
 if(kkv){
  plane(0,1.03,z+.137,w,.105,amber,'lit')
  plane(0,10.45,z+.072,w,.095,mullion)
  box(0,3.54,z+.253,4.53,1.39,.419,'232728')
  label(0,3.61,z+.504,3.96,1.28,(c,W,H)=>{
   text(c,'KKV',W/2,H*.54,H*1.1,'white','Arial',700,W*.93)
  },384,128)
 }else{
  box(door,3.62,z+.172,1.73,1.73,.268,'0f1930')
  label(door,3.68,z+.347,1.61,1.61,(c,W,H)=>{
   text(c,'GAP',W/2,H*.53,H*.89,'white','Georgia',500,W*.88)
  },192,192)
  label(-w*.355,.33,z+.163,pitch*2.89,2.75,(c,W,H)=>{
   text(c,'G A P',W/2,H*.53,H*1.07,'#fffef3','Georgia',500,W*.94)
  },448,224)
 }
}

function portal(w,joy){
 block(0,-.29,w,.94,10.14,0,false)
 plane(0,.02,back,w,10.2,'344857','glass')
 slab(0,.043,-1.17,w,2.77,'786c5d')
 plane(0,.06,.156,w,9.96,'7095a1','rail')
 for(const s of [-1,1]){
  box(s*(w/2-.31),.02,-.99,.62,10.15,3.23,'8b7861')
  block(s*(w/2-.31),.35,.62,.53,10.17,0,false)
  box(s*(w/2-.31),.12,.677,.082,9.46,.088,silver)
 }
 const doorW=w-1.32
 for(let i=-2;i<=2;i++)box(i*doorW/4,.05,.233,.091,4.14,.173,'7e7260')
 doors(0,.205,doorW,4)
 box(0,3.81,.19,doorW,.41,.81,'4a433b')
 plane(0,3.91,.633,doorW,.064,warm,'lit')
 plane(0,4.22,.259,doorW,2.59,'443f3c')
 joy(0,4.47,.364,5.6)
 // Colour in the transom is simplified into translucent-looking facets.
 const colors=['2c5e85','d08848','528b97','98514d','876280']
 for(let i=0;i<8;i++){
  const x=doorW*(i/8-.5),X=x+doorW/8
  face([[x,6.81,.025],[X,6.81,.025],[X,9.71,.025]],colors[i%5])
  face([[x,6.81,.025],[X,9.71,.025],[x,9.71,.025]],colors[(i+2)%5])
  box(x,6.83,.183,.067,2.83,.182,mullion)
 }
 box(0,9.72,1.52,w,.42,6.44,'484541')
 for(let k=-16;k<=16;k++){
  box(k*w/33,9.35,2.21,.127,.376,5.39,'695e54')
  if(k%3===0)box(k*w/33,9.318,2.27,.069,.039,4.76,warm,'lit')
 }
 plane(0,9.84,4.78,w,.065,silver)
}

function screen(c,W,H){
 // An original landscape in the blue and tangerine of the opening display.
 const sky=c.createLinearGradient(0,0,W,H)
 sky.addColorStop(0,'#144cb0');sky.addColorStop(.6,'#269cd6');sky.addColorStop(1,'#ffd6ab')
 c.fillStyle=sky;c.fillRect(0,0,W,H)
 c.fillStyle='#ffad4d';c.beginPath();c.arc(W*.74,H*.439,H*.224,0,tau);c.fill()
 for(let i=0;i<5;i++){
  c.beginPath();c.moveTo(0,H)
  for(let j=0;j<=90;j++){
   const t=j/90
   const y=.45+.119*i+.13*Math.sin(5*t+i*.61)+.05*Math.sin(t*15+i)+.015*Math.sin(t*76+i)
   c.lineTo(t*W,H*y)
  }
  c.lineTo(W,H);c.closePath();c.fillStyle=['#fff4db','#ff8d3d','#df4941','#902940','#153174'][i];c.fill()
 }
 text(c,'海 淀 大 悦 城',W*.28,H*.213,H*.092,'white')
 text(c,'H A I D I A N   J O Y   C I T Y',W*.28,H*.314,H*.027,'white')
}

function upperWall(w,joy){
 // The limestone follows the recessed right bay and returns above the doors.
 const edge=.219*w,lintel=-.06*w
 const stone=(a,y,h,n)=>{
  const end=w/2,len=end-a,x=(end+a)/2
  box(x,y,.693,len,h,1.85,'e1d7c8')
  for(let i=0;i<n;i++){
   const Y=y+h*i/n
   plane(x,Y,1.651,len,i%3?.043:.085,i%3?'afa294':'b38f67')
   for(let u=a+2.21+(i%2)*1.66;u<end;u+=3.32)plane(u,Y+.092,1.654,.024,h/n-.112,'b7afa4')
  }
 }
 stone(lintel,10.14,3.24,3)
 stone(edge,13.38,16.17,14)
 joy(w*.355,22.14,1.87,13.32)
 const length=.687*w,x=(length-w)/2
 box(x,15.35,1.374,length,15.24,3.412,'433736')
 box(x,15.63,3.144,length,1.84,.562,'963c34')
 plane(x,15.701,3.462,length,.103,'d7c3bc')
 for(let j=1;j<24;j++)plane(length*j/24-w/2,15.83,3.455,.029,1.63,'743730')
 const width=w*.32,left=(width-w)/2
 box(left,17.47,3.296,width,13.03,.614,'d3bdbd')
 label(left,17.64,3.648,width-.31,12.68,screen,768,488)
 const finW=length-width,copper=['a2493b','ad5947','8c433b','b56650','a44f44']
 for(let i=0;i<56;i++){
  const u=width-w/2+(i+.5)*finW/56
  box(u,17.5,3.21,finW/56-.043,13.02,.399+.108*(i%4),copper[i%5])
 }
 for(let i=1;i<8;i++)box((width+length-w)/2,17.5+i*13.02/8,3.401,finW,.038,.394,'703733')
}

export function joyEntry(w,joy){
 const opening=11.48,width=(w-opening)/2-.53
 plane(0,10.14,0,w,18.66,'443e39')
 block(0,-.14,w,.28,30.59,0,false)
 for(const side of [-1,1])at(side*(width+opening)/2,0,0,()=>shop(width,side<0))
 plane((-.06*w-w/2)/2,13.38,.1,.44*w,1.97,'23313d','glass')
 portal(opening,joy)
 upperWall(w,joy)
}
