// 11 月 29 日论坛报道的原片可见宽屏、吊屏、两侧柱屏和横向吊顶。
// https://www.bza.edu.cn/detail/9qxmzbodd3w7o9jrfw32ogejz6p97l02
// 学院议程标为 D3 千人报告厅。房间尺寸、入口走向和排数按外轮廓推算。
// https://www.bza.edu.cn/detail/lkoj2rvzj4cyoxwfjts8ako13ajeolv0
import {DoubleSide,MeshBasicMaterial} from 'three'
import {at,span,box as rawBox,slab as rawSlab,face as rawFace,plane as rawPlane,
 block,beam,canvas,mats,path,pole,poly,text,tint,PI} from './geometry.js'

const room='D3-hall',seats='D3-seats',carpet='D3-carpet'
const wood='b89578',black='1c2029',cream='e6daca'
const floor=.047,top=6.17,postZ=-3.96
const box=(x,y,z,w,h,d,c,k=room)=>rawBox(x,y,z,w,h,d,c,k)
const slab=(x,y,z,w,d,c,k=room)=>rawSlab(x,y,z,w,d,c,k)
const plane=(x,y,z,w,h,c,k=room)=>rawPlane(x,y,z,w,h,c,k)
const shadow=(x,z,w,d,y=floor)=>slab(x,y+.009,z,w,d,'ffffff','shade')
const seatFace=(vertices,c,ao)=>rawFace(vertices,c,seats,undefined,null,ao)
const font='Arial, "PingFang SC", sans-serif'
const heading='中关村两院科技创新和产业创新融合发展论坛'

function forum(c,W,H,id){
 const fill=(a,b,...colors)=>{
  const g=c.createLinearGradient(...a,...b)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  c.fillStyle=g
 }
 fill([0,H],[W*.68,0],'#132c98','#062fb7','#2d74ed','#77b3fc','#255de7')
 c.fillRect(0,0,W,H)
 c.save();c.scale(W,H)
 if(id==='left'){c.translate(1,0);c.scale(-1,1)}
 fill([.31,.02],[.84,.86],'#092ce0','#177df6','#83d8ff','#f5dffa')
 c.beginPath();c.moveTo(0,0);c.lineTo(.922,0)
 c.bezierCurveTo(.78,.21,.76,.58,.578,.924)
 c.bezierCurveTo(.388,.762,.231,.568,0,.083)
 c.closePath();c.fill()
 fill([.43,.89],[.61,.63],'#6e9fff','#ff81df','#fec5f3','#5e87ff')
 c.beginPath();c.moveTo(.401,1);c.bezierCurveTo(.666,.94,.729,.647,.986,.48)
 c.lineTo(.721,1);c.fill()
 fill([.657,.43],[.756,1],'#effcff','#47a8fb','#2c55d7')
 c.beginPath();c.moveTo(.692,1);c.bezierCurveTo(.761,.783,.822,.563,1,.463)
 c.lineTo(1,1);c.fill()
 c.lineWidth=.0024;c.strokeStyle='#c4fbffab';c.beginPath()
 c.moveTo(.41,0);c.bezierCurveTo(.433,.229,.472,.52,.595,.858);c.stroke()
 c.restore()
 // On the column displays only the year and date run downwards.
 if(id==='left'||id==='post'){
  c.save();c.translate(.41*W,H*.105);c.rotate(PI/2)
  c.strokeStyle='#fff';c.lineWidth=W*.0075;c.font='bold '+W*.396+'px Arial'
  c.strokeText('2026',0,0)
  c.fillStyle='#fff';c.font='bold '+W*.083+'px '+font
  c.fillText('11月29日  北京',0,.136*W)
  c.font=W*.065+'px Arial';c.fillText('Nov. 29th Beijing',0,.223*W)
  c.restore()
  text(c,'70 ∞ 2',W*.5,H*.78,W*.161,'#fff')
  text(c,'北京中关村学院',W*.5,H*.855,W*.061,'#fff')
  text(c,'中关村人工智能研究院',W*.5,H*.896,W*.055,'#fff')
  return
 }
 c.save()
 const large=W/H>3,x=W*(large?.235:.093)
 c.textAlign='left';c.textBaseline='middle';c.strokeStyle='#f3f7ff'
 c.lineWidth=H*.0037;c.font='600 '+H*(large?.183:.127)+'px Arial'
 c.strokeText('2026',x,H*(large?.236:.215))
 c.fillStyle='#fff';c.font='600 '+H*(large?.099:.065)+'px '+font
 c.fillText(large?[...heading].join(' '):heading,x,H*(large?.395:.343),W*(large?.593:.765))
 c.font=H*(large?.043:.029)+'px Arial'
 c.fillText('ZGCA · ZGCI Forum on Full Integration Between Technological and Industrial Innovation',
   x,H*(large?.51:.423),W*(large?.593:.762))
 c.font='bold '+H*(large?.039:.031)+'px '+font
 c.fillText('11月29日  北京',x,H*(large?.624:.538))
 c.fillText('Nov. 29th Beijing',x,H*(large?.688:.59))
 text(c,'北京中关村学院  ×  中关村人工智能研究院',W*.5,H*.865,H*.037,'#f8fcff')
 if(large)text(c,'Zhongguancun Academy      Zhongguancun Institute of Artificial Intelligence',
  W*.5,H*.905,H*.018,'#f8fcff','Arial',500)
 if(large)text(c,'70 ∞ 2',W*.938,H*.116,H*.059,'#fff')
 c.restore()
}
function finishes(){
 // Baked colours keep the enclosed room legible under the solid roof.
 mats[room]=new MeshBasicMaterial({vertexColors:true,side:DoubleSide})
 mats[seats]=new MeshBasicMaterial({vertexColors:true,side:DoubleSide})
 const cloth=canvas(128,128,(c,w,h)=>{
  const im=c.createImageData(w,h)
  let seed=81
  for(let i=0;i<im.data.length;i+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const v=156+(seed>>>27)+(i%8?2:-2)
   im.data.set([v-5,v-7,v-3,255],i)
  }
  c.putImageData(im,0,0)
 },true)
 mats[carpet]=new MeshBasicMaterial({vertexColors:true,map:cloth})
 mats['D3-acoustic']=new MeshBasicMaterial({vertexColors:true,map:canvas(96,96,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  c.fillStyle='#776f69'
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   c.beginPath();c.arc(i*12+6,j*12+6,2.4,0,PI*2);c.fill()
  }
 },true)})
 for(const [id,w,h] of [['wall',2304,512],['relay',832,468],['post',320,884],['left',320,884]]){
  mats['D3-'+id]=new MeshBasicMaterial({map:canvas(w,h,(c,W,H)=>forum(c,W,H,id))})
 }
}
function display(x,y,z,w,h,id){
 const edge=id==='wall'?.054:.032
 box(x,y-edge,z-.108,w+edge*2,h+edge*2,.191,black)
 plane(x,y,z,w,h,'ffffff','D3-'+id)
}

