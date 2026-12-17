/* Regression diagnostics for KineLab; all lengths in mm.
  node contact.mjs [row,reverseFly | bent | all] [fast | quick | sweep | defaults | full]
  KINELAB=/path/to/project sets the root. CABLE=/path/to/cable.js tests a candidate swivel.
  WIRE=1 tests the actual wire, rope and D-handle centre lines against arm triangles.
  LIMIT_MM=6 returns nonzero if any result exceeds that value. DETAIL=1 emits poses.
  REPORT=/path/to/log.json saves all diagnostics. GEARS=handle,rope filters equipment.
  Use fast/quick to sample vertices over 4/7 motion fractions. Sweep tests 11
  fractions and 40 extra deterministic combinations. Full tests every vertex.
  A custom SETTINGS='{"lean":70,"twist":180}' runs that configuration only.
  No browser or GPU required. Bundle the app in memory and intercept render(scene),
  preserving the exact pose, grip geometry, mirroring, fabric and torso transforms.
  Each frame probes visible vertices against a 3-view depth envelope of the rendered
  abdomen, torso, lower body and head. A positive result is the maximum sampled
  penetration along the shortest cardinal axis, NOT exact signed triangle distance.
  Repeated overlap > 5 mm warrants inspection. Negative results do not prove absence.
*/
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {resolve as path} from 'node:path'
const root=process.env.KINELAB||fileURLToPath(new URL('.',import.meta.url))
const require=createRequire(path(root,'package.json'))
const esbuild=require('esbuild')
const textSrc=(await esbuild.build({
 stdin:{contents:`import * as T from 'three'; export {T}; export * from './scene.js'; export * from './motion.js'`,resolveDir:root},
 bundle:true,write:false,loader:{'.gz':'binary'},preserveSymlinks:true,format:'cjs',platform:'node',target:'node20',
 plugins:[{name:'observe', setup(b){
   if(process.env.MOTION)b.onResolve({filter:/[./]motion(\.js)?$/},()=>({path:path(process.env.MOTION)}))
   if(process.env.SIM_EX)b.onLoad({filter:/(scene|motion)\.js$/},({path})=>({contents:require('node:fs').readFileSync(path,'utf-8')
     .replaceAll('axis,a,wrist,elbow,exercise.id)','axis,a,wrist,elbow,exercise)')
     .replaceAll('world(wrist),world(elbow),ex.id)','world(wrist),world(elbow),ex)')}))
   if(process.env.CABLE)b.onResolve({filter:/[./]cable(\.js)?$/},()=>({path:path(process.env.CABLE)}))
   b.onLoad({filter:/raster\.js$/}, ()=>({contents:`export class RasterRenderer {
     setClearColor(){} setPixelRatio(){} setSize(){}
     render(scene){scene.updateMatrixWorld(true);globalThis.captured=scene}
   }`}))
 }}]
})).outputFiles[0].text
const mod={exports:{}}
Function('module','require',textSrc)(mod,require)
const {T,createScene,actions,configure,resolve}=mod.exports
globalThis.document={createElement(){return {getContext(){return {clearRect(){},fillText(){}}}}}}
globalThis.window={devicePixelRatio:1}
const app=createScene({clientWidth:800,clientHeight:700,getContext(){return null}},()=>{})
// Lighting normals are not needed to test world-space vertex positions.
T.BufferGeometry.prototype.computeVertexNormals=function(){}
const [ids='row,reverseFly', mode='quick']=process.argv.slice(2)
const actionsToRun=ids==='all'?Object.keys(actions):ids==='bent'?Object.keys(actions).filter(id=>actions[id].lean):ids.split(',')
const detail=mode==='full'||mode==='sweep', skip=mode==='fast'||mode==='quick'||mode==='sweep'
const point=new T.Vector3()
const worldGeo=(node,f,step=1)=>{
 const attr=node.geometry.attributes.position
 const e=node.matrixWorld.elements,a=attr.array
 for(let k=0;k<a.length;k+=3*step){
  const x=a[k],y=a[k+1],z=a[k+2]
  f((e[0]*x+e[4]*y+e[8]*z+e[12])*1000,(e[1]*x+e[5]*y+e[9]*z+e[13])*1000,(e[2]*x+e[6]*y+e[10]*z+e[14])*1000)
 }
}
const N=3
function depth(u,v,w,h) {
 const cols=Math.ceil(w/N),rows=Math.ceil(h/N)
 const min=new Int16Array(cols*rows).fill(30000), max=new Int16Array(cols*rows).fill(-30000)
 return {
  inside(x,y,d){
    const col=Math.round((x-u)/N),row=Math.round((y-v)/N)
    if(col<0||col>=cols||row<0||row>=rows)return -1
    const i=col+row*cols
    return Math.min(max[i]-d,d-min[i])
  },
  tri(x,y,z,bx,by,bz,cx,cy,cz){
    x=(x-u)/N;y=(y-v)/N;bx=(bx-u)/N;by=(by-v)/N;cx=(cx-u)/N;cy=(cy-v)/N
    const loX=Math.max(0,Math.ceil(Math.min(x,bx,cx))), hiX=Math.min(cols-1,Math.floor(Math.max(x,bx,cx)))
    const loY=Math.max(0,Math.ceil(Math.min(y,by,cy))), hiY=Math.min(rows-1,Math.floor(Math.max(y,by,cy)))
    if (hiX<loX||hiY<loY)return
    const a=bx-x,b=by-y,c=cx-x,d=cy-y
    const det=a*d-b*c
    if(Math.abs(det)<1e-8)return
    for(let j=loY;j<=hiY;j++)for(let i=loX;i<=hiX;i++){
       const s=(d*(i-x)-c*(j-y))/det,t=(a*(j-y)-b*(i-x))/det
       if(s<0||t<0||s+t>1)continue
       const k=i+j*cols,val=Math.round(z+s*(bz-z)+t*(cz-z))
       if(val>max[k])max[k]=val
       if(val<min[k])min[k]=val
    }
  }
 }
}
const cache=new Map()
function envelope(lean){
 if(cache.has(lean))return cache.get(lean)
 const xy=depth(-210,0,420,1770),yz=depth(0,-450,1770,1450),zx=depth(-450,-210,1450,420)
 for(const name of ['face','neck','body','legs','fabric','belt']){
   const node=captured.getObjectByName(name),index=node.geometry.index.array
   const points=[]
   worldGeo(node,(...a)=>points.push(...a))
   for(let i=0;i<index.length;i+=3){
    let a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
    let x=points[a],y=points[a+1],z=points[a+2],bx=points[b],by=points[b+1],bz=points[b+2],cx=points[c],cy=points[c+1],cz=points[c+2]
    xy.tri(x,y,z,bx,by,bz,cx,cy,cz)
    yz.tri(y,z,x,by,bz,bx,cy,cz,cx)
    zx.tri(z,x,y,bz,bx,by,cz,cx,cy)
   }
 }
 const overlap=(x,y,z)=>Math.abs(x)>205?-1:Math.min(xy.inside(x,y,z),yz.inside(y,z,x),zx.inside(z,x,y))
 cache.set(lean,overlap); return overlap
}
function testWires(report){
 const wires=[],targets=[]
 captured.traverseVisible(obj=>{
  if(!obj.isMesh)return
  if(['brad','forearm','radial','ulnar','armbone','bic','tri','brach','upperbone','deltFront','deltSide','deltBack'].includes(obj.name))targets.push(obj)
  const base=obj.matrixWorld
  if(['Cable','Coated steel cable'].includes(obj.name))wires.push(['wire',[new T.Vector3(0,-.5,0).applyMatrix4(base),new T.Vector3(0,.5,0).applyMatrix4(base)]])
  if(obj.name==='Bent steel yoke')wires.push(['yoke',obj.geometry.parameters.path.getPoints(16).map(p=>p.applyMatrix4(base))])
  if(obj.name==='Braided rope'){
   const rows=obj.geometry.attributes.position, points=[]
   for(let j=0;j<rows.count;j+=13){
    const a=new T.Vector3().fromBufferAttribute(rows,j),b=new T.Vector3().fromBufferAttribute(rows,j+6)
    points.push(a.lerp(b,.5).applyMatrix4(base))
   }
   wires.push(['rope',points])
  }
 })
 const ray=new T.Raycaster(),dir=new T.Vector3()
 for(const [label,points] of wires){
  let offset=0
  const hits=new Map()
  for(let j=1;j<points.length;j++){
   const from=points[j-1],to=points[j],length=dir.subVectors(to,from).length()
   if(length<1e-6)continue
   ray.set(from,dir.normalize())
   ray.far=length
   for(const obj of targets){
    const old=obj.material.side
    obj.material.side=T.DoubleSide
    const list=ray.intersectObject(obj,false)
    obj.material.side=old
    if(!list.length)continue
    if(!hits.has(obj))hits.set(obj,[])
    for(const x of list)hits.get(obj).push({t:offset+x.distance,p:x.point})
   }
   offset+=length
  }
  for(const [node,xs] of hits){
    // Measure chords of segment crossing closed meshes; odd hits mean the
    // yoke tip starts inside the arm or the mesh is open. Flag uncertainty
    // by reporting only the shorter distance to either tip for that case.
    const hits=xs.filter((x,i)=>i===0||x.t-xs[i-1].t>.00001)
    if(hits.length%2&&hits[0].t<offset-hits.at(-1).t)hits.unshift({t:0,p:points[0]})
    for(let j=0;j<hits.length;j+=2){
      let next=hits[j+1]?.t??offset
      const p=hits[j].p.clone().multiplyScalar(1000)
      report(label+'-through-arm',(next-hits[j].t)*1000,p.x,p.y,p.z,node.name)
    }
  }
 }
}
const byCase=new Map()
let total=0
function check(ex,f,sample){
 if(f===0||sample==='specific'){
  app.choose(ex);app.setKg(ex.kg);app.appearance(ex.keys.slice(0,2),'muscle',false)
 }
 const angle=ex.range[0]+(ex.range[1]-ex.range[0])*f
 const pose=resolve(ex,angle)
 app.pose(angle,pose);app.render(false)
 const {id,gear,settings:c}=ex, label=id+' '+gear+' '+sample
 const stats=byCase.get(label)??{frames:0}
 stats.frames++; byCase.set(label,stats)
 total++
 const overlaps=envelope(c.lean)
 const worst={}
 const report=(category,mm,x,y,z,node)=>{
   if(mm<.2||(worst[category]?.mm??0)>=mm)return
   worst[category]={mm,point:[x,y,z].map(Math.round),node}
 }
 const A=new T.Vector3(1,0,0).applyQuaternion(pose.worldGrip)
 const P=pose.hand.clone().multiplyScalar(1000)
 const armNames=['brad','forearm','radial','ulnar','armbone']
 const upperNames=['bic','tri','brach','upperbone']
 captured.traverseVisible(node=>{
  if(!node.isMesh)return
  let parent=node.parent
  while(parent&&!(parent.name==='Dumbbell'||parent.name==='Grip'||parent.name==='Bilateral equipment'||parent.name==='Cable attachment'))parent=parent.parent
  const group=parent?.name
  const category=armNames.includes(node.name)?'forearm':upperNames.includes(node.name)?'upperarm':group==='Dumbbell'?'plate':group==='Grip'?'hand':group==='Bilateral equipment'?(/Grip|Collar|Chrome|Crosscut|Bearing|Rubber|Lock ring/.test(node.name)?'bar':'attachment'):group==='Cable attachment'?['Grip','Axle','Bent steel yoke','End bolt','Swivel ball','Ferrule','Clip band','Strain relief'].includes(node.name)?'handle':node.name==='Cable'?'cable':'pulley':null
  if(!category)return
  if(group!=='Bilateral equipment'){
   let mirror=false
   for(let p=node;p;p=p.parent)if(p.scale.x<0)mirror=true
   if(mirror)return
  }
  const n=node.name
  const isArm=['forearm','upperarm'].includes(category)
  const probe=(x,y,z)=>{
    const depth=overlaps(x,y,z)
    if(depth>.2)report(category,depth,x,y,z,n)
    if(ex.both&&group!=='Bilateral equipment'&&!['cable','pulley'].includes(category)&&x>0)report(category+'-mirror',2*x,x,y,z,n)
    if(isArm&&gear==='dumbbell'){
      const dx=x-P.x,dy=y-P.y,dz=z-P.z, along=Math.abs(dx*A.x+dy*A.y+dz*A.z)
      if(along>=63&&along<=134){
        const normal=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-along*along))
        report(category+'-plate',Math.min(along-63,134-along,74-normal),x,y,z,n)
      }
    }
  }
  if(n==='Cable'||n==='Coated steel cable'){
    const l=Math.max(3,Math.ceil(node.scale.y/.008))
    for(let j=0;j<=l;j++){
     point.set(0,j/l-.5,0).applyMatrix4(node.matrixWorld).multiplyScalar(1000)
     probe(point.x,point.y,point.z)
    }
  }
  worldGeo(node,probe,skip?(category==='hand'?17:isArm?7:category==='plate'?13:1):1)
 })
 if(process.env.WIRE&&ex.anchor)testWires(report)
 for(const [category,rec] of Object.entries(worst)){
   const prev=stats[category]??{frames:0,mm:-1}
   stats[category]=rec.mm<=prev.mm?prev:{...rec,frames:prev.frames,config:{...c},f}
   stats[category].frames+=rec.mm>3?1:0
 }
}
for(const id of actionsToRun) {
 const a=actions[id]
 if(!a)throw Error('Unknown id '+id)
 for(const gear of a.gears){
  if(process.env.GEARS&&!process.env.GEARS.split(',').includes(gear))continue
  const b=configure(id,{gear})
  for(const variant of process.env.SETTINGS?['specific']:['default','extremes']){
   if(variant==='extremes'&&mode==='defaults')continue
   let list=[JSON.parse(process.env.SETTINGS||'{}')]
   if(variant==='extremes'){
    const low={},high={}
    for(const [k,lim] of Object.entries(b.limits)){low[k]=lim[0];high[k]=lim[1]}
    list=[low,high,{...low,wrist:high.wrist,lean:high.lean,twist:180},{...low,wrist:high.wrist,lean:high.lean,twist:0},{...low,lean:high.lean,twist:90},{lean:high.lean},{lean:low.lean},{...high,width:low.width},{shoulder:low.shoulder},{...high,side:1},{...low,side:1}]
    if(!b.connected){
     list.push({...low,lean:high.lean,twist:high.twist,wrist:high.wrist,side:b.both?1:2},{...high,width:low.width,shoulder:low.shoulder,side:b.both?1:2},{side:b.both?1:2})
    }
    if(detail){
     let seed=4578
     const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
     for(let j=0;j<40;j++){
      const obj={side:rand()<.8?2:1}
      for(const k in low)obj[k]=[low[k],high[k],Math.round((low[k]+high[k])/2)][Math.floor(rand()*3)]
      list.push(obj)
     }
    }
   }
   const steps=detail?10:mode==='fast'?3:6
   for(const opts of list){
    const ex=configure(id,{gear,...opts})
    for(let j=0;j<=steps;j++)check(ex,j/steps,variant)
   }
  }
 }
 for(const [key,{frames,...stats}] of byCase)if(key.startsWith(id+' ')){
   const labels=Object.entries(stats).filter(([k,r])=>r.mm>1).map(([k,r])=>k+' '+r.mm.toFixed(1)+'mm @ '+r.frames+'/'+frames)
   console.log(key, labels.join(' | ')||'clear')
   if(process.env.DETAIL)for(const [k,r] of Object.entries(stats))if(r.mm>1)console.log(k,JSON.stringify(r))
 }
}
if(process.env.REPORT)require('node:fs').writeFileSync(process.env.REPORT,JSON.stringify(Object.fromEntries(byCase),null,2))
console.log('Total frames:',total)
if(process.env.LIMIT_MM){
 let count=0
 for(const [name,{frames,...stats}] of byCase)for(const [category,r] of Object.entries(stats))
 if(r.mm>Number(process.env.LIMIT_MM)){count++; console.error(name,category,r.mm.toFixed(1)+' mm',JSON.stringify(r.config),r.f)}
 if(count)process.exitCode=1
}
