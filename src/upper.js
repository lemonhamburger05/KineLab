import {Vector3,Quaternion} from 'three'

const rad=Math.PI/180
const x=new Vector3(1,0,0), z=new Vector3(0,0,1)
const wrist={wrist:[-10,10],deviation:[-7,7]}
const lowRotation={
 both:false,singleOnly:true,primaryAngle:true,
 bounds:{...wrist,lean:[-8,12],shoulder:[-10,15],twist:[70,110],scap:[-10,10],height:[86,134]}
}

export function registerUpper(exercise,recipe,lessons){
 function add(id,gear,width,twist,name,en,motion,range,keys,roles,phases,kg,yaw,props,cue,feel,avoid){
  lessons[id]={cue,feel,avoid}
  recipe[id]=[gear,[gear],width,twist]
  exercise(id,name,en,'肩',motion,range,keys,roles,phases,kg,yaw,{...props,newEntry:true})
 }
 add('externalRotation','handle',50,90,'绳索肩外旋','Cable External Rotation','肩外旋',[0,45],
  'cuff teresMinor deltBack supra','主力 协同 协同 稳定','外旋 停留 回转',2,-144,
  {...lowRotation,anchor:[.97,1.11,.54]},
  '侧对滑轮，用远侧手握把。肘弯约 90° 靠近身侧，转动上臂，让前臂向外摆。',
  '切到背面，观察冈下肌和小圆肌。试着保持手腕平直，辨认肩后侧的用力感。',
  '若肘离开身侧或身体跟着转，减轻配重，缩小幅度。肩部疼痛时停下。')
 add('internalRotation','handle',50,90,'绳索肩内旋','Cable Internal Rotation','肩内旋',[0,34],
  'subscap teresMajor pec lat','主力 协同 协同 协同','内旋 停留 回转',2,-28,
  {...lowRotation,anchor:[-1.12,1.11,.22]},
  '侧对滑轮，用近侧手握把。肘弯约 90° 靠近身侧，转动上臂，让前臂向腹前摆。',
  '观察肩胛骨靠近胸廓一面的肩胛下肌。比较内旋和外旋时，同侧前臂的摆动方向。',
  '若只能靠卷腕或转身把手柄拉回，先减轻配重，让肘在身侧保持稳定。')
 add('highRotation','dumbbell',60,170,'哑铃高位肩外旋','Elevated Dumbbell External Rotation','肩外旋',[5,72],
  'cuff teresMinor deltBack deltSide','主力 协同 协同 稳定','外旋 停留 回落',1,-141,
  {primaryAngle:true,bounds:{...wrist,lean:[-8,12],shoulder:[-10,15],twist:[140,180],scap:[-10,10]}},
  '上臂在侧前方打开，肘略低于肩，弯曲约 90°。稳住肘的位置，把前臂从前方转向上方。',
  '留意肩后侧如何控制哑铃回落。前臂越接近水平，重力越容易带动肩内旋。',
  '先空手尝试。若肩前有夹痛，停下动作，别勉强把手向后压。')
 add('shrug','dumbbell',76,90,'哑铃耸肩','Dumbbell Shrug','锁骨上抬',[1,19],
  'trap supra deltSide brad','主力 稳定 稳定 稳定','上提 停留 回落',8,-146,
  {primaryAngle:true,bounds:{...wrist,width:[72,86],lean:[-10,18],shoulder:[-10,15],twist:[52,128]}},
  '哑铃置于身体两侧，双臂自然下垂，肩膀向上提起，再慢慢放下。',
  '从背面看锁骨外端和肩胛骨一起上移，留意后颈两侧到肩峰之间的收紧感。',
  '若头向前伸或手肘主动弯曲，减轻重量。保持头颈中立，避免绕肩。')
 add('highFly','handle',44,70,'高位绳索夹胸','High-to-Low Cable Fly','举臂',[87,43],
  'pec deltFront pecTop bic','主力 协同 协同 稳定','下夹 停留 展开',4,-26,
  {anchor:[-1.26,1.89,-.14],bounds:{...wrist,height:[152,222],twist:[48,88],shoulder:[-10,15],lean:[-8,21]}},
  '背对高位滑轮，两肘微屈，从身体两侧沿弧线把手柄带向身前下方。',
  '体会胸前的收紧感。换成低位绳索夹胸，比较手臂合拢方向和胸大肌不同部位的参与。',
  '若肘越夹越直，减轻配重，保持环抱的形状。回程时停在肩前舒适的位置。')
 add('latPull','handle',68,160,'站姿绳索高位下拉','Standing Cable Lat Pulldown','举臂',[141,24],
  'lat teresMajor bic trap','主力 协同 协同 稳定','下拉 停留 还原',6,-142,
  {anchor:[-.44,2.22,.34],bounds:{...wrist,height:[204,222],twist:[105,180],shoulder:[-10,14],lean:[-10,14]}},
  '面对两侧高位滑轮，双手分别握把。从上方向下带肘，手柄落在肩前两侧。',
  '切到背面看腋后到腰侧。比较直臂下拉，留意这次屈肘时肱二头肌如何配合背阔肌和大圆肌。',
  '若靠后仰把重量甩下，减轻配重，保持躯干稳定。回程让肩胛骨随手臂自然上转。')
}

