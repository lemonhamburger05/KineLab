import * as T from 'three'

const V=(...a)=>new T.Vector3(...a)
const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1)
const clamp=T.MathUtils.clamp
const pulleyRadius=.046

// Derive the line of action from the tangent to the pulley. The ferrule
// slides along this line, keeping the central resultant on the mid-plane.
export function barForce(center,type,anchor){
  const mid=V(0,center.y,center.z)
  if(!anchor||(type!=='rope'&&type!=='cableBar'))
    return {forcePoint:mid,force:V(0,-1,0)}
  const sign=anchor.y<1.05?1:-1
  const dy=sign*(mid.y-anchor.y),dz=mid.z-anchor.z
  const theta=Math.atan2(dy,dz)+Math.acos(pulleyRadius/Math.max(pulleyRadius,Math.hypot(dy,dz)))
  const end=V(0,anchor.y+sign*pulleyRadius*Math.sin(theta),anchor.z+pulleyRadius*Math.cos(theta))
  const force=end.clone().sub(mid)
  const distance=force.length()
  if(distance>1e-7)force.multiplyScalar(1/distance)
  else force.set(0,-sign,0)
  const reach=type==='rope'?Math.sqrt(Math.max(.17**2,.375**2-center.x**2)):.056
  const offset=Math.min(distance*.66,reach)
  return {forcePoint:mid.clone().addScaledVector(force,offset),force,mid,end,offset,sign}
}

function mesh(parent,name,geometry,material){
  const m=new T.Mesh(geometry,material)
  m.name=name
  parent.add(m)
  return m
}

// Revolve an axial profile in millimetres. A color given at a station
// persists until the next change, including across bevelled edges.
function turn(parent,name,material,profile,segments=36){
  const g=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r*.001,x*.001)),segments)
  const colors=[],c=new T.Color()
  for(let i=0;i<=segments;i++)for(const [,,tint] of profile){
    if(tint!==undefined)c.setHex(tint)
    colors.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.rotateZ(-Math.PI/2)
  return mesh(parent,name,g,material)
}

// A repeating crossed cut for the steel, or alternating woven strands for
// the rope. Mipmaps keep the pattern quiet when the camera is pulled back.
function finish(base,braid=false){
  const n=128, pixels=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const x=i%n/n, y=Math.floor(i/n)/n
    const a=Math.sin(Math.PI*2*(x+y)*8),b=Math.sin(Math.PI*2*(x-y)*8)
    const light=braid?.54+.46*Math.abs(a>0?b:a):.63+.37*Math.sqrt(Math.abs(a*b))
    const value=Math.round(light*255)
    pixels.set([value,value,value,255],i*4)
  }
  const texture=new T.DataTexture(pixels,n,n)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.anisotropy=2
  texture.needsUpdate=true
  return new T.MeshStandardMaterial({color:base,map:texture,bumpMap:texture,
    bumpScale:braid?.00075:.00032,metalness:braid?.04:.4,roughness:braid?.68:.35})
}

// Deform a fixed buffer along the centreline. Parallel-transported normals
// avoid the frame flips that a Frenet basis can have on the straight grip.
function hose(parent,name,material,steps,radius,segments){
  const g=new T.BufferGeometry(), index=[], points=Array.from({length:steps+1},()=>V())
  const N=segments+1
  function buffer(key,size){
    const attr=new T.BufferAttribute(new Float32Array(points.length*N*size),size)
    attr.setUsage(T.DynamicDrawUsage)
    g.setAttribute(key,attr)
    return attr
  }
  const P=buffer('position',3), normal=buffer('normal',3), uv=buffer('uv',2)
  for(let i=0;i<steps;i++)for(let j=0;j<segments;j++){
    const k=i*N+j
    index.push(k,k+1,k+N+1,k,k+N+1,k+N)
  }
  g.setIndex(index)
  const m=mesh(parent,name,g,material)
  const u=V(),v=V(),d=V(),r=V(),t=V()
  const cos=[],sin=[]
  for(let i=0;i<N;i++){
    cos.push(Math.cos(i*2*Math.PI/segments));sin.push(Math.sin(i*2*Math.PI/segments))
  }
  function refresh(){
    let length=0
    for(let i=0;i<=steps;i++){
      const p=points[i]
      if(i>0)length+=p.distanceTo(points[i-1])
      d.subVectors(points[Math.min(i+1,steps)],points[Math.max(0,i-1)]).normalize()
      if(!i||Math.abs(d.dot(u))>.999)u.copy(Math.abs(d.y)<.95?Y:Z)
      v.crossVectors(d,u).normalize()
      u.crossVectors(v,d)
      for(let j=0;j<N;j++){
        const k=i*N+j
        r.copy(u).multiplyScalar(cos[j]).addScaledVector(v,sin[j])
        t.copy(p).addScaledVector(r,radius)
        P.setXYZ(k,t.x,t.y,t.z)
        normal.setXYZ(k,r.x,r.y,r.z)
        uv.setXY(k,length/.082,j/segments)
      }
    }
    P.needsUpdate=normal.needsUpdate=uv.needsUpdate=true
    g.boundingSphere=null;g.boundingBox=null
  }
  return {points,refresh,mesh:m}
}