// Foyer axis is normal to the chamfered D3 doorway, then turns onto
// the level rear cross aisle. Wall ends stop against the clear jambs.
function foyer(){
 const a=[-25.201,21.471],b=[-22.322,26.509],c=[-16.56,21.567],d=[-16.56,18.159]
 poly([a,b,c,d],floor,'b1aca2',room)
 poly([a,b,c,d],3.395,'e4dfd6',room)
 for(const [start,end] of [[a,d],[b,c]])span(start,end,L=>{
  box(0,.01,0,L+.06,3.44,.13,'b49778')
  block(0,0,L+.06,.13,3.46,0,false)
  for(let j=1;j<9;j++)box(L*(j/9-.5),.08,0,.019,3.28,.145,'786354')
  box(0,.073,0,L,.145,.162,'5a514e')
  box(0,3.167,0,L,.046,.16,'ffdfa3')
 })
 span(a,b,L=>{
  box(0,3.11,0,L,.298,.29,'453e39')
  for(const k of [-1,1])box(k*(L*.5-.089),.02,0,.14,3.28,.26,'4b4341')
 })
 span([-23.76,23.99],[-16.56,19.86],L=>{
  path(0,0,L,3.5,floor)
  for(let j=-2;j<=2;j++)box(j*1.24,3.341,0,.182,.056,.66,'fff1c6')
  for(const s of [-1,1])slab(0,.053,s*1.044,L-.32,.091,'85796e')
 })
 at(-16.57,19.86,PI/2,()=>{
  for(const s of [-1,1])box(s*1.675,.01,0,.133,3.36,.36,'674e3c')
  box(0,3.19,0,3.43,.21,.41,wood)
 })
 // Wall lettering is visible as soon as visitors step into the lobby.
 const sign=canvas(896,215,(c,w,h)=>{
  c.fillStyle='#273452';c.fillRect(0,0,w,h)
  text(c,'D3　千人报告厅',w*.5,h*.369,82,'#faf7ec')
  text(c,'AUDITORIUM',w*.5,h*.785,41,'#dfbb81','Arial',500)
 })
 mats['D3-wayfinding']=new MeshBasicMaterial({map:sign})
 at(-14.89,21.672,PI,()=>plane(0,1.32,0,2.79,.67,'ffffff','D3-wayfinding'))
 span(b,c,L=>at(0,-.088,PI,()=>plane(0,1.27,0,2.66,.64,'ffffff','D3-wayfinding')))
}

