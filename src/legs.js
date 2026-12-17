// Bilateral leg exercises. Angles displayed in degrees are changes from the
// standing atlas. The common 0–100 timeline is preserved across depth changes.
import {proportions} from './anthropometry.js'
import {Vector3} from 'three'
import {lowerKeys,legBody,stance,hinge,knee,ankle,forefoot} from './lower.js'
const vec=(...p)=>new Vector3(...p),rad=Math.PI/180
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const legKeys=lowerKeys
export const legNames={
 gluteMax:'臀大肌',gluteMed:'臀中肌',rectFem:'股直肌',vastLat:'股外侧肌',vastMed:'股内侧肌',
 bicFem:'股二头肌',semiT:'半腱肌',semiM:'半膜肌',adductor:'大收肌',
 gastroc:'腓肠肌',soleus:'比目鱼肌',tibAnt:'胫骨前肌'
}
export const legInfo={
 gluteMax:'臀部后方的主要伸髋肌。蹲起或髋铰链回程时，带动髋部伸展。',
 gluteMed:'位于臀部外上方，参与髋外展和骨盆稳定。双脚承重时也协助控制大腿方向。',
 rectFem:'位于大腿正前方，跨过髋和膝，能伸膝、屈髋。深蹲时两个关节同时运动，肌肉长度变化可能互相抵消。',
 vastLat:'位于大腿前外侧。与其他股四头肌成员一起伸膝，下蹲时也控制膝盖弯曲的速度。',
 vastMed:'位于大腿前内侧，靠近膝盖处呈水滴状。协助伸膝，也参与稳定髌骨。',
 bicFem:'位于大腿后外侧。长头跨髋和膝，参与伸髋和屈膝。短头只跨膝关节。',
 semiT:'大腿后内侧较表浅的腘绳肌，参与伸髋和屈膝。保持轻微屈膝再俯身，能体会它被拉长。',
 semiM:'位于半腱肌深面，参与伸髋和屈膝。切到背面或单独观察，更容易分辨。',
 adductor:'位于大腿内后侧，协助大腿向内靠拢。靠后的一部分也能协助伸髋。',
 gastroc:'小腿后侧表层的两块肌腹，跨膝和踝。抬起脚跟时参与踝跖屈，膝盖弯曲也会改变它的长度。',
 soleus:'位于腓肠肌深面，只跨过踝关节。参与提踵，下蹲时也能控制小腿向前倾的速度。',
 tibAnt:'位于小腿前外侧，能把脚背拉向小腿。站立时也参与保持踝部平衡。'
}
// Key order is also the comparison and swatch order.
export const legRole={
 squat:{vastLat:'伸膝',gluteMax:'伸髋',vastMed:'伸膝',rectFem:'协同',adductor:'协同',soleus:'控踝',gluteMed:'稳定',bicFem:'稳定',gastroc:'稳定',tibAnt:'稳定'},
 hinge:{gluteMax:'伸髋',bicFem:'伸髋',semiT:'伸髋',semiM:'伸髋',adductor:'协同',gluteMed:'稳定',vastLat:'稳膝',vastMed:'稳膝',soleus:'控踝'},
 calf:{gastroc:'跖屈',soleus:'跖屈',tibAnt:'拮抗',vastLat:'稳膝',vastMed:'稳膝',gluteMed:'稳定',gluteMax:'稳定'}
}
const patterns={
 squat:{joint:'膝',motion:'屈膝',phases:'下蹲 停留 起身',yaw:-68,lean:29,depth:96,bounds:{lean:[12,42],depth:[40,110]}},
 hinge:{joint:'髋',motion:'屈髋',phases:'俯身 停留 起身',yaw:-122,lean:57,depth:18,bounds:{lean:[30,68],depth:[8,32]}},
 calf:{joint:'踝',motion:'跖屈',phases:'提踵 停留 回落',yaw:-141,lean:5,depth:30,bounds:{lean:[2,9],depth:[12,38]}}
}
const library=[
 ['squat','徒手深蹲','Bodyweight Squat','squat',0,
  '脚掌踩稳，髋和膝一起弯曲，膝盖顺着脚尖方向移动。',
  '下蹲时体会大腿前侧控制速度，起身时感觉臀部和大腿一起用力。',
  '脚跟若开始抬起，先减小深度。尝试调整前倾，观察伸髋、伸膝需求怎样改变。'],
 ['dbSquat','哑铃深蹲','Dumbbell Squat','squat',6,
  '双手在身体两侧各握一只哑铃，手臂自然垂下，屈髋屈膝下蹲。',
  '保持脚掌均匀受力，停稳后推地站起。比较相同深度下负重前后的膝关节力矩。',
  '若哑铃向前摆动或膝盖向内偏，先减重，放慢下蹲速度。'],
 ['hipHinge','徒手髋铰链','Bodyweight Hip Hinge','hinge',0,
  '膝盖微屈，想象用臀部向后碰墙，保持脊柱自然弧度。',
  '俯身时感受大腿后侧逐渐绷紧，起身时用臀部带动髋部伸展。',
  '若动作变成向下蹲，减小屈膝角度。只俯到能够保持躯干稳定的位置。'],
 ['rdl','哑铃罗马尼亚硬拉','Dumbbell Romanian Deadlift','hinge',6,
  '双手各握一只哑铃，髋部向后移，让重量沿腿侧下降。',
  '大腿后侧出现轻微牵拉时停住。对比相同前倾下，不同屈膝角度对腘绳肌的影响。',
  '重量无需触地。若下背开始弓起就缩短行程，站直时避免后仰。'],
 ['calfRaise','站姿提踵','Standing Calf Raise','calf',0,
  '双脚前掌均匀压地，膝盖自然伸直，平稳抬起脚跟。',
  '抬到能保持平衡的高度，体会小腿后侧收紧，再缓慢落下。',
  '避免脚踝向外翻或靠弹跳借力。若站不稳，可轻扶固定支撑物。'],
 ['dbCalfRaise','哑铃提踵','Dumbbell Calf Raise','calf',6,
  '双手各握一只哑铃，保持身体稳定，让两侧脚跟同时抬起。',
  '重心平稳移向前脚掌。比较徒手与负重时，小腿后侧如何控制回落。',
  '若重物晃动或身体前扑，先放下哑铃，徒手练习稳定提踵。']
]
export function registerLegs(exercise,recipe,lessons){
 for(const [id,name,en,pattern,kg,cue,feel,avoid] of library){
  const cfg=patterns[pattern],roles=legRole[pattern],gear=kg?'dumbbell':'bodyweight'
  lessons[id]={cue,feel,avoid}
  recipe[id]=[gear,[gear],62,90]
  exercise(id,name,en,cfg.joint,cfg.motion,[0,100],Object.keys(roles).join(' '),Object.values(roles).join(' '),
   cfg.phases,kg,cfg.yaw,{pattern,leg:true,lean:cfg.lean,bounds:{...cfg.bounds,mass:[35,160]},gear})
 }
}
export function configureLeg(a,settings={}){
 const cfg=patterns[a.pattern],limits=a.bounds,gear=a.gear
 const conf={gear,side:2,width:62,twist:90,shoulder:0,scap:0,wrist:0,deviation:0,bias:0,height:24}
 for(const [key,fallback] of Object.entries({lean:cfg.lean,depth:cfg.depth,mass:65})){
  const value=settings[key]
  conf[key]=value!==null&&value!==''&&Number.isFinite(+value)?clamp(Math.round(+value),...limits[key]):fallback
 }
 return {...a,title:a.name,gears:[gear],both:true,settings:conf,anchor:null,connected:false,
  split:1,equipment:gear==='dumbbell'?'哑铃':'徒手',limits}
}

