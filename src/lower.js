// Sagittal joint centres (m), measured from the standing atlas.
import {Vector3,Quaternion,BufferAttribute} from 'three'
const vec=(...p)=>new Vector3(...p), xAxis=vec(1,0,0)
import {hinge,knee,ankle,forefoot,proportions} from './anthropometry.js'
export {hinge,knee,ankle,forefoot}
const rad=Math.PI/180, last={}, legFrames=new WeakMap()

// Independently rotate each segment, propagating displacement from the planted
// forefoot upwards. Segment lengths remain invariant, even during calf raises.
function frame(lean,thigh,shin,foot=0,leg=false){
 const offset=(a,b,angle)=>{
  const c=Math.cos(angle)-1,s=Math.sin(angle),y=b.y-a.y,z=b.z-a.z
  return vec(0,y*c-z*s,y*s+z*c)
 }
 const ankleShift=offset(forefoot,ankle,foot)
 const kneeShift=offset(ankle,knee,shin).add(ankleShift)
 const shift=offset(knee,hinge,thigh).add(kneeShift)
 return {lean,thigh,shin,foot,shift,kneeShift,ankleShift,leg}
}
// Two poses may have the same trunk angle but different knee or ankle angles.
// Keep the full chain associated with its own quaternion, not a global pose.
export function legBody(lean,thigh,shin,foot=0){
 const q=new Quaternion().setFromAxisAngle(xAxis,lean)
 legFrames.set(q,frame(lean,thigh,shin,foot,true))
 return q
}
export function stance(q){
 const legs=legFrames.get(q)
 if(legs)return legs
 if(q.x===last.x&&q.w===last.w&&last.revision===proportions.revision)return last.frame
 const lean=2*Math.atan2(q.x,q.w)
 const f=Math.min(1,Math.max(0,(lean/rad-5)/65))
 last.revision=proportions.revision;last.x=q.x;last.w=q.w
 return last.frame=frame(lean,-22*f*rad,5*f*rad)
}
// Returned offsets are shared. Treat them as read-only.
export const hipShift=q=>stance(q).shift
export const spinBody=(v,q)=>v.clone().sub(hinge).applyQuaternion(q).add(hinge).add(hipShift(q))

function ramp(t){
 if(t<=0||t>=1)return t<=0?0:1
 if(t<.2)return 3.125*t*t
 if(t>.8)return 1-3.125*(1-t)**2
 return (t-.1)*1.25
}
// Approximate belly centres used to locate right-side labels on the actual mesh.
const targets={
 gluteMax:[-.094,.833,-.103],gluteMed:[-.132,.909,-.057],
 rectFem:[-.102,.650,.052],vastLat:[-.143,.63,.016],vastMed:[-.063,.534,.033],
 bicFem:[-.127,.63,-.065],semiT:[-.084,.63,-.066],semiM:[-.059,.598,-.046],
 adductor:[-.046,.701,-.025],gastroc:[-.086,.322,-.069],
 soleus:[-.121,.238,-.067],tibAnt:[-.108,.305,.003]
}
export const lowerKeys=Object.keys(targets)
export function bindLower(scene,parts,reduced={}){
 const jobs=[],marks={}
 for(const key of ['legs','calfRest','limbones','body','bone','fabric',...lowerKeys]){
  const part=parts[key]
  if(!part)continue
  scene.add(part)
  const target=targets[key], marker=target?marks[key]=vec():null
  for(const geom of new Set([part.geometry,reduced[key]].filter(Boolean))){
   const attr=geom.attributes.position,src=attr.array.slice()
   if(target)geom.setAttribute('rest',new BufferAttribute(src,3))
   // In this atlas the femurs are the first components of bone, and foot
   // bones precede the tibias and fibulas in limbones.
   const femurCount=geom===reduced.bone?446:702
   const ankleWeight=new Float32Array(attr.count),kneeWeight=ankleWeight.slice(),hipWeight=ankleWeight.slice()
   const toeWeight=ankleWeight.slice(), belly=target?ankleWeight.slice():null
   let markerIndex=0,best=Infinity
   for(let i=0,j=0;i<attr.count;i++,j+=3){
    const original=geom.userData.template||src
    const x=original[j],y=original[j+1],z=original[j+2]
    ankleWeight[i]=key==='limbones'?Number(i>=2862):ramp((y-.03)/.125)
    kneeWeight[i]=key==='limbones'?0:key==='bone'?1:ramp((y-.375)/.14)
    hipWeight[i]=key==='bone'?Number(i>=femurCount):ramp((y-.645)/.307)
    toeWeight[i]=y<.075?ramp((z-.042)/.044):0
    if(target){
     const d=(x-target[0])**2+(y-target[1])**2+(z-target[2])**2
     if(d<best){best=d;markerIndex=j}
     const width=key.startsWith('glute')?.088:key==='soleus'?.115:.130
     belly[i]=Math.exp(-(((y-target[1])/width)**2))
    }
   }
   jobs.push(({leg,lean,thigh,shin,foot,shift,kneeShift,ankleShift})=>{
    // A few mm of illustrative shape change near the belly, fading to zero
    // near insertions. Colours encode effort, not these length changes.
    const plantar=Math.max(0,foot-shin), kneeFlex=shin-thigh, hipFlex=lean-thigh
    const swell=leg&&(key==='gastroc'||key==='soleus')?-.009*plantar:
     leg&&['bicFem','semiT','semiM'].includes(key)?.002*(hipFlex-kneeFlex):
     leg&&key==='gluteMax'?.002*hipFlex:0
    for(let i=0,j=0;i<attr.count;i++,j+=3){
     const atHip=hipWeight[i]>0,atKnee=kneeWeight[i]>0,atToe=foot&&toeWeight[i]>0
     const axis=atHip?hinge:atKnee?knee:atToe?forefoot:ankle
     const offset=atHip?shift:atKnee?kneeShift:atToe?null:ankleShift
     const angle=atHip?thigh+(lean-thigh)*hipWeight[i]:atKnee?shin+(thigh-shin)*kneeWeight[i]:
      atToe?foot*(1-toeWeight[i]):foot+(shin-foot)*ankleWeight[i]
     const c=Math.cos(angle),s=Math.sin(angle),y=src[j+1]-axis.y,z=src[j+2]-axis.z+(swell?swell*belly[i]:0)
     attr.array[j+1]=axis.y+(offset?.y||0)+y*c-z*s
     attr.array[j+2]=axis.z+(offset?.z||0)+y*s+z*c
    }
    if(marker&&geom===part.geometry)marker.fromArray(attr.array,markerIndex)
    attr.needsUpdate=true
    geom.computeVertexNormals()
    geom.boundingSphere=null
   })
  }
 }
 let previous
 return q=>{
  const p=stance(q)
  if(!previous||p.shift.y!==previous.shift.y||p.shift.z!==previous.shift.z||p.lean!==previous.lean||p.shin!==previous.shin||p.thigh!==previous.thigh||p.foot!==previous.foot||p.leg!==previous.leg){
   previous=p
   for(const job of jobs)job(p)
  }
  return marks
 }
}
