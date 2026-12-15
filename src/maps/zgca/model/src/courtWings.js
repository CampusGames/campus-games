import {ShapeUtils,Vector2} from 'three'
import {at,to,span,section,plane,box,face,poly,slab,beam,pole,block,footprints,PI} from './geometry.js'
import {lite,roofJoints} from './courtDetail.js'
import {letters,outsideOpening} from './buildings.js'

// Survey from the rotated roof image. Coordinates refer to the glazing
// lines. Eave depth, upper panels and plant heights are photographic estimates.
export const c7Plan=[[-15.5,-104.7],[32.5,-107.4],[51.6,-73.7],[25.6,-61.3],[14.9,-80.4],[-9.9,-76]]
export const c8Plan=[[-89.4,-95.5],[-26.7,-103.2],[-24,-74.4],[-48.1,-70.2],[-50.6,-56.3],[-76.3,-53.6],[-86.7,-61.7]]
const tile='e6e1da',copper='af6c4c',cap='f1ece5',alu='595957',frame='303539',dark='353f46'
const glazing=['425869','516679','405967','4c6274','425d67']
const levels=[0,4.65,9.32,13.92,18.52]

// C7's vestibule follows the central aisle, not the angle of the outer skin.
const cs=Math.cos(-.09),sn=Math.sin(-.09)
function entrance(){
 const [[a,b],[c,d]]=c7Plan.slice(4).map(([x,z])=>[cs*(x-8)+sn*(z+84),cs*(z+84)-sn*(x-8)])
 const depth=b-a*(d-b)/(c-a)
 at(8,-84,-.09,()=>{
  for(const s of [-1,1]){
   const length=depth+s*2.23*(d-b)/(c-a)
   box(s*2.219,.015,length/2,.16,4.19,length+.06,'d9d4cc')
   box(s*2.219,.02,length/2,.196,.126,length,'645d56')
   block(s*2.219,length/2,.182,length,4.2,0,false)
   for(let i=0;i<5;i++)box(s*2.219,.14,length*(i+.5)/5,.18,3.94,.021,'8a7e71')
   box(s*1.82,3.87,depth/2,.11,.045,depth,'ffefd3','lit')
   // The inner glazing closes off the windows of both occupied rooms.
   const end=s<0?18.81:20.66,w=end-2.21,x=s*(2.21+w/2)
   block(x,0,w,.16,4.22,0,false)
   box(x,.02,.013,w,4.15,.094,s<0?'a88b6d':'c6d3db')
   for(let i=0,n=Math.ceil(w/1.42);i<n;i++){
    const u=x-w/2+(i+.5)*w/n
    plane(u,.17,.063,w/n-.046,3.84,'465867','glass')
    box(u-w/(2*n),0,.009,.051,4.17,.21,'6a635e')
   }
  }
  box(0,4.095,depth/2,4.56,.19,depth+.86,'e8e4dd')
  slab(0,.032,depth/2,4.29,depth+.14,'d4cdc4')
  for(let i=0;i<4;i++)slab(0,.034,i*1.13+.55,4.23,.009,'968e84')
 })
 return [8-sn*depth,-84+cs*depth]
}

function entry(x,id,open){
 at(x,0,0,()=>{
  for(const s of [-1,1]){
   box(s*2.263,.022,.266,.243,4.014,.83,'81523a')
   box(s*2.162,.043,.684,.042,3.96,.041,'e0ad77')
   box(s*2.453,0,.122,.145,4.21,.277,frame)
   if(open){
    box(s*2.141,.034,.05,.052,3.42,1.12,'7f878b')
    box(s*2.095,.815,.553,.034,1.441,.039,'c7c3ba')
   }
  }
  if(!open)for(let i=0;i<4;i++){
   const u=(i-1.5)*1.065
   plane(u,.045,.075,1.06,3.48,'314759','glass')
   box(u-.507,.039,.101,.041,3.46,.094,frame)
   box(u,.037,.138,1.061,.148,.029,'909591')
   plane(u,1.04,.138,1.05,.037,'c5c6c0')
   box(u+(i%2?-.402:.402),.72,.204,.041,1.741,.041,'d6cbb6')
  }
  // The opaque head bridges the entire gap up to the floor band.
  box(0,3.498,.062,4.903,1.156,.154,dark)
  for(let i=-1;i<=1;i++)plane(i*1.61,3.924,.142,1.582,.631,'415364','glass')
  box(0,4.56,.149,4.93,.075,.049,alu)
  box(0,3.61,.754,5.104,.283,1.664,'976142')
  box(0,3.872,1.587,5.127,.039,.055,'e3b57f')
  box(0,3.571,1.173,3.468,.041,.135,'fff3db','lit')
  box(0,3.905,1.49,1.05,.087,.062,frame)
  letters(0,3.91,1.587,1.536,.673,id)
  slab(0,.04,.526,4.172,1.351,'414143')
  for(let i=0;i<13;i++)slab(0,.042,.021+i*.087,4.13,.026,'555554')
 })
}

