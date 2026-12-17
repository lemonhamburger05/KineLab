// The two barbell variations use the common bar solver. Width denotes the
// distance between grip centres. For open-arm lifts the hand paths set it.
export function registerExtra(exercise,recipe,lessons){
 function add(id,gear,width,twist,name,en,joint,motion,range,keys,roles,phases,kg,yaw,props,cue,feel,avoid){
  lessons[id]={cue,feel,avoid}
  recipe[id]=[gear,[gear],width,twist]
  exercise(id,name,en,joint,motion,range,keys,roles,phases,kg,yaw,{...props,newEntry:true})
 }
 add('reverseCurl','barbell',48,180,'杠铃反向弯举','Reverse Barbell Curl','肘','屈肘',[15,116],
  'brad brach bic tri','主力 主力 协同 拮抗','弯举 停留 放下',8,-32,{},
  '手背朝前握杆，上臂靠近身体，屈肘将杆抬起。',
  '比较掌心向前的弯举，留意前臂拇指侧和肘前的用力感。',
  '若手腕向掌心折，减轻重量，先让手背和前臂保持在一条线上。')
 add('kickback','dumbbell',76,90,'俯身哑铃臂屈伸','Dumbbell Kickback','肘','屈肘',[81,10],
  'tri deltBack lat bic','主力 稳定 稳定 拮抗','伸肘 停留 屈肘',3,-113,
  {lean:65,down:true,bounds:{lean:[40,76],shoulder:[-10,15],width:[76,84]}},
  '髋部后移，俯身后稳住上臂，向身后伸直前臂，肘部稍留余量。',
  '在接近伸直的位置停住，留意上臂后侧。改变俯身角度，比较肘到重力线的距离。',
  '如果手臂借着惯性甩起，先减轻重量，让肘停在身侧再伸直。')
 add('cablePress','handle',62,105,'站姿绳索推胸','Standing Cable Press','肩','举臂',[41,88],
  'pec tri deltFront pecTop','主力 协同 协同 协同','推起 停留 还原',5,-38,
  {anchor:[-1.28,1.30,-.12],lean:7,bounds:{lean:[0,24],width:[60,74],twist:[88,112],deviation:[-6,6],wrist:[-9,8],shoulder:[-10,12],height:[85,163]}},
  '背对两侧滑轮，双手从胸侧向前推，肘部逐渐伸直。',
  '体会胸前收紧和上臂后侧伸肘的配合，再缓慢让手柄回到胸侧。',
  '若动作末端靠挺腰向前顶，减轻配重，先稳住肋骨与骨盆。')
 add('lowFly','handle',40,66,'低位绳索夹胸','Low-to-High Cable Fly','肩','举臂',[27,86],
  'pecTop pec deltFront bic','主力 协同 协同 稳定','上夹 停留 展开',4,-26,
  {anchor:[-1.26,.27,-.14],bounds:{height:[12,104],twist:[48,83],deviation:[-8,8],wrist:[-10,9],shoulder:[-10,17],lean:[-8,21]}},
  '背对低位滑轮，两侧手柄沿弧线向前上方合拢，肘部保持微屈。',
  '留意锁骨下方和肩前的收紧感。固定动作进度，升降滑轮观察肩部力矩。',
  '若手肘越推越直，减轻配重，保持手臂环抱的形状。')
 add('scaption','dumbbell',56,90,'哑铃肩胛面上举','Dumbbell Scaption','肩','举臂',[34,104],
  'deltSide supra deltFront trap','主力 协同 协同 上回旋','上举 停留 放下',3,-31,
  {bounds:{lean:[-10,18],shoulder:[-10,15]}},
  '双臂沿身体侧前方抬高，肘部微屈，肩胛骨随手臂自然上转。',
  '从上方看抬臂方向，再和前平举、侧平举比较肩前与外侧的用力感。',
  '若举高手臂时颈部紧绷，减轻重量，停在舒适高度。')
 add('yRaise','dumbbell',56,90,'俯身 Y 举','Bent-Over Y Raise','肩','举臂',[72,133],
  'trap deltBack supra deltSide','上回旋 协同 协同 协同','上举 停留 放下',2,-153,
  {lean:65,bounds:{lean:[35,76],shoulder:[-12,15]}},
  '髋部向后折叠，前倾后将双臂向斜前方举起，从背面看呈 Y 形。',
  '留意肩胛骨向上转动。改变俯身角度，观察重力线离肩部有多远。',
  '如果抬头或挺腰才能举高，把重量调轻，保持头颈与躯干对齐。')
 add('underRow','barbell',48,0,'俯身反握划船','Underhand Barbell Row','肩','肩前屈',[52,-15],
  'lat bic trap deltBack','主力 协同 后缩 协同','拉起 停留 放下',16,-111,{lean:53},
  '掌心朝前握杠，髋部后移俯身，肘部贴近身侧向后带。',
  '留意背部两侧与肘前的用力感。与正握划船比较，观察前臂方向和肘部轨迹。',
  '若手腕向后折或手肘前方不适，停下并调整握距，避免勉强旋转前臂。')
 add('lowRow','handle',54,90,'低位绳索划船','Standing Low Cable Row','肩','肩前屈',[47,-12],
  'lat trap bic deltBack','主力 后缩 协同 协同','拉回 停留 还原',6,-122,
  {anchor:[-.32,.49,1.18],lean:8,bounds:{lean:[0,30],width:[42,70],shoulder:[-12,16],height:[14,122]}},
  '面向低位滑轮，身体稍向前倾，肘部沿身体两侧后移，手柄拉向腰侧。',
  '比较不同俯身角度下背部两侧和肩胛骨之间的用力感。',
  '若每次拉动都要后仰，降低配重，保持髋部位置稳定。')
}

