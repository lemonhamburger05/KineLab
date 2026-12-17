import * as T from 'three'

const apex = .102, wheelR = .046

// Share the same line of action between the visible strand and the joint
// moment calculation. The cable pulls at the swivel, not the centre of the bar.
export function cablePath(center,axis,anchor,wrist,elbow,ex) {
  const x=axis.clone()
  if(x.lengthSq()<1e-14) x.set(1,0,0)
  x.normalize()
  // Only the grip frame is constrained to the plane normal to the bar.
  const y=anchor.clone().sub(center)
  const len=y.lengthSq()
  y.addScaledVector(x,-x.dot(y))
  if(wrist&&elbow){
    // Project a point inside the wrist/forearm capsule onto the ring's
    // plane. The ring must swing around the wrist rather than through it.
    const arm=wrist.clone().lerp(elbow,.21).sub(center).projectOnPlane(x).normalize()
    const side=x.clone().cross(arm)
    const hand=wrist.clone().sub(center)
    const off=Math.atan2(hand.dot(side),hand.dot(arm))
    const id=ex?.id??ex,twist=ex?.settings?.twist??90
    const reverse=twist>90
    const pref=(ex?.flip?-1:1)*(id==='press'?1:id==='reverseFly'?(twist<145?1:-1):
      id==='lateral'?(twist>=84?1:-1):id==='pushdown'||id==='pulldown'?(twist<90?1:-1):
      id==='cableFly'?(twist>161?1:-1):id==='lowFly'||id==='cablePress'?-1:reverse?1:-1)
    const along=arm.dot(y),across=pref*side.dot(y)
    const r=Math.sqrt(len)+1e-10
    const gap=.14*r
    const arc=Math.atan2(Math.hypot(Math.max(across,0),gap),along)
    const margin=Math.max(.90,.82+pref*off)
    let theta=Math.max(margin,arc)
    if(along<0&&across<0){
      const ideal=Math.atan2(across,along)+2*Math.PI
      const blend=Math.min(1,-along/(.72*r))*Math.min(1,-across/(.25*r))
      theta+=(ideal-theta)*blend*blend*(3-2*blend)
    }
    y.copy(arm).multiplyScalar(Math.cos(theta)).addScaledVector(side,pref*Math.sin(theta))
  }else{
    if(y.lengthSq()<Math.max(1e-14,1e-7*len)) {
      if(Math.abs(x.z)<.9) y.set(0,0,1)
      else y.set(0,1,0)
      y.addScaledVector(x,-x.dot(y))
    }
    y.normalize()
  }
  const forcePoint=center.clone().addScaledVector(y,apex)
  // Tangent in the wheel's YZ plane, with a low or overhead return.
  const sign=anchor.y<1.05 ? 1 : -1
  const dy=sign*(forcePoint.y-anchor.y), dz=forcePoint.z-anchor.z
  const theta=Math.atan2(dy,dz)+Math.acos(wheelR/Math.max(wheelR,Math.hypot(dy,dz)))
  const end=new T.Vector3(anchor.x,anchor.y+sign*wheelR*Math.sin(theta),anchor.z+wheelR*Math.cos(theta))
  const force=end.clone().sub(forcePoint)
  const distance=force.length()
  if(distance>1e-8) force.multiplyScalar(1/distance)
  else force.copy(y)
  return {x,y,sign,forcePoint,end,force,distance}
}