// Choose a shin angle that approximately balances the segment centres above
// the feet. The skeleton only has a sagittal leg rig; there is no force plate.
function balancedShin(ex,progress,lean,bend){
 const squat=ex.pattern==='squat', db=ex.gear==='dumbbell'
 const load=db?2*ex.kg/ex.settings.mass:0
 const upper=.68*.30*proportions.trunk*Math.sin(lean)
 const armOffset=db?load*(.522*proportions.trunk*Math.sin(lean)+.021*(1-Math.cos(lean))):squat?.029*progress:0
 const target=(squat?.015:.021)*progress
 const displacement=(a,b,angle)=>(b.y-a.y)*Math.sin(angle)+(b.z-a.z)*(Math.cos(angle)-1)
 let s=squat?bend*.36:0
 for(let n=0;n<5;n++){
  const d=(.936+load)*displacement(ankle,knee,s)+(.794+load)*displacement(knee,hinge,s-bend)+upper+armOffset-target
  const derivative=(.936+load)*((knee.y-ankle.y)*Math.cos(s)-.024*Math.sin(s))+(.794+load)*((hinge.y-knee.y)*Math.cos(s-bend)-.013*Math.sin(s-bend))
  s=clamp(s-d/Math.max(.18,derivative),rad*(squat?-4:-13),rad*(squat?40:8))
 }
 return s
}
export function legPose(ex,angle){
 const progress=clamp((angle-ex.range[0])/(ex.range[1]-ex.range[0]))
 const c=ex.settings,lean=c.lean*progress,tilt=lean*rad,depth=c.depth*progress
 const calf=ex.pattern==='calf',bend=calf?0:depth*rad
 let shin,foot=0
 if(calf){
  const fz=forefoot.z-ankle.z,fy=ankle.y-forefoot.y
  // Rotate about the ball of the foot with the toes in contact. A small
  // forward shift of the shins transfers pressure toward the forefoot.
  shin=0
  for(let n=0;n<4;n++){
   const a=depth*rad+shin
   const delta=fy*Math.sin(a)+fz*(1-Math.cos(a))
   shin=clamp((.074*progress-delta-.204*proportions.trunk*Math.sin(tilt))/.68,-.04,.10)
  }
  foot=depth*rad+shin
 }else shin=balancedShin(ex,progress,tilt,bend)
 const thigh=shin-bend,body=legBody(tilt,thigh,shin,foot)
 const {shift,kneeShift,ankleShift}=stance(body)
 const point=(joint,offset,x)=>joint.clone().add(offset).setX(x)
 const hipPoint=point(hinge,shift,-.084),kneePoint=point(knee,kneeShift,-.092),anklePoint=point(ankle,ankleShift,-.083)
 const hipAngle=lean-thigh/rad,kneeAngle=bend/rad,ankleAngle=(foot-shin)/rad
 const legAngle=calf?ankleAngle:ex.pattern==='squat'?kneeAngle:hipAngle
 const p={body,progress,lean,hipPoint,kneePoint,anklePoint,hipAngle,kneeAngle,ankleAngle,legAngle}
 return Object.assign(p,legLoad(ex,p,null,ex.kg))
}

