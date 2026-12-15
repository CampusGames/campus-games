import * as T from 'three'
import {at,to,box,slab,pole,plane,face,span,poly,block,path,section,canvas,mats,label,text,PI} from './geometry.js'

// The courtyard flight is the exception to the narrower steel staircases.
// In the C5 photographs the low landing faces the B1 stairs and the upper
// landing faces C3. Positive local z is the side with two escalators.
const limestone='d3c8b9',joint='92877c',steel='a5acb1',ink='252933',bronze='875c41'
const left=-2.85,deckHalf=6.6
const beltCentre=4.815
const mix=(a,b,t)=>a+(b-a)*t
// ground() samples .14 m past each end of a path. Trim only the start
// of the higher flat panel to avoid snapping up at the last inclined step.
function rest(a,b,z,d,h){
 path((a+b+.14)/2,z,b-a-.14,d,h)
}

// Closed raking stringer or strip, rectangular in vertical cross-section.
export function ribbon(x,u,y,v,z,d,lo,hi,c,end=false){
 const q=(i,h,s)=>[i?u:x,(i?v:y)+h,z+s*d/2]
 for(const s of [-1,1]){
  const row=[q(0,lo,s),q(1,lo,s),q(1,hi,s),q(0,hi,s)]
  face(s===1?row:[row[1],row[0],row[3],row[2]],c,'solid',undefined,null,[.72,.72,1,1])
 }
 face([q(0,hi,1),q(1,hi,1),q(1,hi,-1),q(0,hi,-1)],c)
 face([q(0,lo,-1),q(1,lo,-1),q(1,lo,1),q(0,lo,1)],c)
 if(end){
  face([q(0,lo,-1),q(0,lo,1),q(0,hi,1),q(0,hi,-1)],c)
  face([q(1,lo,1),q(1,lo,-1),q(1,hi,-1),q(1,hi,1)],c)
 }
}
function obstacle(a,b,z,w,y,h){
 block((a+b)/2,z,b-a,w,h,y,false)
}
// Block the sloping soffit at ground level while preserving the passage
// beneath the taller half. The same volumes stay below walking eye height.
function soffit(a,b,y,v,z,d){
 const slices=Math.max(1,Math.ceil((v-y)/.25))
 for(let i=0;i<slices;i++){
  const t=i/slices,u=(i+1)/slices
  obstacle(mix(a,b,t),mix(a,b,u),z,d,mix(y,v,t)-.95,mix(y,v,u))
 }
}
function balustrade(x,u,y,v,z){
 const n=Math.ceil((u-x)/1.43)
 ribbon(x,u,y,v,z,.214,-.2,.143,limestone)
 ribbon(x,u,y,v,z,.069,1.172,1.2,'4b5054')
 ribbon(x,u,y,v,z,.084,1.2,1.253,steel)
 for(let i=0;i<n;i++){
  const a=mix(x,u,i/n),b=mix(x,u,(i+1)/n)
  const lo=mix(y,v,i/n),hi=mix(y,v,(i+1)/n)
  // Every pane terminates inside its clamp, including the sloping panes
  // either side of the level rests. Preserve the rake at the cut edges.
  const gap=.016,dy=gap*(hi-lo)/(b-a)
  face([[a+gap,lo+dy+.144,z],[b-gap,hi-dy+.144,z],
        [b-gap,hi-dy+1.184,z],[a+gap,lo+dy+1.184,z]],'a6ccd0','rail')
  box(a,lo+.137,z,.049,1.068,.063,'8e9699')
  box(a,lo+.133,z,.097,.126,.104,'757679')
  for(const h of [.357,1.062])box(a,lo+h,z,.108,.038,.077,'b6bfc0')
  obstacle(a,b,z,.08,lo-.12,hi+1.26)
 }
}