function line(parent,name,material,radius){
  const m=mesh(parent,name,new T.CylinderGeometry(radius,radius,1,14,1,true),material)
  const delta=V()
  return (a,b)=>{
    m.position.lerpVectors(a,b,.5)
    m.scale.y=delta.subVectors(b,a).length()
    m.visible=m.scale.y>1e-5
    m.quaternion.setFromUnitVectors(Y,delta.normalize())
  }
}

export function createBar(){
  const group=new T.Group(),handle=new T.Group(),free=new T.Group(),cross=new T.Group()
  const straight=new T.Group(),rope=new T.Group(),fixed=new T.Group()
  group.name='Bilateral equipment';handle.name='Shared grip'
  group.add(handle,fixed);cross.add(straight)
  const mat=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const steel=mat(0xc6d1df,.29,.48),steelDark=mat(0x74808f,.36,.46)
  const wire=mat(0x474f59,.43,.18),black=mat(0x2d333d,.57,.1)
  const cut=finish(0xe5eaf4),woven=finish(0x46505b,true)
  const metal=mat(0xffffff,.31,.44),rubber=mat(0xffffff,.54,.08)
  metal.vertexColors=rubber.vertexColors=true
  const satin=0xb3bfce,polished=0xe4eaf3,gray=0x525d6a,dark=0x282f39
  const ink=0x161c24,orange=0xff723e

  // Both free-weight bars and the rigid cable attachment use the same shaft.
  const shaft=hose(straight,'Chrome shaft',steel,40,.0124,24)
  const sleeves=[],plates=[],grips=[],tails=[],caps=[]
  for(const side of [-1,1]){
    const sleeve=new T.Group()
    sleeve.name='Rotating sleeve'
    if(side<0)sleeve.rotation.y=Math.PI
    sleeves.push(sleeve);free.add(sleeve)
    turn(sleeve,'Collar and spindle',metal,[
      [-15,12,gray],[-14,19,satin],[-12,22],[0,22],[1,20,gray],
      [2,19],[3,28,satin],[5,30],[14,30],[16,28],[16,22,gray],
      [81,22],[82,21,satin],[99,21],[100,19,gray],[101,19],
      [102,21,satin],[124,21],[127,19],[127,16],[126,15,dark],[126,0]
    ])
    turn(sleeve,'Lock ring',rubber,[
      [70,21,dark],[71,32],[73,34],[77,34],[78,34,orange],[81,34],[82,34,dark],[85,34],[87,32],[87,21]
    ])
    const plate=turn(sleeve,'Rubber weight plate',rubber,[
      [16,15,gray],[16,36],[17,38,dark],[20,41],[20,79],[19,81],
      [15,86],[15,97],[17,101],[21,105],[26,106],
      [29,106],[30,105,ink],[32,105],[33,106,dark],
      [53,106],[54,105,ink],[56,105],[57,106,dark],
      [60,106],[65,105],[69,101],[71,97],[71,94],
      [70,93,ink],[70,91],[71,90,orange],[71,86],[70,85,ink],
      [70,84],[71,83,dark],[71,81],[67,77],[65,75,ink],
      [65,46],[66,44,dark],[70,40],[71,39,gray],[71,36,satin],[71,15]
    ],64)
    plates.push(plate)
    const knurl=new T.Group()
    knurl.name='Diamond knurled handgrip'
    const grip=mesh(knurl,'Crosscut steel',new T.CylinderGeometry(.01335,.01335,.108,28),cut)
    grip.rotation.z=-Math.PI/2
    for(const s of [-1,1]){
      const band=turn(knurl,'Grip index band',metal,[
        [53,12,gray],[53,13.7],[55,13.7],[55.5,13.8,orange],[58,13.8],[58.5,13.7,gray],[60,13.7],[60,12]
      ],24)
      if(s<0)band.rotation.y=Math.PI
    }
    grips.push(knurl);straight.add(knurl)
    const cap=turn(cross,'Cable end stop',rubber,[
      [486,12,gray],[486,15],[492,15],[493,15,orange],[497,15],[498,15,dark],
      [505,17],[509,20],[514,20],[518,18],[519,9,gray],[519,0]
    ],24)
    if(side<0)cap.rotation.y=Math.PI
    caps.push(cap)
    const stopper=turn(rope,'Rope stop',rubber,[
      [49,0,ink],[49,19],[50,24,dark],[56,28],[61,29],[63,29,orange],
      [68,29],[69,29,dark],[72,29],[80,26],[86,20],[88,14,gray],[87,11,ink],[87,0]
    ],28)
    tails.push({stopper,tube:hose(rope,'Braided rope',woven,17,.0128,12)})
  }

  const hinge=turn(cross,'Bearing',metal,[
    [-26,12,gray],[-25,19],[-22,21,satin],[-13,21],[-11,20,gray],
    [11,20],[13,21,satin],[22,21],[25,19,gray],[26,12]
  ],26)
  const stem=line(cross,'Swivel stem',steelDark,.010)
  const eye=mesh(rope,'Rope yoke',new T.SphereGeometry(.021,20,12),steelDark)
  const clip=turn(fixed,'Cable ferrule',metal,[
    [-4,0,gray],[-4,13],[3,14,satin],[11,14],[12,13,gray],
    [14,13,orange],[21,13],[22,13,gray],[27,13,satin],[29,11],
    [30,8,dark],[41,6],[41,0]
  ],20)
  const cable=line(fixed,'Coated steel cable',wire,.0044)
  const pulley=new T.Group(),guide=new T.Group()
  fixed.add(pulley);pulley.add(guide)
  pulley.name='Adjustable pulley block'
  turn(pulley,'Sheave',metal,[
    [-11,0,gray],[-11,19],[-8,21],[-8,38],[-11,41],[-11,47],
    [-8,49],[-5,48,ink],[-3,42],[3,42],[5,48],[8,49,gray],
    [11,47],[11,41],[8,38],[8,21],[11,19],[11,0]
  ],40)
  const belt=mesh(pulley,'V groove',new T.TorusGeometry(pulleyRadius,.0044,8,40),wire)
  belt.rotation.y=Math.PI/2
  turn(pulley,'Axle',metal,[
    [-22,0,satin],[-22,8],[-19,9],[-19,14,gray],[19,14],[19,9,satin],[22,8],[22,0]
  ],20)
  const box=(parent,name,material,x,y,z,w,h,d)=>{
    const m=mesh(parent,name,new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z)
  }
  for(const s of [-1,1]){
    box(pulley,'Fork',steelDark,s*.0145,0,.04,.006,.026,.082)
    box(pulley,'Rail inset',steelDark,s*.035,0,.108,.003,.248,.02)
  }
  box(pulley,'Slide block',black,0,0,.105,.08,.085,.091)
  box(pulley,'Vertical rail',black,0,0,.108,.068,.25,.07)
  box(guide,'Return guide',black,0,.095,.068,.03,.032,.06)
  mesh(guide,'Return strand',new T.CylinderGeometry(.0044,.0044,.095,10),wire).position.set(0,.0475,pulleyRadius)

  const axis=V(),slope=V(),dir=V(),a=V(),b=V(),c=V()
  let previous=''
  function update({center,grip,type,kg=20,anchor,ropeSide}){
    const flexible=type==='rope',pulled=flexible||type==='cableBar'
    if(previous!==type){
      // Only attach pickable pieces for the current implement.
      handle.clear()
      if(flexible)handle.add(rope)
      else if(pulled){cross.add(straight);handle.add(cross)}
      else if(type==='rail')handle.add(straight)
      else handle.add(straight,free)
      previous=type
    }
    fixed.visible=!!(pulled&&anchor)
    if(!fixed.visible&&flexible)return
    if(pulled&&anchor){
      const {forcePoint,force,end,mid,sign}=barForce(center,type,anchor)
      pulley.position.set(0,anchor.y,anchor.z)
      guide.rotation.z=sign>0?0:Math.PI
      clip.position.copy(forcePoint)
      clip.quaternion.setFromUnitVectors(X,force)
      clip.scale.x=Math.min(1,end.distanceTo(forcePoint)/.041)
      cable(forcePoint,end)
      if(flexible){
        eye.position.copy(forcePoint)
        // Keep the exit at the selected end of the fist when the pulley
        // moves across shoulder height. +X is the little-finger end.
        const exit=ropeSide===1||ropeSide===-1?ropeSide:sign
        axis.copy(X).applyQuaternion(grip).normalize().multiplyScalar(exit)
        for(let i=0;i<2;i++){
          const {stopper,tube}=tails[i],p=tube.points
          dir.copy(axis)
          if(i)dir.x*=-1
          a.set(i?-center.x:center.x,center.y,center.z)
          stopper.position.copy(a)
          stopper.quaternion.setFromUnitVectors(X,b.copy(dir).negate())
          p[0].copy(a).addScaledVector(dir,-.058)
          p[1].copy(a).addScaledVector(dir,.047)
          b.copy(p[1]).addScaledVector(dir,.055)
          c.lerpVectors(b,forcePoint,.52)
          for(let j=1;j<=16;j++){
            const f=j/16,u=1-f
            p[j+1].copy(p[1]).multiplyScalar(u*u*u).addScaledVector(b,3*u*u*f)
              .addScaledVector(c,3*u*f*f).addScaledVector(forcePoint,f*f*f)
          }
          tube.refresh()
        }
        return
      }
      for(const cap of caps)cap.position.copy(mid)
      hinge.position.copy(mid)
      stem(mid,forcePoint)
    }
    // Right and left grip axes are reflections through the sagittal plane.
    axis.copy(X)
    if(type==='ez')axis.applyQuaternion(grip).normalize()
    if(axis.x<0)axis.negate()
    if(axis.x<.80)axis.copy(X)
    slope.set(0,axis.y/axis.x,axis.z/axis.x)
    const half=clamp(Math.abs(center.x),.112,.445)
    const width=.060,blend=Math.min(.026,.51-half-width)
    const rise=width+blend/2,inner=half-width-blend
    const scale=clamp(.76+Math.sqrt(Math.max(0,kg))*.089,.79,1.76)
    for(let i=0;i<2;i++){
      const s=i?1:-1
      const set=(k,x,h)=>shaft.points[20+s*k].set(s*x,center.y,center.z).addScaledVector(slope,h)
      // Rounded transitions isolate the flat grip zones from the bends.
      for(let j=0;j<=9;j++){
        const t=j/9
        set(j,inner*t,rise*t*t*(3-2*t))
      }
      for(let j=1;j<=4;j++){
        const t=j/4
        set(9+j,inner+blend*t,rise-blend*.5*t*t)
        set(14+j,half+width+blend*t,-width-blend*(t-.5*t*t))
      }
      set(14,half+width,-width)
      set(19,(half+width+blend+.516)/2,-rise)
      set(20,.516,-rise)
      sleeves[i].position.copy(shaft.points[i?40:0])
      plates[i].scale.set(1,scale,scale)
      grips[i].position.set(s*half,center.y,center.z)
      dir.copy(axis)
      if(i)dir.x*=-1
      grips[i].quaternion.setFromUnitVectors(X,dir)
    }
    shaft.refresh()
  }
  return {group,handle,update}
}
