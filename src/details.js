// Names follow the right-side Z-Anatomy meshes in data.json. "cuff" is
// specifically infraspinatus. Teres major is outside the rotator cuff.
export const deepNames = {
  teresMajor:'大圆肌', teresMinor:'小圆肌', supra:'冈上肌',
  cuff:'冈下肌', subscap:'肩胛下肌', coraco:'喙肱肌'
}

// Rest-pose points in metres. rig.js weights nearby vertices as the arm moves.
export const deepTargets = {
  teresMajor:[-.144,1.300,-.058], teresMinor:[-.147,1.338,-.071],
  supra:[-.135,1.395,-.057], cuff:[-.119,1.358,-.088],
  subscap:[-.119,1.360,-.039], coraco:[-.170,1.315,-.010]
}

export const deepInfo = {
  teresMajor:'从肩胛骨下角附近连到上臂内侧，帮助肩伸、内收和内旋。大圆肌不属于肩袖。',
  teresMinor:'位于冈下肌和大圆肌之间。它是肩袖的一部分，能带动上臂外旋并帮助稳定肩关节。',
  supra:'位于肩胛冈上方，肌腱从肩峰下方穿过。它与三角肌配合抬臂，也参与肩袖的稳定作用。',
  cuff:'位于肩胛冈下方，覆盖肩胛骨背面的大部分区域。它与小圆肌同属肩袖，协助上臂外旋。',
  subscap:'位于肩胛骨与胸廓之间，连到肱骨前方。它是肩袖中主要负责上臂内旋的肌肉。',
  coraco:'从肩胛骨前方的喙突连到上臂内侧，帮助上臂向前、向内靠。它不跨过肘关节。'
}

// Each entry describes a simplified role during the first phase. A muscle
// may contribute to stability even when its movement role is highlighted.
const guide = Object.create(null)
function include(ids, roles) {
  for (const id of ids.split(' ')) guide[id] = roles
}
include('curl hammer cable barCurl ezCurl reverseCurl', {
  coraco:'稳定', cuff:'稳定', subscap:'稳定'
})
include('pushdown kickback', {
  teresMajor:'稳定', cuff:'稳定', subscap:'稳定'
})
include('lateral scaption yRaise press', {
  supra:'协同', cuff:'稳定', teresMinor:'稳定', subscap:'稳定'
})
include('front', {
  coraco:'协同', supra:'稳定', cuff:'稳定', subscap:'稳定'
})
include('pulldown latPull row underRow lowRow highRow', {
  teresMajor:'协同', teresMinor:'稳定', cuff:'稳定', subscap:'稳定'
})
include('facePull reverseFly', {
  cuff:'稳定', teresMinor:'稳定', supra:'稳定', subscap:'稳定'
})
include('cableFly lowFly highFly cablePress', {
  coraco:'协同', subscap:'稳定', cuff:'稳定', teresMinor:'稳定'
})
include('externalRotation highRotation', {
  cuff:'主力', teresMinor:'协同', subscap:'拮抗', supra:'稳定'
})
include('internalRotation', {
  subscap:'主力', teresMajor:'协同', cuff:'拮抗', teresMinor:'拮抗', supra:'稳定'
})
include('shrug', {
  supra:'稳定', cuff:'稳定', subscap:'稳定'
})

export const deepKeys = id => Object.keys(guide[id] || {})
export const deepRole = (id, key) => guide[id]?.[key] || '稳定'