export function stoneStairs(L,H,wingWidth=null){
 const pad=1.59,top=2.64,rise=H/3,run=(L-2*pad-top)/3,n=20
 const pitch=run/n,dh=rise/n
 const court=wingWidth===null
 const right=court?2.71:2.85,width=right-left,middle=(right+left)/2
 const wall=court?.195:.334,zWall=right+wall/2,guard=court?.786:1.146
 const flags=court?['9ea1a4','a6a7a7']:['abaeaf','b6b7b5']
 for(let j=0;j<3;j++){
  const a=j*(run+pad),b=a+run,c=b+(j===2?top:pad)
  const low=j*rise,high=(j+1)*rise
  ribbon(a,b,low,high,middle,width,-.883,.008,'a9a49c')
  path((a+b)/2,middle,run,width,low,high)
  rest(b,c,middle,width,high)
  soffit(a,b,low,high,middle,width)
  soffit(b,c,high,high,middle,width)
  for(let k=0;k<n;k++){
   const x=a+pitch*k,y=low+dh*(k+1)
   box(x+pitch/2,y-dh-.006,middle,pitch,dh+.006,width,flags[k%3?0:1])
   // Fine joints split each tread into individual stone flags.
   for(let t=-2;t<=2;t++)slab(x+pitch/2,y+.003,middle+t*1.036+(k%2?.24:-.24),pitch-.014,.009,'74777b')
   const lip=court?.023:.03
   box(x+.012,y+.002-lip,middle,.037,lip,width-.008,court?'bebfbe':'d9d8d3')
   for(const f of [.058,.078])slab(x+f,y+.004,middle,.01,width-.02,'777a7b')
  }
  box((b+c)/2,high-.883,middle,c-b,.878,width,'c2bbb1')
  slab((b+c)/2,high,middle,c-b,width,court?'b9bbbc':'cccecf','pave',3.1)
  if(wingWidth===null&&j<2){
   box((b+c)/2,.01,-1.68,.834,high-.887,.91,'b3aaa0')
   block((b+c)/2,-1.68,.834,.91,high-.88,0,false)
  }
  for(const [x,u,y,v] of [[a,b,low,high],[b,c,high,high]]){
   // The glass side follows all three landings. The opposite stone wall
   // screens the differences between the escalator slope and stair profile.
   const wing=wingWidth??(j===0?0:j===1?1.51:3.645)
   const edge=left-wing
   if(wing){
    ribbon(x,u,y,v,(left+edge)/2,wing,-.875,.065,'bcafa4')
    soffit(x,u,y,v,(left+edge)/2,wing)
    ribbon(x,u,y,v,left,.159,.061,.105,'e0d8d0')
    if(wingWidth===null&&x===a){
     const gap=j===1?wing:wing-1.51
     at(x,edge+gap/2,PI/2,()=>balustrade(-gap/2,gap/2,y,y,0))
     box(x,y-.87,edge+gap/2,.034,.934,gap,'b5a89e')
    }
   }
   balustrade(x,u,y,v,edge)
   ribbon(x,u,y,v,edge-.022,.36,-.874,.061,'bcafa4')
   ribbon(x,u,y,v,edge-.022,.379,-.888,-.825,joint)
   if(court){
    // The outboard face is 202 mm beyond the post axis. Carry the
    // limestone joints up to the glass shoe and across the exposed cap.
    const sections=Math.ceil((u-x)/1.325)
    for(let k=0;k<sections;k++){
     const r=mix(x,u,k/sections),Y=mix(y,v,k/sections)
     box(r,Y-.824,edge-.199,.012,.888,.014,joint)
     box(r,Y+.053,edge-.156,.012,.012,.097,joint)
    }
   }
   // The inner glass keeps the low coping and planters clear of the steps.
   if(wing&&x===a){
    balustrade(x,u,y,v,left)
    balustrade(u,c,v,v,left)
   }
   ribbon(x,u,y,v,zWall,wall,-.86,guard-.084,'c3b9ae')
   ribbon(x,u,y,v,zWall,wall+.024,guard-.06,guard,'e0d9cf')
   ribbon(x,u,y,v,zWall,wall+.014,guard-.084,guard-.06,joint)
   const m=Math.ceil((u-x)/1.39)
   for(let i=0;i<m;i++){
    const r=mix(x,u,i/m),Y=mix(y,v,i/m)
    box(r,Y-.837,zWall,.011,.773+guard,wall+.006,joint)
    obstacle(r,mix(x,u,(i+1)/m),zWall,wall,Y-.893,mix(y,v,(i+1)/m)+guard)
   }
  }
  if(j===0){
   box(0,.058,left,.048,1.169,.066,steel)
   box(0,.011,zWall,.045,guard-.011,wall+.026,limestone)
  }
 }
 box(L-.016,H-.849,zWall,.035,guard+.849,wall+.026,limestone)
}