// Directions are expressed in torso space, before hip hinge and scapular
// tracking. The shared solver applies wrist rotation and fits the grip span.
export function extraPose(ex,angle,t,{vector,frame,spread,lu}){
 const c=ex.settings, pitch=c.shoulder, span=ex.both?c.width/200:null
 const path=(upperDir,beta,az=0,tracking=0,forcedX=null)=>({
  upperDir,foreFrame:frame(beta,az),foreDir:vector(beta,az),forcedX,tracking
 })
 switch(ex.id){
 case 'kickback':{
  // A small lateral offset keeps the dumbbell clear of the hip.
  const a=-22+pitch, grip=span??.38
  const guide=.295+(grip-.38)*.45
  return path(spread(vector(a),(.167-guide)/lu),a+angle,0,-5,-grip)
 }
 case 'scaption':
  return path(vector(angle+pitch,-55),angle+pitch+7,-49)
 case 'yRaise':{
  const az=-22-55*t
  return path(vector(angle+pitch,az),angle+pitch+7,az+6,4-10*t)
 }
 case 'lowFly':{
  const az=-63+52*t
  return path(vector(angle+pitch,az),angle+pitch+8,az+18,-5+14*t)
 }
 case 'cablePress':{
  const a=angle+pitch
  const dir=vector(a,-92+80*t)
  return path(dir,82+16*t+pitch*.8,0,-5+15*t,-(span??.31))
 }
 case 'lowRow':{
  const grip=span??.27
  const guide=.261+(grip-.27)*.45
  return path(spread(vector(angle+pitch),(.167-guide)/lu),72+18*t+pitch*.54,0,6-15*t,-grip)
 }
 default:return null
 }
}

// Helpers depend on the joint that actually controls their contribution.
// Values use the same relative scale and phase weighting as demand().
export function extraDemand(ex,key,value,pose,arm,shoulder){
 switch(ex.id){
 case 'kickback':
  if(key==='deltBack'||key==='lat')return .12+shoulder*(key==='deltBack'?.42:.32)
  break
 case 'cablePress':
  if(key==='tri')return .85*arm+.12*shoulder
  break
 case 'lowFly':
  if(key==='pecTop')return shoulder*(.96+.11*ex.settings.shoulder/30-.13*(ex.settings.height-27)/77)
  if(key==='pec')return shoulder*(.74+.12*(ex.settings.height-27)/77)
  break
 case 'yRaise':
  if(key==='trap')return value+.17*shoulder
  break
 }
 return value
}