const notes = {
  external:[
    '上臂靠近身体，屈肘约成直角。前臂向外摆时，观察后肩的冈下肌与小圆肌。',
    '在舒适的幅度停住，肘留在身侧，别用转身增加幅度。',
    '让前臂缓慢向腹部回转，肩后方的外旋肌控制回程。'
  ],
  high:[
    '保持上臂高度，让前臂绕肘向上转。转动来自肩关节，手腕随前臂移动。',
    '前臂接近竖直时，重力绕上臂长轴的力臂会缩短。保持肋骨稳定。',
    '缓慢转回，前臂接近水平时尤其要控制速度，避免手腕后折。'
  ],
  internal:[
    '肘在身侧，手柄沿弧线靠近腹部。肩胛下肌与大圆肌一起带动上臂内旋。',
    '手柄靠近腹部时停住，避免靠转动躯干继续拉。',
    '绳索把前臂拉向外侧时，内旋肌控制回程，肘别向外漂。'
  ],
  opposing:[
    '这块肌肉的转动方向与当前动作相反，随上臂旋转逐渐拉长。',
    '肩袖还会协同稳定肱骨头，不能仅凭姿势判断某块肌肉是否放松。',
    '回程时它逐渐缩短。留意阻力的方向，缩短不一定代表主动发力。'
  ],
  raise:[
    '冈上肌和三角肌配合抬臂，肩胛骨随上臂自然上转。',
    '停在舒适的高度，放松颈部，观察肩胛冈上方的冈上肌。',
    '缓慢降低上臂，冈上肌和三角肌一起控制回落。'
  ],
  pull:[
    '上臂从上方向身侧靠拢，大圆肌协助背阔肌把手臂拉下。',
    '观察腋后靠下的大圆肌，保持躯干稳定，别用后仰换取幅度。',
    '让手臂随绳索缓慢抬高，大圆肌随之拉长，控制回程。'
  ],
  row:[
    '上臂向后拉时，大圆肌协助肩伸。从侧面观察肘相对躯干的移动。',
    '肘向后带至舒适位置即可，别为了多拉一点让肩头向前顶。',
    '缓慢让上臂向前，大圆肌随肩屈曲逐渐拉长。'
  ],
  press:[
    '上臂向前、向内移动时，观察胸大肌深面的喙肱肌。',
    '固定动作进度，比较上臂靠近身体中线前后喙肱肌的位置。',
    '让上臂缓慢向两侧打开，躯干保持稳定，避免肩前部过度拉伸。'
  ],
  forward:[
    '上臂向前抬起时，喙肱肌协助肩屈。观察它与肱二头肌的位置关系。',
    '前臂和上臂保持相对稳定，留意肩到重力线或拉力线的距离。',
    '慢慢放下上臂，避免借躯干摆动完成下一次抬臂。'
  ],
  curl:[
    '喙肱肌帮助维持上臂位置。观察屈肘时上臂有没有跟着向前摆。',
    '手停住时对照肱二头肌，喙肱肌只跨过肩关节。',
    '肘向下伸展时，尽量让上臂保持原位。'
  ],
  elbow:[
    '固定上臂再伸肘。大圆肌可协助维持上臂位置，由肱三头肌完成伸肘。',
    '从侧面观察肩和肘的位置，保持躯干稳定。',
    '让肘慢慢弯曲，避免上臂跟着向前摆。'
  ],
  stabilize:[
    '肩袖协同把肱骨头稳定在关节盂内。观察上臂相对肩胛骨的运动。',
    '停住时肩袖仍在参与稳定，肩部不必刻意夹紧。',
    '保持回程平稳，让肩胛骨自然跟随上臂移动。'
  ],
  shrug:[
    '上提肩胛骨，双臂自然下垂。肩袖协助稳定肩关节。',
    '耸肩到舒适高度，保持头颈中立，双肩不用向后绕圈。',
    '肩胛骨缓慢回落，双臂继续自然下垂。'
  ]
}

export function deepNote(id, key, phase) {
  const role = deepRole(id, key)
  let topic = 'stabilize'
  if (role === '拮抗') topic = 'opposing'
  else if (id === 'shrug') topic = 'shrug'
  else if (role === '稳定') {
    if (key === 'coraco') topic = 'curl'
    if (key === 'teresMajor') topic = 'elbow'
  }
  else if (id === 'externalRotation') topic = 'external'
  else if (id === 'highRotation') topic = 'high'
  else if (id === 'internalRotation') topic = 'internal'
  else if (key === 'supra') topic = 'raise'
  else if (key === 'teresMajor') topic = id === 'pulldown' || id === 'latPull' ? 'pull' : 'row'
  else if (key === 'coraco') topic = id === 'front' ? 'forward' : 'press'
  return notes[topic][phase] || notes[topic][0]
}

const clamp = x => Math.max(.04, Math.min(1, x))
const magnitude = x => Number.isFinite(x) ? Math.abs(x) : 0

// Dimensionless colour cues, only for comparing positions in the same lesson.
// The constants tune the colour range, not measured EMG, muscle force or MVC.
// Gear, grip, cable height and torso angle affect the actual lever arms in
// resolve(). Scapular rotation and wrist pronation are not humeral rotation.
export function deepDemand(ex, key, pose, kg, phase) {
  const id = ex.id, role = guide[id]?.[key]
  if (!role) return .04
  const load = Math.max(0, Number.isFinite(kg) ? kg : (ex.kg || 0)) * (ex.split ?? 1)
  const factor = pose.assisted && phase !== 1 ? .22 : ([1,.95,.81][phase] ?? 1)
  const demand = (lever, reference, weight = 6) =>
    Math.min(1.25, Math.sqrt(magnitude(lever) / reference) * (.5 + .5 * Math.sqrt(load / weight)))
  const total = demand(pose.shoulderArm,.57)
  const elevation = Math.sin(Math.min(180, magnitude(pose.elevation)) * Math.PI / 180)
  if (role === '稳定') {
    const support = .08 + .09 * Math.min(1,Math.sqrt(load / 6)) + .19 * total + .10 * elevation
    return clamp(support * (phase === 2 ? .94 : 1))
  }
  if (role === '拮抗') return clamp(.05 + .09 * total)
  let cue
  if (id === 'externalRotation' || id === 'highRotation' || id === 'internalRotation') {
    // Magnitude of the shoulder moment projected onto the humeral long axis.
    // Loading in other planes still demands stability at near-zero axial load.
    const axial = demand(pose.rotationArm ?? pose.shoulderArm,.31,3)
    cue = .07 + (role === '主力' ? .93 : .68) * axial
  } else if (key === 'supra') {
    cue = .11 + .35 * total + .26 * demand(pose.coronalArm,.52) + .11 * elevation
  } else if (key === 'teresMajor') {
    const lever = Math.hypot(magnitude(pose.sagittalArm),magnitude(pose.coronalArm))
    cue = .08 + .22 * total + .47 * demand(lever,.54)
  } else {
    const lever = Math.hypot(magnitude(pose.sagittalArm),magnitude(pose.transverseArm))
    cue = .07 + .16 * total + .37 * demand(lever,.54)
  }
  return clamp(cue * factor)
}
