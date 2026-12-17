import {registerStations,stationBody,stationPose,lockRail} from './stations.js'
import {registerUpper,upperPose,upperDemand} from './upper.js'
import {Vector3,Quaternion} from 'three'
import {cablePath,fitCable} from './cable.js'

const V=(...xyz)=>new Vector3(...xyz)
import {S,E,W,clavicle,proportions} from './anthropometry.js'
export {S,E,W}
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const rad=Math.PI/180
const x=V(1,0,0),y=V(0,1,0),z=V(0,0,1)
const rot=(axis,a)=>new Quaternion().setFromAxisAngle(axis,a)
import {registerLegs,configureLeg,legPose,legDemand,legMoment,legContraction,legNames,legLoad} from './legs.js'
import {deepNames,deepKeys,deepRole,deepDemand} from './details.js'
export const anatomy={
 ...legNames,...deepNames,
 bic:'肱二头肌',brach:'肱肌',brad:'肱桡肌',tri:'肱三头肌',deltFront:'三角肌前束',deltSide:'三角肌中束',deltBack:'三角肌后束',trap:'斜方肌',pecTop:'胸大肌锁骨部',supra:'冈上肌',lat:'背阔肌',pec:'胸大肌',radial:'桡侧腕肌群',ulnar:'尺侧腕肌群'
}
export const colors=['#ff723d','#49dbc9','#b695ff','#ffcb60','#69baff','#ff8fc5','#acdf60','#f59b6d','#4de3ff','#e18aff','#ffc6c1','#88aaff']
export const actions={
 curl:{name:'哑铃弯举',en:'Dumbbell Curl',range:[10,132],keys:['bic','brad','brach','tri'],roles:['主力','协同','主力','拮抗'],yaw:-60,kg:8,
  notes:['弯举过程中，肘前的屈肌缩短，带动前臂抬起。','短暂停住，屈肘肌仍需发力维持姿势。','放下哑铃时，屈肘肌受力伸长，控制下落速度。']},
 hammer:{name:'锤式弯举',en:'Hammer Curl',range:[12,126],keys:['brad','bic','brach','tri'],roles:['协同','主力','主力','拮抗'],yaw:-45,kg:8,twist:90,
  notes:['弯举时保持手腕稳定。留意前臂拇指侧的肱桡肌。','停住时，屈肘肌共同承担负荷。','控制手腕方向，肱桡肌和其他屈肌逐渐伸长。']},
 cable:{name:'绳索弯举',en:'Low Cable Curl',range:[12,124],keys:['bic','brad','brach','tri'],roles:['主力','协同','主力','拮抗'],yaw:-62,kg:6,anchor:[-.27,.28,.082],
  notes:['向上弯举，手柄受到的拉力始终指向滑轮。','顶端仍有绳索张力，力矩取决于绳索方向。','屈肘肌受力伸长，控制手柄回到起点。']},
 pushdown:{name:'绳索下压',en:'Triceps Pushdown',range:[105,12],keys:['tri','bic','brach','brad'],roles:['主力','拮抗','拮抗','拮抗'],yaw:-75,kg:7,twist:175,anchor:[-.27,1.84,.47],down:true,
  notes:['上臂靠近躯干，肱三头肌缩短，伸直肘部向下压。','保持肘部微屈，抵抗绳索向上的拉力。','手柄上升时，肱三头肌受力伸长，控制屈肘。']},
 lateral:{name:'哑铃侧平举',en:'Lateral Raise',range:[19,90],keys:['deltSide','trap','supra','deltFront'],roles:['主力','上回旋','协同','协同'],yaw:-24,kg:4,twist:84,joint:'肩',lateral:true,
  notes:['手臂从体侧抬起，三角肌中束和冈上肌参与肩外展。','抬至肩高附近，斜方肌与其他肌群共同稳定肩胛骨。','缓慢回落，肩外展肌受力伸长，控制手臂下降。']},
 front:{name:'哑铃前平举',en:'Front Raise',range:[6,88],keys:['deltFront','pecTop','trap','deltBack'],roles:['主力','协同','上回旋','拮抗'],yaw:-55,kg:4,twist:90,joint:'肩',
  notes:['肘部微屈，三角肌前束和胸大肌锁骨部协助向前举臂。','手臂接近水平，哑铃对肩的力矩接近峰值。','肩屈肌受力伸长，控制手臂回到体侧。']},
 pulldown:{name:'直臂下拉',en:'Straight-arm Pulldown',range:[116,7],keys:['lat','deltBack','tri','deltFront'],roles:['主力','协同','长头协同','拮抗'],yaw:-113,kg:6,twist:174,joint:'肩',anchor:[-.27,2.04,.84],down:true,
  notes:['背阔肌带动上臂向后下方移动，肱三头肌长头协助伸肩。','在大腿旁停留，观察肩后侧和背部的肌肉。','让手臂随拉力上抬，背阔肌受力伸长，控制回程。']}
}
import {guard} from './clearance.js'
import {barForce} from './bar.js'
import {registerExtra,extraPose,extraDemand} from './extra.js'
import {lessons} from './coach.js'
export const gearName={rail:'单杠',bodyweight:"徒手",dumbbell:'哑铃',barbell:'直杆杠铃',ez:'曲杆杠铃',handle:'独立把手',cableBar:'绳索直杆',rope:'双头绳'}
const shared=['rail','barbell','ez','cableBar','rope']
export const isCable=g=>['cableBar','handle','rope'].includes(g)
const libre=['dumbbell','handle'], bars=['barbell','ez','dumbbell','cableBar','handle','rope'], cables=['handle','cableBar','rope']
const recipe={
 curl:['dumbbell',bars,50,0],hammer:['dumbbell',['dumbbell','handle','rope'],52,90],
 cable:['handle',cables,50,0],pushdown:['handle',cables,42,174],
 lateral:['dumbbell',libre,56,86],front:['dumbbell',['dumbbell','barbell','ez','handle','cableBar'],50,90],
 pulldown:['handle',cables,52,172],barCurl:['barbell',bars,46,0],ezCurl:['ez',bars,48,22],
 row:['barbell',['barbell','ez','dumbbell'],56,180],highRow:['handle',cables,62,90],
 press:['dumbbell',libre,78,154],reverseFly:['dumbbell',libre,50,85],
 facePull:['rope',['rope','handle'],46,90],wristCurl:['dumbbell',['dumbbell','barbell','ez'],48,0],cableFly:['handle',['handle'],36,90]
}
function exercise(id,name,en,joint,motion,range,keys,roles,phases,kg,yaw,props={}){
 const l=lessons[id]
 actions[id]={name,en,joint,motion,range,keys:keys.split(' '),roles:roles.split(' '),phases:phases.split(' '),notes:[l.cue,l.feel,l.avoid],kg,yaw,both:true,...props}
}
for(const [id,name,en,kg] of [['barCurl','杠铃弯举','Barbell Curl',16],['ezCurl','曲杆弯举','EZ-Bar Curl',14]]){
 exercise(id,name,en,'肘','屈肘',[14,126],'bic brad brach tri','主力 协同 主力 拮抗','弯举 停留 放下',kg,-32)
}
exercise('row','俯身杠铃划船','Bent-Over Row','肩','肩前屈',[52,-15],'lat trap deltBack bic','主力 后缩 协同 协同','拉起 停留 放下',20,-128,{lean:53})
exercise('highRow','站姿高位划船','High Cable Row','肘','屈肘',[13,103],'deltBack trap lat bic','主力 后缩 协同 协同','拉回 停留 还原',7,-135,{anchor:[-.54,1.60,1.25]})
exercise('press','站姿哑铃推举','Shoulder Press','肩','举臂',[71,154],'deltFront deltSide tri trap','主力 协同 协同 上回旋','上推 停留 下放',7,-22)
exercise('reverseFly','俯身反向飞鸟','Reverse Fly','肩','水平外展',[10,82],'deltBack trap deltSide lat','主力 后缩 协同 稳定','展开 停留 合拢',4,-146,{lean:60})
exercise('facePull','绳索面拉','Face Pull','肘','屈肘',[14,104],'deltBack trap bic deltSide','主力 后缩 协同 协同','拉开 停留 还原',8,-141,{anchor:[0,1.59,1.31]})
exercise('wristCurl','掌心向上腕弯举','Wrist Curl','腕','腕屈',[-24,36],'radial ulnar brad bic','参与腕屈 参与腕屈 稳定 稳定','卷起 停留 下放',2,-53)
exercise('cableFly','龙门架夹胸','Cable Chest Fly','肩','水平内收',[10,83],'pec deltFront pecTop tri','主力 协同 协同 稳定','合拢 停留 展开',5,-29,{anchor:[-1.02,1.36,-.64]})
registerExtra(exercise,recipe,lessons)
registerUpper(exercise,recipe,lessons)
registerLegs(exercise,recipe,lessons)
registerStations(exercise,recipe,lessons)
export const phaseAt=t=>t<2.4?0:t<3.2?1:2
const ease=t=>(1-Math.cos(Math.PI*clamp(t,0,1)))/2
export function angleAt(ex,t){
 const [a,b]=ex.range
 return a+(b-a)*(t<2.4?ease(t/2.4):t<3.2?1:ease((6-t)/2.8))
}
export function timeAt(ex,angle,reverse){
 const [a,b]=ex.range
 const f=Math.acos(clamp(1-2*(angle-a)/(b-a),-1,1))/Math.PI
 return reverse?6-2.8*f:2.4*f
}
import {hinge,spinBody,hipShift,stance,knee} from './lower.js'
export {hinge,spinBody,hipShift,stance,knee}
export const wristKeys=['radial','ulnar']
export function limits(ex,gear){
 const high=ex.id==='press', low=ex.id==='wristCurl', row=['row','underRow'].includes(ex.id), rope=gear==='rope'
 const wide=['lateral','reverseFly','cableFly'].includes(ex.id)
 return {
  width:rope?[26,56]:high?[60,94]:wide?[26,70]:ex.id==='facePull'?[34,66]:[gear==='dumbbell'?36:30,76],
  shoulder:ex.joint==='腕'?[-12,16]:row?[-12,14]:[-18,30],
  twist:[0,180],wrist:[-28,28],deviation:[-15,15],bias:[-4,4],
  scap:[-14,14],lean:ex.lean?[30,70]:high?[-10,10]:low?[-12,16]:[-12,32],
  height:['curl','hammer','cable','lateral','front','press','barCurl','ezCurl'].includes(ex.id)?[12,120]:[58,222],...ex.bounds,
  ...(gear==='handle'&&ex.id==='reverseFly'?{height:[12,40],twist:[60,90],wrist:[-16,16],deviation:[-10,10]}:{})
 }
}
function numberIn(n,bounds,fallback){
 const value=n==null||!Number.isFinite(+n)?fallback:Math.round(+n)
 return clamp(value,...bounds)
}
const base={}
export function configure(id,settings={}){
 if(base[id].leg)return configureLeg(base[id],settings)
 const a=base[id], [defaultGear,gears,width,twist]=recipe[id]
 const gear=gears.includes(settings.gear)?settings.gear:defaultGear
 const connected=shared.includes(gear), cable=isCable(gear)
 const both=!a.singleOnly&&(connected||String(settings.side??(a.both?2:1))==='2')
 const b=limits(a,gear)
 const conf={gear,side:both?2:1}
 const def={width,twist,lean:a.lean||0,height:a.anchor?Math.round(a.anchor[1]*100):24}
 for(const k of Object.keys(b))conf[k]=numberIn(settings[k],b[k],def[k]??0)
 if(connected){
  const pronate=a.station||['reverseCurl','row','pushdown','pulldown','front'].includes(id)
  conf.twist=gear==='rope'?90:gear==='ez'?(pronate?158:22):(pronate?180:0)
  conf.deviation=0
 }
 if(a.joint==='腕')conf.wrist=0
 let anchor=null
 if(cable){
  const loc= a.anchor || ({lateral:[-.08,.17,.12],front:[-.28,.15,-.16],press:[-.46,.12,-.08],reverseFly:[-.08,.25,.72]})[id] || [-.26,.25,.085]
  const ax=connected?0:id==='facePull'?-.30:id==='lateral'?-.31:loc[0]
  const lowCurl=['curl','hammer','cable','barCurl','ezCurl'].includes(id)
  const depth=connected&&lowCurl?.54:connected&&id==='front'?.57:id==='lateral'?.24:id==='pushdown'&&connected?.95:loc[2]
  anchor=[ax,conf.height/100,depth]
 }
 const title=gear===defaultGear?a.name:gearName[gear]+({curl:'弯举',barCurl:'弯举',ezCurl:'弯举',hammer:'锤式弯举',cable:'弯举',row:'划船',front:'前平举',lateral:'侧平举',press:'推举',wristCurl:'腕弯举'}[id]||a.name.replace('绳索',''))
 const split=connected?.5:1
 const ex={...a,title,gears,both,settings:conf,anchor,connected,gear,split,equipment:a.hanging?'单杠':cable?'绳索':connected?'杠铃':'哑铃',limits:b}
 if(gear==='handle'){
  const frames=Array.from({length:17},(_,i)=>resolve(ex,ex.range[0]+(ex.range[1]-ex.range[0])*i/16,true))
  Object.assign(ex,fitCable(ex,frames))
 }
 return ex
}
export function contraction(ex,i,phase){
 if(ex.leg)return legContraction(ex,i,phase)
 const role=ex.roles[i]
 if(role==='拮抗')return ['伸长','保持','缩短'][phase]
 if(role==='长头协同')return ['长头向心','长头等长','长头离心'][phase]
 if(role==='上回旋')return ['上回旋','稳定','控制回落'][phase]
 if(role==='后缩')return ['后缩','稳定','控制前伸'][phase]
 if(role==='稳定'||role==='稳腕')return role
 if(role==='参与腕屈')return ['参与腕屈','稳腕','控制腕伸'][phase]
 return ['向心收缩','等长收缩','离心收缩'][phase]
}