function enclosure(){
 path(0,0,33.27,43.46,floor)
 rawSlab(0,floor,0,33.27,43.46,'ffffff',carpet,1.3)
 const wall=(a,b)=>span(a,b,L=>{
  box(0,0,0,L+.01,top+.18,.216,'b8a694')
  block(0,0,L+.02,.22,top+.21,0,false)
  box(0,floor,0,L,.166,.263,'473e37')
  box(0,top-.343,0,L,.32,.36,'675a50')
  box(0,top-.342,0,L,.024,.405,'ffe7bb')
  const n=Math.ceil(L/1.33)
  for(let i=1;i<n;i++)box((i/n-.5)*L,.14,0,.014,top-.38,.223,'998472')
 })
 wall([-16.65,-21.79],[16.65,-21.79])
 wall([16.65,-21.79],[16.65,21.79])
 wall([16.65,21.79],[-16.65,21.79])
 wall([-16.65,-21.79],[-16.65,18.15])
 box(-16.65,3.32,19.95,.22,top-3.25,3.75,cream)
 for(const s of [-1,1]){
  for(const z of [-12.9,-3.7,5.3,14.8])at(s*16.506,z,s*PI/2,()=>{
   box(0,1.25,.051,1.83,3.97,.109,'273449')
   plane(0,1.293,.113,1.74,3.882,'ffffff',s<0?'D3-left':'D3-post')
  })
  at(s*12.64,21.65,PI,()=>{
   box(0,.06,0,2.6,3.13,.18,'725b4c')
   for(const j of [-1,1]){
    box(.608*j,.106,.106,1.162,2.96,.052,'a38973')
    box(.123*j,.78,.181,.029,.822,.04,cream)
   }
  })
 }
 foyer()
}


function overhead(){
 box(0,top+.093,0,33.42,.14,43.6,'191d26')
 // Broad white suspended strips alternate with narrow black lighting slots.
 for(let j=-20;j<=20;j++){
  const z=j*1.046
  const c=tint(z< -12?'939fe9':z<4?'a5b0e5':'c9cbd8',.62+.092*Math.cos(j*1.21))
  // The reveal stays flush so the dark slots remain visible from the back.
  box(0,top-.004,z,33.2,.03,.614,c)
  if(j%2===0)for(let i=-5;i<=5;i++){
   const x=i*2.92
   slab(x,top-.016,z+.525,.277,.265,'7a7e8b')
   const rim=k=>[x+.115*Math.cos(k*PI/4),top-.022,z+.525+.115*Math.sin(k*PI/4)]
   for(let k=0;k<8;k++)rawFace([[x,top-.022,z+.525],rim(k+1),rim(k)],(j+i)%4?'454955':'eee8d9',room)
  }
  if(j%6===1||j%6===-1)for(const side of [-1,1]){
   slab(5.6*side,top-.016,z,1.06,.568,'525660')
   for(let b=-2;b<=2;b++)slab(5.6*side,top-.023,z+b*.098,.974,.038,'999da5')
  }
 }
 for(const x of [-8.2,8.2])for(const z of [postZ,11.75]){
  box(x,floor,z,1,top-floor,1.25,'e2ded2')
  block(x,z,1.055,1.42,top,0,false)
  shadow(x,z,2.73,2.9)
  box(x,.056,z,1.037,.108,1.302,'63605e')
  const side=Math.sign(x)
  // The narrow face of each column screen turns towards the centre aisle.
  at(x,z+.794,side*.207,()=>{
   box(0,2.326,0,1.274,3.786,.103,'171d2a')
   plane(0,2.359,.057,1.214,3.718,'ffffff',side<0?'D3-left':'D3-post')
  })
  for(const k of [-1,1])at(x+.503*k,z,-k*PI/2,()=>{
   rawPlane(0,.164,0,1.25,top-.17,'d7d3ce','D3-acoustic',[0,0,4,0,4,19,0,19])
  })
  rawPlane(x,.164,z+.63,1,2.36,'c9c8cd','D3-acoustic',[0,0,3,0,3,7,0,7])
  at(x,z-.633,PI,()=>plane(0,1.22,0,.81,3.856,'ffffff','D3-post'))
 }
 for(const x of [-.93,.93]){
  box(x,5.85,1.776,.057,.379,.097,'303443')
  box(x,4.407,1.678,.054,1.516,.045,'414551')
  for(let k=0;k<4;k++)box(x,4.431+k*.43,1.65,.084,.071,.026,'5c5e68')
 }
 box(0,4.687,1.671,2.49,.063,.082,'444851')
 box(0,5.609,1.671,2.49,.063,.082,'444851')
 for(let i=0;i<5;i++)plane(0,5.217+i*.044,1.694,1.124,.027,'333640')
 display(0,4.325,1.902,2.81,1.581,'relay')
 block(0,1.807,2.88,.214,top,4.25,false)
 for(let i=-2;i<=2;i++){
  const x=i*4.23
  box(x,5.834,-15.479,.765,.34,.373,'515565')
  slab(x,5.829,-15.479,.72,.32,'b3b7c1')
 }
}

