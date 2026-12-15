import { finish } from './materials.js'

// The local +Z face is the street-facing side in all these components.
export function entrance(b,x,y,z,w,h,wood=false,leaves=4){
  const frame=wood?'#5e3129':'#858989', surround=wood?'#cbb89c':'#d3d1c8'
  b.box(x,y,z,w+.45,h+.24,.29,surround)
  b.box(x,y,z+.15,w,h,.12,frame)
  const step=w/leaves
  for(let j=0;j<leaves;j++){
    const u=x+(j+.5)*step-w/2
    b.box(u,y+.1,z+.23,step-.11,h*.71,.055,'#435563')
    b.box(u,y+h*.76,z+.23,step-.11,h*.205,.055,'#475a64')
    if(wood){
      b.box(u,y+.11,z+.27,step-.06,h*.21,.08,frame)
      b.box(u,y+h*.49,z+.27,step-.06,.07,.055,frame)
      b.box(u,y+h*.7,z+.27,.05,h*.28,.055,frame)
    }
    b.box(u+(j%2?-.32:.32)*step,y+h*.29,z+.325,.046,h*.21,.07,wood?'#c9a978':'#dee2dc')
  }
  b.box(x,y+h+.13,z+.09,w+.73,.18,.66,surround)
}

export function cornice(b,x,y,z,w,d){
  b.box(x,y-.38,z,w+.18,.35,d+.18,'#887d6c')
  b.box(x,y-.25,z,w+.66,.21,d+.66,'#d2c3aa')
  b.box(x,y,z,w+1.04,.22,d+1.04,'#eadfc9')
}

// Stepped stone corbels seen below the ceramic eaves at Lion Hill.
export function brackets(b,x,y,z,w,n,sign=1){
  b.box(x,y-.64,z,w,.68,.36,'#72624f')
  b.box(x,y-.61,z+sign*.16,w,.12,.26,'#c3b195')
  b.box(x,y-.04,z+sign*.36,w+.26,.15,.58,'#66523f')
  for(let j=0;j<n;j++){
    const u=x-w/2+w*(j+.5)/n
    b.box(u,y-.89,z+sign*.31,.29,.55,.51,'#b19b7d')
    b.box(u,y-.54,z+sign*.49,.54,.26,.72,'#ddc7a3')
    b.box(u,y-.28,z+sign*.58,.87,.22,.93,'#bca887')
  }
}

export function mullions(b,x,y,z,w,h,n,floors=1,frame='#c3c1b1'){
  b.wall([x-w/2,z],[x+w/2,z],y,h,'#ebeef1',finish.curtain,floors,n)
  for(let i=0;i<=n;i++)b.box(x-w/2+i*w/n,y,z+.07,.13,h,.21,frame)
  for(let i=0;i<=floors;i++)b.box(x,y+i*h/floors,z+.06,w,.14,.22,frame)
}