// A single uniform drives both flights. In still renders the neutral phase
// keeps the same geometry and the walking surfaces stay independent of time.
const phase={value:0}
export function escalator(time){
 phase.value=(time*1.24)%1
}
function treadMaterial(dx,dy,tag,center){
 // Closely spaced high-contrast ribs are filtered together at a distance.
 const map=mats.comb?.map??canvas(512,128,(c,W,H)=>{
  c.fillStyle='#2e3239';c.fillRect(0,0,W,H)
  for(let k=0;k<128;k++){
   c.fillStyle='#737981';c.fillRect(k*4,0,2,H)
   c.fillStyle='#999fa4';c.fillRect(k*4,0,1,H)
  }
  c.fillStyle='#efc74f';c.fillRect(0,0,W,5)
  c.fillRect(1,0,5,H);c.fillRect(W-6,0,5,H)
 })
 map.anisotropy=8
 mats.comb??=new T.MeshLambertMaterial({map,vertexColors:true})
 // Batches store world positions. Project onto the normal of the current
 // pair to select the opposite lane, then advance along the same axis.
 const [x,z]=to(0,center),[X,Z]=to(1,center)
 const c=X-x,s=Z-z
 for(const id of ['beltSlope','beltFlat']){
  const m=mats[tag+id]=mats.comb.clone()
  m.customProgramCacheKey=()=>tag+id
  m.onBeforeCompile=shader=>{
   shader.uniforms.treadPhase=phase
   const slope=id==='beltSlope'?dy:0
   shader.vertexShader='uniform float treadPhase;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n'+
    'float lane=dot(position.xz-vec2('+x.toFixed(6)+','+z.toFixed(6)+'),vec2('+(-s).toFixed(8)+','+c.toFixed(8)+'));\n'+
    'float progress=lane<0.0?treadPhase:1.0-treadPhase;\n'+
    'transformed+=vec3('+(c*dx).toFixed(8)+','+slope.toFixed(8)+','+(s*dx).toFixed(8)+')*progress;')
  }
 }
}
function tread(a,b,h,z,w,c,m='comb'){
 face([[a,h,z+w/2],[b,h,z+w/2],[b,h,z-w/2],[a,h,z-w/2]],c,m,[0,0,0,1,1,1,1,0])
}
function turn(x,y,z,s){
 const centre=y+.587,r=.485
 for(let j=0;j<16;j++){
  const p=t=>[x+s*r*Math.sin(t),centre+r*Math.cos(t),z]
  const a=p(j*PI/16),b=p((j+1)*PI/16)
  face([a,b,[x,centre,z]],'9fbac2','rail')
  const q=(i,u,v)=>{
   const t=(i+j)*PI/16
   return [x+s*(r+u*.044)*Math.sin(t),centre+(r+u*.044)*Math.cos(t),z+v*.052]
  }
  for(const t of [-1,1]){
   const side=[q(0,-1,t),q(0,1,t),q(1,1,t),q(1,-1,t)]
   face(s*t<0?side:side.reverse(),'1d2129')
   const edge=[q(0,t,-1),q(1,t,-1),q(1,t,1),q(0,t,1)]
   face(s*t<0?edge:edge.reverse(),t<0?'13171c':'343840')
  }
 }
 block(x+s*.244,z,.513,.108,y+1.12,y-.06,false)
}
function beltSide(z,bottom,top,start,end,low,high){
 // Blend the handrail in and out of the rake over the first and last
 // combs. Keep the steps on the original constant-velocity track.
 const r=Math.min(.69,(start-bottom)*.83,(top-end)*.83)
 const rise=r*(high-low)/(end-start)
 const knots=[[bottom,low]]
 for(let j=0;j<=4;j++){
  const t=j/4
  knots.push([start-r+2*r*t,low+rise*t*t])
 }
 const count=Math.ceil((end-start-2*r)/1.63)
 for(let i=1;i<count;i++)knots.push([mix(start+r,end-r,i/count),mix(low+rise,high-rise,i/count)])
 for(let j=0;j<=4;j++){
  const t=j/4
  knots.push([end-r+2*r*t,high-rise*(1-t)*(1-t)])
 }
 knots.push([top,high])
 for(let j=0;j<knots.length-1;j++){
  const [a,y]=knots[j],[b,v]=knots[j+1]
  ribbon(a,b,y,v,z,.235,-.214,.217,steel)
  ribbon(a,b,y,v,z,.201,.217,.245,'292f36')
  face([[a,y+.243,z],[b,v+.243,z],[b,v+1.023,z],[a,y+1.023,z]],'9cbfc7','rail')
  if(a>start+.02&&b<end+.02)box(a,y+.241,z,.013,.776,.019,'84959b')
  ribbon(a,b,y,v,z,.088,.988,1.026,'8a949e')
  ribbon(a,b,y,v,z,.103,1.026,1.114,'1b1f25')
  ribbon(a,b,y,v,z,.061,1.114,1.122,'363b40')
  obstacle(a,b,z,.136,y-.28,v+1.15)
 }
 turn(bottom,low,z,-1)
 turn(top,high,z,1)
}
// L includes both comb plates. H is the rise, independent of the lower
// floor. A tag assigns each oriented pair its own world-space animation.
export function escalators(L,H,tag='',baseY=0,center=beltCentre,wide=false){
 const apron=Math.min(6.17,Math.max(3.45,L-H*1.82))
 const start=wide?1.765:apron*2.77/6.17,end=wide?L-3.08:L+start-apron,n=Math.round(H/.2)
 const dx=(end-start)/n,dy=H/n
 const Y=baseY+H,bottom=.85,top=L-Math.min(1.41,(L-end)*.57)
 const spacing=wide?.954:.83,rail=wide?.809:.655,half=rail-.115
 treadMaterial(dx,dy,tag,center)
 for(const z of [center-spacing,center+spacing]){
  for(const [a,b,y,v] of [[0,start,baseY,baseY],[start,end,baseY,Y],[end,L,Y,Y]]){
   ribbon(a,b,y,v,z,2*spacing-.066,-.986,-.011,'898c8f',true)
   if(a===end)rest(a,b,z,2*rail+.128,Y)
   else path((a+b)/2,z,b-a,2*rail+.128,y,v)
   soffit(a,b,y,v,z,2*spacing-.1)
   for(let s of [-1,1]){
    ribbon(a,b,y,v,z+s*(half+.012),.055,-.052,.239,wide?'414856':'343a40')
    if(wide)ribbon(a,b,y,v,z+s*(half+.011),.039,.239,.257,'91a8b7')
    ribbon(a,b,y,v,z+s*(spacing-.06),.069,-.88,-.795,'c3c6c6')
   }
  }
  for(let i=-4;i<n+3;i++){
   const x=start+i*dx,y=baseY+Math.max(0,Math.min(H,(i+1)*dy))+.014
   const m=tag+(i>=-1&&i<n-1?'beltSlope':'beltFlat')
   tread(x,x+dx,y,z,2*half,wide?'f8faff':'d3d8dc',m)
   face([[x,y-dy-.018,z-half],[x,y-dy-.018,z+half],[x,y,z+half],[x,y,z-half]],wide?'98a4af':'747a80',m,[0,0,1,0,1,1,0,1])
  }
  for(const s of [-1,1]){
   const x=s<0?start:end,h=(s<0?baseY:Y)+.031
   const outside=s<0?0:L,r=x+s*dx*3
   box((outside+r)/2,h-.061,z,Math.abs(r-outside),.06,2*spacing-.023,'90979e')
   tread(Math.min(r,outside),Math.max(r,outside),h+.002,z,2*rail+.089,'ffffff')
   slab(r+s*.024,h+.005,z,.047,2*half+.04,'d6a93f')
   for(const side of [-1,1]){
    const head=s<0?bottom:top
    const edge=z+side*rail
    box(head-s*.108,h+.007,edge,.581,.224,.234,'464c52')
    box(head+s*.123,h+.037,edge,.119,.108,.246,'1d2024')
    box(head-s*.104,h+.229,edge,.542,.019,.235,'b5bec5')
    if(wide){
     // A brushed guard and round instruction markers at the return wheel.
     box(head+s*.112,h+.238,edge,.219,.042,.213,'b7c3c9')
     at(head,edge-side*.013,0,()=>{
      for(let i=0;i<3;i++){
       const U=(i-1)*.104
       for(let j=0;j<8;j++){
        const p=t=>[U+.043*Math.cos(t*PI/4),h+.397+.043*Math.sin(t*PI/4),0]
        face([[U,h+.397,0],p(j),p(j+1)],i===1?'8bafc9':'deded5','rail')
       }
      }
     })
    }
   }
  }
  for(const s of [-1,1])beltSide(z+s*rail,bottom,top,start,end,baseY,Y)
 }
}

