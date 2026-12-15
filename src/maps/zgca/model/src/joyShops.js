import {at,block,box,face,label,plane,pole,section,slab,text,PI} from './geometry.js'
import {escalators} from './grandStair.js'
import {hedge,shade} from './garden.js'

const steel='b1b8b8',yellow='ffca12',iron='2e393f'

// Follow the standard landing lengths in grandStair. The narrow, warm
// skirt lights mark the combs and the rake without changing the handrails.
export function joyEscalators(length,rise,id,base){
 escalators(length,rise,id,base,0)
 const apron=Math.min(6.17,Math.max(3.45,length-rise*1.82))
 const start=apron*2.77/6.17,end=length+start-apron
 for(const z of [-1.32,-.34,.34,1.32]){
  const strip=[[start,base+.215,z],[end,base+rise+.215,z],[end,base+rise+.25,z],[start,base+.25,z]]
  face(strip,'ddba83','lit')
  face(strip.reverse(),'ddba83','lit')
  for(const [a,y] of [[start,base],[end,base+rise]])slab(a,y+.24,z,.41,.035,'efcf85','lit')
 }
}

function door(x,z,width){
 box(x,0,z-.16,width+.18,3.72,.32,iron)
 const pitch=width/4
 for(let i=0;i<4;i++){
  const X=x+pitch*(i-1.5)
  plane(X,.065,z+.02,pitch-.054,3.45,'315367','glass')
  box(X+(i%2?-.381:.381)*pitch,.61,z+.154,.048,2.15,.069,steel)
  for(const h of [.71,2.59])box(X+(i%2?-.381:.381)*pitch,h,z+.077,.047,.039,.137,steel)
 }
 box(x,3.48,z+.028,width,.119,.151,steel)
 slab(x,.061,z+.781,width+.18,1.51,'414448')
}

// This is the side return of the east display, facing the bicycle shop.
// Door 56 has its own canopy and no yellow band across the glass.
export function kkvReturn(){
 box(-8.7,.013,.24,5.7,11.33,.436,'a4a5a5')
 for(let i=1;i<=6;i++)plane(-8.7,i*1.57,.49,5.68,.034,'646666')
 for(let i=0;i<3;i++)plane(-10.71+1.88*i,.02,.494,.024,11.31,'676b6b')
 door(-8.57,.68,4.13)
 block(-8.69,.317,5.72,.74,5,0,false)
 slab(-8.57,3.946,1.408,4.96,2.12,'89a7ac','rail')
 for(const s of [-1,1])box(-8.57+s*2.31,3.814,1.41,.082,.16,2.1,iron)
 box(-8.57,3.816,2.418,4.96,.165,.092,steel)
 label(-6.52,4.38,.525,.74,.74,(c,W,H)=>{
  c.beginPath();c.arc(W*.5,H*.5,W*.458,0,2*PI)
  c.strokeStyle='white';c.lineWidth=W*.048;c.stroke()
  text(c,'56',W*.5,H*.527,H*.534,'white','Arial',800,W*.77)
 },96,96)

 const x=2.85,w=17.4,p=w/8
 at(x,0,0,()=>{
  block(0,1.082,w,2.178,13.38,0,false)
  plane(0,.072,.21,w,5.06,'385163','glass')
  plane(0,.076,2.029,w,5.04,'82b4bc','rail')
  plane(0,5.11,2.03,w,8.27,'345971','glass')
  slab(0,.076,1.1,w,1.956,'aba69b')
  box(0,13.305,1.005,w,.081,2.15,steel)
  for(let i=0;i<=8;i++){
   const X=(i-4)*p
   box(X,.067,2.08,.102,13.27,.143,steel)
   if(i===8)continue
   plane(X+p*.5,3.93,1.158,p-.21,.081,'fff0a4','lit')
   if(i<2){
    plane(X+p*.5,.14,1.873,p-.094,3.39,i===0?'239ca3':'47adac')
    for(let j=0;j<3;j++){
     const Y=.31+j*.822
     box(X+p*.5,Y,1.925,p-.172,.035,.128,'b6dbce')
     for(let k=0;k<5;k++){
      const u=X+.326+k*.385,v=.369+.091*Math.cos(.81*k+j*3)
      plane(u,Y+.039,1.939,.317,v,['88d4ca','ead093','e4eaec'][(k+j+i)%3])
      plane(u,Y+v*.56,1.968,.199,.065,'358885')
     }
    }
   }
   if(i>3){
    box(X+p*.5,.24,1.22,p-.19,.48,1.16,'8d9999')
    for(let j=0;j<3;j++){
     const v=.46+.17*Math.cos(i*j+1)
     box(X+.47+.592*j,.72,1.206,.477,v,.42,['eeb454','6bafb1','d18568'][(i+j)%3])
    }
   }
  }
  for(const s of [-1,1]){
   box(s*w/2,.078,1.049,.091,13.18,2.048,'414f5c')
   box(-p+s*2.21,.138,1.961,.19,3.69,.195,yellow)
  }
  door(-p,2.173,4.15)
  for(let j=0;j<3;j++)box(0,5.11+j*.251,2.181,w,.122,.299,steel)
  plane(0,11.97,2.155,w,.086,'839394')
  for(let i=0;i<8;i++){
   const count=i===2||i===3?2:1
   for(let j=0;j<count;j++)plane((i+(j+.5)/count-4)*p,.991,2.225,p/count-.074,.088,yellow,'lit')
  }
  label(-p,3.744,2.314,3.75,1.28,(c,W,H)=>{
   text(c,'KKV',W/2,H*.555,H*1.18,'white','Arial',800,W*.98)
  },384,132)
  hedge(4.73,2.82,7.23,.78,.037,.573)
  block(4.73,2.82,7.23,.78,.72,0,false)
  pole(.635,.03,2.94,.227,.685,'e05a28',8,.051)
  pole(.635,.364,2.94,.159,.117,'ffefdc',8,.129)
 })
}

