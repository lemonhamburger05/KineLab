// Atlas reference in metres. Vertical joint spacings and arm lengths have
// distinct meanings. Never infer shoulder breadth or muscle volume from height.
import {Vector3} from 'three'
const vec=(...v)=>new Vector3(...v)
const s0=vec(-.16687,1.38217,-.02608),e0=vec(-.240,1.099,-.003),w0=vec(-.269,.856,-.004)
const upper=e0.clone().sub(s0),fore=w0.clone().sub(e0)
export const S=s0.clone(),E=e0.clone(),W=w0.clone(),hinge=vec(0,.86,-.005),knee=vec(0,.445,-.018),ankle=vec(0,.073,-.042),forefoot=vec(0,.016,.065)
export const baseSize={height:170,upper:upper.length()*100,fore:fore.length()*100,trunk:52.217,thigh:41.5,shin:37.2}
export const dimensions={height:'身高',upper:'上臂',fore:'前臂',trunk:'肩髋高差',thigh:'髋膝高差',shin:'膝踝高差'}
export const proportions={upper:1,fore:1,trunk:1,thigh:1,shin:1,scale:1,head:1,revision:0}
export const scaled=h=>Object.fromEntries(Object.entries(baseSize).map(([k,v])=>[k,Math.round(v*h/17)/10]))
export function validateSize(p){
 if(!p||!Object.keys(baseSize).every(k=>Number.isFinite(p[k])))return '请填写全部长度。'
 if(p.height<140||p.height>210)return '当前成人模板支持 140–210 cm 的身高。'
 const expected=scaled(p.height)
 for(const k of Object.keys(baseSize)){
  const f=p[k]/expected[k]
  if(f<.74||f>1.28)return dimensions[k]+'超出模板适配范围，请核对标记或实测值。建议核对 '+(expected[k]*.74).toFixed(1)+'–'+(expected[k]*1.28).toFixed(1)+' cm 的建模范围。'
 }
 const head=1-(p.trunk+p.thigh+p.shin)/p.height-.073/1.70
 if(head<.145||head>.245)return '肩部高度与身高不匹配，请核对头顶、脚底和下肢各点。'
 return ''
}
export function installSize(p){
 const err=validateSize(p||baseSize)
 if(err)throw Error(err)
 const m=p||baseSize,r=proportions
 for(const k of ['upper','fore','trunk','thigh','shin'])r[k]=m[k]/baseSize[k]
 r.scale=m.height/170
 ankle.y=.073*r.scale
 knee.y=ankle.y+m.shin/100
 hinge.y=knee.y+m.thigh/100
 S.y=hinge.y+m.trunk/100
 E.copy(S).addScaledVector(upper,r.upper)
 W.copy(E).addScaledVector(fore,r.fore)
 r.head=(m.height/100-S.y)/(1.70-s0.y)
 r.revision++
}
export const bodyY=y=>y<.073?y*proportions.scale:y<.445?ankle.y+(y-.073)*proportions.shin:
 y<.860?knee.y+(y-.445)*proportions.thigh:y<1.38217?hinge.y+(y-.86)*proportions.trunk:S.y+(y-1.38217)*proportions.head
export const clavicle=()=>vec(-.01715,bodyY(1.40051),.03867)
const armParts=new Set('bic brach brad tri forearm radial ulnar upperbone armbone'.split(' '))
const blend=x=>Math.max(0,Math.min(1,x))
export function remap(v,key){
 const y=v.y,r=proportions
 if(armParts.has(key)){
  const a=blend((s0.y-y)/(s0.y-e0.y)),b=blend((e0.y-y)/(e0.y-w0.y))
  v.y+=S.y-s0.y
  return v.addScaledVector(upper,(r.upper-1)*a).addScaledVector(fore,(r.fore-1)*b)
 }
 v.y=bodyY(y)
 if(key.startsWith('delt')||key==='coraco'){
  const f=blend((s0.y-y)/.112)
  v.y+=(S.y+(y-s0.y)*r.upper-v.y)*f
 }
 return v
}
export const pinNames=['头顶','脚底','肩','肘','腕','髋','膝','踝']
export function measure(pixels,height){
 if(pixels.length!==8||!pixels.every(x=>x&&x.every(Number.isFinite)))return {error:'请完成 8 个标记。'}
 const span=pixels[1][1]-pixels[0][1],factor=height/span
 if(span<80)return {error:'请从头顶到脚底标出完整站姿，避免使用过小的图片。'}
 const size={height}
 for(const [key,a,b] of [['trunk',2,5],['thigh',5,6],['shin',6,7],['upper',2,3],['fore',3,4]]){
  const dx=pixels[b][0]-pixels[a][0],dy=pixels[b][1]-pixels[a][1]
  if(dy<=0)return {error:'请选择自然站立、手臂下垂的画面，核对'+pinNames[a]+'与'+pinNames[b]+'。'}
  size[key]=Math.round((a===2&&b===3||a===3?Math.hypot(dx,dy):dy)*factor*10)/10
 }
 const sole=(pixels[1][1]-pixels[7][1])/span
 if(sole<.012||sole>.09||pixels[2][1]<pixels[0][1]||Math.abs(pixels[5][0]-pixels[2][0])>.13*span)
  return {error:'请核对踝与脚底位置，并保持身体直立。'}
 return {size,error:validateSize(size)}
}