// One side of a symmetric, quasi-static free body. For the knee, include
// the ipsilateral thigh. The frontal-plane offset of the hand is excluded.
// Force points are equivalent sagittal projections for the displayed arm.
export function legLoad(ex,p,hand=p.hand,kg=ex.kg){
 const mass=ex.settings.mass,load=ex.gear==='dumbbell'?Math.max(0,kg):0
 const {hipPoint:h,kneePoint:k,anklePoint:a}=p
 const tilt=p.lean*rad
 const upper=h.clone().add(vec(0,.30*proportions.trunk*Math.cos(tilt),.30*proportions.trunk*Math.sin(tilt)))
 const thigh=h.clone().lerp(k,.43)
 const grip=hand||h.clone().add(vec(0,.522*Math.cos(tilt)-.61,.522*Math.sin(tilt)))
 const combine=(u,v,m,n)=>u.clone().lerp(v,n/(m+n))
 const hipMass=.34*mass+load,kneeMass=hipMass+.10*mass,ankleMass=.5*mass+load
 const hipCentre=combine(upper,grip,.34*mass,load).setX(h.x)
 const kneeCentre=combine(hipCentre,thigh,hipMass,.10*mass).setX(k.x)
 const toe=vec(a.x,.006,forefoot.z)
 const hipMoment=(hipCentre.z-h.z)*hipMass*9.81
 const kneeMoment=(k.z-kneeCentre.z)*kneeMass*9.81
 const ankleMoment=(toe.z-a.z)*ankleMass*9.81
 const calf=ex.pattern==='calf',squat=ex.pattern==='squat'
 const joint=calf?a:squat?k:h
 const forcePoint=calf?toe:squat?kneeCentre:hipCentre
 const force=vec(0,calf?1:-1,0),arm=Math.abs(forcePoint.z-joint.z)
 return {joint,forcePoint,force,arm,hipMoment,kneeMoment,ankleMoment,
  loadMoment:Math.abs(calf?ankleMoment:squat?kneeMoment:hipMoment)}
}
export function legMoment(ex,p,kg){
 return legLoad(ex,p,p.hand,kg).loadMoment
}
export function legContraction(ex,i,phase){
 const role=ex.roles[i],key=ex.keys[i]
 if(role==='稳定'||role==='稳膝')return role
 if(role==='拮抗')return ['伸长','保持','缩短'][phase]
 if(role==='控踝'&&ex.pattern==='hinge')return '稳踝'
 if(key==='rectFem')return phase===1?'保持':'协同伸膝'
 return (ex.pattern==='calf'?['向心收缩','等长收缩','离心收缩']:['离心收缩','等长收缩','向心收缩'])[phase]
}