function planter(x,z,w,d){
 box(x,.034,z,w,.579,d,'484843')
 box(x,.618,z,w+.054,.058,d+.054,'6a6762')
 hedge(x,z,w-.053,d-.05,.679,.462)
 block(x,z,w,d,1.22,0,false)
 shade(x,z,d*2.6,.044,w*1.55)
}
export function shopSquare(){
 section('Joy City · Shop square')
 // Glass-sided pair leading to the branch in front of the mall doors.
 at(78.4,13.1,-PI/2,()=>joyEscalators(22.7,9.32,'joyStreet',0))
 for(const s of [-1,1])box(78.4+s*.84,.039,13.264,1.55,.032,.171,'dfb539')
 for(let j=0;j<18;j++){
  const x=71.74+.883*j
  for(let k=0;k<5;k++){
   const z=16.1+k*4.29+.57*(j%3)
   if((j+2*k)%4!==3)slab(x,.043,z,.829,.375,(j+k)%3?'b3b3b1':'a2a4a2')
  }
 }
 for(let k=0;k<4;k++)slab(79.89,.041,15.74+7.56*k,16.31,.062,'938e87')
 planter(78.17,16.66,4.37,.88)
 planter(80.69,17.23,.85,2.05)
 planter(71.97,2.11,1.03,3.54)
 for(let s of [-1,1])box(78.12+1.306*s,.039,17.384,.124,.398,.516,iron)
 for(let j=-2;j<=2;j++)box(78.12,.433,17.387+j*.11,3.69,.081,.098,j%2?'96572e':'b67342')
 block(78.12,17.38,3.69,.54,.57,0,false)
 box(81.83,.04,16.96,.712,.082,.712,iron)
 pole(81.83,.121,16.96,.043,3.16,'77695a',9)
 pole(81.83,1.16,16.96,.293,2.062,'e6dcc7',10,.072)
 pole(81.83,1.803,16.96,.255,.082,'a78660',10)
 block(81.83,16.96,.64,.64,3.25,0,false)
}