function platform(){
 const y=.752
 box(0,floor,-18.613,27.08,y-floor,6.05,'514d4d')
 rawSlab(0,y+.002,-18.613,27.08,6.05,'ebe9e9',carpet,1.37)
 path(0,-18.613,27.08,6.05,y)
 // The player's .45 m radius extends this block up to the walkable
 // edge. Leave the .13 m path tolerance free to step down off the stage.
 block(0,-18.613,26.42,5.39,y,0,false)
 block(0,-21.454,21.65,.22,5.71,0,false)
 box(0,y-.05,-15.579,27.123,.055,.061,'c1bdb8')
 // A fine black reveal surrounds the 4.5:1 LED opening.
 display(0,.904,-21.338,21.53,4.754,'wall')
 for(const side of [-1,1]){
  box(side*12.284,y,-21.561,2.648,5.005,.153,'b69577')
  box(side*12.284,5.751,-21.422,2.75,.076,.094,'ffe0ad')
  box(side*12.284,1.025,-21.432,.294,.401,.131,'a74745')
  box(side*12.284,3.122,-21.389,.271,.134,.236,'30313a')
  pole(side*12.284,3.222,-21.337,.116,.171,'1b1d26',8,.078,room)
  for(let k=-3;k<=3;k++)plane(side*12.284+k*.349,.853,-21.481,.009,4.756,'907157')
  at(side*14.844,-21.55,0,()=>{
   box(0,.049,0,2.56,3.44,.191,'5c483e')
   for(let i of [-1,1]){
    box(i*.569,.078,.119,1.101,3.22,.071,'8d705d')
    box(i*.096,.843,.198,.03,.865,.061,'c9bbab')
   }
   // The outer speakers hang ahead of the stage doors.
   for(const i of [-1,1])beam([0,6.168,1.654],[i*.35,5.24,1.654],.014,'292829',room)
   box(0,4.11,1.625,.81,1.143,.638,'222328')
   plane(0,4.193,1.947,.72,.966,'12151c')
   plane(0,4.206,1.952,.063,.047,'e6e1cb')
  })
  // Side stairs land on the open floor at each end of the stage.
  for(let j=0;j<3;j++){
   const x=side*(13.54+(2.5-j)*.342),level=floor+(j+1)*(y-floor)/4
   box(x,floor,-16.611,.342,level-floor,1.99,'8f8b88')
   slab(x+side*.152,level+.004,-16.611,.032,1.979,'e5d4af')
   path(x,-16.611,.342,1.99,level)
  }
 }
 shadow(-7.612,-17.51,1.75,1.12,y)
 box(-7.612,y,-17.51,.656,1.112,.49,'c7c9c6')
 box(-7.612,y+1.098,-17.51,.97,.089,.546,'dfdfdd')
 plane(-7.612,y+.092,-17.249,.564,.98,'ffffff','D3-post')
 for(const s of [-1,1])beam([-7.612+s*.26,1.929,-17.44],[-7.612+s*.174,2.155,-17.642],.011,'101319',room)
 block(-7.612,-17.51,.97,.56,2.16,0,false)
}

