// Sagittal swept supports (metres). Rotate the complete chain around the
// shoulder, never translate the implement off the hand or stretch either bone.
import {Vector3, Quaternion} from 'three'
import {hinge,stance} from './lower.js'
const X=new Vector3(1,0,0)
const blend=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
const softMax=(a,b,w=.034)=>Math.max(a,b)+Math.max(0,w-Math.abs(a-b))**2/(4*w)
export function guard(ex,body,root,elbow,wrist,center,upper,grip){
 const {id,gear}=ex
 const db=gear==='dumbbell'
 const row=id==='row'||id==='underRow'
 const fly=id==='reverseFly'
 const curl=['curl','barCurl','ezCurl','reverseCurl','hammer','cable','pushdown'].includes(id)
 if(!(row||fly||curl||id==='front'||id==='pulldown'||id==='lowRow'))return 0
 const {lean,thigh}=stance(body)
 let extra=0
 // The two separating planes move with the torso and the upper leg.
 // A chain hanging in front of the pelvis has to clear *both* planes.
 function include(v,radius,lateral=true){
  const y=v.y-root.y,z=v.z-root.z
  const reach=Math.hypot(y,z),angle=Math.atan2(z,-y)
  if(reach<.04||angle>1.94)return
  const side=Math.max(0,Math.abs(v.x)-.116)
  const fade=blend((1.94-angle)/.56)*blend((reach-.04)/.09)
  const edge=lateral?3.9*side**2+52*Math.max(0,side-.126)**2:0
  function plane(a,h){
   const pad=h+radius
   // The support surface tapers continuously to either side of the hips;
   // a hard distance cut-off here causes single-frame jumps while scrubbing.
   const depth=pad-edge
   const here=Math.sin(a)*(root.y-hinge.y)+Math.cos(a)*(root.z-hinge.z)
   const limit=(depth-here)/reach
   if(limit<=-1)return
   const min=a+Math.asin(Math.min(limit,.94))
   const correction=(min-angle)*fade
   if(correction>-.035)extra=softMax(extra,correction)
  }
  plane(0,.138)
  if(lean>0)plane(lean-thigh,.128)
 }
 if(db){
  // A pair of enclosing spheres for each plate, swept about the grip axis.
  const axis=X.clone().applyQuaternion(grip)
  for(const side of [-1,1])include(center.clone().addScaledVector(axis,.0985*side),.086)
 }else if(ex.connected){
  include(center,gear==='ez'?.051:gear==='rope'?.085:gear==='cableBar'?.036:.022,false)
 }else include(center,.088)
 include(center,.064)
 include(wrist,.047)
 include(wrist.clone().lerp(elbow,.32),.054)
 if(extra<1e-7)return 0
 const fix=new Quaternion().setFromAxisAngle(X,-extra)
 for(const p of [elbow,wrist,center])p.sub(root).applyQuaternion(fix).add(root)
 upper.premultiply(fix)
 grip.premultiply(fix)
 return extra*180/Math.PI
}
