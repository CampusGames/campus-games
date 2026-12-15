// Local metre grid. Shared anchors hold the junctions still while the runs
// between them are rounded. No map pixels are shipped in the viewer.
const sw=[-528,-141],south=[-376,71],west=[-134,-226],cross=[-132,31]
const mall=[152,119],north=[273,-55],ne=[533,234],nw=[436,-102]
const park=[287,-160],east=[-133,196],school=[-254,246],drop=[267,309]
const outer=[614,216]
const alignments=[
 [25,[[-758,48],[-634,-54],sw,[-463,-191],[-423,-212],[-363,-234],[-313,-241],[-263,-239],west,[-61,-216],[89,-194],[190,-177],park,[415,-132],[529,-69],outer,[719,598]]],
 [20,[[-611,226],[-478,134],south,[-328,57],[-278,45],[-224,31],[-181,25],cross,[-87,30],[-40,35],[-8,45],[46,70],[95,101],mall]],
 [15,[sw,[-478,-68],[-438,-18],south,[-344,130],[-286,213],school,east]],
 [16,[west,[-133,-146],cross,east]],
 [20,[mall,[192,69],[248,-3],north,[288,-96],park]],
 [14,[mall,[185,152],[224,202],[245,248],drop,[361,284],ne,outer]],
 [16,[north,[323,-42],[357,-56],nw,[485,71],ne]]
]
const dist=([x,z],[u,v])=>Math.hypot(u-x,v-z)
const nodes=[sw,south,west,cross,mall,north,ne,park,east,school,drop,nw,outer]
const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
function ease(points){
 const out=[points[0]]
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1]
  if(nodes.includes(b)){out.push(b);continue}
  const r=Math.min(33,.45*dist(a,b),.45*dist(b,c))
  const p=mix(b,a,r/dist(b,a)),q=mix(b,c,r/dist(b,c))
  for(let j=0;j<=5;j++){
   const t=j/5;out.push(mix(mix(p,b,t),mix(b,q,t),t))
  }
 }
 out.push(points.at(-1))
 return out
}
export const avenues=alignments.map(([width,points],id)=>{
 const route=ease(points),rows=[]
 let length=0
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],l=dist(a,b),c=(b[0]-a[0])/l,s=(b[1]-a[1])/l
  rows.push({a,b,c,s,l,from:length})
  length+=l
 }
 return {width,route,rows,length,id}
})
export function atRoad(run,t,offset=0){
 const row=run.rows.find(r=>t<=r.from+r.l)||run.rows.at(-1)
 const {a,c,s,from}=row
 return [a[0]+c*(t-from)-s*offset,a[1]+s*(t-from)+c*offset,Math.atan2(s,c)]
}
export function onRoad(x,z,buffer=0,skip=-1){
 for(const {rows,width,id} of avenues){
  if(skip===id)continue
  const w=width/2+buffer
  for(const {a,c,s,l} of rows){
   const u=x-a[0],v=z-a[1],d=u*c+v*s
   if(d>=-buffer&&d<=l+buffer&&Math.abs(v*c-u*s)<w)return true
  }
 }
 return false
}
// Gate openings are independent of the lane markings at a through road.
const cuts=[[13,53,10],[162,105,9],[-300,51,10],[-429,-209,11],[-441,-20,9],[-175,26,8],[-132,32,12],[507,224,10],[277,15,9]]
export function opening(x,z,extra=0){
 return nodes.some(([u,v])=>Math.hypot(u-x,v-z)<17+extra)||
  cuts.some(([u,v,r])=>Math.hypot(u-x,v-z)<r+extra)
}
export {nodes}