// All geometry is in metres. The grip rotates about its own X axis independently
// of the swivel, so a lateral pull never skews the bar inside the palm.
export function createCable() {
  const group = new T.Group(), handle = new T.Group(), pulley = new T.Group()
  const clip = new T.Group(), returnGuide = new T.Group()
  group.name = 'Cable attachment'
  handle.name = 'D handle'
  pulley.name = 'Pulley'
  clip.name = 'Swivel'
  group.add(handle, pulley, clip)
  pulley.add(returnGuide)

  const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z)
  const mat = (color,roughness,metalness) =>
    new T.MeshStandardMaterial({color,roughness,metalness})
  const steel = mat(0xdde4ed,.25,.53)
  const satin = mat(0x9ca9b9,.35,.46)
  const body = mat(0x414953,.45,.32)
  const charcoal = mat(0x242933,.68,.06)
  const core = mat(0x171b21,.57,.1)
  const wire = mat(0x343a42,.42,.22)
  wire.emissive.setHex(0x252a33)
  wire.emissiveIntensity = .28
  const orange = mat(0xff703c,.36,.12)
  orange.emissive.setHex(0xff581e)
  orange.emissiveIntensity = .26
  function add(parent,name,geometry,material,x=0,y=0,z=0) {
    const mesh = new T.Mesh(geometry,material)
    mesh.name = name
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  // Profiles list [axial offset, radius] in mm. The closure at the roots
  // makes the machined parts look solid when viewed along the axle.
  function turn(parent,name,material,profile,segments=20,xAxis=true) {
    const points = profile.map(([y,r])=>new T.Vector2(r*.001,y*.001))
    const mesh = add(parent,name,new T.LatheGeometry(points,segments),material)
    if(xAxis) mesh.rotation.z = -Math.PI/2
    return mesh
  }
  const box = (parent,name,material,x,y,z,w,h,d) =>
    add(parent,name,new T.BoxGeometry(w,h,d),material,x,y,z)
  const symmetric = profile => [...profile.slice(1).reverse().map(([x,r])=>[-x,r]),...profile]

  turn(handle,'Grip',charcoal,symmetric([
    [0,13.5],[48,13],[51,13],[53,14.4],[55,14.4],[56,13.4],[58,13.4],[58,0]
  ]))
  turn(handle,'Axle',satin,symmetric([
    [0,10],[57,10],[57,14.3],[58.5,15],[62,15],[64,13.5],[64,10],[74,10],[76,8],[76,0]
  ]))
  const radius = .0066
  const hoop = [
    [-73,0],[-73,23],[-72,36],[-67,46],[-53,60],[-16,94],[-8,100],[0,102],
    [8,100],[16,94],[53,60],[67,46],[72,36],[73,23],[73,0]
  ]
  const arch = new T.CatmullRomCurve3(hoop.map(([x,y])=>V(x*.001,y*.001,0)))
  add(handle,'Bent steel yoke',new T.TubeGeometry(arch,34,radius,10,false),steel)
  for(const s of [-1,1]){
    const cap = add(handle,'End bolt',new T.CylinderGeometry(.007,.007,.007,6),steel,s*.077)
    cap.rotation.z = Math.PI/2
  }
  add(handle,'Swivel ball',new T.SphereGeometry(.0115,16,10),satin,0,apex)
  turn(clip,'Ferrule',steel,[
    [0,6],[8,8],[9.5,10],[17,10],[18,9],[21,9],[22,10],[25,10],[27,8],[27,0]
  ],16,false)
  turn(clip,'Clip band',orange,[[14,10],[15,10.6],[20,10.6],[21,9]],16,false)
  turn(clip,'Strain relief',charcoal,[[26,7.7],[30,7.7],[39,5.2],[39,0]],14,false)

  const cableR = .0044
  const rope = add(group,'Cable',new T.CylinderGeometry(cableR,cableR,1,10,1,true),wire)
  // The rim is thinner than the incoming cable at the groove. One dark belt
  // runs through the groove, allowing either tangent to meet the cable.
  turn(pulley,'Sheave',body,symmetric([
    [0,41.9],[4,42.7],[6,48],[8,48.4],[10,47],[10,42],[9,39],
    [7.8,38],[7.8,19],[10,17],[10,0]
  ]),36)
  const belt = add(pulley,'Groove',new T.TorusGeometry(wheelR,cableR,8,36),wire)
  belt.rotation.y = Math.PI/2
  turn(pulley,'Pulley bearing',satin,symmetric([
    [0,14],[17,14],[18.5,12],[18.5,0]
  ]),20)
  for(const s of [-1,1]) {
    box(pulley,'Mounting cheek',body,s*.0145,0,.035,.006,.027,.073)
    const bolt = add(pulley,'Axle bolt',new T.CylinderGeometry(.008,.008,.005,6),steel,s*.020)
    bolt.rotation.z = Math.PI/2
  }
  const column = add(pulley,'Rail',
    new T.CylinderGeometry(.044,.044,.24,8,1,false,Math.PI/8),charcoal,0,0,.105)
  column.scale.x = .87
  box(pulley,'Slide block',body,0,0,.102,.078,.073,.088)
  for(const s of [-1,1]) {
    box(pulley,'Rail inset',core,s*.0355,0,.105,.001,.229,.016)
    const pin = add(pulley,'Locking pin',new T.CylinderGeometry(.006,.006,.003,12),satin,s*.04,0,.106)
    pin.rotation.z = Math.PI/2
  }
  add(returnGuide,'Return cable',new T.CylinderGeometry(cableR,cableR,.083,10),wire,0,.041,wheelR)
  box(returnGuide,'Cable guide',body,0,.084,.063,.03,.031,.059)

  const up=V(0,1,0), z=V(), basis=new T.Matrix4()
  function update(center,axis,anchor,wrist,elbow,ex) {
    const {x,y,sign,forcePoint,end,force,distance}=cablePath(center,axis,anchor,wrist,elbow,ex)
    z.crossVectors(x,y).normalize()
    handle.position.copy(center)
    handle.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
    pulley.position.copy(anchor)
    returnGuide.rotation.z = sign>0 ? 0 : Math.PI
    clip.position.copy(forcePoint)
    clip.quaternion.setFromUnitVectors(up,force)
    clip.scale.y=Math.min(1, distance/.04)
    rope.position.lerpVectors(forcePoint,end,.5)
    rope.quaternion.copy(clip.quaternion)
    rope.scale.y=distance
    rope.visible=distance>1e-8
  }
  return {group,handle,rope,update}
}

