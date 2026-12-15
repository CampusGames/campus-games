import * as T from 'three'

// Static horizontal light field for the two lower courtyards. Each half of
// the atlas covers 104 m x 64 m. R is light from fittings, G is occlusion
// below furniture. Store linear coefficients, not the surface colour.
const scale=4,W=832,H=256
export const atlas=new T.DataTexture(new Uint8Array(W*H*4),W,H)
atlas.minFilter=atlas.magFilter=T.LinearFilter

export function bakeCourts(model){
 const energy=new Float32Array(W*H),shadow=new Float32Array(W*H)
 function stamp(x,z,r,power,map){
  const u=(x+(x>100?-22:62))*scale-.5,v=(z+(x>100?108:88))*scale-.5
  const radius=r*scale,falloff=4/(radius*radius)
  for(let j=Math.max(0,Math.floor(v-radius));j<Math.min(H,v+radius);j++){
   for(let i=Math.max(0,Math.floor(u-radius));i<Math.min(W,u+radius);i++){
    const d=falloff*((i-u)**2+(j-v)**2)
    if(d<4)map[j*W+i]+=power*(Math.exp(-d)-.0183)
   }
  }
 }
 for(const m of model.children){
  if(!/^(Sunken courtyard|C1–3 · Sunken plaza)/.test(m.userData.group))continue
  const lit=m.userData.kind==='lit'
  if(!lit&&!['solid','signStone'].includes(m.userData.kind))continue
  const {position:p,normal:n}=m.geometry.attributes
  const indices=m.geometry.index.array
  // Boxes and slabs emit two triangles sharing the diagonal from 0 to 2.
  for(let t=0;t+5<indices.length;t+=3){
   const i=indices[t]
   if(n.getY(i)>-.99||indices[t+3]!==i||indices[t+4]!==i+2||indices[t+5]!==i+3)continue
   t+=3
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i),height=y+(x>100?4.65:5.24)
   const dx=p.getX(i+1)-x,dz=p.getZ(i+1)-z,ex=p.getX(i+3)-x,ez=p.getZ(i+3)-z
   const w=Math.hypot(dx,dz),d=Math.hypot(ex,ez),area=w*d
   if(lit){
    if(y>-.31||height<2||area<.035)continue
   }else if(height<.001||height>1.3||area<.04||area>5.9)continue
   const a=Math.ceil(w/(lit?.62:.24)),b=Math.ceil(d/(lit?.62:.24))
   for(let j=0;j<b;j++)for(let k=0;k<a;k++){
    const u=(k+.5)/a,v=(j+.5)/b
    const r=lit?3.3:.42+.69*height
    stamp(x+dx*u+ex*v,z+dz*u+ez*v,r,area/(a*b)*(lit?3.28:1.4/(r*r)),lit?energy:shadow)
   }
  }
 }
 const data=atlas.image.data
 for(let i=0;i<W*H;i++){
  data[4*i]=Math.min(255,energy[i]*128)
  data[4*i+1]=Math.min(255,shadow[i]*245)
  data[4*i+3]=255
 }
 atlas.needsUpdate=true
}

export const indirect=`
 if(wp.y<-.16){
  bool northSide=wp.x>100.;
  vec2 uv=(wp.xz+(northSide?vec2(-22.,108.):vec2(62.,88.)))/vec2(208.,64.);
  vec2 atlasRG=texture2D(courtLight,uv).rg;
  float h=wp.y+(northSide?4.65:5.24);
  float spread=smoothstep(.01,.84,atlasRG.x);
  float up=inverseTransformDirection(normal,viewMatrix).y;
  vec3 lightTint=northSide?vec3(1.,.965,.91):vec3(1.,.868,.706);
  outgoingLight+=diffuseColor.rgb*lightTint*spread*(.52+.137*up+.034*h);
  outgoingLight*=1.-.64*atlasRG.y*(1.-smoothstep(.04,.45,h));
 }
`