// The two high glazed fronts have a folded reveal. The canopy projects
// farther and rises at the crease. The glass itself stays on the survey line.
function folded(w,white){
 const edge=white?tile:copper,soffit=white?'baac9c':'80513f'
 const ridge=white?-.216*w:.18*w
 const rise=white?1.61:1.25
 const knots=[[-w/2,19.32,.59],[ridge,19.32+rise,white?2.64:2.39],[w/2,19.32,.59]]
 for(let j=0;j<2;j++){
  const [l,h,z]=knots[j],[r,H,Z]=knots[j+1]
  const a=[l,h,z],b=[r,H,Z],c=[r,H-.807,Z],d=[l,h-.807,z]
  face([d,c,b,a],edge)
  face([a,b,[r,H,.01],[l,h,.01]],cap)
  face([c,d,[l,h-.807,-.02],[r,H-.807,-.02]],soffit)
  // Daylight shows through the head of the screen above the parapet.
  for(const side of [-1,1]){
   const border=[[l,h-.807,0],[r,H-.807,0],[r,H,0],[l,h,0]]
   face(side===1?border:border.reverse(),side===1?soffit:'beb5a9')
  }
  if(j===0)face([a,[l,h,0],[l,h-.807,0],d],edge)
  else face([c,[r,H-.807,0],[r,H,0],b],edge)
  beam(a,b,.038,cap)
  beam([l,h-.784,z-.143],[r,H-.784,Z-.143],.042,'fae9c4','lit')
  const n=Math.ceil((r-l)/1.51)
  for(let i=1;i<n;i++){
   const t=i/n,x=l+(r-l)*t,y=h+(H-h)*t,v=z+(Z-z)*t
   beam([x,y-.044,v+.002],[x,y-.788,v+.002],.009,soffit)
   beam([x,y-.812,0],[x,y-.812,v-.026],.012,soffit)
   beam([x,y+.006,.024],[x,y+.006,v-.031],.011,'b3a895')
  }
 }
 for(const s of [-1,1]){
  // Ground-floor return below the suspended side jamb. A capped
  // mullion closes the corner against the adjoining curtain wall.
  plane(s*(w/2-.406),0,.012,.825,4.138,'3c525e','glass')
  box(s*(w/2-.053),0,.061,.11,4.076,.179,frame)
  box(s*(w/2-.796),0,.064,.062,4.076,.17,frame)
  box(s*(w/2-.38),4.02,.257,.783,14.5,.663,edge)
  box(s*(w/2-.791),4.635,.296,.043,13.875,.598,soffit)
  for(let j=0;j<8;j++)plane(s*(w/2-.38),5.38+1.619*j,.592,.772,.016,soffit)
 }
 const n=Math.round((w-1.6)/1.39)
 for(let i=1;i<n;i++){
  const x=(i/n-.5)*(w-1.6)
  const h=18.48+Math.min((x+w/2)/(ridge+w/2),(w/2-x)/(w/2-ridge))*rise
  box(x,4.44,.148,.072,h-4.44,.319,'494643')
  if(i%2===1)box(x,4.67,.314,.03,h-4.71,.037,'99836d')
 }
 box(0,4.006,.219,w,1.082,.7,edge)
 box(0,5.077,.44,w,.054,.285,'a29485')
 if(!white){
  // Thin glass balustrade on the narrow sill at the copper end.
  box(0,8.761,.38,w,.55,1.031,copper)
  plane(0,9.31,.826,w-.93,.949,'9ebac1','rail')
  box(0,10.244,.826,w-.914,.041,.06,'b4b3ac')
  for(let i=1;i<n;i++)box((i/n-.5)*(w-1.1),9.306,.826,.033,.944,.034,alu)
 }
}

