import {clavicle} from './anthropometry.js'
import {deepTargets} from './details.js'
import * as T from 'three'
import {S,E,W,rad,clamp,anatomy} from './motion'
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const shoulderKeys=['deltFront','deltSide','deltBack','supra','pec','pecTop','trap','lat','coraco','subscap','cuff','teresMinor','teresMajor']
const elbowKeys=['bic','tri','brach','brad','forearm','ulnar','radial']
export const mirrored=[...shoulderKeys,...elbowKeys,'upperbone','armbone','clavbone','scapbone']
const targets={
 radial:[-.277,1.013,-.012],ulnar:[-.23,1.01,-.021],pec:[-.095,1.295,.085],
 bic:[-.241,1.213,.031],brach:[-.263,1.169,.003],tri:[-.231,1.227,-.061],brad:[-.285,1.02,.006],
 deltFront:[-.209,1.372,.031],deltSide:[-.251,1.357,-.026],deltBack:[-.208,1.35,-.09],
 ...deepTargets,lat:[-.104,1.181,-.091],trap:[-.071,1.416,-.061],pecTop:[-.099,1.371,.044]
}
function rigPart(key,obj){
 const g=obj.geometry, v=g.attributes.position, src=v.array.slice()
 g.setAttribute('rest',new T.BufferAttribute(src,3));obj.frustumCulled=false
 const arm=key==='radial'||key==='ulnar'||key==='forearm'||key==='brad',bic=key==='bic',brach=key==='brach',tri=key==='tri'
 const upper=elbowKeys.includes(key),deltoid=key.startsWith('delt')
 const marker=targets[key]&&v3(...targets[key]),res=v3(),point=v3(),v0=v3(),attach=v3(),avg=v3()
 let weight=0
 const a=new Float32Array(v.count),b=a.slice(),c=a.slice(),w=a.slice(),k=a.slice(),origin=a.slice()
 for(let i=0;i<v.count;i++){
  point.fromArray(g.userData.template||src,i*3)
  const {x,y,z}=point
  if(upper){
   a[i]=smooth(arm?(1.161-y)/.087:tri?(1.124-y)/.052:(1.126-y)/.062)
   b[i]=Math.exp(-(((y-(brach?1.181:1.215))/(brach?.069:.079))**2))
   c[i]=smooth((1.264-y)/.13)*smooth((y-1.065)/.044)
   origin[i]=smooth((1.393-y)/.107)
  }else if(deltoid){
   origin[i]=smooth((1.455-y)/.183)*smooth((-x-.132)/.076)
   b[i]=smooth((-x-.13)/.078)*smooth((1.426-y)/.043)*(1-smooth((1.34-y)/.083))
  }else if(key==='pec'||key==='pecTop'||key==='lat'){
   origin[i]=smooth((-x-.112)/.09)*smooth((y-1.212)/.09)
   b[i]=smooth((-x-.015)/.115)*smooth((y-1.21)/.11)
  }else if(key==='trap'){
   origin[i]=smooth((-x-.021)/.119)*smooth((1.556-y)/.135)
  }else if(key==='coraco')origin[i]=smooth((1.39-y)/.107)
  else origin[i]=smooth((-x-.133)/.065)
  if(marker){w[i]=Math.exp(-point.distanceToSquared(marker)/.00038);weight+=w[i]}
  k[i]=smooth((1.077-y)/.204)
 }
 return function move(p,ex,scap){
  const {flexion,elevation}=p, strength=(1-Math.cos(flexion*rad))*.56
  const spin=p.twist?(ex.settings.twist??90)*rad:0
  const offset=p.root.clone().sub(S)
  const shoulderFactor=clamp(elevation/90,0,1)
  const q=new T.Quaternion(),avgD=v3(),diffD=v3()
  avg.set(0,0,0)
  for(let j=0,i=0;j<v.count;j++,i+=3){
   const x=src[i],y=src[i+1],z=src[i+2],m=a[j],u=origin[j]
   v0.set(x,y,z)
   if(upper){
    point.copy(v0)
    if(m>0){
     if(spin&&k[j]>0){
      const h=clamp((E.y-y)/(E.y-W.y),0,1), cx=E.x+(W.x-E.x)*h,cz=E.z+(W.z-E.z)*h
      const sn=Math.sin(k[j]*spin),cs=Math.cos(k[j]*spin)
      point.x=cx+cs*(x-cx)+sn*(z-cz)
      point.z=cz+cs*(z-cz)-sn*(x-cx)
     }
     point.sub(E).applyQuaternion(p.fore).add(E).lerp(v0,1-m)
    }
    const s=strength*b[j]
    if(bic||brach){
     const d=brach?.6:1
     point.y+=strength*c[j]*.024*d
     point.z+=s*(.012+.25*(z-E.z-.013))*d+strength*c[j]*.008
     point.x+=s*(.19*(x+.235)-.003)*d
    }else if(tri){point.z-=s*.003;point.y-=s*.005}
    else if(key==='brad')point.x-=strength*Math.max(0,1-Math.abs(y-E.y+.042)*10)*.007
    {
     point.sub(S).applyQuaternion(u===1?p.upper:q.identity().slerp(p.upper,u)).add(p.root)
    }
   }else {
    if(deltoid||key==='coraco'){
     point.copy(v0).sub(S).applyQuaternion(q.identity().slerp(p.upper,u)).add(p.root)
     if(deltoid){
      const puff=b[j]*shoulderFactor
      if(['press','yRaise','highRotation','latPull'].includes(ex.id)){
       // Carry the deltoid origin with the scapula as the humerus elevates.
       const along=clamp((S.y+.041-y)/.153,0,1)
       const end=smooth(along)
       const skin=attach.copy(v0).sub(S).applyQuaternion(scap).add(p.root)
       const start=avgD.set(-.227,S.y-.113,-.026).sub(S)
       const diff=diffD.copy(start).applyQuaternion(p.upper).sub(start.applyQuaternion(scap))
       skin.addScaledVector(diff,end*(.75+.25*end))
       const lift=smooth((elevation-40)/88)
       skin.z+=puff*(.018+.038*smooth((z+.055)/.06))+.058*lift*end
       skin.y-=.014*puff*lift
       skin.x-=.024*lift*puff*smooth((-x-.167)/.073)
       point.lerp(skin,.50+lift*.31)
      }else{
      point.x-=puff*(ex.lateral?.013:.004)
      const top=ex.lateral?smooth((-x-.202)/.049):smooth((z+.011)/.043)
      point.y+=puff*(.012+.013*top)
      if(ex.lateral&&key==="deltSide")point.z+=puff*(z+.023)*.45
      if(!ex.lateral)point.z+=puff*(.011+.004*top)
      }
     }
    }else if(key==='trap'){
     point.copy(v0).sub(S).applyQuaternion(scap).add(p.root).lerp(v0,1-u)
    }else if(key==='pec'||key==='pecTop'||key==='lat'){
     point.copy(v0).sub(S).applyQuaternion(q.identity().slerp(p.upper,u)).add(S).addScaledVector(offset,u)
     point.y+=b[j]*(1-u)*shoulderFactor*.009
    }else{
     attach.copy(v0).sub(S).applyQuaternion(p.upper).add(p.root)
     point.copy(v0).sub(S).applyQuaternion(scap).add(p.root).lerp(attach,u)
    }
   }
   if((key==='radial'||key==='ulnar')&&ex.settings.bias){
    const load=(key==='radial'?1:-1)*ex.settings.bias
    const puff=Math.max(0,load)*.00095*(1-k[j])*(key==='radial'?-1:1)
    point.addScaledVector(attach.set(1,0,0).applyQuaternion(p.fore).applyQuaternion(p.upper),puff)
   }
   if(marker)avg.addScaledVector(point,w[j])
   point.toArray(v.array,i)
  }
  if(weight)res.copy(avg).multiplyScalar(1/weight)
  v.needsUpdate=true;g.computeVertexNormals();g.boundingSphere=null
  return res
 }
}
export function bindRig(parts){
 const jobs=[...shoulderKeys,...elbowKeys].map(k=>[k,rigPart(k,parts[k])])
 const marks={}
 function bone(body,source,dest,q){
  body.quaternion.copy(q)
  body.position.copy(dest).sub(v3().copy(source).applyQuaternion(q))
 }
 return (p,ex)=>{
  const {scap,collar}=p
  const clavOrigin=clavicle()
  bone(parts.clavbone,clavOrigin,clavOrigin,collar)
  bone(parts.scapbone,S,p.root,scap)
  bone(parts.upperbone,S,p.root,p.upper)
  bone(parts.armbone,E,p.elbow,p.upper.clone().multiply(p.fore))
  for(const [k,job] of jobs){
   const pos=job(p,ex,scap)
   if(k in anatomy)marks[k]=pos
  }
  return marks
 }
}