// Choose a fixed pulley position and D-handle orientation for the entire rep.
// Keeping the selected height prevents a change of setting during playback.
// A tapered series of spheres approximates both arm segments.
export function fitCable(ex,frames){
 const initial=ex.anchor, [ax,ay,az]=initial
 let best=-Infinity, bestRoute
 const span=new T.Vector3(), tmp=new T.Vector3()
 for(const p of frames){
  p.probes=[]
  for(let i=0;i<9;i++){
   const t=i/8
   p.probes.push([p.wrist.clone().lerp(p.elbow,t),.043+.012*Math.sin(Math.PI*t)])
   if(i)p.probes.push([p.elbow.clone().lerp(p.root,t),.05+.019*Math.sin(Math.PI*t*.8)])
  }
 }
 const poses=[[ax,az],[ax-.23,az],[ax,az+.30],[ax,az-.28],[ax-.48,az+.18],[ax-.55,az-.36],[ax-.77,az],[ax,az+.63],[ax-.4,az+.62],[ax-.82,az-.6]]
 for(const [x,z] of poses){
  if(x>-.20&&z<.5)continue
  const anchor=new T.Vector3(x,ay,z)
  for(const flip of [false,true]){
   const cfg=flip?{...ex,flip}:ex
   let d=.012
   for(const p of frames){
    const path=cablePath(p.hand,p.axis,anchor,p.wrist,p.elbow,cfg)
    const v=span.subVectors(path.end,path.forcePoint), l=Math.max(v.lengthSq(),1e-8)
    for(const [probe,r] of p.probes){
     tmp.subVectors(probe,path.forcePoint)
     const t=Math.max(0,Math.min(1,tmp.dot(v)/l))
     d=Math.min(d,tmp.addScaledVector(v,-t).length()-r)
    }
    if(path.distance<.12)d=Math.min(d,path.distance-.12)
    if(d<best)break
   }
   if(d>best){best=d;bestRoute={anchor:[x,ay,z],flip,rerouted:!!(flip||x!==ax||z!==az)}}
   if(d>=0)return bestRoute
  }
 }
 return bestRoute
}
