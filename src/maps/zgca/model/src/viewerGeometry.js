import {BufferAttribute, Frustum, Matrix4, StaticDrawUsage} from 'three'

// Keep positions in metres and the export geometry at full precision. Only
// compress attributes used by the viewer, after baking vertex illumination.
function pack(g,key,Type,scale,min){
 const attr=g.getAttribute(key)
 if(!attr||attr.itemSize!==3||attr.usage!==StaticDrawUsage||!(attr.array instanceof Float32Array))return
 const values=attr.array
 for(let i=0;i<values.length;i++)if(!(min<=values[i]&&values[i]<=1))return
 const packed=new Type(values.length)
 for(let i=0;i<values.length;i++)packed[i]=Math.round(values[i]*scale)
 g.setAttribute(key,new BufferAttribute(packed,3,true))
}

// Query the existing tread draw once after each camera move. A train of
// steps below paving or behind a wall can pass a frustum test, particularly
// around the mall. Never wait for the GPU or run queries during a camera pan.
function treadVisibility(stairs,gl){
 let activeCamera=null,active=null,confirmed=false
 const pending=[]
 for(const m of stairs){
  m.renderOrder=2
  m.onBeforeRender=(renderer,scene,cam)=>{
   if(!activeCamera||cam!==activeCamera||!m.userData.checkVisibility)return
   active=gl.createQuery()
   if(active)gl.beginQuery(gl.ANY_SAMPLES_PASSED,active)
  }
  m.onAfterRender=()=>{
   if(!active)return
   gl.endQuery(gl.ANY_SAMPLES_PASSED)
   pending.push(active)
   active=null
  }
 }
 function clear(){
  for(const q of pending)gl.deleteQuery(q)
  pending.length=0
 }
 return (cam,idle,near)=>{
  if(!idle){
   activeCamera=null
   confirmed=false
   clear()
   return stairs.some(near)
  }
  if(!activeCamera){
   activeCamera=cam
   for(const m of stairs)m.userData.checkVisibility=near(m)
   return stairs.some(m=>m.userData.checkVisibility)
  }
  for(const m of stairs)m.userData.checkVisibility=false
  if(!pending.length)return confirmed
  for(const q of pending){
   if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return true
   if(gl.getQueryParameter(q,gl.QUERY_RESULT)){confirmed=true;break}
  }
  clear()
  return confirmed
 }
}

export function prepareViewer(model,gl){
 const flags=[],stairs=[]
 for(const m of model.children){
  if(m.name.startsWith('Flag ')){flags.push(m);continue}
  const {kind}=m.userData
  if(!kind)continue
  const g=m.geometry
  pack(g,'normal',Int16Array,32767,-1)
  pack(g,'color',Uint16Array,65535,0)
  if(!m.material.map&&kind!=='poolWater')g.deleteAttribute('uv')
  if(/belt(Slope|Flat)$/.test(kind)){
   if(!g.boundingSphere)g.computeBoundingSphere()
   // The vertex shader advances each lane up to one tread past its CPU bounds.
   g.boundingSphere.radius+=.6
   g.computeBoundingBox()
   g.boundingBox.expandByScalar(.6)
   stairs.push(m)
  }
 }
 const frustum=new Frustum(),matrix=new Matrix4()
 const visible=m=>frustum.intersectsObject(m)
 const treads=gl?.createQuery?treadVisibility(stairs,gl):(_,idle,near)=>stairs.some(near)
 return function animations(cam,panorama,liveCloth,idle){
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),cam.coordinateSystem,cam.reversedDepth)
  const near=m=>cam.position.distanceToSquared(m.geometry.boundingSphere.center)<55*55&&
   visible(m)&&frustum.intersectsBox(m.geometry.boundingBox)
  return {cloth:(!panorama||liveCloth)&&flags.some(visible),treads:!panorama&&treads(cam,idle,near)}
 }
}
