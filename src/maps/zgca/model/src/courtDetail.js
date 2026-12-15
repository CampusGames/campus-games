import {at,span,plane,box,face,beam,slab} from './geometry.js'

// A real top-hung opening. The fixed pane ends at the hinge and at the
// lower rail, so it cannot show through the projecting sash from the side.
export function lite(l,r,y,h,z,tint,vent,blind=0){
 const width=r-l,x=(l+r)/2,top=y+h
 const fixed=(a,b,c=tint)=>{
  if(b-a>.002)plane(x,a,z,width,b-a,c,'glass',undefined,[.79,.79,.99,.99])
 }
 const T=y+h*.64,B=T-1.13
 let base=y
 if(vent){
  fixed(y,B)
  plane(x,B,-.074,width,T-B,'1e262d')
  const a=l+.047,b=r-.047,q=z+.324,v=z+.092
  face([[a,B,q],[b,B,q],[b,T,v],[a,T,v]],'597386','glass')
  for(const u of [a,b]){
   beam([u,B,q],[u,T,v],.041,'2b343a')
   beam([u,B+.19,z+.025],[u,B+.51,q-.106],.012,'b9baba')
  }
  box(x,B,q,width-.067,.061,.044,'283237')
  plane(x,B+.004,q+.024,width-.07,.012,'9f9b92')
  plane(x,B-.027,z+.066,width,.054,'272f34')
  base=T
 }
 if(!blind){fixed(base,top);return}
 // The exterior shader uses the tint split for the light behind the
 // pane. The recessed fabric and its hem also read in transmissive exports.
 const head=top-.51,hem=Math.max(base+.12,head-blind)
 fixed(base,hem)
 fixed(hem,head,'a6b2b6')
 fixed(head,top)
 plane(x,hem,-.262,width-.088,head-hem,'a9b0ad')
 plane(x,hem,z+.008,width-.09,.023,'66747a')
}

// Roof seams follow the main axis, clipped to the actual returns. Each
// narrow strip uses two triangles. No tessellated grid or alpha layers.
export function roofJoints(plan,y,a){
 const c=Math.cos(a),s=Math.sin(a)
 const outline=plan.map(([x,z])=>[x*c+z*s,z*c-x*s])
 at(0,0,a,()=>{
  for(const cross of [false,true]){
   const loop=cross?outline.map(([x,z])=>[z,x]):outline
   const start=Math.min(...loop.map(p=>p[1])),end=Math.max(...loop.map(p=>p[1]))
   const pitch=cross?6.26:2.97
   for(let z=start+pitch*.51;z<end;z+=pitch){
    const cuts=[]
    for(let i=0;i<loop.length;i++){
     const [x,v]=loop[i],[u,V]=loop[(i+1)%loop.length]
     if((v>z)!==(V>z))cuts.push(x+(u-x)*(z-v)/(V-v))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=0;i+1<cuts.length;i+=2){
     const t=(cuts[i]+cuts[i+1])/2,w=cuts[i+1]-cuts[i]-.41
     if(w<.25)continue
     if(cross)slab(z,y+.012,t,.037,w,'b6b7b4')
     else slab(t,y+.013,z,w,.032,'bcbcb8')
    }
   }
  }
 })
 for(let i=0;i<plan.length;i++){
  span(plan[i],plan[(i+1)%plan.length],w=>{
   slab(0,y+.016,.533,w-.63,.277,'b9b9b4')
   slab(0,y+.019,.396,w-.64,.043,'8b8f8c')
  })
 }
}