function audience(){
 // A single double-sided batch carries all regular chairs. The rails and
 // aisle collision are shared per row, rather than repeated per seat.
 // Allow for the X and Z movement checks on the diagonal building grid,
 // including the intermediate position of a running visitor at low FPS.
 const pitch=.54,bankWidth=9*pitch+.538
 for(let j=0;j<25;j++){
  const z=-9.95+j*1.04+(j>=8?1.26:0)+(j>=17?1.26:0)
  for(let side of [-1,1])for(let bank=0;bank<2;bank++){
   const mid=side*(bank?12.625:3.75)
   shadow(mid,z,7.15,.978)
   for(const h of [.463,.507])plane(mid,h,z+.253,bankWidth-.01,.022,'262428',seats)
   for(let i=0;i<10;i++){
    const x=mid+(i-4.5)*pitch,l=x-.244,r=x+.244
    const back=['bd9c7f','976e55','cdb291','aa815d','875f49'][(j*13+i*7+bank+j*i)%5]
    seatFace([[l,.456,z+.23],[r,.456,z+.23],[r,.882,z+.276],[l,.882,z+.276]],back,[.54,.54,.93,.97])
    seatFace([[l,.882,z+.276],[r,.882,z+.276],[r-.037,.92,z+.277],[l+.037,.92,z+.277]],back,[.97,.93,1,1])
    slab(x,.921,z+.257,.413,.043,'d7ba98',seats)
    slab(x,.465,z-.022,.484,.509,'565261',seats)
    plane(x,.386,z+.221,.476,.078,'363643',seats)
    for(const k of [-1,1]){
     const u=x+k*.251
     seatFace([[u-.015,floor,z+.157],[u+.015,floor,z+.157],
      [u+.015,.825,z+.254],[u-.015,.825,z+.254]],'242329')
     seatFace([[u-.013,floor,z-.246],[u+.013,floor,z-.246],
      [u+.013,.64,z-.15],[u-.013,.64,z-.15]],'2c2a31')
     seatFace([[u,.617,z-.228],[u,.617,z+.242],[u,.642,z+.242],[u,.642,z-.228]],'765942')
     slab(u,.642,z+.007,.036,.47,'cdad85',seats)
    }
   }
   block(mid,z,bankWidth,.628,1,0,false)
  }
 }
 // Loose furniture varies between events. The white armchairs and low
 // tea tables are approximated from the reverse view and empty hall.
 const z=-12.167
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const x=side*(1.572+i*1.61)
   shadow(x,z,1.84,1.48)
   box(x,floor,z,.833,.109,.733,'5d5d5f')
   box(x,.103,z,.975,.355,.786,'dadadb')
   box(x,.439,z+.346,.984,.566,.147,'ede9e4')
   for(const s of [-1,1])box(x+.46*s,.345,z,.116,.311,.79,'f6f0ec')
   if(i<4){
    const t=x+side*.805
    shadow(t,z,.957,1.006)
    box(t,floor,z,.463,.402,.603,'dedde1')
    slab(t,.452,z-.115,.198,.271,'27408a')
    plane(t,.452,z+.044,.222,.095,'d2ddef')
    for(const p of [-.118,.118]){
     pole(t+p,.45,z+.193,.034,.148,'aeccd8',7,.028,room)
     pole(t+p,.598,z+.193,.019,.021,'4d72bc',7,.019,room)
    }
   }
  }
  block(side*4.786,z,7.482,.858,1.01,0,false)
  // Small confidence monitors face the presenter without closing the aisle.
  at(side*10.46,z,PI-side*.318,()=>{
   shadow(0,0,2.17,1.5)
   box(0,floor,0,1.31,.08,.621,'26282e')
   box(0,.119,0,.064,.341,.074,'323742')
   const face=(w,h,y,d,c,k)=>rawFace([[-w,y,d],[w,y,d],[w,y+h,d-.55*h],[-w,y+h,d-.55*h]],c,k)
   face(.678,.662,.146,.224,'1a1d23',room)
   face(.643,.618,.17,.218,'ffffff','D3-relay')
   block(0,0,1.372,.651,.822,0,false)
  })
 }
}

export function d3Hall(){
 finishes()
 enclosure()
 overhead()
 platform()
 audience()
}