function elevation(w,id,index,portal){
 // Seen from the stair the limestone gable is broadside on the inner
 // return of C8. Its long outer flank recedes towards the sports field.
 const wing=index===3
 const warm=id==='C7'&&index===5
 const terrace=id==='C8'&&(index===4||index===5)
 const facing=id==='C7'?index>=2:index>0&&index<6
 const upper=warm?'ba805f':tile
 const gap=portal===null?null:[portal-2.45,portal+2.45]
 const n=Math.max(2,Math.round((w-(wing?1.6:0))/(wing?1.39:1.596)))
 const pitch=(w-(wing?1.6:0))/n
 const start=-w/2+(wing ? .8 : 0)
 const slices=(a,b,f)=>outsideOpening(a,b,f?null:gap)
 for(const [l,r] of slices(-w/2,w/2,0)){
  block((l+r)/2,-.016,r-l,.192,19.3,0,false)
  box((l+r)/2,.002,.071,r-l,.226,.252,'898985')
 }
 if(gap){
  block(portal,0,4.95,.185,19.3,3.46,false)
  entry(portal,id,true)
 }
 // The warm corner wraps down to the sill. Upper-level opaque panels
 // alternate sides of a bay, leaving the centre lite free for a vent.
 const panels=[]
 if(!wing)for(let j=0;j<n;j++){
  if(j%5===1&&j+3<n)panels.push([j,j+1])
 }
 const isPanel=(i,f)=>f>=2&&panels.some(p=>p[f-2]===i)
 const offset=wing ? .8 : 0
 for(let f=0;f<4;f++){
  const y=levels[f],h=levels[f+1]-y
  for(let i=0;i<n;i++){
   const a=start+i*pitch
   for(const [l,r] of slices(a,a+pitch,f)){
    const x=(l+r)*.5,d=r-l,k=(i*37+index*9+f*13)%47
    if(isPanel(i,f)){
     box(x,y+.006,.084,d-.034,h-.012,.221,warm?'ab816a':'968f88')
     plane(x,y+.425,.197,d-.037,.014,'716961')
     continue
    }
    const reveal=i===0||i===n-1||!wing&&(i%5===0||i%5===4)||
     f===1&&(terrace||portal!==null&&(i%4===1||i%4===2))
    const vent=facing&&f>0&&!reveal&&(k%13===2||wing&&f===2&&i===3)
    const blind=facing&&f>0&&!vent&&k%9<3 ? .74+(k%5)*.289:0
    lite(l,r,y,h,.013,glazing[k%5],vent,blind)
    if(facing)plane(x,y+h-.819,.026,d,.794,k%4?'56636d':'65717b','solid',undefined,[.6,.6,.9,.9])
   }
  }
  for(const [l,r] of slices(-w/2+offset,w/2-offset,f)){
   const x=(l+r)*.5,d=r-l
   box(x,y+h-.812,.061,d,.062,.089,frame)
   if(facing)box(x,y+h*.64,.057,d,.048,.097,frame)
   box(x,y+h-.031,.076,d,.081,.121,frame)
  }
 }
 // Continuous caps avoid double horizontal edges at the floor joints.
 for(let i=0;i<n;i++){
  const x=start+i*pitch+.027,base=gap&&x>gap[0]&&x<gap[1]?4.65:0
  box(x,base,.056,.054,(wing?4.65:18.52)-base,.12,frame)
 }
 if(wing){folded(w,id==='C8');return}
 // Upper room bays with insulated infill, full-height reveals and joint lines.
 const color=terrace||id==='C7'&&index===2?'b6a395':copper
 box(0,8.226,.171,w+.064,1.142,.392,color)
 box(0,9.326,.195,w+.075,.081,.413,terrace?'d7cec0':'c79876')
 box(0,17.654,.141,w+.132,1.685,.409,upper)
 box(0,19.299,.167,w+.16,.111,.447,cap)
 box(0,17.613,.312,w,.047,.089,'fff4da','lit')
 box(0,18.537,.349,w,.016,.015,'9e9383')
 for(let i=1;i<n;i++){
  const x=start+i*pitch
  if(i%2===0){
   plane(x,17.671,.35,.017,1.624,'a8a099')
   plane(x,8.234,.369,.014,1.08,'936042')
  }
  if(i%5===0&&n-i>1){
   const width=warm?1.246:.94
   box(x,9.37,.14,width,8.288,.358,upper)
   for(let j=0;j<4;j++)plane(x,10.146+j*2.048,.321,width,.016,warm?'8e654d':'b6b0a8')
   plane(x+.04,9.4,.321,.014,8.22,warm?'99725c':'bdb7ad')
  }
 }
 if(terrace){
  // The copper frame turns the corner opposite the terrace. Its two
  // storey glazing meets the ground; the pale sill stops at the jamb.
  const side=index===4?-1:1
  const end=w/2,run=Math.min(w-.9,6*pitch),x=side*(end-run/2)
  box(x,7.447,.246,run+.04,1.906,.302,'c1845e')
  box(side*(end-run+.935),0,.251,1.889,7.451,.292,'bb7e57')
  for(let v of [run-1.24,run-1.88,pitch*2.47,pitch*4.59])
   plane(side*(end-v),7.481,.399,.018,1.854,'895e47')
  for(let y of [2.23,4.44,6.66,8.22])
   plane(side*(end-run+.935),y,.399,1.873,.018,'8f684d')
  plane(x,8.206,.401,run,.016,'94664b')
  if(w-run>1.18){
   const d=w-run
   box(-side*run/2,3.911,.173,d,1.019,.158,tile)
   for(let i=1;i<d/(5*pitch);i++)
    box(-side*(end-i*5*pitch),0,.166,.962,8.245,.195,tile)
  }
 }
 for(let s of [-1,1]){
  const x=s*(w/2-.384)
  box(x,9.341,.137,.824,8.34,.41,upper)
  for(let j=0;j<4;j++)plane(x,10.146+j*2.048,.346,.833,.021,'b5a99d')
  box(s*(w/2-.095),.05,.064,.228,8.199,.21,frame)
 }
 if(portal!==null)
  for(let i=2;i<n;i+=4){
   const x=start+i*pitch
   if(Math.abs(x-portal)<2.98)continue
   box(x,0,.094,.646,8.232,.281,tile)
  }
}
// Low parallel strips visible on the two outer roof edges. The roof
// imagery fixes their extents; only the upper surfaces and returns read.
function roofStrip(p,q,d){
 span(p,q,w=>{
  box(0,18.782,0,w,.676,d,'cac8bf')
  slab(0,19.469,0,w-.06,d-.08,'dbd9d3','roof',5.26)
  const n=Math.ceil(w/5.8)
  for(let i=1;i<n;i++)slab((i/n-.5)*w,19.481,0,.041,d-.14,'a7a7a3')
  for(const s of [-1,1]){
   box(0,19.419,s*(d/2-.055),w+.049,.146,.154,'e1dfd6')
   box(s*(w/2-.05),19.437,0,.148,.143,d-.065,'e4dfd4')
  }
 })
}
function roof(x,z,a,w,d){
 at(x,z,a,()=>{
  box(0,18.71,0,w,2.127,d,'cbc8bf')
  box(0,20.811,0,w+.222,.208,d+.222,'ebe8df')
  slab(0,21.028,0,w-.228,d-.228,'deddd7','roof',5.1)
  const run=w-8.1
  for(let j=1;j<run/2.37;j++)
   slab(-w/2+7.89+2.37*j,21.031,0,.025,d-.31,'a7a7a0')
  for(const side of [-1,1]){
   box(0,21.022,side*(d/2-.103),w-.06,.14,.134,'e9e8e2')
   box(side*(w/2-.103),21.022,0,.134,.14,d-.18,'e9e8e2')
  }
  // Header pipes turn down into the louvred plant enclosure.
  const t=d/2-1.08
  for(const v of [t,t+.322]){
   beam([-w/2+1.73,21.27,v],[w/2-1.29,21.27,v],.116,'a7a8a4')
   pole(w/2-1.29,21.018,v,.103,.278,'949691',6)
  }
  for(let j=0;j<(w-2.88)/3.52;j++)
   box(-w/2+1.59+j*3.52,21.036,t+.16,.221,.189,.721,'878986')
  for(let s of [-1,1]){
   const n=Math.floor(w/3.1)
   for(let j=0;j<n;j++)box(((j+.5)/n-.5)*w,18.949,s*d*.5,2.31,1.456,.078,'898984')
   for(let j=0;j<8;j++)box(0,19.01+j*.184,s*(d*.5+.044),w-.438,.037,.066,'b1b0a8')
  }
  for(let i=0;i<(w>30?3:2);i++){
   const u=-w*.5+1.85+i*2.29
   box(u,21.023,0,1.871,.675,3.45,'a4a8a7')
   for(let v of [-.79,.79]){
    pole(u,21.693,v,.692,.077,'565c60',12)
    pole(u,21.762,v,.122,.053,'b5b5b0',7)
    for(let j=0;j<3;j++)at(u,v,PI*j/3,()=>slab(0,21.778+j*.001,0,1.33,.038,'969794'))
   }
  }
 })
}