function clippedBed(x,z,w,d,H,index){
 box(x,-.018,z,w,H,d,'b6b2ac')
 box(x,H-.098,z,w+.04,.107,d+.04,'d3cfca')
 slab(x,H+.011,z,w-.18,d-.18,'57453c')
 block(x,z,w,d,Math.max(.86,H+.42),0,false)
 for(let j=0;j<Math.ceil(d/.32);j++){
  const u=z-d/2+.153+j*.32
  for(let k=0;k<Math.ceil(w/.355);k++){
   const v=x-w/2+.16+k*.355,c=['7c4e37','884531','985946','744637'][(j+3*k+index)%4]
   for(let i=0;i<3;i++){
    const t=i*PI/3+.47*Math.sin(j+k),a=.344*Math.cos(t),b=.344*Math.sin(t)
    const lo=H-.024,high=H+.389+.058*Math.sin(k+1.71*j)
    face([[v-a,lo,u-b],[v+a,lo,u+b],[v+a*.58,high,u+b*.58],[v-a*.58,high,u-b*.58]],c,'leaf',undefined,
     [-b,.36,a,-b,.36,a,-b,.78,a,-b,.78,a],[.38,.41,1,.94])
   }
  }
 }
}
function potted(x,y,z){
 pole(x,y,z,.227,.517,'bb6e3d',18,.289)
 pole(x,y+.489,z,.298,.068,'db8757',18)
 pole(x,y+.555,z,.26,.018,'54423a',16)
 pole(x,y+.548,z,.036,.233,'59533b',7)
 // Dark tied covers on the winter planters.
 const n=16,rows=[[.646,.146],[.782,.301],[1.079,.349],[1.329,.261],[1.467,.047]]
 function P(j,i){
  const [h,r]=rows[j],a=i*2*PI/n
  const d=r*(1+.089*Math.sin(i*2.7489+j*.52))
  return [x+Math.cos(a)*d,y+h+.023*Math.sin(i*2.356),z+Math.sin(a)*d]
 }
 for(let i=0;i<n;i++){
  for(let j=0;j<rows.length-1;j++){
   face([P(j,i),P(j+1,i),P(j+1,i+1),P(j,i+1)],i%3?'294842':'203f39')
  }
  face([P(4,i),[x,y+1.518,z],P(4,i+1)],'2d4d44')
 }
}
function sideGarden(L,H){
 // The planted end widens in four terraces beside the low glass stair.
 for(let j=0;j<4;j++){
  const depth=2.73+.713*j
  clippedBed(.773+j*1.345,-3.17-depth/2,1.293,depth,.23+j*.532,j)
 }
 const top=L-2.64
 // The grey base picks up both offsets of the glass wing and steps
 // back under the planting. The passage under the high flight stays open.
 const run=(L-5.82)/3
 function panels(a,b,z,d,y,v){
  const top=x=>mix(y,v,(x-a)/(b-a))-.873
  const n=Math.ceil((b-a)/1.35)
  const edge=z-d/2
  for(let i=0;i<n;i++){
   const l=mix(a,b,i/n),r=mix(a,b,(i+1)/n)
   const Y=top(l),V=top(r)
   face([[r,0,edge],[l,0,edge],[l,Y,edge],[r,V,edge]],i%3?'998f89':'a09891')
   face([[l,0,edge+d],[r,0,edge+d],[r,V,edge+d],[l,Y,edge+d]],'897d74')
   box(l,.01,edge,.019,Y-.004,.029,'71655d')
   for(let h=1.38;h<Y;h+=1.38)box((l+r)/2,h,edge-.01,r-l,.018,.03,'776f68')
   obstacle(l,r,z,d,0,V)
  }
  for(const q of [a+.021,b-.021]){
   const cap=top(q)
   box(q,.007,z,.036,cap-.007,d+.039,'a29b98')
   for(let h=1.38;h<cap;h+=1.38)box(q,h,z,.038,.018,d+.045,'756d69')
  }
 }
 const first=run+1.59,second=first*2
 panels(4.96,run,-2.35,1.21,4.96/run*H/3,H/3)
 panels(run,first,-2.35,1.21,H/3,H/3)
 panels(first,first+run,-3.31,1.87,H/3,2*H/3)
 panels(first+run,second,-3.31,1.87,2*H/3,2*H/3)
 panels(second,top,-5.07,1.37,2*H/3,H)
 panels(top,L-.65,-5.07,1.37,H,H)
 box(top+.435,H+.07,-4.745,.852,.108,3.42,'ded3c3')
 obstacle(top,top+.71,-4.744,3.7,H-.17,H+1.44)
 for(let j=0;j<5;j++)potted(top+.433,H+.176,-3.342-j*.685)
 box(L,H+.1,-deckHalf+.102,.063,1.13,.072,steel)
}

