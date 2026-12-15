import * as T from 'three'
import {canvas, model, pole, text} from './geometry.js'
import {marks} from './marks.js'

const cloth=[], {PI,sin,cos}=Math
const NX=56, NY=28, PERIOD=8
const WIDTH=2.46, HEIGHT=WIDTH*2/3
let weave

function threads(){
 const t=canvas(128,128,(c,w,h)=>{
  const im=c.createImageData(w,h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const a=cos(i*PI/4),b=sin(j*PI/4)
   const v=123+46*(a+b)+24*cos((i+j)*PI/8)+8*sin((i-j)*PI/2)
   const p=(j*w+i)*4
   im.data[p]=im.data[p+1]=im.data[p+2]=v;im.data[p+3]=255
  }
  c.putImageData(im,0,0)
 },true)
 t.colorSpace=T.NoColorSpace
 t.repeat.set(36,24)
 return t
}
function print(index){
 return canvas(1536,1024,(c,w,h)=>{
  c.fillStyle=index===1?'#df1d20':'#0f1e9b'
  c.fillRect(0,0,w,h)
  if(index===1){
   // A 30 by 20 construction grid. Each minor star points to the major centre.
   c.fillStyle='#ffdc34'
   for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const angle=r===3?-PI/2:Math.atan2(5-y,5-x)
    c.beginPath()
    for(let n=0;n<10;n++){
     const a=angle+n*PI/5, b=r*(n%2?(3-Math.sqrt(5))/2:1)
     c.lineTo(w*(x+cos(a)*b)/30,h*(y+sin(a)*b)/20)
    }
    c.closePath();c.fill()
   }
  }else{
   c.drawImage(index?marks.i:marks.a,458,124,620,620)
   text(c,index?'中关村人工智能研究院':'北京中关村学院',w/2,843,77,'white','"STKaiti", "KaiTi", serif',600,1180)
  }
  // Narrow folded hems and a double row of running stitches.
  c.lineWidth=15;c.strokeStyle='#17091633';c.strokeRect(7,7,w-14,h-14)
  c.lineWidth=2;c.strokeStyle='#ffffff55';c.strokeRect(15,15,w-30,h-30)
  c.setLineDash([4,3]);c.strokeStyle='#f5e6ce87'
  c.strokeRect(7,7,w-14,h-14);c.strokeRect(19,19,w-38,h-38)
  c.setLineDash([]);c.fillStyle='#f4f3e9';c.fillRect(0,0,24,h)
  c.fillStyle='#afaaa050';c.fillRect(18,0,6,h)
  // Low-amplitude variation survives in the static, texture-only GLB.
  const img=c.getImageData(0,0,w,h), data=img.data
  // Tile a small irregular weave so PNG compression stays effective.
  const grain=new Int8Array(64)
  let state=1073
  for(let y=0;y<h;y++){
   for(let x=0;x<64;x++){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    grain[x]=(state>>>27)*.17-2.52+((x^y)&1?4:-3)
   }
   for(let x=0;x<w;x++){
    const k=(w*y+x)*4,v=grain[x&63]
    data[k]+=v;data[k+1]+=v;data[k+2]+=v
   }
  }
  c.putImageData(img,0,0)
 })
}
export function flag(index){
 const x=(index-1)*3.03, y=index===1?14.8:14.06, z=2.39
 const tex=print(index)
 weave??=threads()
 const mat=new T.MeshPhysicalMaterial({
  map:tex,roughness:.74,metalness:0,side:T.DoubleSide,
  specularIntensity:.19,sheen:.22,sheenColor:0xd9dbe2,sheenRoughness:.81,
  emissiveMap:tex,emissive:0x414141,bumpMap:weave,bumpScale:.00054
 })
 // Resolve the crossed warp and weft near the camera, then smoothly filter
 // out the threads as they become smaller than one screen pixel.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 st=vMapUv*vec2(420.,280.);
   float yarn=sin(st.x*6.28318)*.46+sin(st.y*6.28318)*.54;
   float mask=1.-smoothstep(.14,.72,max(fwidth(st.x),fwidth(st.y)));
   float fleck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
   float twist=sin(vMapUv.y*41.+vMapUv.x*10.+cos(9.*vMapUv.x))+cos(vMapUv.x*24.-vMapUv.y*19.);
   diffuseColor.rgb*=.842+.16*yarn*mask+.08*fleck+.027*twist;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.23,.67,.10))),.077);`)
   .replace('#include <opaque_fragment>',`
   vec3 toSun=normalize(mat3(viewMatrix)*vec3(-.67,.88,.65));
   float scatter=pow(max(dot(-normal,toSun),0.),1.43);
   outgoingLight+=diffuseColor.rgb*scatter*.51;
   outgoingLight+=vec3(.007,.006,.006)*(.82+fleck);
   #include <opaque_fragment>`)
 }
 const g=new T.PlaneGeometry(WIDTH,HEIGHT,NX,NY)
 g.attributes.position.setUsage(T.DynamicDrawUsage)
 g.attributes.normal.setUsage(T.DynamicDrawUsage)
 g.boundingSphere=new T.Sphere(new T.Vector3(1,-1,0),3.2)
 const m=new T.Mesh(g,mat)
 m.name='Flag '+(index+1);m.position.set(x,y,z)
 m.castShadow=false;m.receiveShadow=true
 cloth[index]=m;model.add(m)
 for(let j=0;j<=3;j++)pole(x,y-HEIGHT*j/3-.017,z,.075,.034,'c3c6c8',14)
}

// Integrate unit warp tangents from the fixed hoist. A billow shortens its
// projection as it rolls over, while each horizontal strip keeps its length.
// All temporal frequencies are integral multiples of the common gust cycle.
export function wind(t){
 const p=t*2*PI/PERIOD
 for(let j=0;j<cloth.length;j++){
  const m=cloth[j]
  if(!m)continue
  const g=m.geometry, pos=g.attributes.position
  const shift=j*1.67, breeze=.5+.33*sin(p-.73*j)+.17*sin(3*p-shift+.46)
  const bearing=[-.33,-.06,.45][j]+.19*sin(p-.3*j)+.12*cos(2*p-shift)
  const droop=[.40,.31,.44][j]-.23*breeze
  for(let row=0;row<=NY;row++){
   const v=row/NY, edge=(2*v-1)**2
   let x=.068,y=-v*HEIGHT,z=0
   pos.setXYZ(row*(NX+1),x,y,z)
   for(let i=1;i<=NX;i++){
    const u=(i-.5)/NX
    const spiral=u*9.4-5*p+shift+.67*sin(2*p-u*3.5)+v*(1.37-.74*u)
    const twist=sin(u*3.5-3*p+1.6*j)
    const crease=sin(16.5*v/(u+.95)-3.55*u-2*p+shift)
    const ripple=sin(22.1*u-9*p-2.2*v+shift+.78*twist)
    const flutter=sin(37*u-13*p+3.6*v+shift)
    const roll=bearing+(.16+.41*u)*cos(spiral)+(.07+.21*u)*ripple+
     .13*u*u*flutter+.11*crease*(1-u)+.15*(v-.48)*twist
    const dip=-droop*(1.26-.59*u)+.14*sin(spiral-.6)+
     u*(.21*twist+.12*ripple+.095*edge*flutter)+.07*crease*(1-u)
    const stride=WIDTH/NX,flat=stride*cos(dip)
    x+=flat*cos(roll);y+=stride*sin(dip);z+=flat*sin(roll)
    pos.setXYZ(row*(NX+1)+i,x,y,z)
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
}
