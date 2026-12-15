import {onRoad} from './streetGrid.js'
import {underCWalk} from './cwalk.js'
import {to as worldXZ} from './geometry.js'
import {V,canvas,at,face,slab,pole,beam,box,PI,tau,rnd,pick,tint,plane,block} from './geometry.js'
export function leafMap(){
 return canvas(512,512,c=>{
  c.lineCap='round'
  for(let i=0;i<25;i++){
   let t=i*2.4,r=Math.sqrt(i/26)*(148+11*Math.sin(i*3.75)),x=256+r*Math.cos(t),y=252+r*Math.sin(t)
   c.strokeStyle='#695e4f';c.lineWidth=1.57;c.beginPath();c.moveTo(256,356);c.quadraticCurveTo(241+(x-241)*.33,y+34,x,y);c.stroke()
   for(let j=0;j<106;j++){
    let a=rnd()*tau,b=Math.sqrt(rnd())*82,X=x+b*Math.cos(a),Y=y+b*Math.sin(a)
    const v=Math.floor(98+88*rnd()+(460-Y)*.116+b*.22)
    const w=1.4+rnd()*3.4,l=4+rnd()*7,angle=a+rnd()-.45
    c.fillStyle='rgb('+(v-3)+','+v+','+(v-18)+')';c.beginPath()
    c.ellipse(X,Y,w,l,angle,0,tau);c.fill()
    c.fillStyle=j%4?'#fffad441':'#291e2826';c.beginPath()
    c.ellipse(X,Y,w,l,angle,PI,2*PI);c.fill()
    if(j%2){
     c.fillStyle='rgb('+(v-16)+','+(v-19)+','+(v-25)+')'
     c.beginPath();c.ellipse(X-l*.6,Y+l*.65,w*.75,l*.92,angle+1.41,0,tau);c.fill()
    }
   }
  }
 })
}
function clump(x,y,z,w,h,c,n=3){
 let a=rnd()*PI
 for(let i=0;i<n;i++){
  const t=a+i*PI/n,cs=Math.cos(t),sn=Math.sin(t),dx=cs*w/2,dz=sn*w/2,tilt=(rnd()-.5)*h*.92
  let u=sn*tilt,v=-cs*tilt
  const verts=[[x-dx-u,y-h/2,z-dz-v],[x+dx-u,y-h/2,z+dz-v],[x+dx+u,y+h/2,z+dz+v],[x-dx+u,y+h/2,z-dz+v]]
  face(verts,c,'leaf',undefined,[-cs,.46,-sn,cs,.46,sn,cs,1,sn,-cs,1,-sn],[.51,.57,1,1])
 }
}
export function shade(x,z,d,y=0,w=d){slab(x,y+.022,z,w,d,'ffffff','shade')}
const leafColors=['89a757','a0b962','78a35e','90aa56','a5b966','7c9e59','8fa959','699359']
export function tree(x,z,h=7,y=0,type=0,detail=1){
 const [worldX,worldZ]=worldXZ(x,z)
 if(onRoad(worldX,worldZ,.48))return
 if(underCWalk(worldX,worldZ,h+y)){
  h=Math.min(h,4.85)
  if(underCWalk(worldX,worldZ,h+y))return
 }
 let c=type===1?'517c59':type===2?'b7c969':pick(leafColors)
 let base=h*(type===1?.15:.34),radius=h*(type===1?.19:type===2?.35:.32)
 let bark=pick(['62513e','6d6253','6e6358','59483c'])
 pole(x,y,z,h*.021,base+.37*h,bark,7,h*.007)
 if(detail)shade(x,z,radius*2.5,y+.07)
 let num=detail?15:5
 for(let j=0;j<num;j++){
  let u=(j+.25)/num,t=j*2.4+rnd()*.65,l=radius*(type===1?1-u:Math.sqrt(1-u*u))*(.59+.4*rnd())
  let X=x+Math.cos(t)*l,Z=z+Math.sin(t)*l,Y=y+base+(h-base)*(.17+.76*u),cb=tint(c,.68+u*.48+rnd()*.32)
  if(detail){
   let p=[x,y+base+u*h*.16,z],q=[x+(X-x)*.66,Y-h*.115,z+(Z-z)*.66]
   beam(p,q,.068,bark,'solid',.037);beam(q,[X,Y,Z],.037,bark,'solid',.013)
  }
  let w=radius*(detail?1.15:1.74)*(type===1?1.24-.65*u:1)
  clump(X,Y,Z,w,w*(type===1?1.5:1.06),cb,detail?3:2)
  if(type===2)for(let m=0;m<5;m++){
   let tx=X+(rnd()-.5)*w,tz=Z+(rnd()-.5)*w,hh=(.22+rnd()*.23)*h
   clump(tx,Y-hh*.42,tz,.6,hh,cb,2)
  }
 }
 clump(x,y+h*.78,z,radius*1.7,h*.46,c,3)
}
export function shrub(x,z,d=1,y=0,c='99b843'){
 shade(x,z,d*1.6,y+.04)
 clump(x,y+d*.41,z,d*1.27,d*1.1,c,5)
 for(let i=0;i<7;i++){let a=i*2.4;clump(x+d*.31*Math.sin(a),y+d*(.45+rnd()*.2),z+d*.31*Math.cos(a),d*.63,d*.62,tint(c,.87+rnd()*.33),2)}
}
export function hedge(x,z,w,d,y=0,h=.5,c='86a339'){
 box(x,y+.025,z,w-.1,h*.61,d-.1,tint(c,.44))
 const n=Math.ceil(w/.53),m=Math.ceil(d/.63)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)clump(x-w/2+(i+.5)*w/n,y+h*.6,z-d/2+(j+.5)*d/m,.99,h*(1.02+rnd()*.33),tint(c,.84+rnd()*.36),2)
 // Outermost clipped sprays soften the silhouette along the kerb.
 for(const s of [-1,1])for(const [dx,dz,length,angle] of [[0,s*d/2,w,0],[s*w/2,0,d,PI/2]]){
  at(x+dx,z+dz,angle,()=>{
   const count=Math.ceil(length/.37)
   for(let i=0;i<count;i++){
    const X=(i+.5)*length/count-length/2,r=.34+.05*Math.sin(i*3.67)
    const a=y+h*.012,b=y+h*(.92+.11*Math.cos(i*2.43))
    const normal=[0,.47,angle?-s:s]
    face([[X-r,a,0],[X+r,a,0],[X+r,b,.027],[X-r,b,.027]],tint(c,.98+.12*Math.sin(i*7.2)),'leaf',undefined,normal,[.5,.55,1,.97])
   }
  })
 }
}
export function bed(x,z,w,d,y=0){
 box(x,y,z,w,.14,d,'a9a59c')
 slab(x,y+.15,z,w-.24,d-.24,'d5dcaf','lawn',4)
 shade(x,z,d*1.5,y,w*1.4)
}
export function planter(x,z,y=0){
 box(x,y,z,1.42,.09,1.42,'473d37');box(x,y+.09,z,1.5,.84,1.5,'bd713e')
 box(x,y+.87,z,1.54,.07,1.54,'d28449');slab(x,y+.95,z,1.44,1.44,'554734')
 shrub(x,z,1.31,y+.94);shade(x,z,3,y);block(x,z,1.5,1.5,2,y,false)
}
export function bench(x,z,y=0){
 for(let i of [-1,1])box(x+i*.85,y,z,.14,.43,.54,'4d5253')
 for(let i=0;i<6;i++)box(x,y+.43,z+(i-2.5)*.11,2.2,.08,.1,i%2?'97613f':'b77648')
 shade(x,z,1.5,y,3.2)
}
export function lamp(x,z,y=0,h=4.8){
 box(x,y,z,.21,h,.2,'364046');box(x,y+h-.13,z+.29,.24,.13,.83,'414447')
 box(x,y+h-.15,z+.38,.2,.03,.56,'fff3cd','lit');box(x,y,z,.34,.13,.34,'575853')
}