// The raised wordmark and sun sit on the curved return, above the bronze
// mullion. The letters are separate from the continuous three-tone fascia.
function quanHui(){
 const Y=4.415
 const crimson='a21f37',amber='e4aa31',shade='7d4d31'
 // Ring sections are mitred at every vertex. Side walls meet the face
 // exactly, including the tapered end of the red crescent.
 function rim(x,y,r0,r1,a,b,depth,color,steps=24,taper=false){
  const p=(i,r,z)=>{
   const angle=mix(a,b,i/steps)
   return [x+Math.cos(angle)*r,Y+y+Math.sin(angle)*r,z]
  }
  for(let i=0;i<steps;i++){
   const width=k=>taper?mix(r0,r1,Math.pow(Math.sin(k/steps*PI),.63)):r1
   const A=p(i,r0,depth),B=p(i,width(i),depth)
   const C=p(i+1,width(i+1),depth),D=p(i+1,r0,depth)
   if(i===0&&taper)face([A,C,D],color)
   else if(i===steps-1&&taper)face([A,B,D],color)
   else face([A,B,C,D],color)
   for(const [u,v] of [[A,D],[C,B]])face([u,v,[v[0],v[1],0],[u[0],u[1],0]],shade)
   if(!taper){
    if(i===0)face([A,[A[0],A[1],0],[B[0],B[1],0],B],shade)
    if(i===steps-1)face([D,C,[C[0],C[1],0],[D[0],D[1],0]],shade)
   }
  }
 }
 for(const s of [-1,1])box(s*.22,Y-.025,-.081,.058,.462,.218,'514037')
 rim(.015,-.04,.388,.538,-1.77,2.15,.097,crimson,30,true)
 rim(.015,-.04,.334,.418,-.37,2.41,.112,amber,25,true)
 for(let j=0;j<7;j++){
  const a=.51+.258*j
  rim(.015,-.04,.516,[.731,.83,.749,.91,.786,.744,.839][j],a-.049,a+.049,.092,amber,2)
 }
 label(-.124,Y-.296,.128,.824,.489,(c,W,H)=>{
  text(c,'全惠',W*.503,H*.529,H*.874,'#321e18',undefined,900,W*.99)
  text(c,'全惠',W*.487,H*.479,H*.874,'#fffdf2',undefined,900,W*.972)
 },512,304)
}

