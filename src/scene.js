import {remap,bodyY,proportions} from './anthropometry.js'
import {stationProps} from './stations.js'
import {RasterRenderer} from './raster.js'
import * as T from 'three'
import {createWeight} from './weight'
import data from './data.json'
import compressed from './geo.gz'
import {gunzipSync} from 'fflate'
const bytes=gunzipSync(compressed)

export const clamp=(a,lo,hi)=>Math.min(hi,Math.max(lo,a))
const rad=Math.PI/180, V=(...xyz)=>new T.Vector3(...xyz)
import {createCable} from './cable'
import {createBar} from './bar'
import {bindRig,mirrored} from './rig'
import {anatomy,colors,resolve,actions,hinge,spinBody} from './motion'
import {bindLower,hipShift,lowerKeys} from './lower.js'
import {deepNames} from './details.js'
const lowerMuscles=new Set(lowerKeys)
const deep=new Set(['brach',...Object.keys(deepNames),'adductor','gluteMed','soleus','semiM'])
// Remove a superficial sheet only when it has not itself been requested.
const covered={
 bic:['brach','coraco'],trap:['supra','cuff'],deltBack:['teresMinor','teresMajor','cuff'],
 deltFront:['coraco','subscap'],pec:['coraco','subscap'],pecTop:['coraco','subscap'],
 gluteMax:['gluteMed'],gastroc:['soleus'],semiT:['semiM']
}
const selected=Object.keys(anatomy)
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
function geometry(key){
 const [nv,nf,start]=data[key]
 let at=start
 function read(C,n){
  const r=new C(bytes.buffer,bytes.byteOffset+at,n)
  at=(at+r.byteLength+3)&~3
  return r
 }
 const v=Float32Array.from(read(Int16Array,nv*3),x=>x/16000)
 const n=Float32Array.from(read(Int8Array,nv*3),x=>x/127)
 const ao=read(Uint8Array,nv),tendon=read(Uint8Array,nv)
 const I=nv>65535?Uint32Array:Uint16Array
 const f=new I(read(I,nf*3))
 for(let i=1;i<f.length;i++)f[i]+=f[i-1]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(v,3))
 g.setAttribute('normal',new T.BufferAttribute(n,3))
 const color=new Float32Array(nv*3)
 for(let j=0;j<nv;j++){
  const base=ao[j]/255
  const bone=key.includes('bone')
  let b=bone?.42+.58*base:.175+.825*base**1.55
  if(key.startsWith('face'))b=.2+.80*base**1.55
  if(key.startsWith('eyes'))b=.62
  if(selected.includes(key))b=.46+.54*base**1.25
  if(!bone)b*=1+.24*tendon[j]/255
  color.fill(b,j*3,j*3+3)
 }
 g.setAttribute('color',new T.BufferAttribute(color,3))
 g.setIndex(new T.BufferAttribute(f,1))
 if(proportions.scale!==1||['upper','fore','trunk','thigh','shin'].some(k=>proportions[k]!==1)){
  g.userData.template=v.slice()
  const point=V()
  for(let j=0;j<v.length;j+=3)remap(point.fromArray(v,j),key).toArray(v,j)
  g.computeVertexNormals()
 }
 return g
}
function baseMat(color,roughness=.63){
 const mat=new T.MeshBasicMaterial({color,vertexColors:true})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    vec3 n=normalize(mat3(modelMatrix)*normal);
    vec3 v=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
    vec3 lit=vec3(.135,.155,.19)
    +max(0.,dot(n,normalize(vec3(-1.7,3.8,2.75))))*vec3(.96,.90,.85)
    +max(0.,dot(n,normalize(vec3(1.7,.75,1.25))))*vec3(.34,.37,.47)
    +max(0.,dot(n,normalize(vec3(.38,.72,-2.45))))*vec3(.39,.51,.72)
    +max(0.,dot(n,normalize(vec3(-2.,-.3,-.3))))*vec3(.046,.06,.095);
    float rim=pow(1.-clamp(dot(n,v),0.,1.),3.4)*.17;
    vColor.rgb*=(lit+vec3(.72,.83,1.)*rim);
  `)
 }
 return mat
}
function activeMat(color){
 const mat=new T.MeshStandardMaterial({color,roughness:.51,vertexColors:true})
 mat.emissive.set(color);mat.emissiveIntensity=.15
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vBase;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBase=rest;')
  shader.vertexShader='attribute vec3 rest;\n'+shader.vertexShader
  shader.fragmentShader='varying vec3 vBase;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float x=vBase.x-.155*(vBase.y-1.1);
   float z=vBase.z-.006*sin(vBase.y*25.);
   float fiber=sin(2420.*x+1320.*z+sin(x*310.+vBase.y*16.)*2.2)+.45*sin(3500.*z+2500.*x);
   diffuseColor.rgb*=vec3(.99,.95,.89)+fiber*.074;`)
 }
 return mat
}
export function createScene(canvas,onChange){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})
 const dbg=gl?.getExtension('WEBGL_debug_renderer_info')
 const software=!gl||dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
 const renderer=!gl?new RasterRenderer(canvas):new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:true,powerPreference:'high-performance'})
 renderer.setClearColor(0,0)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.03,15)
 const group=new T.Group();scene.add(group)
 const weights=createWeight(),cable=createCable()
 scene.add(cable.group)
 group.add(weights.group)
 weights.hand.children[0].material.color.set(0xa2a6ac)
 const materials={body:baseMat(0x9fa3ab),face:baseMat(0xa7aab0),gray:baseMat(0xa8acb3),bone:baseMat(0xdad8d0),skull:baseMat(0xdcdbd4),belt:baseMat(0x30343c,.9),fabric:baseMat(0x3c414a,.87),hot:colors.map(activeMat)}
 const parts={},behind={},reduced={},fullsize={}
 for(const k in data){
  // The original combined calf mesh has been separated into individual muscles.
  if(k.endsWith('_lite')||k==='legs')continue
  const mat=materials[k]??(k.includes('bone')?materials.bone:materials.body)
  const obj=new T.Mesh(geometry(k),mat)
  parts[k]=obj;obj.name=k;group.add(obj)
  if(data[k+'_lite']&&software){reduced[k]=geometry(k+'_lite');fullsize[k]=obj.geometry}
  if(selected.includes(k)){
   // A faint silhouette keeps deeper structures visible through the surface.
   const m=new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false,depthFunc:T.GreaterDepth,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
   const ghost=new T.Mesh(obj.geometry,m)
   ghost.renderOrder=1;ghost.frustumCulled=false;ghost.visible=false
   behind[k]=ghost
   // The lower-body solver writes both sides directly in world coordinates.
   if(lowerMuscles.has(k))scene.add(ghost)
   else group.add(ghost)
  }
 }
 const bind=bindRig(parts)
 const dir=(pos,color,intensity)=>{
  const light=new T.DirectionalLight(color,intensity)
  light.position.set(...pos);scene.add(light)
 }
 scene.add(new T.HemisphereLight(0xd8e0f0,0x8d9cab,.51))
 dir([-1.7,3.8,2.75],0xfff5e9,2.65)
 dir([1.7,.75,1.25],0xe4efff,1.5)
 dir([.38,.72,-2.45],0xc0dbff,2.6)
 dir([-2,-.3,-.3],0xb1c8ea,.30)
 const fixtures=stationProps();scene.add(fixtures.group)
 const bar=createBar()
 const leftRig=new T.Group(),idleSide=new T.Group(),leftCable=new T.Group()
 group.add(leftRig,idleSide)
 scene.add(bar.group,leftCable)
 for(const g of [leftRig,idleSide,leftCable])g.scale.x=-1
 const c2=createCable()
 leftCable.add(c2.group)
 const other={},ghosts={},idle={}
 for(const k of mirrored){
  const mesh=parts[k]
  leftRig.add(other[k]=mesh.clone())
  if(behind[k])leftRig.add(ghosts[k]=behind[k].clone())
  const restMesh=idle[k]=new T.Mesh(geometry(k),mesh.material)
  idleSide.add(restMesh)
 }
 const pairGrip=weights.group.clone(), restGrip=weights.hand.clone()
 leftRig.add(pairGrip);idleSide.add(restGrip)
 const relax=resolve(actions.curl,7)
 bindRig(idle)(relax,actions.curl)
 restGrip.position.copy(relax.wrist)
 restGrip.quaternion.copy(relax.grip)
 const lower=bindLower(scene,parts,reduced)
 const target=V(),end=V(),look=V()
 const state={view:'free',yaw:-60,pitch:2,zoom:1,focus:false,x:0,y:0,mode:'muscle',keys:[],solo:false,angle:0}
 let W=0,H=0,dirty=true,distance,frame,kg=0,coords,marks,exercise=actions.curl,fitPoints=[]
 const mark=()=>{dirty=true;onChange()}
 function choose(ex,keep=false){
  exercise=ex;coords=null;fixtures.set(ex)
  const {both,connected,gear,anchor}=ex
  leftRig.visible=both;idleSide.visible=!both
  leftCable.visible=both&&gear==='handle'
  cable.group.visible=gear==='handle'
  bar.group.visible=connected
  weights.weight.visible=pairGrip.children[1].visible=gear==='dumbbell'
  fitPoints=[]
  const span=connected&&gear!=='rope'?(gear==='cableBar'?.53:.66):0
  const pivot=resolve(ex,ex.range[0])
  fitPoints.push(spinBody(V(0,bodyY(1.71),0),pivot.body),hinge.clone().add(hipShift(pivot.body)))
  if(anchor){
   fitPoints.push(V(...anchor))
   if(ex.lean)for(const rise of [-.125,.125])fitPoints.push(V(...anchor).add(V(0,rise,.12)))
  }
  for(let j=0;j<=4;j++){
   const p=resolve(ex,ex.range[0]+(ex.range[1]-ex.range[0])*j/4)
   const handle=p.hand.clone()
   handle.x=span?-span:handle.x-.084
   fitPoints.push(handle,spinBody(p.elbow,p.body))
   if(ex.station)fitPoints.push(spinBody(V(0,bodyY(1.72),.03),p.body),spinBody(hinge,p.body),ex.hanging?V(0,hipShift(p.body).y,hipShift(p.body).z):V(0,0,.10))
   if(ex.leg){
    fitPoints.push(spinBody(V(0,bodyY(1.71),.02),p.body),p.hipPoint,p.kneePoint,p.anklePoint,
     V(-.11,0,.16),V(-.11,0,-.096))
   }
   // Include the radius of the weight plates, especially in side views.
   if(ex.lean){
    const reach=span?.125:gear==='dumbbell'?.107:.05
    const distal=p.hand.clone()
    if(span)distal.x=-.59
    for(const sign of [-1,1])fitPoints.push(distal.clone().add(V(0,sign*reach,0)),distal.clone().add(V(0,0,sign*reach)))
   }
  }
  if(ex.lean)fitPoints.push(spinBody(V(-.26,bodyY(1.36),-.08),pivot.body))
  if(both)fitPoints.push(...fitPoints.map(v=>V(-v.x,v.y,v.z)))
  else if(ex.lean){
   const rest=spinBody(relax.center,pivot.body)
   fitPoints.push(rest.setX(-rest.x),spinBody(V(.24,bodyY(1.36),0),pivot.body))
  }
  if(!keep)changeView('free')
  else mark()
 }
 function appearance(keys,mode,solo){
  state.keys=[...keys];state.mode=mode;state.solo=solo
  for(const [k,obj] of Object.entries(parts)){
   const isBone=k.includes('bone')||k==='skull'
   const keep=exercise.leg?['limbones','bone'].includes(k):['armbone','upperbone','scapbone','clavbone'].includes(k)
   obj.visible=solo?keep:mode==='bone'?isBone:k!=='skull'
   if(exercise.leg&&(k==='fabric'||k==='belt'))obj.visible=false
   if(selected.includes(k)){
    const i=exercise.keys.indexOf(k),hot=i>=0&&keys.includes(k)
    obj.material=hot?materials.hot[i]:materials.gray
    obj.visible=hot||(mode==='muscle'&&!solo)
    if(!hot&&covered[k]?.some(key=>keys.includes(key)))obj.visible=false
    behind[k].visible=hot&&deep.has(k)
    if(ghosts[k])ghosts[k].visible=behind[k].visible
    if(hot)behind[k].material.color.set(colors[i])
   }
   if(other[k]){
    other[k].visible=obj.visible
    other[k].material=obj.material
    idle[k].visible=!solo&&(mode==='muscle'||isBone)
   }
  }
  idleSide.visible=!exercise.both&&!solo
  mark()
 }
 function heat(levels){
  for(const k of state.keys){
   const i=exercise.keys.indexOf(k)
   if(i<0)continue
   const mat=materials.hot[i],v=levels[k]??0
   behind[k].material.opacity=.22+.28*v
   if(mat.userData.strength===v)continue
   mat.userData.strength=v
   mat.color.set(colors[i]).multiplyScalar(.18+.94*v)
   mat.emissive.set(colors[i])
   mat.emissiveIntensity=.015+.58*v*v
   dirty=true
  }
 }
 function setupBar(){
  if(!exercise.connected||!coords)return
  bar.update({center:coords.hand,grip:coords.worldGrip,type:exercise.gear,kg,ropeSide:['pushdown','pulldown','highRow'].includes(exercise.id)?-1:1,anchor:exercise.anchor&&V(...exercise.anchor)})
 }
 function pose(angle,preset){
  if(angle===state.angle&&coords)return
  state.angle=angle
  const p=coords=preset||resolve(exercise,angle)
  group.quaternion.copy(p.body)
  group.position.copy(hinge).sub(end.copy(hinge).applyQuaternion(p.body)).add(hipShift(p.body))
  const legs=lower(p.body)
  marks={...bind(p,exercise),...legs}
  for(const obj of [weights.group,pairGrip]){
   obj.position.copy(p.wrist);obj.quaternion.copy(p.grip)
  }
  if(exercise.both)for(const k of mirrored){
   other[k].position.copy(parts[k].position)
   other[k].quaternion.copy(parts[k].quaternion)
  }
  if(exercise.gear==='handle'){
   const axis=V(1,0,0).applyQuaternion(p.worldGrip),a=V(...exercise.anchor)
   const wrist=spinBody(p.wrist,p.body),elbow=spinBody(p.elbow,p.body)
   cable.update(p.hand,axis,a,wrist,elbow,exercise)
   if(exercise.both)c2.update(p.hand,axis,a,wrist,elbow,exercise)
  }
  setupBar()
  dirty=true
 }
 function frameCamera(){
  const mobile=W<620,full=state.view==='body',ex=exercise
  const a=state.yaw*rad,p=state.pitch*rad
  look.set(Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p))
  const r=V(Math.cos(a),0,-Math.sin(a)),up=V().crossVectors(look,r)
  distance=full?3.6:state.focus?2.12:ex.both?3.55:2.8
  const simplified=!ex.lean&&!full&&!ex.both&&!ex.anchor&&ex.joint==='肘'&&!state.focus
  if(simplified){
   const stretch=smooth((92-state.angle)/81)
   target.set(-.061,bodyY(1.257)-stretch*.171*proportions.scale,.075)
   target.copy(spinBody(target,coords.body))
   frame=Math.max((mobile?1.17:1.035)+stretch*.29+(proportions.scale-1)*.91,.88*H/W)
  }else if(state.focus&&!full&&ex.leg){
   const {hipPoint:h,kneePoint:k,anklePoint:a}=coords
   target.copy(k).lerp(ex.pattern==='calf'?a:h,ex.pattern==='hinge'?.65:.53).setX(0)
   frame=Math.max(ex.pattern==='calf'?.77:1.04,.72*H/W)
  }else if(state.focus&&!full&&state.keys.some(k=>k in deepNames)){
   target.copy(spinBody(coords.root,coords.body))
   frame=Math.max(.61,.55*H/W)
  }else if(state.focus&&!full){
   const wrist=ex.joint==='腕'
   target.copy(coords.joint).lerp(coords.hand,wrist?.06:.28)
   frame=Math.max(wrist?.56:.97,(wrist?.5:.79)*H/W)
  }else{
   const pts=fitPoints.slice()
   if(full)pts.push(V(0,0,0))
   target.copy(new T.Box3().setFromPoints(pts).getCenter(V()))
   const delta=V()
   let maxX=0,maxY=0
   for(const pt of pts){
    delta.subVectors(pt,target)
    const f=distance/(distance-delta.dot(look))
    maxX=Math.max(maxX,Math.abs(delta.dot(r))*f)
    maxY=Math.max(maxY,Math.abs(delta.dot(up))*f)
   }
   frame=Math.max(full?2.1:1.12,maxY*2.24+.13,(maxX*2.23+.11)*H/W)
  }
  if(!full&&!state.focus){
   if(!mobile&&ex.id==='facePull'&&Math.abs(a-ex.yaw*rad)<.20)target.addScaledVector(r,-clamp(.36*(frame*W/H-1.35),0,.16))
   if(ex.id==='press')frame*=1.065
  }
  frame/=state.zoom
  if(mobile&&!state.focus&&!full)target.addScaledVector(up,frame*.041)
  target.addScaledVector(r,state.x).addScaledVector(up,state.y)
  cam.position.copy(target).addScaledVector(look,distance)
  cam.fov=2*Math.atan(frame*.5/distance)/rad
  cam.aspect=W/H
  cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }

 let low=false
 function render(moving=false){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w<1||h<1)return
  const quick=!!(software&&moving)
  if(w!==W||h!==H||quick!==low){
   low=quick
   if(software)for(const k in reduced)parts[k].geometry=low?reduced[k]:fullsize[k]
   W=w;H=h
   renderer.setPixelRatio(low?Math.min(.75,Math.sqrt(350000/W/H)):Math.min(Math.max(1.32,window.devicePixelRatio||1),2,Math.max(1,Math.sqrt(2300000/W/H))))
   renderer.setSize(W,H,false);dirty=true
  }
  if(!dirty)return
  frameCamera()
  renderer.render(scene,cam);dirty=false
 }
 function project(v){
  const a=v.clone().project(cam)
  return {x:W*(.5+a.x*.5),y:H*(.5-a.y*.5)}
 }
 function points(){
  const p=coords,ex=exercise,world=v=>spinBody(v,p.body)
  const anchors=state.keys.map(k=>{
   const m=lowerMuscles.has(k)?marks[k].clone():world(marks[k]), a=project(m)
   if(!ex.both)return {key:k,...a}
   // A silhouette or an isolated label is easier to read on the near limb.
   if(Math.abs(look.x)>.86||state.keys.length===1){
    if(look.x>0)m.x=-m.x
    return {key:k,...project(m)}
   }
   const b=project(m.setX(-m.x))
   const right=ex.keys.indexOf(k)%2===1
   const pos=(a.x<b.x)===right?b:a
   return {key:k,...pos}
  })
  const hand=project(p.hand),origin=project(p.forcePoint)
  const direction=project(end.copy(p.forcePoint).addScaledVector(p.force,.17))
  const atShoulder=ex.joint==='肩',atWrist=ex.joint==='腕'
  let lower=project(world(atShoulder?p.root.clone().add(V(0,-.14,0)):atWrist?p.wrist.clone().sub(p.elbow).add(p.wrist):p.elbow.clone().sub(p.root).add(p.elbow)))
  let axis=project(world(atShoulder?p.elbow:atWrist?p.center:p.wrist))
  if(ex.leg){
   // Reference ray = extension of the proximal segment. Positive ankle
   // angles rotate the neutral forefoot ray down relative to the tibia.
   const {hipPoint:h,kneePoint:k,anklePoint:a}=p
   if(ex.pattern==='squat'){
    lower=project(k.clone().sub(h).add(k));axis=project(a)
   }else if(ex.pattern==='hinge'){
    lower=project(h.clone().add(V(0,-.3,0).applyQuaternion(p.body)));axis=project(k)
   }else{
    const foot=p.ankleAngle*rad,neutral=V(0,a.z-k.z,k.y-a.y).normalize().multiplyScalar(.16)
    lower=project(a.clone().add(neutral))
    axis=project(a.clone().add(neutral.applyAxisAngle(V(1,0,0),foot)))
   }
  }
  const hip=project(world(hinge))
  return {hip,anchors,hand,origin,joint:project(p.joint),direction,lower,axis,W,H,side:Math.sin(state.yaw*rad),front:Math.cos(state.yaw*rad)}
 }
 function changeView(view){
  Object.assign(state,{view,yaw:({free:exercise.both&&exercise.yaw===-60?-31:exercise.yaw,front:0,side:-90,back:-180,body:-37})[view],pitch:view==='free'?(exercise.bench?29:exercise.leg?5:exercise.lateral||exercise.lean?17:exercise.both?7:2):0,zoom:1,x:0,y:0,focus:false})
  mark()
 }
 function setFocus(){
  if(state.focus)return changeView('free')
  const key=state.keys.find(k=>k in deepNames)
  const yaw=({cuff:-156,teresMajor:-145,teresMinor:-145,supra:-145,subscap:-29,coraco:-41})[key]??exercise.yaw
  Object.assign(state,{focus:true,view:'free',zoom:1,x:0,y:0,yaw,pitch:key==='supra'?26:exercise.lateral?17:6})
  mark()
 }
 function zoom(factor){state.zoom=clamp(state.zoom*factor,.54,2.75);mark()}
 function move(dx,dy,pan=false){
  if(pan){
   state.x=clamp(state.x-dx*frame/H,-.43,.43);state.y=clamp(state.y+dy*frame/H,-.86,.6)
  }else{
   state.yaw=state.yaw-dx*.37;state.pitch=clamp(state.pitch+dy*.32,-77,77)
   if(state.view!=='body')state.view='free'
  }
  mark()
 }
 const ray=new T.Raycaster()
 function pick(x,y){
  ray.setFromCamera({x:2*x/W-1,y:1-2*y/H},cam)
  const targets=Object.values(parts).filter(p=>p.visible)
  if(exercise.both)targets.push(...Object.values(other).filter(p=>p.visible))
  const handles=[weights.hand]
  if(exercise.both)handles.push(pairGrip.children[0])
  if(exercise.connected)handles.push(bar.handle)
  else if(exercise.anchor){handles.push(cable.handle);if(exercise.both)handles.push(c2.handle)}
  else if(exercise.gear==='dumbbell'){handles.push(weights.weight);if(exercise.both)handles.push(pairGrip.children[1])}
  const hits=ray.intersectObjects([...targets,...handles],true)
  if(!hits.length){
   const c=project(coords.hand)
   return Math.hypot(c.x-x,c.y-y)<Math.max(28,H/frame*.084)?'handle':null
  }
  const mesh=hits[0].object
  for(let obj=mesh;obj;obj=obj.parent)if(handles.includes(obj))return 'handle'
  const idx=exercise.keys.indexOf(mesh.name)
  return idx>=0?idx:['forearm','armbone'].includes(mesh.name)?'handle':null
 }
 function drag(x,y){
  let best=Infinity,result=state.angle
  const lo=Math.min(...exercise.range),hi=Math.max(...exercise.range)
  for(let q=lo;q<=hi;q+=.5){
   const pos=resolve(exercise,q).hand
   const a=project(pos)
   const d=(a.x-x)**2+(a.y-y)**2
   if(d<best){result=q;best=d}
  }
  return result
 }
 function setKg(n){if(n!==kg){weights.setKg(n);kg=n;setupBar();dirty=true}}

 function dispose(){
  const objects=new Set()
  scene.traverse(o=>{if(o.geometry)objects.add(o.geometry);if(o.material)for(const m of [o.material].flat())objects.add(m)})
  for(const o of [...objects,...Object.values(reduced),...Object.values(fullsize)])o?.dispose?.()
  renderer.dispose?.()
 }
 return {dispose,state,heat,choose,render,points,pose,zoom,move,pick,changeView,setFocus,appearance,setKg,drag,mark}
}