// Body-relative geometry in metres. The second arm is reflected after posing.
const upArm=E.clone().sub(S),lowArm=W.clone().sub(E)
const baseUpper=upArm.length(),baseFore=lowArm.length()
const restUpper=upArm.clone().normalize(),restFore=lowArm.clone().normalize()
const orient=(a,b)=>new Quaternion().setFromUnitVectors(a,b)
const frame=(pitch,yaw=0)=>rot(y,yaw*rad).multiply(rot(x,-pitch*rad))
const vector=(pitch,yaw=0)=>V(0,-1,0).applyQuaternion(frame(pitch,yaw))
function spread(dir,dx){
 const l=Math.sqrt(Math.max(0,1-dx*dx))/Math.max(.0001,Math.hypot(dir.y,dir.z))
 return V(dx,dir.y*l,dir.z*l).normalize()
}
const centerOffset=V(0,-.077,.012)
export function resolve(ex,angle,planning=false){
 const t=clamp((angle-ex.range[0])/(ex.range[1]-ex.range[0]),0,1)
 if(ex.demo){
  const [k,delta]=ex.demo
  const settings={...ex.settings,[k]:clamp(ex.settings[k]+delta*t,...ex.limits[k])}
  const pose=resolve({...ex,settings,demo:null},angle,planning)
  pose.demoSettings=settings
  return pose
 }
 const {id,settings:c}=ex
 const lu=baseUpper*proportions.upper,lf=baseFore*proportions.fore
 const leg=ex.leg?legPose(ex,angle):null
 const body=ex.station?stationBody(ex):leg?.body??rot(x,c.lean*rad)
 const pitch=c.shoulder, spacing=c.width/200
 const approach=['facePull','highRow'].includes(id)
 const fly=id==='reverseFly'||id==='cableFly'
 const row=id==='row'||id==='underRow'
 const raised=id==='press'
 const wristCurl=id==='wristCurl'
 const elbowCurl=ex.joint==='肘'&&!approach
 const useWidth=!fly&&!ex.lateral&&ex.both
 let upperDir,foreDir,foreFrame,forcedX=useWidth?-spacing:null
 let alpha=pitch+4.65, beta=angle+pitch, opening
 let flexion=angle,flyCorrection=0
 const special=ex.station?stationPose(ex,t,angle,{vector,frame,spread,lu}):upperPose(ex,angle,t,{vector,frame,spread,lu})??extraPose(ex,angle,t,{vector,frame,spread,lu})
 if(leg){
  const reach=ex.pattern==='squat'&&ex.gear==='bodyweight'
  const tilt=leg.lean+(reach?24+58*t:0)
  upperDir=spread(vector(tilt),reach?-.17:-.37)
  foreFrame=frame(tilt+4);foreDir=vector(tilt+4)
  forcedX=reach?-.21:-.34
 }else if(special){
  ;({upperDir,foreDir,foreFrame,forcedX}=special)
 }else if(raised){
  const v=vector(angle,-67).applyAxisAngle(x,-pitch*rad)
  upperDir=v
  const forePitch=164+12*t+pitch*.37
  foreFrame=frame(forePitch);foreDir=vector(forePitch)
  forcedX=ex.both?-spacing+t*.09:-.42+t*.11
 }else if(fly){
  const az=id==='cableFly'?angle-90:-angle
  // Spread the clearance correction over the beginning of a reverse fly.
  if(id==='reverseFly')flyCorrection=Math.max(0,c.lean-72-pitch)*(1-t)**2
  const elevation=(id==='cableFly'?80:66)+pitch+flyCorrection
  upperDir=vector(elevation,az)
  foreFrame=frame(elevation,az+(id==='cableFly'?23:15))
  foreDir=V(0,-1,0).applyQuaternion(foreFrame)
  forcedX=null
 }else if(approach){
  const isFace=id==='facePull'
  const a=(isFace?94:83)+pitch
  const tuck=ex.both?clamp(((isFace?.243:.31)-spacing)*350,0,48):0
  upperDir=vector(a,-(isFace?10:20)-t*((isFace?82:77)-tuck))
  beta=(isFace?105:98)+t*(isFace?48:-4)+pitch*.6
  foreFrame=frame(beta);foreDir=vector(beta)
  forcedX=ex.both?-(spacing*(isFace?.66+.34*t:1)):-.28
 }else if(ex.lateral){
  upperDir=vector(angle,-82).applyAxisAngle(x,-pitch*rad)
  foreFrame=frame(angle,-70).premultiply(rot(x,-pitch*rad))
  foreDir=V(0,-1,0).applyQuaternion(foreFrame)
 }else{
  if(row){
   // Keep the initial pull closer to the vertical line of gravity at
   // deeper hinges, then let the elbows travel behind the ribs.
   const hingeDelta=(c.lean-53)*.70
   alpha=angle+pitch+hingeDelta*(1-t)
   beta=alpha+8+72*t+hingeDelta*t
  }else if(ex.joint==='肩'){
   alpha=angle+pitch
   beta=alpha+(ex.down?6:8)
  }else if(wristCurl){
   beta=90+pitch
  }
  const needsClearance=!row&&!wristCurl
  const low=clamp((54-beta)/42,0,1)
  const fade=low*low*(3-2*low)
  if(needsClearance&&ex.connected&&ex.gear!=='rope'){
   const safety=(ex.gear==='ez'?7.5:5.5)*fade
   alpha+=safety
   beta+=safety
  }else if(needsClearance&&!ex.both){
   forcedX=-.24-(ex.gear==='dumbbell'?(.052+.044*Math.abs(Math.cos(c.twist*rad))):.047)*fade
  }
  const guide=useWidth?clamp(.248+(spacing-.23)*.35,.241,.315):.24+(needsClearance?.024*fade:0)
  upperDir=spread(vector(alpha),clamp((.167-guide)/lu,-.62,-.08))
  foreFrame=frame(beta);foreDir=vector(beta)
 }
 let elevation=Math.acos(clamp(-upperDir.y,-1,1))/rad
 const upRotation=special?.upRotation??Math.max(0,elevation-24)*.24
 const tracking=special?.tracking??(approach||row||id==='reverseFly'?6-15*t:id==='cableFly'?-6+16*t:0)
 const rotation=c.scap+tracking
 const scap=rot(y,rotation*rad).multiply(rot(z,-upRotation*rad))
 const clavOrigin=clavicle()
 const collar=rot(y,rotation*.65*rad).multiply(rot(z,-(special?.clavicle??upRotation*.49)*rad))
 const root=S.clone().sub(clavOrigin).applyQuaternion(collar).add(clavOrigin)
 const upper=orient(restUpper,upperDir)
 if(special?.axial)upper.premultiply(special.axial)
 const elbow=root.clone().addScaledVector(upperDir,lu)
 const wristAngle=wristCurl?angle:c.wrist
 const twist=rot(y,c.twist*rad)
 const handRot=twist.clone().multiply(rot(x,-wristAngle*rad)).multiply(rot(z,-c.deviation*rad))
 // Solve the lateral component to fit the hand centres, keeping bone lengths fixed.
 const baseDir=foreDir.clone()
 let grip,offset
 for(let i=0;i<4;i++){
  const correction=ex.connected&&ex.gear!=='rope'?new Quaternion():orient(baseDir,foreDir)
  grip=correction.multiply(foreFrame).multiply(handRot)
  offset=centerOffset.clone().applyQuaternion(grip)
  if(id==='reverseFly'&&i===0&&ex.gear==='dumbbell'&&ex.both){
   const raw=elbow.x+lf*foreDir.x+offset.x
   if(raw>-.17)forcedX=-.161-Math.max(0,-.152-raw)**2/.036
  }
  if(forcedX===null)break
  foreDir=spread(baseDir,clamp((forcedX-offset.x-elbow.x)/lf,-.975,.975))
 }
 const fore=upper.clone().invert().multiply(special?.axial?special.axial.clone().multiply(orient(restFore,special.neutralDir)):orient(restFore,foreDir))
 const wrist=elbow.clone().addScaledVector(foreDir,lf)
 const center=wrist.clone().add(offset)
 const clearance=guard(ex,body,root,elbow,wrist,center,upper,grip)
 const actualUpper=elbow.clone().sub(root).normalize()
 if(clearance)elevation=Math.acos(clamp(-actualUpper.y,-1,1))/rad
 const shoulderPitch=Math.atan2(actualUpper.z,-actualUpper.y)/rad
 if(!elbowCurl||special)flexion=Math.acos(clamp(upperDir.dot(foreDir),-1,1))/rad
 const localJoint=ex.joint==='肩'?root:ex.joint==='腕'?wrist:elbow
 if(ex.hanging)lockRail(body,center)
 const world=v=>spinBody(v,body)
 const hand=world(center),worldGrip=body.clone().multiply(grip)
 if(planning)return {hand,axis:x.clone().applyQuaternion(worldGrip),wrist:world(wrist),elbow:world(elbow),root:world(root)}
 const joint=world(localJoint)
 let source
 if(ex.anchor){
  const a=V(...ex.anchor)
  source=ex.connected?barForce(hand,ex.gear,a):cablePath(hand,x.clone().applyQuaternion(worldGrip),a,world(wrist),world(elbow),ex)
 }else source={forcePoint:hand,force:V(0,ex.hanging?1:-1,0)}
 const {forcePoint,force}=source
 // Symmetric bar loading is split into two equivalent parallel forces at the grips.
 const contact=ex.connected?hand:forcePoint
 const lever=point=>contact.clone().sub(world(point)).cross(force)
 const wristLever=lever(wrist),elbowLever=lever(elbow),shoulderLever=lever(root)
 const arm=ex.joint==='肩'?shoulderLever.length():ex.joint==='腕'?wristLever.length():elbowLever.length()
 const radialAxis=z.clone().applyQuaternion(worldGrip)
 const devTorque=wristLever.dot(radialAxis)
 const localMoment=shoulderLever.clone().applyQuaternion(body.clone().invert())
 const transverseArm=Math.abs(localMoment.y), coronalArm=Math.abs(localMoment.z), sagittalArm=Math.abs(localMoment.x)
 return {rotationArm:Math.abs(localMoment.dot(upperDir)),transverseArm,coronalArm,sagittalArm,clearance:clearance+flyCorrection,shoulderPitch,root,upper,elbow,fore,wrist,twist,grip,center,body,scap,collar,rotation,upRotation,hand,worldGrip,forcePoint,force,joint,arm,elevation,flexion,wristAngle,
  shoulderArm:shoulderLever.length(),elbowArm:elbowLever.length(),wristArm:wristLever.length(),devTorque,...(leg?{...leg,...legLoad(ex,leg,hand,ex.kg)}:{})}
}
export const moment=(ex,angle,kg)=>ex.leg?legMoment(ex,resolve(ex,angle),kg):kg*ex.split*9.81*resolve(ex,angle).arm

