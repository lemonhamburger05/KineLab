import assert from 'node:assert/strict'
import {actions,anatomy,angleAt,colors,contraction,moment,phaseAt,resolve,timeAt} from './motion.js'
import dataSource from 'node:fs'
const structures=JSON.parse(dataSource.readFileSync(new URL('./data.json',import.meta.url)))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`)
for(const ex of Object.values(actions)){
 const name=ex.name
 assert.equal(ex.keys.length,new Set(ex.keys).size)
 assert.ok(ex.keys.length>=2&&ex.keys.length<=colors.length)
 for(const [i,k] of ex.keys.entries()){
  assert.ok(anatomy[k]&&structures[k]&&ex.roles[i],k)
  for(let phase=0;phase<3;phase++)assert.ok(contraction(ex,i,phase)&&ex.notes[phase]&&ex.phases[phase])
 }
 near(angleAt(ex,0),ex.range[0])
 near(angleAt(ex,6),ex.range[0])
 near(angleAt(ex,2.8),ex.range[1])
 for(let i=0;i<=300;i++){
  const t=i/50,angle=angleAt(ex,t),p=resolve(ex,angle)
  const torque=moment(ex,angle,ex.kg)
  if(ex.leg){
   assert.ok(torque>=0&&torque<200)
   near(p.legAngle,ex.pattern==="calf"?p.ankleAngle:ex.pattern==="hinge"?p.hipAngle:p.kneeAngle)
   near(p.loadMoment,torque)
   near(angleAt(ex,timeAt(ex,angle,phaseAt(t)===2)),angle)
   continue
  }
  assert.ok(torque>0&&torque<(ex.hanging?180:100),name)
  near(torque*2,moment(ex,angle,ex.kg*2))
  near(p.force.length(),1)
  near(p.grip.length(),1)
  near(angleAt(ex,timeAt(ex,angle,phaseAt(t)===2)),angle)
  if(!ex.anchor)near(p.force.y,ex.hanging?1:-1)
  if(ex.hanging){near(p.hand.y,2.17);near(p.hand.z,.20)}
  if(!ex.hanging&&phaseAt(t)===0){
   const delta=resolve(ex,angleAt(ex,t+.001)).forcePoint.sub(p.forcePoint)
   assert.ok(delta.dot(p.force)<0,name+' must work against the load')
  }
 }
 console.log(name,'OK')
}


import {configure, demand, assistedAt} from './motion.js'
let count=0
for(const action of Object.values(actions)){
 for(const gear of action.gears){
  for(const sign of [-1,0,1]){
   const settings={gear,side:2}
   if(sign)for(const k in action.limits)settings[k]=1000*sign
   const ex=configure(action.id,settings)
   for(const f of [0,.25,.5,.75,1]){
    const a=ex.range[0]*(1-f)+ex.range[1]*f
    const p=resolve(ex,a)
    near(p.grip.length(),1)
    near(p.force.length(),1)
    assert.ok(p.arm>=0&&Number.isFinite(p.arm))
    const values=demand(ex,p,ex.kg,0)
    assert.ok(ex.keys.every(k=>values[k]>=0&&values[k]<=1))
    if(!sign&&gear===action.gear&&f>0&&f<1)assert.ok(!assistedAt(ex,a),action.id)
    if(ex.connected)near(moment(ex,a,12),6*9.81*p.arm)
    count++
   }
  }
 }
}
const biased=configure('curl',{bias:4})
const natural=actions.curl
const at=(ex)=>demand(ex,resolve(ex,73),5,0)
assert.ok(at(biased).radial>at(natural).radial)
assert.ok(at(biased).ulnar<at(natural).ulnar)
near(moment(biased,73,5),moment(natural,73,5))
assert.notEqual(moment(configure('curl',{shoulder:20}),73,5),moment(natural,73,5))
assert.notEqual(moment(configure('pushdown',{height:60}),73,5),moment(actions.pushdown,73,5))
console.log(count,'gear/pose combinations passed')


// The narrow-grip high-hinge case used to take the bar through the hips.
import {hinge,hipShift,stance,spinBody,E,S,W,knee} from './motion.js'
import {ankle} from './lower.js'
assert.equal(Object.keys(actions).length,39)
for(const id of ['row','underRow','reverseFly','yRaise','kickback']){
 const ex=actions[id],a=angleAt(ex,1.66)
 const poses=ex.limits.lean.map(lean=>configure(id,{lean}))
 const [lo,hi]=poses.map(q=>demand(q,resolve(q,a),q.kg,0))
 assert.ok(ex.keys.slice(0,4).some(k=>Math.abs(lo[k]-hi[k])>.01),id+' responds to lean')
 for(const gear of ex.gears){
  for(const lean of [ex.limits.lean[0],ex.settings.lean,ex.limits.lean[1]]){
   const e=configure(id,{gear,lean,shoulder:-12,scap:-14,width:30,wrist:28,deviation:-15,side:2})
   let previous
   for(let j=0;j<=120;j++){
    const p=resolve(e,e.range[0]+(e.range[1]-e.range[0])*j/120)
    const hip=spinBody(hinge,p.body)
    const kneePoint=knee.clone().add(stance(p.body).kneeShift)
    near(kneePoint.distanceTo(ankle),knee.distanceTo(ankle))
    near(hip.distanceTo(kneePoint),hinge.distanceTo(knee))
    near(p.elbow.distanceTo(p.root),E.distanceTo(S))
    near(p.wrist.distanceTo(p.elbow),W.distanceTo(E))
    near(p.center.distanceTo(p.wrist),Math.hypot(.077,.012))
    if(e.connected){
     near(p.hand.x,-e.settings.width/200)
     assert.ok(p.center.z>.14,'bar must remain in front of abdomen')
     assert.ok(p.hand.z-hip.z>.12,'bar must remain in front of the thighs')
    }
    if(previous)assert.ok(p.hand.distanceTo(previous)<.032,'abrupt hand jump in '+id)
    previous=p.hand
   }
  }
 }
}
console.log('Hinge geometry, trajectory continuity and muscle comparisons passed')

import {legKeys} from './legs.js'
import {deepNames} from './details.js'
assert.equal(legKeys.length,12)
assert.equal(Object.keys(deepNames).length,6)
for(const k of [...legKeys,...Object.keys(deepNames)]){
 assert.ok(Object.values(actions).some(a=>a.keys.includes(k)))
 assert.ok(dataSource.existsSync(new URL('./thumbs/'+k+'.png',import.meta.url)))
}
for(const a of Object.values(actions).filter(a=>a.leg)){
 for(const s of [0,1]){
  const cfg=configure(a.id,{depth:a.limits.depth[s],lean:a.limits.lean[s]})
  for(const t of [0,.5,1.6,2.5,4,6]){
   const p=resolve(cfg,angleAt(cfg,t))
   const yz=(u,v)=>Math.hypot(u.y-v.y,u.z-v.z)
   near(yz(p.hipPoint,p.kneePoint),yz(hinge,knee))
   near(yz(p.kneePoint,p.anklePoint),yz(knee,ankle))
   assert.ok(p.anklePoint.y>=.07)
   assert.equal(assistedAt(a,angleAt(a,t)),false)
   if(t===2.5)near(a.pattern==='calf'?p.ankleAngle:p.kneeAngle,cfg.settings.depth)
  }
 }
}
assert.ok(!configure('externalRotation',{side:2}).both)
assert.ok(at(actions.externalRotation).teresMinor>at(actions.externalRotation).subscap)
assert.ok(at(actions.internalRotation).subscap>at(actions.internalRotation).teresMinor)
console.log('Leg geometry, shoulder details and thumbnails passed')

import {attachments,lengthCue,experiment,deviationExample} from './study.js'
import {Vector3} from 'three'
for(const name of Object.keys(anatomy))assert.equal(attachments[name].length,3)
for(const a of Object.values(actions)){
 const e=experiment(a)
 assert.ok(a.limits[e.key]&&Number.isFinite(e.value),a.id+' experiment')
 for(const k of a.keys)for(const phase of [0,1,2])assert.ok(lengthCue(a,k,phase))
 for(const pct of [.25,.5,.75]){
  const angle=a.range[0]+pct*(a.range[1]-a.range[0])
  const p=resolve(a,angle)
  const levels=demand(a,p,a.kg,0)
  // Same posture and load must not acquire a fictitious eccentric penalty.
  assert.deepEqual(levels,demand(a,p,a.kg,2),a.id)
  if(!a.leg){
   const sep=(a.connected?p.hand:p.forcePoint).clone().sub(p.joint)
   const height=sep.dot(p.force)
   near(p.arm,Math.sqrt(Math.max(0,sep.lengthSq()-height*height)))
  }
 }
 const demo=deviationExample(a)
 if(demo){
  const altered={...a,demo}
  const start=resolve(altered,a.range[0]),finish=resolve(altered,a.range[1])
  near(start.hand.distanceTo(resolve(a,a.range[0]).hand),0)
  assert.notEqual(start.demoSettings[demo[0]],finish.demoSettings[demo[0]])
 }
 if(a.station)for(const width of a.limits.width){
  const f=configure(a.id,{width})
  for(let j=0;j<=60;j++){
   const p=resolve(f,angleAt(f,j/25))
   near(p.hand.x,-width/200)
   if(a.hanging){near(p.hand.y,2.17);near(p.hand.z,.20)}
   if(!a.bench){
    const head=spinBody(new Vector3(0,1.58,.04),p.body)
    assert.ok(Math.hypot(head.y-p.hand.y,head.z-p.hand.z)>.12,'head clearance')
   }
  }
 }
}
console.log('Teaching cues, phase symmetry, moment arms, fixed grips and comparison presets passed')

import {installSize,baseSize,scaled,validateSize,measure,bodyY} from './anthropometry.js'
import {papers} from './research.js'
import records from './review.json' with {type:'json'}
assert.deepEqual(Object.keys(records).sort(),Object.keys(actions).sort())
assert.equal(new Set(papers.map(p=>p[0])).size,papers.length)
for(const p of papers)for(const id of (p[4]+' '+p[5]).trim().split(' '))assert.ok(actions[id],id)
const pins=[[100,10],[100,1710],[100,328],[160,615],[200,856],[103,850],[105,1265],[108,1637]]
const measured=measure(pins,170)
assert.equal(measured.error,'')
near(measured.size.fore,24.4)
assert.deepEqual(measure(pins.map(p=>p.map(v=>v*2)),170),measured)
assert.ok(measure(pins.slice(0,7),170).error)
assert.ok(measure(pins.toReversed(),170).error)
assert.ok(validateSize({...baseSize,fore:80}))
const torque0=moment(actions.barCurl,85,16)
for(const profile of [scaled(155),scaled(195),{...baseSize,fore:30,upper:26,thigh:45,shin:34}]){
 installSize(profile)
 near(bodyY(1.70),profile.height/100)
 near(bodyY(.445)-bodyY(.073),profile.shin/100)
 near(bodyY(.86)-bodyY(.445),profile.thigh/100)
 assert.notEqual(moment(actions.barCurl,85,16),torque0)
 for(const a of Object.values(actions))for(const gear of a.gears){
  const act=configure(a.id,{gear})
  for(const time of [0,1.5,3,4.5,6]){
   const angle=angleAt(act,time),pose=resolve(act,angle)
   assert.ok(Number.isFinite(moment(act,angle,act.kg)),a.id)
   near(pose.root.distanceTo(pose.elbow)*100,profile.upper)
   near(pose.elbow.distanceTo(pose.wrist)*100,profile.fore)
   if(act.hanging)near(pose.hand.y,2.17)
   if(act.leg){
    const gap=(a,b)=>Math.hypot(a.y-b.y,a.z-b.z)
    near(gap(pose.hipPoint,pose.kneePoint),Math.hypot(profile.thigh/100,.013))
    near(gap(pose.kneePoint,pose.anklePoint),Math.hypot(profile.shin/100,.024))
   }
  }
 }
}
installSize(null)
near(moment(actions.barCurl,85,16),torque0)
console.log('Proportion calibration, three body profiles, motion lengths and evidence mappings passed')
