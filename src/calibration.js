import {dimensions,measure,pinNames,scaled,validateSize} from './anthropometry.js'
const key='kinelab.lengths.v1', keys=Object.keys(dimensions)
const pick=p=>Object.fromEntries(keys.map(k=>[k,p[k]]))
export function loadSize(){
 try{const p=JSON.parse(localStorage.getItem(key));if(!validateSize(p))return pick(p)}catch{}
 return null
}
function figure(p,accent){
 const y=222-p.height*1.14,a=222-.049*p.height,h=a-p.shin*1.14,b=h-p.thigh*1.14,s=b-p.trunk*1.14
 const l=s+p.upper*1.07,w=l+p.fore*1.1
 const half=sign=>`<g transform="scale(${sign} 1)"><path d="M0 ${s} H27 L${27+p.upper*.39} ${l} l${p.fore*.30} ${w-l} M0 ${b} H16 L18 ${h} 20 ${a} 26 222" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>${[[27,s],[27+p.upper*.39,l],[27+p.upper*.39+p.fore*.30,w],[16,b],[18,h],[20,a]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#14171c" stroke-width="2"/>`).join('')}</g>`
 return `<g stroke="${accent}"><ellipse cx="0" cy="${y+13}" rx="10" ry="13" fill="${accent}" opacity=".7"/><path d="M0 ${y+24} V${b}" stroke-width="4"/><path d="M-27 ${s} H27 L16 ${b} H-16Z" fill="${accent}" opacity=".13"/>${half(-1)+half(1)}</g>`
}
export function openCalibration(current,apply,compare){
 const el=id=>document.getElementById(id),modal=el('dialog'),root=el('dialogBody')
 el('dialogTitle').textContent='我的模型'
 root.innerHTML=`<div class="personal">
 <div class="calGrid">
 <div><div class="calBar"><b>用照片或视频标记</b><button id="browse">选择本机文件</button></div>
 <input hidden id="localFile" type="file" accept="image/jpeg,image/png,image/webp,image/heic,video/mp4,video/webm,video/quicktime">
 <div id="calStage"><div id="silhouettes"></div><div id="mediaLayer" hidden><svg id="markers" aria-label="按提示依次标记八个位置"></svg></div></div>
 <div id="frameBar" hidden>选择画面 <input type="range" id="frame" min="0" step=".01" value="0" aria-label="视频定格位置"> <output id="seconds"></output></div>
 <div class="calBar"><span id="nextPin" role="status"></span><button id="undoPin" hidden>撤回</button><button id="clearImage" hidden>移除文件</button></div>
 <div class="calHint">正面全身站直，镜头水平，包含头顶与脚底。双臂自然下垂、稍离躯干，标记同一侧。穿合身衣物即可，可遮住脸。避开广角、屈肘和身体转动。</div></div>
 <div><div class="calBar"><b>身体尺寸 · cm</b><button id="estimate">按身高估算</button></div>
 <div class="calFields">${keys.map(k=>`<label>${dimensions[k]}<input id="size-${k}" inputmode="decimal" type="number" step="0.1" min="0" max="210"><small id="src-${k}"></small></label>`).join('')}</div>
 <div class="calHint">先填身高，再估算、标点或直接输入。上臂量肩到肘，前臂量肘到腕。其余三项量站立时两点的垂直高差。体重另在相应动作里调节。</div>
 <div id="previewMoment" role="status"></div>
 <label class="remember"><input type="checkbox" id="remember">在此浏览器记住这 6 个数值</label>
 <div class="calBar calEnd"><button id="resetSize">恢复标准并清除</button><button class="solid" id="useSize">应用到全部动作</button></div>
 </div></div>
 <div class="calFooter"><b>仅在本机处理</b>　关闭窗口即释放影像，分享链接不含个人尺寸。二维标点会受透视影响，请用卷尺复核。仅调整成人模板的肢段比例，左右对称，肩宽、肌肉附着和动作轨迹仍用通用假设。无法据此测量发力或判断姿势是否正确。</div></div>`
 const layer=el('mediaLayer'),svg=el('markers'),frame=el('frame'),input=el('localFile'),next=el('nextPin'),height=el('size-height')
 let pins=[],media,url,width=0,H=0,drag=-1,msg=''
 const value=()=>Object.fromEntries(keys.map(k=>[k,el('size-'+k).value===''?NaN:Number(el('size-'+k).value)]))
 const set=(p,src)=>{for(const k of keys){
  if(k==='height'&&src!=='初始值'&&src!=='已应用')continue
  el('size-'+k).value=p[k];el('src-'+k).textContent=src
 }}
 set(current||scaled(170),current?'已应用':'初始值')
 el('remember').checked=!!loadSize()
 function update(){
  const p=value(),err=validateSize(p),incomplete=media&&pins.length<8
  el('useSize').disabled=!!(err||incomplete||msg)
  el('previewMoment').textContent=msg||err||(incomplete?'完整标记后可核对尺寸。只用手填时，请移除文件。':compare(p))
  if(!media&&!err)el('silhouettes').innerHTML=`<svg viewBox="0 -32 298 290" role="img" aria-label="标准模型和当前尺寸的比例对照"><path d="M8 223H290 M149 -18V247" stroke="#343942"/><g transform="translate(77)">${figure(scaled(170),'#8897a9')}</g><g transform="translate(221)">${figure(p,'#ff874c')}</g><g text-anchor="middle" font-size="12"><text x="77" y="246" fill="#afb7c5">标准 · 170 cm</text><text x="221" y="246" fill="#ffa674">当前 · ${p.height} cm</text></g></svg>`
 }
 function mark(){
  next.textContent=media?(pins.length===8?'已标完 · 可拖动修正':(pins.length+1)+'/8　请点选'+pinNames[pins.length]):'没有照片也能手填尺寸'
  el('undoPin').hidden=!pins.length
  const r=Math.min(width/25,H/36)
  svg.innerHTML=[[2,3],[3,4],[2,5],[5,6],[6,7]].filter(([,i])=>pins[i]).map(([i,j])=>`<line x1="${pins[i][0]}" y1="${pins[i][1]}" x2="${pins[j][0]}" y2="${pins[j][1]}" stroke="#ffc39a" stroke-width="${r*.28}"/>`).join('')+pins.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${r*.75}" stroke="white" stroke-width="${r*.14}" fill="#ed5622"/><text text-anchor="middle" x="${x>width*.5?x-r*1.8:x+r*1.8}" y="${Math.max(r,Math.min(H-r*.2,y+r*.42))}" font-size="${r*1.3}" fill="white" stroke="#15171a" stroke-width="${r*.3}" paint-order="stroke">${pinNames[i]}</text>`).join('')
  msg=''
  if(pins.length===8){
   const m=measure(pins,+height.value)
   msg=m.error
   if(m.size&&!msg){set(m.size,'标点估算')}
  }
  update()
 }
 function remove(){
  if(media){media.onloadeddata=media.onloadedmetadata=media.onerror=media.onload=media.onseeked=null;media.pause?.();media.removeAttribute('src');media.load?.();media.remove();URL.revokeObjectURL(url)}
  media=null;input.value='';pins=[];drag=-1
  layer.hidden=el('clearImage').hidden=el('frameBar').hidden=true
  el('silhouettes').hidden=false
 }
 el('browse').onclick=()=>input.click()
 el('clearImage').onclick=()=>{remove();mark()}
 el('undoPin').onclick=()=>{pins.pop();mark()}
 input.onchange=()=>{
  const file=input.files[0];if(!file)return
  remove()
  const video=file.type.startsWith('video/')||/\.(mov|mp4|webm)$/i.test(file.name)
  const fail=()=>{remove();mark();next.textContent='读取失败，请换用 JPG、PNG 或 MP4。'}
  if(!video&&!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type))return fail()
  const node=media=document.createElement(video?'video':'img')
  next.textContent='正在本机读取…';el('useSize').disabled=true;el('clearImage').hidden=false
  node.onerror=fail
  function ready(){
   width=video?node.videoWidth:node.naturalWidth;H=video?node.videoHeight:node.naturalHeight
   if(!width||!H)return fail()
   el('silhouettes').hidden=true;layer.hidden=false
   layer.style.aspectRatio=width+'/'+H
   layer.style.width='min(100%, '+(420*width/H)+'px)'
   svg.setAttribute('viewBox','0 0 '+width+' '+H)
   if(video&&Number.isFinite(node.duration)){
    el('frameBar').hidden=false;frame.max=Math.max(0,node.duration-.01);frame.value=0
    el('seconds').textContent='0.00 s'
   }
   mark()
  }
  if(video){
   node.muted=true;node.playsInline=true;node.preload='auto';node.onloadeddata=ready
   node.onseeked=()=>{svg.style.pointerEvents='';el('seconds').textContent=node.currentTime.toFixed(2)+' s';mark()}
  }else node.onload=ready
  layer.insertBefore(node,svg);url=URL.createObjectURL(file);node.src=url;svg.style.pointerEvents=''
 }
 frame.oninput=()=>{
  pins=[];drag=-1;svg.style.pointerEvents='none';mark()
  media.currentTime=+frame.value;el('seconds').textContent=(+frame.value).toFixed(2)+' s'
 }
 const pt=e=>{const rect=svg.getBoundingClientRect();return [Math.min(width,Math.max(0,(e.clientX-rect.left)*width/rect.width)),Math.min(H,Math.max(0,(e.clientY-rect.top)*H/rect.height))]}
 svg.onpointerdown=e=>{
  if(!media||drag!==-1||e.isPrimary===false)return
  const [x,y]=pt(e)
  let d=14*width/svg.getBoundingClientRect().width
  pins.forEach(([u,v],i)=>{const r=Math.hypot(u-x,v-y);if(r<d){drag=i;d=r}})
  if(drag===-1){if(pins.length===8)return;drag=pins.length}
  svg.setPointerCapture(e.pointerId);pins[drag]=[x,y];mark()
 }
 svg.onpointermove=e=>{if(drag!==-1&&svg.hasPointerCapture(e.pointerId)){pins[drag]=pt(e);mark()}}
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=()=>{drag=-1}
 for(const k of keys)el('size-'+k).oninput=()=>{
  el('src-'+k).textContent='手填'
  if(k==='height'&&pins.length===8)mark()
  else if(k==='height'&&!current&&keys.slice(1).every(id=>['初始值','按身高'].includes(el('src-'+id).textContent))&&+height.value>=140&&+height.value<=210){set(scaled(+height.value),'按身高');update()}
  else update()
 }
 el('estimate').onclick=()=>{if(+height.value<140||+height.value>210)return update();remove();set(scaled(+height.value),'按身高');mark()}
 function finish(p){
  let note=''
  try{if(p&&el('remember').checked)localStorage.setItem(key,JSON.stringify(pick(p)));else localStorage.removeItem(key)}catch{note='浏览器限制了本机存储，请检查网站数据'}
  modal.close()
  apply(p,note)
 }
 el('useSize').onclick=()=>{if(!el('useSize').disabled&&!validateSize(value()))finish(value())}
 el('resetSize').onclick=()=>finish(null)
 modal.addEventListener('close',()=>{remove();if(root.querySelector('.personal'))root.replaceChildren()},{once:true})
 mark();modal.showModal();modal.scrollTop=0
}