// Relative teaching cues, never a prediction of a person's motor-unit recruitment.
export function assistedAt(ex,angle){
 if(ex.leg||ex.hanging)return false
 const d=(ex.range[1]-ex.range[0])*.0005
 const p=resolve(ex,angle-d), q=resolve(ex,angle+d)
 const travel=q.forcePoint.sub(p.forcePoint)
 return travel.dot(p.force)>travel.length()*.025
}
export function demand(ex,pose,kg,phase){
 if(pose.demoSettings)ex={...ex,settings:pose.demoSettings}
 if(ex.leg)return legDemand(ex,pose,kg,phase)
 const c=ex.settings
 const load=kg*ex.split,ratio=load/(ex.joint==='腕'?2:6)
 const phaseFactor=pose.assisted?.22:1
 const base=(m,length)=>clamp(Math.sqrt(m/length)*(.50+.50*Math.sqrt(ratio))*phaseFactor,0,1.22)
 const arm=base(pose.elbowArm,.315),shoulder=base(pose.shoulderArm,.57)
 const primary=ex.joint==='肘'?arm:ex.joint==='肩'?shoulder:base(pose.wristArm,.076)
 const elbow=ex.joint==='肘'
 const roll=c.twist/180, neutral=1-Math.abs(2*roll-1)
 const wide=ex.both?(c.width-50)/36:0
 const fwd=c.shoulder/30, internal=pose.rotation/22
 const control=clamp(.24+.18*Math.sqrt(ratio)+.23*base(pose.wristArm,.079)+.18*Math.abs(pose.wristAngle)/30,0,1)
 const bias=c.bias*.084
 const support=clamp(pose.devTorque/.08,-1,1)*.20
 const result={}
 ex.keys.forEach((key,i)=>{
  if(deepNames[key]){result[key]=deepDemand(ex,key,pose,kg,phase);return}
  const role=ex.roles[i]
  let val=primary*[1,.79,.67,.56][i]
  if(role==='拮抗')val=.09+.12*primary
  else if(role==='稳定')val=.22+.19*primary
  else if(key==='radial'||key==='ulnar'){
   const turn=(key==='radial'?1:-1)*(support+bias)
   val=(ex.joint==='腕'?.85*primary:control)+turn
  }else if(key==='bic')val=(elbow?primary:.4*arm+.28*primary)*(1-.50*roll-.095*fwd)
  else if(key==='brad')val=arm*(.52+.43*neutral+.17*roll)
  else if(key==='brach')val=arm*(.83+.10*roll)
  else if(key==='tri'&&(ex.id==='press'||ex.bench))val=.8*arm+.2*primary
  else if(key==='trap')val=(.20+.56*shoulder+.12*pose.upRotation/32)*(1-.18*internal)
  else if(key==='deltBack')val=primary*((i===0?1:.73)+wide*.12-internal*.10-fwd*.12)
  else if(key==='deltFront')val=primary*((i===0?1:.62)+fwd*.18+.09*internal)
  else if(key==='deltSide')val=primary*((i===0?1:.73)+wide*.11-Math.abs(fwd)*.18)
  else if(key==='lat')val=primary*((i===0?1:.62)-.13*wide-.10*fwd)
  else if(key==='pecTop')val=primary*(.65+.14*fwd+.07*internal)
  // Project the external moment onto torso axes. Tilting the torso changes
  // the mix of horizontal abduction, abduction and extension in the lesson.
  if(['row','underRow','lowRow','reverseFly','yRaise'].includes(ex.id)){
   const across=base(pose.transverseArm,.52), lift=base(pose.coronalArm,.52)
   const extend=base(pose.sagittalArm,.52)
   if(key==='lat'&&role!=='稳定')val=val*.62+extend*.38
   if(key==='deltBack')val=val*.56+across*.35+extend*.09
   if(key==='deltSide')val=val*.50+lift*.39
   if(key==='trap')val=val*.82+across*.16
  }
  result[key]=clamp(extraDemand(ex,key,upperDemand(ex,key,val,pose,arm,shoulder),pose,arm,shoulder),.04,1)
 })
 return result
}

for(const [id,ex] of Object.entries(actions)){
 ex.id=id
 ex.joint=ex.joint||'肘'
 ex.phases ||= ex.down?[id==='pushdown'?'下压':'下拉','停留','还原']:['抬起','停留','放下']
 ex.motion ||= id==='lateral'?'肩外展':ex.joint==='肩'?'肩前屈':'屈肘'
 if(!ex.leg){
  ex.keys=[...new Set([...ex.keys,...wristKeys,...deepKeys(id)])]
  ex.roles=ex.keys.map((k,i)=>ex.roles[i]||(wristKeys.includes(k)?'稳腕':deepRole(id,k)))
 }else ex.down=ex.pattern!=='calf'
 base[id]=ex
 actions[id]=configure(id)
}
export const optionKeys=Object.keys(actions.curl.settings)