// Rotation is about the humerus. Both forearm and hand follow that rotation
// as a unit, leaving elbow angle and forearm pronation independently adjustable.
export function upperPose(ex,angle,t,{vector,frame,spread,lu}){
 const c=ex.settings,pitch=c.shoulder
 switch(ex.id){
 case 'externalRotation':case 'internalRotation':case 'highRotation':{
  const upperDir=ex.id==='highRotation'
   ?vector(81,-77).applyAxisAngle(x,-pitch*rad)
   :spread(vector(10+pitch),-.362-.005*Math.max(0,-c.scap)-.0015*Math.max(0,pitch))
  const neutralDir=z.clone().projectOnPlane(upperDir).normalize()
  const axial=new Quaternion().setFromAxisAngle(upperDir,(ex.id==='internalRotation'?-1:1)*angle*rad)
  const foreDir=neutralDir.clone().applyQuaternion(axial)
  const foreFrame=axial.clone().multiply(new Quaternion().setFromUnitVectors(z,neutralDir)).multiply(frame(90))
  return {upperDir,neutralDir,axial,foreDir,foreFrame,forcedX:null,tracking:0}
 }
 case 'shrug':{
  const grip=ex.both?c.width/200:.38
  const guide=.274+(grip-.38)*.42
  const upperDir=spread(vector(4+pitch),(.167-guide)/lu)
  return {upperDir,foreDir:vector(8+pitch),foreFrame:frame(8+pitch),forcedX:-grip,tracking:0,clavicle:angle,upRotation:angle*.38}
 }
 case 'highFly':{
  const a=angle+pitch,az=-68+56*t
  return {upperDir:vector(a,az),foreDir:vector(a+9,az+20),foreFrame:frame(a+9,az+20),forcedX:null,tracking:-5+14*t}
 }
 case 'latPull':{
  const a=angle+pitch,beta=159-29*t+pitch*.45,az=-23+23*t
  return {upperDir:vector(a,-64),foreDir:vector(beta,az),foreFrame:frame(beta,az),forcedX:null,tracking:5-11*t}
 }
 default:return null
 }
}

export function upperDemand(ex,key,value,pose,arm,shoulder){
 const c=ex.settings
 switch(ex.id){
 case 'internalRotation':case 'externalRotation':case 'highRotation':{
  // The moment about the long axis drives rotation. Transverse loads also
  // require support, particularly when the elbow is raised to shoulder height.
  const rotary=shoulder*Math.sqrt(pose.rotationArm*1.8/Math.max(.00001,pose.shoulderArm))
  if(key==='deltBack')return .39*rotary+.16*shoulder
  if(key==='deltSide')return .18+.53*shoulder
  if(key==='pec')return rotary*(.64+.11*c.shoulder/30)
  if(key==='lat')return rotary*(.56-.14*c.shoulder/30)
  break
 }
 case 'shrug':
  if(key==='trap')return .15+.74*shoulder+.12*pose.upRotation/8
  break
 case 'highFly':
  if(key==='pec')return shoulder*(.96+.06*(c.height-152)/70)
  if(key==='pecTop')return shoulder*(.49+.10*c.shoulder/30-.12*(c.height-152)/70)
  break
 case 'latPull':
  if(key==='bic')return (.73*arm+.15*shoulder)*(1-.36*c.twist/180)
  if(key==='lat')return shoulder*(1-.10*c.shoulder/30)
  break
 }
 return value
}