// Cut the two real slabs crossed by the return flight from the study room.
function stairOpening(plan,y){
 let well
 at(8,-84,-.09,()=>{well=[to(21.9,-8.1),to(28.52,-8.1),to(28.52,4.7),to(21.9,4.7)]})
 const contour=pts=>pts.map(([x,z])=>new Vector2(x,z)),all=[...plan,...well]
 for(const tri of ShapeUtils.triangulateShape(contour(plan),[contour(well)]))
  face(tri.reverse().map(i=>[all[i][0],y,all[i][1]]),'aaa79f')
 for(const loop of [plan,well])for(let i=0;i<loop.length;i++)
  span(loop[i],loop[(i+1)%loop.length],w=>box(0,y-.245,0,w,.245,.028,'aaa79f'))
}
export function courtWings(){
 for(const [id,plan] of [['C7',c7Plan],['C8',c8Plan]]){
  section(id+' · court')
  footprints.push(plan)
  const door=id==='C7'?entrance():null
  poly(plan,18.79,'e7e5de','roof',.39,6)
  // Solid floor edges also close the two facades at the re-entrant
  // corners when glass is exported as a transmissive material.
  for(const h of [4.62,9.29,13.89]){
   if(door&&h<10)stairOpening(plan,h)
   else poly(plan,h,'aaa79f','solid',.245)
  }
  for(let i=0;i<plan.length;i++){
   const p=plan[(i+1)%plan.length],q=plan[i]
   // Reverse the perimeter for a +z outward normal in each span.
   span(p,q,w=>{
    let x=null
    if(i===4&&door)x=Math.hypot(door[0]-p[0],door[1]-p[1])-w/2
    if(i===2&&!door)x=0
    elevation(w,id,i,x)
    box(0,18.787,-.112,w,.502,.219,'d3d1cb')
    if(id==='C7'?i===2:i===1){
     box(0,19.31,-.288,w-.8,.072,.065,alu)
     box(0,19.966,-.288,w-.8,.054,.065,alu)
     for(let j=0;j<(w-.82)*4;j++)box(-w/2+.42+j*.25,19.346,-.288,.028,.625,.031,alu)
    }
   })
  }
  roofJoints(plan,18.79,door?-.056:-.122)
  if(door){
   roof(8.4,-94.56,-.112,29.7,8.1)
   roofStrip([-12.43,-102.19],[24.61,-104.34],3.03)
   roofStrip([-8.99,-79.63],[13.58,-83.74],3.06)
  }
  else{
   roof(-58.89,-84.01,-.122,32.25,9.51)
   roofStrip([-86.34,-92.36],[-46.79,-97.23],3.42)
   roofStrip([-83.19,-67.68],[-48.59,-72.64],3.51)
  }
 }
}