// The location and curved glass are visible from the B1 stair. Only the
// shopfront is documented. Its depth and the door spacing are estimates.
function curvedGlazing(L,H){
 const u=L-.58,end=L+11.32,base=-6.355,back=-1.06,r=1.94,h=H-.998
 const loop=[[u,back]],segments=18
 for(let i=0;i<=segments;i++){
  const a=i*PI/(2*segments)
  loop.push([u+r*(1-Math.cos(a)),base+r*(1-Math.sin(a))])
 }
 loop.push([end,base],[end,back])
 poly(loop,h,'4a403a','solid',h)
 // Offset each joint along the angle bisector, sharing the corners of
 // both the metal bands and the panes. This avoids cracks on the bend.
 const rings=loop.map(([x,z],i)=>{
  const normal=(a,b)=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)
   return [dz/d,-dx/d]
  }
  const [a,b]=normal(loop.at(i-1),[x,z]),[c,d]=normal([x,z],loop[(i+1)%loop.length])
  const f=1+a*c+b*d
  return (offset,y)=>[x+(a+c)*offset/f,y,z+(b+d)*offset/f]
 })
 for(let i=0;i<loop.length;i++){
  const next=(i+1)%loop.length,A=rings[i],B=rings[next]
  const arc=i>0&&i<=segments,doors=i===segments+1
  function band(y,Y,offset,c,kind='solid'){
   face([B(offset,y),A(offset,y),A(offset,Y),B(offset,Y)],c,kind)
   if(kind==='solid'){
    face([A(0,Y),B(0,Y),B(offset,Y),A(offset,Y)],c)
    face([A(0,y),A(offset,y),B(offset,y),B(0,y)],'4e4138')
   }
  }
  if(!doors)band(.015,.178,.128,'514d4b')
  band(3.914,4.141,.24,'655549')
  band(4.283,4.543,.24,'b58943')
  band(4.686,4.919,.24,'b5b3b1')
  band(6.239,h,.171,'6c5141')
  if(arc){
   band(.18,3.91,.065,'304151','glass')
   band(1.56,1.612,.138,'322f2c')
   band(4.92,6.22,.065,'35434e','glass')
   band(6.18,6.257,.129,'372f2d')
  }
  span(loop[next],loop[i],w=>{
   block(0,0,w,.166,h,.001,false)
   if(arc){
    if(i%6===0)box(-w/2,.168,.092,.062,6.067,.158,'382f2d')
    return
   }
   const n=Math.ceil(w/1.25),d=w/n
   for(let j=0;j<n;j++){
    const x=-w/2+(j+.5)*d
    const door=doors&&j>=n-2,pier=doors?j===n-3||j===2:n>3&&j%4===1
    if(doors&&!door)box(x,.015,.064,d,.163,.128,'514d4b')
    box(x-d/2,.146,.093,.061,6.06,.158,'382f2d')
    plane(x,4.917,.069,d-.029,1.3,j%3?'344551':'43535e','glass')
    if(pier){
     box(x,.17,.109,d-.051,3.74,.127,'82553b')
     box(x,2.71,.175,d-.047,.013,.01,'493229')
    }else if(door){
     plane(x,2.754,.063,d-.038,1.158,'47535b','glass')
     box(x,2.678,.094,d,.079,.144,'342d27')
     plane(x,.04,.138,d-.094,2.633,'324451','glass')
     for(const s of [-1,1])box(x+s*(d/2-.048),.04,.157,.049,2.632,.078,'3b3733')
     for(const Y of [.047,2.584])box(x,Y,.154,d-.038,.081,.089,'574d42')
     const knob=x+(j===n-1?-1:1)*(d/2-.163)
     pole(knob,.583,.283,.022,1.266,'b6b2ad',8)
     for(const Y of [.651,1.773])box(knob,Y,.228,.031,.033,.122,'9f9f9a')
     slab(x,.049,.441,d,.608,'787474')
     slab(x,.051,.261,d,.099,'aca8a2')
    }else{
     plane(x,.178,.064,d-.025,3.729,j%3?'374853':'344656','glass')
     box(x,1.56,.085,d,.052,.118,'392f2c')
    }
    if(j)box(x-d/2,6.255,.175,.017,h-6.26,.015,'44382f')
   }
   box(0,6.18,.083,w,.077,.102,'3c3632')
   if(doors){
    const m=w/2-d
    slab(m,.042,1.373,2*d+.39,1.231,'484644')
    for(let k=-7;k<=7;k++)slab(m,.047,1.373+k*.071,2*d+.31,.011,'575555')
   }
  })
 }
 const a=1.051,rad=r+.307
 at(u+r-rad*Math.cos(a),base+r-rad*Math.sin(a),PI/2+a,quanHui)
}
// Raised sheet-metal C5 on the light stone corner pier. Build the strokes
// with their returns so the letters also read from a grazing angle.
function metalLetters(y){
 const strip=(points,d)=>{
  for(let i=0;i<points.length-1;i++){
   const [x,h]=points[i],[X,H]=points[i+1],r=Math.hypot(X-x,H-h)
   const a=(x+X)/2,b=(h+H)/2,dx=(X-x)/r,dy=(H-h)/r
   const p=(s,t,z)=>[.864*(a+s*dx*(r/2+.016)-dy*t*d),y+.864*(b+s*dy*(r/2+.016)+dx*t*d),z]
   const outer=.174,inner=.055
   face([p(-1,-1,outer),p(1,-1,outer),p(1,1,outer),p(-1,1,outer)],'f2eee8')
   for(const s of [-1,1]){
    const row=[p(-1,s,inner),p(1,s,inner),p(1,s,outer),p(-1,s,outer)]
    face(s===-1?row:row.reverse(),'9fa2a3')
   }
   if(i===0||i===points.length-2){
    const s=i===0?-1:1
    const row=[p(s,-1,inner),p(s,1,inner),p(s,1,outer),p(s,-1,outer)]
    face(s>0?row:row.reverse(),'858b8d')
   }
  }
 }
 const arc=(x,h,r,t,u)=>Array.from({length:25},(_,j)=>{
  const a=mix(t,u,j/24)
  return [x+r*Math.cos(a),h+r*Math.sin(a)]
 })
 strip(arc(-.793,0,.65,.53,2*PI-.53),.085)
 strip([[1.251,.653],[.426,.653],[.377,.049],...arc(.788,-.164,.477,2.53,-2.536)],.084)
}
// The stair runs obliquely to C5-1. Close the widening wedge between the
// flights and the rear facade, with a splayed end clear of the through deck.
// Coordinates here are relative to the head of the stair.
function wing(H){
 const start=-20.5,end=13.25,near=8.75,rear=14.92
 const corner=[6.06,23.76]
 const shape=[[start,near],[end,near],[end,14.43],corner,[start,rear]]
 const recess=[[start,near],[1.26,near],[1.26,14.43],[end,14.43],corner,[start,rear]]
 poly(shape,H-.3,'9b9084','solid',H-.3)
 poly(recess,18.42,'b4b2ac','roof',.27)
 const bays=(a,b,returnWall=false)=>span(a,b,w=>{
  const n=Math.ceil(w/1.55),pitch=w/n
  // Two storeys of grey curtain wall carry the stepped copper screen.
  block(0,0,w,.33,returnWall?18.85:H-.3,0,false)
  for(const [low,high] of [[.21,3.95],[4.83,8.32],...(returnWall?[[9.59,18.1]]:[])]){
   for(let i=0;i<n;i++){
    const x=(i+.5)*pitch-w/2
    plane(x,low,.024,pitch-.024,high-low,i%4?'394955':'425761','glass')
    box(x-pitch/2,low,.092,.069,high-low,.158,'403e3e')
    if(returnWall&&low>9){
     box(x-.34,low,.24,.39,high-low,.36,'85503a')
     box(x+.34,low,.21,.105,high-low,.43,'996244')
    }else{
     box(x,high-.79,.08,pitch,.066,.089,'383935')
     // Pale piers and deep window returns below the projecting screen.
     const width=i%4===0?.68:i%3===0?.44:.21
     box(x-pitch/2,low,.14,width,high-low,.315,i%4===0?'bab5af':'c8c6c2')
     box(x-pitch/2,low+.71,.303,width,.016,.013,'837f79')
     if(i%4===0&&low<1){
      box(x-pitch/2,2.58,.381,.149,.223,.192,'57534d')
      box(x-pitch/2,2.53,.38,.133,.057,.153,'fff4d4','lit')
     }
    }
   }
  }
  for(const [low,h,c] of [[.003,.22,'6c6661'],[3.94,.89,'c7c4bf'],[8.31,.76,'8d8781']]){
   box(0,low,.083,w,h,.32,c)
   for(let j=1;j<n;j++)box(j*pitch-w/2,low,.244,.019,h,.013,'423e3c')
  }
  if(returnWall){
   for(const h of [8.95,18.03]){
    box(0,h,.153,w+.12,.812,.84,'c7b5a2')
    box(0,h+.806,.144,w+.15,.086,.883,'e0d6cc')
   }
  }
 })
 bays([end,near],[start,near])
 bays([start,near],[start,rear],true)
 bays(corner,[end,14.43],true)
 bays([end,14.43],[end,near])
 // Step the upper face out over the glazing, leaving the lower floor
 // recessed alongside the moving handrails.
 const b=.52,w=b-start,mid=(start+b)*.5
 box(mid,H-.048,8.419,w,9.38,1.024,'3d444d')
 block(mid,8.19,w,1.448,H+9.4,H-.48,false)
 for(const [h,d] of [[-.462,.654],[8.55,.962]]){
  box(mid,H+h,8.095,w,d,1.64,'b6a99e')
  for(let j=1;j<13;j++)box(start+w*j/13,H+h,7.272,.016,d,.009,'8f8175')
 }
 for(let i=0;i<5;i++)box(start+.263,H+i*1.9,8.21,.647,1.884,1.943,'d2c7ba')
 const n=34,pitch=(w-.568)/n
 for(let i=0;i<n;i++){
  at(b-(i+.5)*pitch,7.89,PI,()=>{
   plane(0,H+.17,.026,pitch-.009,8.373,'385260','glass')
   const u=i%4===1?1.114:.43,d=i%3===0?.374:.575
   box(.074,H+u,.136+d*.5,.103,8.529-u,d,'895e46')
   box(.074,H+u,.14+d,.117,8.527-u,.024,'b08365')
   if(i%3===0)box(-.152,H+.172,.11,.307,8.37,.117,'785038')
  })
 }
}
// At the top the entrance turns back along the screen for a full bay
// before meeting the C5 pier. The open apron is timber all the way to it.
function portal(H){
 const back=14.06,side=1.329,turn=8.806
 box(6.6,H-.975,10.51,13.26,.937,7.82,'a99b8b')
 slab(6.6,H-.016,10.51,13.26,7.82,'ddd5cf','planks',5)
 path(6.6,10.51,13.26,7.82,H-.016)
 // Back wall and the perpendicular double-height return. Clipped bronze
 // panels interrupt the glazing above and below the transom independently.
 function facade(w,n,doorway){
  const d=w/n
  const a=-w/2
  for(const [l,r] of doorway?[[a,a+d],[a+3*d,w/2]]:[[a,w/2]]){
   box((l+r)/2,H-.1,-.239,r-l,9.47,.434,'27303a')
   block((l+r)/2,-.188,r-l,.453,H+9.4,H-.17,false)
  }
  if(doorway)box(a+2*d,H+3,-.239,2*d,6.37,.434,'27303a')
  for(let i=0;i<n;i++){
   const x=-w/2+d*(i+.5)
   const open=doorway&&(i===1||i===2)
   for(const [lo,hi] of [[.036,2.99],[3.065,4.17],[4.31,5.89],[5.951,8.53]]){
    if(open&&lo<1)continue
    const upper=lo>4
    const panel=doorway?upper&&i===4||!upper&&i===0:
      upper?(i===1||i===4):i===0||i===2
    if(panel)box(x,H+lo,.04,d-.029,hi-lo,.11,i%2?'8f5e47':'a76b4e')
    else plane(x,H+lo,.027,d-.022,hi-lo,(i+lo)%2<1?'3d5667':'425b6b','glass')
   }
   const above=doorway&&i===2?3:.013
   box(x-d*.5,H+above,.082,.049,8.542-above,.145,bronze)
   box(x,H+3,.062,d,.076,.119,bronze)
   box(x,H+5.89,.062,d,.061,.119,'514940')
   if(open){
    const hinge=x+(i===1?-1:1)*(d*.5-.05)
    box(hinge,H+.037,-d/2,.033,2.923,d,'c9dee2','rail')
    box(hinge,H+.037,-d,.043,2.923,.049,bronze)
    for(const y of [.055,2.831])box(hinge,H+y,-d/2,.079,.122,d,bronze)
    for(const s of [-1,1])box(hinge+s*.061,H+.65,-d+.136,.042,1.61,.051,'d7cab5')
    block(hinge,-d/2,.071,d,H+3,H-.11,false)
   }
  }
  box(0,H+4.17,.095,w,.143,.194,bronze)
  box(0,H+8.52,.286,w,.982,1.09,'d9d0c5')
  for(let i=1;i<n;i++)box(i*d-w/2,H+8.533,.836,.015,.957,.02,'928c82')
 }
 const jamb=9.69
 at((side+jamb)*.5,back,PI,()=>facade(jamb-side,7,true))
 at(side,(back+turn)*.5,-PI/2,()=>facade(back-turn,5,false))
 // Keep the threshold flush with the open leaves. Centre the narrow
 // projecting head on the two open bays, clear of the upper glazing.
 const bay=(jamb-side)/7,doorX=jamb-2*bay
 box(doorX,H+3.069,back-.411,2*bay+.31,.084,.816,'3e3837')
 box(doorX,H+3.139,back-.819,2*bay+.338,.023,.056,'67584d')
 box(doorX,H-.076,back,2*bay-.154,.079,.49,'797575')
 for(const v of [-.206,-.157,.189])slab(doorX,H+.007,back+v,2*bay-.155,.023,'b8b7b6')
 // Panel joints wrap both the near and the distant pale piers.
 function pier(u,v,w,d,n){
  box(u,H-.071,v,w,9.558,d,'978f87')
  block(u,v,w,d,H+9.49,H-.092,false)
  const rows=[0,1.66,3.37,4.32,6.05,7.81,8.54,9.51]
  for(let j=1;j<rows.length;j++){
   const y=H+rows[j-1],height=rows[j]-rows[j-1]-.015,c=j%2?'e4ddd5':'e2ddd8'
   for(let i=0;i<n;i++)box(u+(i-(n-1)/2)*w/n,y,v-d/2-.046,w/n-.016,height,.106,c)
   for(let sign of [-1,1])for(let i of [-1,1]){
    box(u+sign*(w/2+.041),y,v+i*d/4,.106,height,d/2-.016,c)
   }
  }
 }
 pier(11.45,13.595,3.52,1.69,3)
 at(11.45,12.635,PI,()=>metalLetters(H+8.145))
 pier(.537,7.63,1.94,2.357,2)
 // Low metal enclosure against the corner beside the landing comb.
 box(.856,H-.022,6.399,1.027,1.058,.099,'a2998d')
 box(.856,H+1.036,6.399,1.048,.022,.102,'c0b8b0')
 box(.856,H+.047,6.342,.011,.968,.016,'7e746b')
 block(.856,6.399,1.04,.10,H+1.06,H-.045,false)
 // The reveal at the front corner carries two small projecting fittings.
 for(const x of [.31,.62]){
  box(x,H+2.83,6.298,.065,.176,.146,'857c75')
  box(x+.041,H+2.876,6.193,.184,.094,.13,'ddd6ca')
 }
 at(side,9.09,-PI/2,()=>{
  box(0,H,.273,.738,1.42,.54,'705846')
  box(0,H+.079,.558,.686,1.289,.044,'967b63')
  box(0,H,.293,.817,.139,.706,'aca8a1')
  box(-.213,H+.681,.591,.041,.243,.043,'49413c')
  face([[-.1,H+.74,.59],[.1,H+.74,.59],[0,H+.94,.59]],'e5bb59')
  block(0,.283,.779,.691,H+1.43,H-.06,false)
 })
 // The outside of the recess meets the bronze screen on the trunk.
 at(13.134,9.599,PI/2,()=>{
  const w=6.179
  box(0,H+.011,0,w,.139,.177,'d1c7bb')
  box(0,H+1.209,0,w,.074,.109,'986349')
  for(let i=0;i<=4;i++)box((i-2)*w/4,H+.1,0,.055,1.13,.067,'87502f')
  for(let i=0;i<4;i++)plane((i-1.5)*w/4,H+.156,0,w/4,1.045,'ffffff','pickets')
  block(0,0,w,.073,H+1.27,H-.1,false)
 })
}
// A single line crosses the grey paving and turns into the timber section.
// Clip both edges together at the mitre to avoid coplanar overlap.
function track(H){
 const x=5.94,z=.64,end=15.07,slope=.46
 const k=Math.hypot(1,slope),m=slope/(k+1)
 for(const [half,y,c] of [[1.15,H-.006,'d68147'],[.026,H,'f4e8d5']]){
  const a=t=>[.025,y,z+t],b=t=>[x-m*t,y,z+t],d=t=>[end,y,z+(end-x)*slope+t*k]
  face([a(half),b(half),b(-half),a(-half)],c)
  face([b(half),d(half),d(-half),b(-half)],c)
 }
}