// Relative teaching cues. These factors illustrate joint roles and changes
// with posture, not EMG, force in any single muscle, or personal training loads.
export function legDemand(ex,p,kg,phase){
 const {hipMoment,kneeMoment,ankleMoment}=legLoad(ex,p,p.hand,kg)
 const load=ex.gear==='dumbbell'?Math.max(0,kg):0
 const supported=Math.sqrt((ex.settings.mass+2*load)/65),t=p.progress
 const calf=ex.pattern==='calf',squat=ex.pattern==='squat'
 const factor=1
 const hip=Math.sqrt(Math.max(0,hipMoment)/55),kneeExt=Math.sqrt(Math.max(0,kneeMoment)/59)
 const flex=clamp(p.hipAngle/100),ankleFlex=clamp(-p.ankleAngle/35)
 const hamLength=clamp((p.hipAngle-p.kneeAngle*.89)/75)
 const effort=.05*supported+.95*factor
 const posterior=(.09*supported+hip*(.53+.42*hamLength))*factor
 const stabilise=supported*(.085+.16*t)*factor
 const v=calf?(()=>{
  const control=clamp((.16+.72*Math.sqrt(t)+.16*p.ankleAngle/38)*supported,0,1.45)
  const moment=Math.sqrt(Math.max(0,ankleMoment)/32)
  const lift=(control*.83+moment*.17)*factor
  return {gastroc:lift,soleus:.89*lift,tibAnt:.06+.31*stabilise,vastLat:stabilise*.72,vastMed:stabilise*.68,
   gluteMed:stabilise,gluteMax:stabilise*.75}
 })():squat?{
  vastLat:(.07+kneeExt*.97)*effort,vastMed:(.06+kneeExt*.90)*effort,rectFem:(.055+kneeExt*.61)*effort,
  gluteMax:(.07+hip*(.82+.22*flex))*factor,adductor:(.06+hip*(.39+.34*flex))*factor,
  gluteMed:stabilise+.10*hip,bicFem:stabilise+.10*hip,soleus:(.12+.53*ankleFlex)*supported*factor,
  gastroc:(.10+.23*ankleFlex)*supported*factor,tibAnt:(.08+.17*ankleFlex)*supported*factor
 }:{
  gluteMax:(.06+.90*hip)*factor,bicFem:posterior,semiT:.94*posterior,semiM:.88*posterior,
  adductor:(.065+hip*(.31+.31*flex))*factor,gluteMed:stabilise+.08*hip,
  vastLat:stabilise+.18*kneeExt,vastMed:.93*stabilise+.16*kneeExt,soleus:.91*stabilise
 }
 return Object.fromEntries(ex.keys.map(key=>[key,clamp(v[key]??.04,.04,1)]))
}