// The adjacent short spur at the side of C5 keeps its original threshold.
export function isGardenStair({a,b}){
 return Math.hypot(a[0]-30,a[1]+49)<.01&&Math.hypot(b[0]-51,b[1]+59.5)<.01
}
export function atRearDoor(x,z){
 const u=(2*(x-51)-(z+59.5))/Math.sqrt(5),v=(x-51+2*(z+59.5))/Math.sqrt(5)
 return u>=0&&u<=13.14&&Math.abs(v-6.495)<.02
}
export function grandStair({a,b,h}){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),heading=Math.atan2(dz,dx)
 section('C5 · garden stair')
 at(a[0],a[1],heading,()=>{
  stoneStairs(L,h)
  escalators(L,h,'',0,4.717,true)
  sideGarden(L,h)
  curvedGlazing(L,h)
 })
 at(b[0],b[1],heading,()=>{
  // Staggered ash pavers at the stair. The dark timber starts at the door.
  for(let i=0;i<21;i++){
   const x=.143+i*.285
   let z=-6.454,k=0
   while(z<6.447){
    const next=Math.min(6.454,z+(k===0?.455+(i%4)*.177:1.185))
    const c=['b9bcc1','bcbfc3','a9acb2','b8b8ba','d2d2d1','a3a6aa'][(i*5+k*7+(i*k)%7)%6]
    slab(x,h-.013,(next+z)*.5,.282,next-z-.004,c,'pave',3.5)
    z=next;k++
   }
  }
  slab(5.995,h-.009,0,.054,13.04,'646367')
  track(h)
  wing(h)
  portal(h)
 })
 section('Skywalk · stairs')
}
