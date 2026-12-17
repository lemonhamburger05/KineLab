import {showResearch} from './research.js'
import {deviationExample,attachments,experiment,evidence,lengthCue} from './study.js'
import {createScene,clamp} from './scene'
import {BookOpen,Lightbulb,LayoutGrid, Link2, Activity, ArrowDown, ArrowUp, BicepsFlexed, Bone, Box, Check, ChevronDown, CircleHelp, Download, Dumbbell, FoldHorizontal, Info, Maximize, Minimize, Minus, Mouse, Pause, Play, Plus, Repeat, RotateCcw, Scan, ScanLine, SkipBack, SlidersHorizontal, UnfoldHorizontal, X} from 'lucide'
import bic from './thumbs/0.png'
import brach from './thumbs/1.png'
import brad from './thumbs/2.png'
import tri from './thumbs/3.png'
const icons={BookOpen,Lightbulb,LayoutGrid,Link2,Activity,ArrowDown,ArrowUp,BicepsFlexed,Bone,Box,Check,ChevronDown,CircleHelp,Download,Dumbbell,FoldHorizontal,Info,Maximize,Minimize,Minus,Mouse,Pause,Play,Plus,Repeat,RotateCcw,Scan,ScanLine,SkipBack,SlidersHorizontal,UnfoldHorizontal,X}
function icon(key){
 return '<svg class="icon" width="24" height="24" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true">'+icons[key].map(([tag,atts])=>'<'+tag+' '+Object.entries(atts).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
}
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const el=id=>document.getElementById(id)
const click=(id,fn)=>el(id).addEventListener('click',fn)
const pressed=(node,on)=>node.setAttribute('aria-pressed',String(!!on))
const display=(node,on)=>node.style.display=on?'':'none'
const setText=(id,t)=>{if(el(id).textContent!==String(t))el(id).textContent=t}
import {actions,anatomy,colors,angleAt as getAngle,timeAt as getTime,resolve,moment as getMoment,phaseAt,contraction} from './motion'
import deltFront from './thumbs/deltFront.png'
import deltSide from './thumbs/deltSide.png'
import deltBack from './thumbs/deltBack.png'
import trap from './thumbs/trap.png'
import pec from './thumbs/pec.png'
import pecTop from './thumbs/pec.png'
import supra from './thumbs/supra.png'
import lat from './thumbs/lat.png'

const memory=new Map()
let ex,chosen=[],scaleMax=30
const angleAt=t=>getAngle(ex,t)
const moment=(a,m)=>getMoment(ex,a,m)
const scale=()=>scaleMax
const phaseTitle=p=>p===1?'静止停留':ex.phases[p]+'阶段'
const curlNotes={
 bic:['肱二头肌收缩变短，带动前臂向上抬起哑铃。','肱二头肌持续发力，长度基本不变，维持前臂位置。','肱二头肌在受力时逐渐变长，控制哑铃缓慢下降。'],
 brach:['肱肌在肱二头肌深层，收缩变短，帮助屈肘。','肱肌与其他屈肘肌一起发力，保持肘部角度。','肱肌受力伸长，帮助控制肘关节伸直的速度。'],
 brad:['肱桡肌沿前臂拇指侧收缩，协助抬起哑铃。','肱桡肌参与稳定肘关节，肌肉长度基本不变。','肱桡肌随肘部伸展而变长，协助控制下放速度。'],
 tri:['屈肘时，上臂后侧的肱三头肌随动作被拉长。','肱三头肌长度基本不变，可能与屈肘肌共同稳定关节。','肘部伸展时肱三头肌变短，主要由屈肘肌控制下放。']
}
const guidance=`<table><tr><td>旋转与缩放</td><td>拖动旋转，滚轮或双指捏合缩放。右键拖动或双指平移。</td></tr>
<tr><td>分段对比</td><td>点取样值定位去程、停留与回程。点「对照实验」只改变一项，左右拖动均可同步旋转，右侧模型还可拖动器械。两侧独立构图，不能按像素测量距离。</td></tr>
<tr><td>感受不同</td><td>选择实际遇到的情况，查看观察方法和复试建议。部分动作能播放代偿示例，退出后恢复个人设置。</td></tr>
<tr><td>切换动作</td><td>点击标题或「动作库」。切换回来会保留肌肉、重量和姿势设置。</td></tr>
<tr><td>动作调节</td><td>选择器械、握距、前臂、肩胛和躯干设置。点「参考姿势」和「我的设置」在同一进度对比，保持器械、训练侧和重量一致。</td></tr>
<tr><td>俯身对比</td><td>在动作库筛选「俯身」，点标题下方的俯身角度。青色弧线显示躯干与竖直线的夹角。点击不同预设，比较同一进度下的肌肉提示和关节外力矩。</td></tr>
<tr><td>轨迹避让</td><td>部分设置会让器械贴近身体。此时模型会调整手臂路径，握点和力矩同步更新。独立把手还会在保持高度的前提下改变握把朝向或滑轮的水平位置。提示仅描述模型的几何调整，不代表现实中该姿势适合你。</td></tr>
<tr><td>发力提示</td><td>模型亮度和标注格数表示相对发力示意。打开「动作要领」了解练习感受和常见代偿。可在显示设置中关闭动态高亮。</td></tr>
<tr><td>调整姿势</td><td>沿运动轨迹拖动器械或手腕。也可拖动时间轴或力矩曲线，逐帧比较用力和还原阶段。</td></tr>
<tr><td>观察肌肉</td><td>点按模型上的目标肌肉或「肌肉观察」中的卡片，可同时选择多块，再次点击取消。每块肌肉有同色标注与阶段说明。切换「骨骼」可查看附着位置，「仅看所选」保留所选肌肉、局部骨骼和器械。</td></tr>
<tr><td>查看深层</td><td>打开「细分肌群」，点选目标肌肉，再点「单独聚焦」查看它与骨骼的相对位置。肩袖和部分深层肌肉保留透视轮廓。右上角可开关肌肉标注、角度和阻力方向。</td></tr>
<tr><td>快捷键</td><td>空格播放或暂停，左右键逐步调整，R 恢复视角，+ / − 缩放。</td></tr></table>
<p style="margin-top:14px">向心指肌肉发力缩短，离心指肌肉受力伸长，等长指发力时长度基本不变。拮抗肌仅标出长度变化。暂停时保留所在动作阶段的说明。</p>
<p>颜色用于区分不同结构。形变、收缩类型和外力矩均为教学示意，无法反映个人肌电或激活率。</p>
<button class="download" id="download">${icon('Download')}保存离线网页版</button>
<details><summary>模型来源与许可</summary><p>BodyParts3D - The Database Center for Life Science - <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/" target="_blank" rel="noreferrer">CC BY-SA 2.1 Japan</a> (<a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">原始资料</a>)</p>
<p><a href="https://github.com/Z-Anatomy" target="_blank" rel="noreferrer">Z-Anatomy - The libre 3D atlas of anatomy</a> · Gauthier Kervyn 等，CC BY-SA 4.0。对解剖模型做了筛选、简化、着色、形变与动作适配。改编的模型及其缩略图按 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> 共享。</p><p>渲染使用 Three.js，界面图标来自 Lucide，西文字体为 Inter。</p></details>`
function mechanics(){
 if(ex.leg){
  const p=resolve(ex,angleAt(t))
  const info={squat:'估算单侧膝外力矩。躯干、头与双臂按体重的 68% 估计，由两侧平分，另计单侧大腿约 10% 体重。',hinge:'估算单侧髋外力矩。躯干、头与双臂按体重的 68% 估计，由两侧平分，质心取髋上方沿躯干 '+(.30*proportions.trunk).toFixed(2)+' 米。',calf:'估算单侧踝外力矩。假设双脚均匀承重，地面支撑力竖直向上，作用点简化到前脚掌。'}
  return '<p>'+info[ex.pattern]+' '+(kg?'每侧另计一只哑铃的重量。':'本次为徒手练习。')+'将各外力乘以到关节的水平力臂后相加，取绝对值。</p><div class="formula">体重 '+ex.settings.mass+' kg · 每手 '+kg+' kg<br>等效力臂 '+p.arm.toFixed(3)+' m · '+p.loadMoment.toFixed(1)+' N·m</div><p>关节角度相对站姿。曲线是对称、缓慢运动的简化估计，未模拟惯性和足底压力变化，不能用于计算单块肌肉的力量或个人安全负重。</p>'
 }
 const p=resolve(ex,angleAt(t)),arm=p.arm
 return `<p>当前显示单侧<b>${ex.joint}关节</b>的外力矩大小。计算使用外力作用线到关节中心的垂直距离。${ex.hanging?'按身体近似静止、双手均分体重估算单杠向上的支撑力。忽略摆动和加速度。':ex.anchor?'假设滑轮传动比为 1∶1，张力沿绳索方向。':'重力竖直向下。'}</p>
 <div class="formula">${kg} kg ${ex.connected?'÷ 2 ':''}× 9.81 m/s² × ${arm.toFixed(3)} m<br>≈ ${moment(angleAt(t),kg).toFixed(1)} N·m</div>
 <p>${ex.hanging?'这里的重量指体重。':ex.connected?'共用器械的总外力假设由双手对称平分。绳把分叉的横向力未计入。':'独立器械按单侧标注重量。'}曲线覆盖一轮六秒的动作，浅色虚线代表相同器械和重量下的参考姿势。曲线重合时只显示一条线。</p>
 <p>角度根据模型关节位置近似计算。外力矩是合力矩的大小，未区分阻力与助力方向，未计入肢体自重、加速度及摩擦，无法直接推算某块肌肉的力量或激活率。</p>`
}
let activeUntil=0,settleTimer
function interacting(){activeUntil=performance.now()+155;clearTimeout(settleTimer);settleTimer=setTimeout(schedule,180)}
let scene,ready=false,t=1.66,kg=8,mode='muscle',playing=false,loop=true,speed=1,last=0,prevLabel='',request=0,toastT
const canvas=el('canvas'),timeline=$('.timeline'),scrub=el('scrub')
function drawCurve(){
 let d=''
 const samples=Array.from({length:181},(_,i)=>moment(angleAt(i/30),kg))
 const refs=Array.from({length:181},(_,i)=>getMoment(reference,angleAt(i/30),kg))
 const peak=Math.max(...samples,...refs)
 scaleMax=Math.max(5,Math.ceil(peak/5)*5)
 const m=scale();setText('scaleTop',m+' N·m')
 for(let j=0;j<=180;j++){
  const y=74-66*samples[j]/m
  d+=(j?'L':'M')+(j*300/180).toFixed(2)+' '+y.toFixed(2)
 }
 let ref=''
 if(samples.some((n,i)=>Math.abs(n-refs[i])>.02))ref=refs.map((v,i)=>(i?'L':'M')+(i*300/180).toFixed(2)+' '+(74-66*v/m).toFixed(2)).join('')
 path('referenceLine',ref)
 el('area').setAttribute('d',d+'L300 74H0Z');el('curve').setAttribute('d',d)
}
function toast(text){
 clearTimeout(toastT);setText('toast',text);el('toast').classList.add('show')
 toastT=setTimeout(()=>el('toast').classList.remove('show'),1900)
}
function position(id,x,y){const n=el(id);n.style.left=Math.round(x)+'px';n.style.top=Math.round(y)+'px'}
function path(id,d){el(id).setAttribute('d',d)}
const point=p=>p.x.toFixed(1)+' '+p.y.toFixed(1)
function overlay(pose){
 const lean=ex.leg?pose.lean:pose.demoSettings?.lean??ex.settings.lean
 const {hip,anchors,hand,origin=hand,joint,direction,lower,axis,W,H,side,front}=scene.points()
 const mobile=W<620,visible=p=>p.x>5&&p.x<W-5&&p.y>8&&p.y<H-18
 const columns=[[],[]]
 const ox=direction.x-origin.x,oy=direction.y-origin.y,length=Math.hypot(ox,oy)
 const dx=ox/(length||1),dy=oy/(length||1)
 const offset=ex.anchor||ex.leg?6:Math.min(63,length*.49)
 const distance=clamp(length,44,108)
 const end={x:origin.x+dx*distance,y:origin.y+dy*distance}
 const showG=el('forceOpt').checked&&visible(origin)&&length>7&&visible(end)&&end.y<H-34
 display(el('gravityTag'),showG);display(el('gGravity'),showG)
 const labels=[]
 if(showG){
  const from={x:origin.x+dx*offset,y:origin.y+dy*offset}
  const tip=(u,v)=>({x:end.x-dx*u+dy*v,y:end.y-dy*u-dx*v})
  path('gravity','M'+point(from)+'L'+point(tip(5,0)))
  path('arrow','M'+point(tip(8,4))+'L'+point(end)+'L'+point(tip(8,-4))+'Z')
  const p=ex.leg?{x:origin.x+38,y:origin.y+dy*10}:tip(10,end.x>W-46?-23:23)
  position('gravityTag',clamp(p.x,17,W-17),p.y)
  labels.push({x:p.x,y:p.y,r:18,h:14})
 }
 const showLean=!ex.station&&visible(hip)&&Math.abs(side)>.985&&Math.abs(scene.state.pitch)<5&&Math.round(Math.abs(lean))>0&&(el('angleOpt').checked||tuning&&panel==='torso')
 display(el('gLean'),showLean)
 if(showLean){
  const a=lean*Math.PI/180*(side<0?1:-1)
  const v=(r,theta)=>({x:hip.x+r*Math.sin(theta),y:hip.y-r*Math.cos(theta)})
  const r=clamp(H*.108,32,68)
  path('leanPlumb','M'+point(hip)+'L'+point(v(r+32,0)))
  path('leanLine','M'+point(hip)+'L'+point(v(r+32,a))+'M'+point(v(r,0))+'A'+r+' '+r+' 0 0 '+(a>0?1:0)+' '+point(v(r,a)))
  const label=v(r+16,a/2)
  el('leanText').setAttribute('x',label.x);el('leanText').setAttribute('y',label.y+4)
  setText('leanText',Math.round(Math.abs(lean))+'°')
  labels.push({...label,r:21,h:14})
 }
 const showA=el('angleOpt').checked&&visible(joint)
 const sideArc=!ex.station&&!ex.primaryAngle&&!['latPull','highFly'].includes(ex.id)&&!['reverseFly','cableFly','facePull','highRow','lowFly','cablePress','yRaise','scaption'].includes(ex.id)&&Math.abs(ex.lateral||ex.id==='press'?front:side)>.7&&Math.abs(scene.state.pitch)<27
 display(el('gAngle'),showA&&sideArc);display(el('angleTag'),showA)
 if(showA){
  const ang=p=>Math.atan2(p.y-joint.y,p.x-joint.x)
  const a=ang(lower),b=ang(axis),delta=Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const vec=(u,r)=>({x:joint.x+Math.cos(u)*r,y:joint.y+Math.sin(u)*r})
  const R=clamp(H*.082,24,72)
  const p=sideArc?vec(a+delta*.5,R+21):{x:joint.x+(joint.x>W/2?52:-52),y:joint.y}
  path('rays','M'+point(vec(a,R+16))+'L'+point(joint)+'L'+point(vec(b,R+16)))
  path('arc','M'+point(vec(a,R))+'A'+R+' '+R+' 0 0 '+(delta>0?1:0)+' '+point(vec(b,R)))
  position('angleTag',p.x,p.y)
  labels.push({x:p.x,y:p.y,r:22,h:14})
 }
 for(const anchor of anchors){
  const k=anchor.key
  const tag=el('tag-'+k),show=el('labelOpt').checked&&visible(anchor)
  display(tag,show);display(el('mark-'+k),show)
  if(!show)continue
  const right=anchors.length===1?anchor.x>W*.57:
   anchors.length===2&&Math.abs(anchors[0].x-anchors[1].x)>2?anchor.x>anchors[1-anchors.indexOf(anchor)].x:
   anchors.indexOf(anchor)%2===1
  columns[+right].push({k,anchor,r:tag.offsetWidth/2,h:tag.offsetHeight/2})
 }
 // Reserve space around the title, pose controls and other projected labels.
 for(const [i,col] of columns.entries()){
  const sign=i?1:-1
  col.sort((a,b)=>a.anchor.y-b.anchor.y)
  for(const [j,{k,anchor,r,h}] of col.entries()){
   const reach=mobile?W*.34:Math.min(W*.26,H*.37)
   const x=clamp(ex.both?(i?W*.81:W*.19):anchor.x+sign*reach,r+(mobile?9:16),W-r-(mobile?9:16))
   const top=mobile&&(tuning||expanded)?63:i?(mobile?78:97):(mobile?120:160),bottom=H-(mobile?56:75)
   const aim=anchor.y+(col.length>1?(j===0?-1:1):i&&anchor.y<H*.56?1:-1)*(mobile?46:67)
   let y=clamp(aim,top,bottom),score=Infinity
   for(let v=top;v<=bottom;v+=3){
    let cost=Math.abs(v-aim)
    for(const box of labels)if(Math.abs(x-box.x)<r+box.r+7&&Math.abs(v-box.y)<h+box.h+7)cost+=2000
    if(x-r<(mobile?52:76)&&v>(mobile?H*.6-85:H*.5-104)&&v<(mobile?H*.6+110:H*.5+135))cost+=500
    if(Math.abs(x-hand.x)<r+30&&Math.abs(v-hand.y)<h+46)cost+=130
    if(Math.abs(x-anchor.x)<r+21&&Math.abs(v-anchor.y)<h+23)cost+=150
    if(cost<score){y=v;score=cost}
   }
   labels.push({x,y,r,h})
   const edge=x-sign*(r-1)
   const bend=anchor.x+(edge-anchor.x)*.5
   path('line-'+k,'M'+point(anchor)+'L'+bend+' '+y+'L'+edge+' '+y)
   el('pin-'+k).setAttribute('transform','translate('+point(anchor)+')')
   position('tag-'+k,x,y)
  }
 }
}

function update(){
 if(!ready)return
 const phase=phaseAt(t),angle=angleAt(t),pose=resolve(ex,angle),torque=ex.leg?pose.loadMoment:pose.arm*kg*ex.split*9.81
 pose.assisted=assistedAt(ex,angle)
 const levels=demand(ex,pose,kg,phase)
 const degrees=ex.leg?pose.legAngle:ex.primaryAngle?angle:ex.joint==='肘'?pose.flexion:ex.joint==='腕'?pose.wristAngle:['cableFly','reverseFly'].includes(ex.id)?angle:ex.motion==='肩前屈'?pose.shoulderPitch:pose.elevation
 el('avoidance').hidden=pose.clearance<1.5&&!ex.rerouted
 if(!el('avoidance').hidden)setText('avoidance',pose.clearance>=1.5?'已调整轨迹避让身体':'绳索已避让手臂 · 高度不变')
 if(tuning)updateComparison(angle,phase,pose,levels)
 const heating=el('heatOpt').checked
 for(const key of liveKeys()){
  const v=levels[key]
  const n=el('signal-'+key)
  if(n){
   n.hidden=!heating
   const count=v<.22?1:v<.49?2:v<.76?3:4
   n.parentElement.style.setProperty('--heat',heating?v.toFixed(2):.25)
   n.dataset.level=count
   n.setAttribute('aria-label','模型估计'+['较轻','适中','较强','强'][count-1])
  }
  const meter=el('meter-'+key)
  if(meter){meter.style.width=v*100+'%';meter.hidden=!heating}
 }
 if(expanded)updateAtlas(levels,phase,heating)
 scene.heat(heating?levels:Object.fromEntries(liveKeys().map(k=>[k,.7])))
 const aided=pose.assisted&&phase!==1
 const label=ex.id+'-'+phase+'-'+aided
 if(prevLabel!==label){
  const glyph=phase===1?'Pause':(phase===0)!==!!ex.down?'ArrowUp':'ArrowDown'
  setText('phase',phaseTitle(phase));el('phaseIcon').innerHTML=icon(glyph)
  const adjusted=Object.keys(ex.settings).some(k=>custom.settings[k]!==reference.settings[k])||custom.gear!==actions[custom.id].gear
  if(tuning){
   if(aided){setText('coachTitle','注意受力方向');setText('advice','这里的外力会帮助完成第一阶段。目标肌的收缩提示已暂停，可调节姿势或滑轮，比较力线的变化。')}
   else syncAdvice()
  }
  setText('note',aided?'外力在此位置会帮助完成第一阶段。留意器械方向，尝试减小姿势偏移或调整滑轮。':adjusted?hint(lastEdit,custom):chosen.length===1&&deepInfo[chosen[0]]?deepNote(ex.id,chosen[0],phase):chosen.length===1&&ex.id==='curl'&&curlNotes[chosen[0]]?curlNotes[chosen[0]][phase]:ex.notes[phase])
  el('contraction').innerHTML=icon(glyph)+(aided?'注意受力方向':chosen.length===1?anatomy[chosen[0]]+' · '+contraction(ex,ex.keys.indexOf(chosen[0]),phase):phaseTitle(phase)+'观察')
  $$('.item').forEach((node,i)=>{
   const selected=chosen.includes(ex.keys[i])
   const description=aided?'外力助动':selected?contraction(ex,i,phase):ex.roles[i]
   node.querySelector('small').textContent=description
   node.setAttribute('aria-label',[anatomy[ex.keys[i]],ex.roles[i],selected?description:''].join(' ').trim())
  })
  $$('.phases button').forEach((n,i)=>n.classList.toggle('active',i===phase))
  prevLabel=label
 }
 const extending=degrees<0
 const angleName=ex.joint==='腕'?(extending?'腕伸':'腕屈'):ex.motion==='肩前屈'&&extending?'肩伸':ex.motion
 setText('angleName',angleName+'角度');setText('angle',Math.round(Math.abs(degrees)));setText('angleTag',(extending?angleName:'')+Math.round(Math.abs(degrees))+'°')
 setText('torque',torque.toFixed(1));setText('now',t.toFixed(1))
 timeline.style.setProperty('--progress',t/6*100+'%');scrub.value=Math.round(t*1000)
 scrub.setAttribute('aria-valuetext',t.toFixed(2)+' 秒，'+phaseTitle(phase)+'，'+ex.motion+' '+Math.round(degrees)+' 度')
 const x=t/6*100+'%',y=(74-66*torque/scale())/76*100+'%'
 el('cursor').style.left=el('dot').style.left=x;el('cursor').style.top=el('dot').style.top=y
 scene.pose(angle,pose);scene.setKg(kg);scene.render(playing||performance.now()<activeUntil)
 const view=scene.state.view,focus=scene.state.focus
 pressed(el('focus'),focus)
 $$('#views button').forEach(b=>{pressed(b,b.dataset.v===view);if(b.dataset.v===view)$('#view span').textContent=b.textContent})
 el('fade').style.opacity=view==='body'?'0':'1'
 if(lab)updateLab(pose,phase,torque)
 if(split)drawPair(angle,phase,torque,heating)
 else overlay(pose)
}
function schedule(){if(!request)request=requestAnimationFrame(frame)}
function frame(now){
 request=0
 if(playing&&last){
  t+=Math.min((now-last)/1e3,.6)*speed
  if(t>=6){if(loop)t=t%6;else{t=6;play(false)}}
 }
 last=now;update()
 if(playing)schedule()
}
function play(next){
 if(next&&t>=5.999)t=0
 playing=next;last=0
 const text=playing?'暂停':'播放'
 el('play').setAttribute('aria-label',text);el('play').title=text+' (空格)'
 el('play').innerHTML=icon(playing?'Pause':'Play')
 schedule()
}
function seek(next){play(false);t=clamp(next,0,6);schedule()}
import {configure,gearName,optionKeys,demand,wristKeys,assistedAt} from './motion'
import {lessons,glossary} from './coach'
import radial from './thumbs/radial.png'
import ulnar from './thumbs/ulnar.png'
import moreThumbs from './moreThumbs.js'
import {deepInfo,deepNote} from './details.js'
import {legInfo,legMoment} from './legs.js'
const images={...moreThumbs,ulnar,radial,pec,bic,brach,brad,tri,deltFront,deltSide,deltBack,trap,pecTop,supra,lat}
let custom,reference,referenceMode=false,tuning=false,panel='gear',lastEdit='gear',tracking=false
let expanded=false,activeKey=''
const liveKeys=()=>ex.leg?chosen:[...new Set([...chosen,...(!ex.leg&&(tuning&&panel==='wrist'||tracking)?wristKeys:[])])]
const isBent=a=>!a.leg&&a.lean>=30
const showFlex=(a,positive,negative,zero='中立')=>a?(a>0?positive:negative)+' '+Math.abs(a)+'°':zero
const options={
 depth:['动作幅度','小','大',n=>n+'°'],
 mass:['体重','35','160',n=>n+' kg'],
 width:['双手握距','窄','宽',n=>n+' cm'],
 height:['滑轮高度','低位','高位',n=>n+' cm'],
 twist:['前臂旋转','旋后','旋前',n=>n===90?'中立握':showFlex(n-90,'旋前','旋后')],
 wrist:['手腕屈伸','腕伸','腕屈',n=>showFlex(n,'腕屈','腕伸')],
 deviation:['手腕侧偏','尺偏','桡偏',n=>showFlex(n,'桡偏','尺偏')],
 bias:['握持发力侧重','小指侧','拇指侧',n=>n?(n>0?'桡侧':'尺侧')+' '+Math.abs(n)+' 档':'均衡'],
 shoulder:['肩屈伸偏移','肩伸','肩屈',n=>showFlex(n,'肩屈','肩伸','随原动作')],
 scap:['肩胛内外旋偏移','外旋','内旋',n=>showFlex(n,'内旋','外旋','自然随动')],
 lean:['躯干倾角','后倾','前倾',n=>showFlex(n,'前倾','后倾','直立')]
}
const desc=(k,n)=>options[k][3](n)
function rangeField(k,value,bounds,label=options[k][0]){
 const [low,high]=bounds
 const bent=k==='lean'&&(isBent(custom)||custom.leg)
 return `<div class="parameter"><label for="p-${k}">${label}<output id="v-${k}">${desc(k,value)}</output></label>
 <div class="slider"><span>${bent?low+'°':options[k][1]}</span><input id="p-${k}" type="range" data-param="${k}" min="${low}" max="${high}" value="${value}" aria-valuetext="${desc(k,value)}" style="--pos:${100*(value-low)/(high-low)}%"><span>${bent?high+'°':options[k][2]}</span></div></div>`
}
const gearWeight=a=>a.hanging?'体重':a.gear==='bodyweight'?'体重':a.connected?(a.anchor?'总等效配重':'杠铃总重'):a.anchor?'单侧等效配重':'单只哑铃重量'
function fieldMarkup(){
 const a=custom,c=a.settings
 const field=(k,label)=>rangeField(k,c[k],a.limits[k],label)
 const fixed=(k,v)=>`<div class="fixed"><span>${k}</span><b>${v}</b></div>`
 if(a.station){
  const kgStep='<div class="pickLabel">'+gearWeight(a)+'<div class="stepper"><button id="minusKg" aria-label="减少重量">'+icon('Minus')+'</button><div><strong id="gearKg">'+kg+'</strong> kg</div><button id="plusKg" aria-label="增加重量">'+icon('Plus')+'</button></div></div>'
  return fixed('双手正握',gearName[a.gear])+field('width')+(a.seat?field('height')+field('lean'):'')+field('scap')+kgStep
 }
 if(a.leg){
  const calf=a.pattern==='calf'
  const weight=a.gear==='dumbbell'?'<div class="pickLabel">单只哑铃重量<div class="stepper"><button id="minusKg" aria-label="减重">'+icon('Minus')+'</button><div><strong id="gearKg">'+kg+'</strong> kg</div><button id="plusKg" aria-label="增重">'+icon('Plus')+'</button></div></div>':''
  return fixed('双侧同步',a.equipment)+field('depth',calf?'提踵幅度 · 踝跖屈':'底部屈膝角度')+field('lean',calf?'顶端躯干前倾':'底部躯干前倾')+field('mass')+weight+'<button id="sideLean">切到侧面观察</button>'
 }
 if(panel==='gear'){
  const spread=['highRotation','highFly','latPull','lateral','reverseFly','cableFly','scaption','lowFly','yRaise'].includes(a.id)
  return `<label class="pickLabel" for="p-gear">手持器械<select id="p-gear">${a.gears.map(g=>'<option value="'+g+'" '+(c.gear===g?'selected':'')+'>'+gearName[g]+'</option>').join('')}</select></label>
  <div class="pickLabel">训练侧<div class="sides"><button data-side="1" aria-pressed="${!a.both}" ${a.connected?'disabled':''}>单手</button><button data-side="2" ${a.singleOnly?"disabled":""} aria-pressed="${a.both}">双手</button></div></div>
  ${a.both&&!spread?field('width',a.id==='press'?'起始握距':['facePull'].includes(a.id)?'拉开握距':'双手握距'):a.both?fixed('双手间距','随展开角度变化'):''}
  ${a.anchor?field('height'):''}
  <div class="pickLabel">${gearWeight(a)}<div class="stepper"><button id="minusKg" aria-label="减少重量">${icon('Minus')}</button><div><strong id="gearKg">${kg}</strong> kg</div><button id="plusKg" aria-label="增加重量">${icon('Plus')}</button></div></div>`
 }
 if(panel==='wrist')return (a.connected?fixed('握法随器械锁定',desc('twist',c.twist)):field('twist'))+
  (a.id==='wristCurl'?fixed('腕屈伸','由时间轴控制'):field('wrist'))+
  (a.connected?fixed('侧偏','由握杆约束'):field('deviation'))+field('bias')+
  `<label class="track">回到肌肉观察后保留腕肌高亮<input type="checkbox" class="switch" id="track" ${(a.id==='wristCurl'?wristKeys.every(k=>chosen.includes(k)):tracking)?'checked':''}></label>`
 const presets=isBent(a)?`<div class="leanTools"><div class="posePresets">${[a.limits.lean[0],a.lean,a.limits.lean[1]].map(v=>'<button data-lean="'+v+'" aria-pressed="'+(v===c.lean)+'">'+(v===a.lean?'参考 ':'')+v+'°</button>').join('')}</div><button id="sideLean">侧面看</button></div>`:''
 return (isBent(a)?field('lean','俯身角度 · 相对竖直')+presets:'')+field('shoulder')+field('scap')+(isBent(a)?'':field('lean'))+
  `<div class="fixed"><span>肩胛上回旋示意</span><b id="rotValue"></b></div><div class="posePresets"><button data-pose="-10">试试肩伸</button><button data-pose="0">回到原位</button><button data-pose="15">试试肩屈</button></div>`
}
function hint(k,a){
 const c=a.settings
 if(a.station&&['gear','side','shoulder'].includes(k))return lessons[a.id].cue
 if(a.leg){
  if(k==='mass'||k==='kg')return '两侧均分体重，哑铃按单只重量计。比较姿势时，参考动作会沿用当前体重和负荷。'
  if(a.pattern==='calf')return '保持膝盖自然伸直，观察脚跟抬高时腓肠肌和深层比目鱼肌的变化。避免向前扑。'
  if(a.pattern==='hinge')return '固定前倾角度后改变屈膝幅度。膝盖弯曲会影响跨过髋膝两关节的腘绳肌，留意大腿后侧。'
  return '暂停在下蹲底部，调整躯干前倾，比较臀大肌和股外侧肌的提示。保持脚掌着地，膝盖朝脚尖方向移动。'
 }
 if(a.singleOnly&&['gear','side'].includes(k))return lessons[a.id].cue
 switch(k){
 case 'width':return c.width<39?'双手靠近时，观察前臂是否向内倾斜。若手腕不适，先回到接近肩宽的握距。':c.width>62?'双手分得更开，肘的路径和肩部力臂会改变。观察手腕是否仍和前臂对齐。':'从接近肩宽开始，逐步调整握距，观察前臂倾角和肘的位置。'
 case 'height':return '沿橙色箭头看拉力线。滑轮升降会改变关节到力线的垂直距离，力线越靠近关节，外力矩越小。'
 case 'side':return a.both?'双手同步运动。独立把手和哑铃按每侧标重，共用杆或绳按两侧均分。':'切换到双手试试。模型假定双侧对称，未模拟身体偏移和左右力量差。'
 case 'twist':return '以前臂为轴旋转。屈肘时，掌心向上有利于肱二头肌参与，转向中立握可留意拇指侧的肱桡肌。'
 case 'wrist':return Math.abs(c.wrist)>15?'腕部折角较大。观察器械相对腕关节的位置，尝试减重并将手背与前臂对齐。':'固定前臂，观察手掌相对腕部的转动。腕保持平直时，前臂仍在抵抗负荷。'
 case 'deviation':return a.connected?'当前握法受器械约束。切换到独立把手或哑铃可自由调整前臂旋转与腕部侧偏。': '桡偏向拇指，尺偏向小指。偏向一侧和该侧主动用力是两个条件，可再单独调节握持侧重。'
 case 'bias':return '这是你主动设定的握持侧重。颜色显示两侧腕肌稳定需求的假设变化，器械轨迹和外力矩保持不变。'
 case 'shoulder':if(a.joint==='肩'||['facePull','highRow'].includes(a.id))return '从侧面看上臂相对躯干的位置。试着在同一进度前移或后移上臂，比较肩部肌群和力矩的变化。'
  return c.shoulder<0?'上臂相对躯干向后移。肱二头肌跨过肩和肘，试着保持同一肘角，比较上臂前侧的长度和负荷。':c.shoulder>0?'上臂向前移。观察肘与躯干的距离、肩部和器械力线。在弯举中若肘无意前跑，可先减重。':'固定时间轴，分别尝试肩伸和肩屈。从侧面看上臂相对躯干的位置。'
 case 'scap':return '切到骨骼或背面，观察肩胛骨沿胸廓转动。此处控制内外旋偏移，举臂时还会自动上回旋。'
 case 'lean':
  if(isBent(a)){
   const tip=({reverseFly:'比较三角肌后束和中束对抗重力的变化。',kickback:'保持上臂稳定，观察肘到哑铃重力线的距离。',yRaise:'比较斜方肌的提示和肩部力矩，保持颈部自然。'})[a.id]||'比较肩到重力线的距离，留意背阔肌与肩胛周围的发力变化。'
   return '从髋部前倾，膝微屈。'+(a.anchor?'观察拉力线与肩的距离，比较肩后的发力提示。':tip)
  }
  return Math.abs(c.lean-(a.lean||0))>12?'倾角偏离参考姿势。比较力线是否更接近关节。若靠摆动完成动作，先减重并稳住躯干。':'从髋部改变倾角。哑铃重力仍竖直向下，身体倾斜会改变关节到重力线的距离。'
 case 'kg':return '姿势相同时，外力矩随重量成比例变化。提示条仅作相对比较，不代表个人用力极限。'
 default:return a.connected?'横杆或绳由双手共同控制。调节握距，观察肘的路径与前臂方向。重量按两手对称分担。':a.anchor?'拖动滑轮高度，沿绳索方向观察拉力和关节力矩的变化。':'可切换训练侧和适用器械。独立器械按单侧重量计算，双手时左右同步。'
 }
}
function referenceFor(a){
 // Match the user's per-hand load for the reference to isolate posture.
 return configure(a.id,{gear:a.gear,side:a.settings.side,mass:a.settings.mass})
}
function adjustSettings(patch,k,rerender=false){
 if(playing)play(false)
 const prior=custom.settings
 const updated={...prior,...patch}
 if(k==='gear'){
  const base=configure(custom.id,{gear:patch.gear,side:prior.side})
  for(const key of ['twist','height','width','side','deviation'])updated[key]=base.settings[key]
  if(base.split!==custom.split)kg=clamp(Math.round(kg*custom.split/base.split),1,60)
 }
 custom=configure(custom.id,updated);reference=referenceFor(custom)
 lastEdit=k;referenceMode=false
 activate(true,rerender)
}
function showSettings(){
 $('.subnav').hidden=el('concepts').hidden=!!(ex.leg||ex.station)
 $$('.subnav button').forEach(b=>pressed(b,b.dataset.panel===panel))
 el('parameterFields').innerHTML=fieldMarkup()
 $$('[data-param]').forEach(n=>n.oninput=()=>{
  const k=n.dataset.param,v=+n.value
  setText('v-'+k,desc(k,v));n.setAttribute('aria-valuetext',desc(k,v))
  n.style.setProperty('--pos',100*(v-n.min)/(n.max-n.min)+'%')
  interacting();adjustSettings({[k]:v},k)
 })
 $$('[data-lean]').forEach(b=>b.onclick=()=>{adjustSettings({lean:+b.dataset.lean},'lean',true);switchView('side')})
 if(el('sideLean'))click('sideLean',()=>switchView('side'))
 if(el('p-gear'))el('p-gear').onchange=e=>adjustSettings({gear:e.target.value},'gear',true)
 $$('[data-side]').forEach(b=>b.onclick=()=>adjustSettings({side:+b.dataset.side},'side',true))
 $$('[data-pose]').forEach(b=>b.onclick=()=>adjustSettings({shoulder:+b.dataset.pose},'shoulder',true))
 if(el('minusKg'))for(const [key,delta] of [['minusKg',-1],['plusKg',1]])click(key,()=>{
  lastEdit='kg';load(delta);syncAdvice()
 })
 if(el('track'))el('track').onchange=e=>{
  if(ex.id==='wristCurl')chosen=ex.keys.filter(k=>wristKeys.includes(k)?e.target.checked:chosen.includes(k))
  else tracking=e.target.checked
  displayState()
 }
 syncAdvice()
}
function syncAdvice(){
 if(!tuning)return
 $$('[data-lean]').forEach(b=>pressed(b,+b.dataset.lean===custom.settings.lean))
 setText('coachTitle',lastEdit==='lean'&&isBent(custom)?'俯身角度':options[lastEdit]?.[0]||'动作提示')
 setText('advice',hint(lastEdit,custom))
 if(el('gearKg')){
  setText('gearKg',kg)
  el('minusKg').disabled=kg<=(ex.hanging?35:1);el('plusKg').disabled=kg>=(ex.hanging?160:60)
 }
}
function showAdjust(next,which=panel){
 endDemo()
 if(lab){lab=false;el('lab').hidden=true}
 if(!next)setSplit(false)
 expanded=false;el('atlas').hidden=true
 tuning=next;panel=ex.leg?'gear':which;referenceMode=false
 if(next)lastEdit=({gear:'gear',wrist:'deviation',torso:isBent(custom)?'lean':'shoulder'})[panel]
 document.body.classList.toggle('tuning',next)
 el('adjust').hidden=!next
 $('.muscles').hidden=$('.stats').hidden=next
 $('#enterTune span').textContent=next?'肌肉观察':'动作调节'
 if(next)el('adjust').scrollTop=0
 activate(true,true)
 if(window.innerWidth<=850&&next)document.querySelector('.workspace').scrollIntoView?.({block:'start'})
}
function activate(keep,renderControls){
 ex=referenceMode?reference:custom
 const c=ex.settings
 if(ex.station)panel="gear"
 if(ex.leg){custom.kg=reference.kg=kg;panel='gear'}
 el('leanQuick').hidden=!isBent(ex)
 setText('leanValue','俯身 '+c.lean+'°')
 setText('exerciseName',ex.title)
 el('profile').classList.toggle('personalOn',!!currentSize)
 setText('englishName',(currentSize?'我的比例 · ':'')+(ex.gear===actions[ex.id].gear?ex.en:gearName[ex.gear]+' · 自选变式')+' · '+(ex.leg?'双侧':ex.both?'双手':'单手')+(location.protocol==='file:'?' · 离线':''))
 setText('angleName',ex.motion+'角度')
 setText('weightName',gearWeight(ex))
 setText('torqueName',ex.hanging?'单侧肩外力矩':ex.leg?'单侧'+ex.joint+'关节外力矩':ex.equipment+'对'+ex.joint+'的力矩')
 setText('gravityTag',ex.hanging||ex.pattern==='calf'?'支撑力':ex.anchor?'拉力':ex.leg?'合重力':'重力')
 $('.plot').title=ex.joint+'关节外力矩，浅色虚线为同重量参考姿势'
 el('compareFlag').hidden=!referenceMode
 pressed(el('refPose'),referenceMode);pressed(el('myPose'),!referenceMode)
 scene.choose(ex,keep)
 if(split)second.choose(reference,true)
 if(tuning&&renderControls)showSettings()
 syncAdvice()
 load(0);displayState()
}
function setupComparison(){
 const keys=panel==='wrist'?wristKeys:[...new Set([...chosen,...ex.keys])].slice(0,Math.max(3,chosen.length))
 el('comparisonLevels').innerHTML=keys.map(k=>`<div class="impact" data-muscle="${k}" style="--tone:${colors[ex.keys.indexOf(k)]}"><span>${anatomy[k]}</span><div><i></i><b></b></div><em></em></div>`).join('')
}
function updateComparison(angle,phase,current,values){
 const m=referenceMode?resolve(custom,angle):current, r=referenceMode?current:resolve(reference,angle)
 if(referenceMode)m.assisted=assistedAt(custom,angle)
 else r.assisted=assistedAt(reference,angle)
 const mine=referenceMode?demand(custom,m,kg,phase):values, ref=referenceMode?values:demand(reference,r,kg,phase)
 const v=(p,a)=>(a.leg?legMoment(a,p,kg):p.arm*9.81*kg*a.split).toFixed(1)+' N·m'
 setText('baseline',v(r,reference));setText('myValue',v(m,custom));setText('comparisonTitle','单侧'+ex.joint+'外力矩 · 同重量')
 if(el('rotValue'))setText('rotValue',Math.round(current.upRotation)+'°')
 $$('.impact').forEach(row=>{
  const k=row.dataset.muscle,delta=mine[k]-ref[k]
  row.querySelector('i').style.left=ref[k]*100+'%'
  row.querySelector('b').style.width=mine[k]*100+'%'
  row.querySelector('em').textContent=delta>.03?'估计↑':delta<-.03?'估计↓':'接近'
 })
}

function displayState(){
 pressed(el('muscleView'),mode==='muscle');pressed(el('boneView'),mode==='bone')
 $$('.item').forEach((n,i)=>pressed(n,chosen.includes(ex.keys[i])))
 setText('selectionCount','已选 '+liveKeys().length+' / '+ex.keys.length)
 setText('openAtlas','细分肌群 ›')
 setText('atlasCount','已选 '+liveKeys().length+' / '+ex.keys.length)
 setText('selectAll',liveKeys().length===ex.keys.length?'清空':'全选')
 const live=liveKeys()
 if(!live.length)el('isolate').checked=false
 el('isolate').disabled=el('soloAtlas').disabled=!live.length
 el('soloAtlas').checked=el('isolate').checked
 if(expanded)$$('.atlasRow').forEach(n=>pressed(n,live.includes(n.dataset.key)))
 el('gMuscle').innerHTML=live.map(k=>{
  const tone=colors[ex.keys.indexOf(k)]
  return `<g id="mark-${k}"><path id="line-${k}" fill="none" stroke="${tone}" stroke-width="1.35" stroke-linejoin="round"/><g id="pin-${k}"><circle r="7" fill="${tone}" fill-opacity=".64" stroke="#ffffffbd" stroke-width="1"/><circle r="3" fill="white"/></g></g>`
 }).join('')
 el('tags').innerHTML=live.map(k=>`<div id="tag-${k}" style="--tone:${colors[ex.keys.indexOf(k)]}" class="tag"><span></span><strong>${anatomy[k]}</strong><b class="signal" id="signal-${k}"><i></i><i></i><i></i><i></i></b></div>`).join('')
 prevLabel=''
 scene.appearance(live,mode,el('isolate').checked)
 if(split)second.appearance(live,mode,el('isolate').checked)
 if(tuning)setupComparison()
 schedule()
}
function toggle(i){
 const key=ex.keys[i]
 if(tracking&&wristKeys.includes(key)){chosen=liveKeys();tracking=false}
 chosen=ex.keys.filter(k=>k===key?!chosen.includes(k):chosen.includes(k))
 activeKey=chosen.includes(key)?key:chosen.at(-1)||key
 displayState()
}
function showAtlas(){
 expanded=true
 document.body.classList.add('tuning')
 $('.muscles').hidden=$('.stats').hidden=true
 el('atlas').hidden=false
 activeKey=chosen.find(k=>deepInfo[k])||chosen[0]||ex.keys[0]
 el('atlasList').innerHTML=ex.keys.map((k,i)=>`<button class="atlasRow" data-key="${k}" style="--tone:${colors[i]}"><img src="${images[k]}" alt=""><strong>${anatomy[k]}</strong><small>${ex.roles[i]}</small><span class="atlasTick">${icon('Check')}</span><i></i></button>`).join('')
 $$('.atlasRow').forEach((n,i)=>n.onclick=()=>toggle(i))
 el('atlasList').scrollTop=0
 displayState()
 if(window.innerWidth<=850)$('.workspace').scrollIntoView?.({block:'start'})
}
function updateAtlas(levels,phase,heating){
 const k=activeKey
 setText('structure',anatomy[k]+' · '+contraction(ex,ex.keys.indexOf(k),phase))
 setText('structureInfo',legInfo[k]||deepInfo[k]||lessons[ex.id].feel)
 setText('structurePhase',deepInfo[k]?deepNote(ex.id,k,phase):ex.notes[phase]===lessons[ex.id].feel&&!legInfo[k]?lessons[ex.id].cue:ex.notes[phase])
 $$('.atlasRow').forEach(n=>{
  const bar=n.querySelector('i')
  bar.hidden=!heating
  bar.style.width=(levels[n.dataset.key]*100)+'%'
 })
}
function choose(id,override={}){
 if(lab)showAdjust(false)
 if(split)setSplit(false)
 if(expanded){expanded=false;el("atlas").hidden=true;$(".muscles").hidden=$(".stats").hidden=false;document.body.classList.remove("tuning")}
 if(custom)memory.set(custom.id,{kg,chosen,settings:custom.settings,tracking})
 const prior=memory.get(id)
 custom=configure(id,override.settings??prior?.settings)
 ex=custom;reference=referenceFor(custom);referenceMode=false
 chosen=override.chosen??prior?.chosen??ex.keys.slice(0,2)
 kg=override.kg??prior?.kg??ex.kg
 t=override.time??1.66
 tracking=ex.leg?false:override.tracking??prior?.tracking??false
 if(ex.id==='wristCurl'&&tracking){chosen=ex.keys.filter(k=>chosen.includes(k)||wristKeys.includes(k));tracking=false}
 document.title=ex.name+' · KineLab 运动解剖实验室'
 $('.plot').title=ex.joint+'关节外力矩，拖动曲线可以定位动作'
 $$('.phases button').forEach((n,i)=>n.textContent=ex.phases[i])
 el('list').innerHTML=ex.keys.slice(0,4).map((k,i)=>`<button class="item" style="--tone:${colors[i]};--h:${[0,151,235,33][i]}deg" aria-pressed="false" title="${anatomy[k]} · ${ex.roles[i]}"><img src="${images[k]}" alt="" draggable="false"><strong>${anatomy[k]}</strong><small>${ex.roles[i]}</small><span class="radio">${icon('Check')}</span><span class="meter" id="meter-${k}"></span></button>`).join('')
 $$('.item').forEach((n,i)=>n.onclick=()=>toggle(i))
 activate(false,true)
}
function openShared(){
 if(!ready)return
 const p=new URLSearchParams(location.hash.slice(1))
 const id=Object.prototype.hasOwnProperty.call(actions,p.get('exercise'))?p.get('exercise'):'barCurl'
 const opt={settings:Object.fromEntries(Object.keys(actions[id].settings).filter(k=>p.has(k)).map(k=>[k,p.get(k)])),tracking:p.get('track')==='1'}
 if(p.has('muscles'))opt.chosen=actions[id].keys.filter(k=>p.get('muscles').split(',').includes(k))
 if(actions[id].kg&&p.has('kg')&&Number.isInteger(+p.get('kg')))opt.kg=clamp(+p.get('kg'),actions[id].hanging?35:1,actions[id].hanging?160:60)
 if(p.has('time')&&Number.isFinite(+p.get('time')))opt.time=clamp(+p.get('time'),0,6)
 play(false);choose(id,opt)
}
async function share(){
 if(savedCustom){toast('请结束代偿演示后再分享个人设置');return}
 const url=new URL(location.href)
 url.search=''
 const settings=Object.keys(ex.settings).filter(k=>k!=='mass'&&(k!=='height'||ex.anchor)).map(k=>k+'='+ex.settings[k]).join('&')
 url.hash='exercise='+ex.id+'&muscles='+chosen.join(',')+(ex.hanging?'':'&kg='+kg)+'&time='+t.toFixed(3)+'&'+settings+'&track='+(tracking||tuning&&panel==='wrist'?1:0)
 try{
  await navigator.clipboard.writeText(url.href)
  toast('已复制动作链接，不含个人尺寸和体重')
 }catch{
  play(false);closeMenus();setText('dialogTitle','分享当前动作')
  el('dialogBody').innerHTML='<p>复制下方链接，可分享当前动作、姿势、肌肉选择、器械重量和进度。个人尺寸和体重不会分享。</p><input class="sharelink" readonly aria-label="动作链接">'
  const field=$('.sharelink');field.value=url.href;field.onclick=()=>field.select()
  el('dialog').showModal();el('dialog').scrollTop=0;field.focus();field.select()
 }
}
const categories=[['卧推凳与固定器械','bench pullup seatedPull'],['腿臀 · 徒手与负重','squat dbSquat hipHinge rdl calfRaise dbCalfRaise'],['肩袖与肩带','externalRotation internalRotation highRotation shrug'],['手臂与前臂','barCurl ezCurl curl hammer cable pushdown wristCurl reverseCurl kickback'],['胸肩','press lateral front cableFly cablePress lowFly highFly scaption'],['背部与肩后侧','row highRow pulldown facePull reverseFly underRow lowRow yRaise latPull']]
function showLibrary(){
 if(!ex)return
 play(false);closeMenus()
 setText('dialogTitle','动作库')
 el('dialogBody').innerHTML='<div class="catalog"><input id="findExercise" type="search" placeholder="搜索动作或肌肉，如 大圆肌、冈上肌、臀大肌" aria-label="搜索动作或肌肉"><div class="filters">'+['全部 '+Object.keys(actions).length,'双手','哑铃','杠铃','绳索','俯身','新增','腿臀','肩袖','徒手'].map((n,i)=>`<button data-filter="${i}" aria-pressed="${i===0}">${n}</button>`).join('')+'</div>'+categories.map(([name,ids])=>{
  return '<section><h3>'+name+'</h3><div class="libGrid">'+ids.split(' ').map(id=>{
   const a=actions[id]
   return `<button class="exercise-option" data-id="${id}" aria-pressed="${ex.id===id}"><img src="${images[a.keys[0]]}" alt=""><span><strong>${a.name}</strong><small>${a.leg?a.equipment:a.singleOnly?'单手':a.both?'双手':'单手可切换'} · ${anatomy[a.keys[0]]}</small></span>${icon('Check')}</button>`
  }).join('')+'</div></section>'
 }).join('')+'</div>'
 let filter=0
 const applyFilter=(n,i)=>{
  filter=i
  const query=el('findExercise').value.trim().toLowerCase().replaceAll('岗','冈')
  $$('.filters button').forEach(b=>pressed(b,n===b))
  $$('.exercise-option').forEach(b=>{
   const a=actions[b.dataset.id]
   const muscle=query&&a.keys.find(k=>anatomy[k].includes(query))
   b.querySelector('small').textContent=muscle?anatomy[muscle]+' · '+a.roles[a.keys.indexOf(muscle)]:(a.leg?a.equipment:a.singleOnly?'单手':a.both?'双手':'单手可切换')+' · '+anatomy[a.keys[0]]
   const match=[a.name,a.en,...a.keys.map(k=>anatomy[k])].join(' ').toLowerCase().includes(query)
   b.hidden=!match||![true,a.both&&!a.leg,a.gear==='dumbbell',['barbell','ez'].includes(a.gear),!!a.anchor,isBent(a),!!a.station||!!a.leg||!!a.primaryAngle||['highFly','latPull'].includes(a.id),!!a.leg,['externalRotation','highRotation','internalRotation','scaption','lateral','yRaise','press'].includes(a.id),a.gear==='bodyweight'||a.hanging][i]
  })
  $$('.catalog section').forEach(section=>section.hidden=![...section.querySelectorAll('.exercise-option')].some(b=>!b.hidden))
  el('noResults').hidden=$$('.exercise-option').some(n=>!n.hidden)
 }
 el('dialogBody').insertAdjacentHTML('beforeend','<p id="noResults" hidden>没有符合条件的动作，请更换关键词或切换到「全部」。</p>')
 $$('.filters button').forEach((n,i)=>n.onclick=()=>applyFilter(n,i))
 el('findExercise').oninput=()=>applyFilter($$('.filters button')[filter],filter)
 $$('.exercise-option').forEach(n=>n.onclick=()=>{
  const q=el('findExercise').value.trim().replaceAll('岗','冈')
  el('dialog').close()
  if(n.dataset.id!==ex.id){lastEdit=tuning&&panel==='torso'&&isBent(actions[n.dataset.id])?'lean':'gear';choose(n.dataset.id)}
  const matches=q?ex.keys.filter(k=>anatomy[k].includes(q)):[]
  if(matches.length){
   if(tuning||expanded)showAdjust(false)
   chosen=matches;tracking=false;showAtlas()
  }
 })
 el('dialog').showModal();el('dialog').scrollTop=0
}
function explain(type){
 play(false);closeMenus()
 const names={lesson:ex.name+' · 动作要领',heat:'如何看发力高亮',glossary:'关节与握法'}
 const l=lessons[ex.id]
 const heat=evidence+'<p>每种颜色代表一块肌肉。模型越亮、标注旁亮起的格数越多，该肌肉在当前模型中的参与提示越强。等长停留和下放阶段也可能在用力。</p><p>亮度由训练角色、外力臂、重量、动作阶段和姿势等启发式规则生成。不同人的真实发力可能差别很大，不能把亮度当作肌电、力量或训练效果。拮抗肌的长度变化也不等于主动发力。</p><p>手腕与前臂页会同时标出两组腕肌。桡侧包括桡侧腕屈肌与桡侧腕长、短伸肌，尺侧包括尺侧腕屈肌与腕伸肌。同组中的肌肉不一定同时收缩。</p>'
 if(type==='heat')return showResearch(ex,heat)
 const rows=type==='lesson'?[['参考动作',l.cue],['感受发力',l.feel],['常见调整',l.avoid],['试一试',hint(lastEdit,custom)]]:glossary
 setText('dialogTitle',names[type])
 el('dialogBody').innerHTML=type==='heat'?heat:'<table>'+rows.map(([k,v])=>'<tr><td>'+k+'</td><td>'+v+'</td></tr>').join('')+'</table><p class="disclaimer">模型不会识别你的实际姿势。请在舒适范围内练习，若出现关节疼痛，请停止动作。</p>'
 el('dialog').showModal();el('dialog').scrollTop=0
}
let savedCustom=null,lab=false,split=false,second,labKey,studyTab='segment',issue='weak'
const steps=[.8,1.6,2.7,6-2.8*2/3,6-2.8/3]
const labels=['前段','后段','停留','回程初','回程末']
const painText='先停止引发不适的动作，不要加重、硬撑或反复诱发症状。若疼痛持续、反复，或伴麻木、无力，请及时寻求医疗评估。'
function endDemo(){
 if(!savedCustom)return
 custom=savedCustom;savedCustom=null;reference=referenceFor(custom);lastEdit='gear'
 el('demoNote').hidden=true;el('demonstrate').textContent='代偿演示 · '+deviationExample(custom)[2]
 el('tryBlock').hidden=issue==='pain'&&studyTab==='check'
 play(false);activate(true,false);populateStudy()
}
function setSplit(on){
 if(!on&&savedCustom)endDemo()
 if(on&&referenceMode){referenceMode=false;activate(true,false)}
 if(on&&!second){
  const other=el('otherCanvas')
  second=createScene(other,()=>{})
  other.onpointerdown=e=>{other.setPointerCapture(e.pointerId)}
  other.onpointermove=e=>{if(other.hasPointerCapture(e.pointerId))scene.move(e.movementX,e.movementY,e.shiftKey)}
  other.onwheel=e=>{e.preventDefault();scene.zoom(Math.exp(clamp(-e.deltaY*.0012,-.22,.22)))}
 }
 split=on
 document.body.classList.toggle('paired',on)
 el('otherCanvas').hidden=el('pairLabels').hidden=!on
 for(const key of ['split','splitTune']){
  pressed(el(key),on)
  setText(key,on?'回到单屏':key==='split'?'并排查看':'并排对比参考姿势')
 }
 if(on){second.choose(reference);second.appearance(liveKeys(),mode,el('isolate').checked)}
 schedule()
}
function drawPair(angle,phase,torque,heating){
 const ref=resolve(reference,angle)
 ref.assisted=assistedAt(reference,angle)
 second.pose(angle,ref);second.setKg(kg)
 second.heat(heating?demand(reference,ref,kg,phase):Object.fromEntries(liveKeys().map(k=>[k,.7])))
 for(const k of ['view','yaw','pitch','zoom','x','y','focus']){
  if(second.state[k]!==scene.state[k]){second.state[k]=scene.state[k];second.mark()}
 }
 second.render(playing||performance.now()<activeUntil)
 const val=reference.leg?ref.loadMoment:ref.arm*kg*9.81*reference.split
 setText('leftPose','A  参考 · '+val.toFixed(1)+' N·m')
 setText('rightPose',(ex.demo?'B  演示 · ':'B  设置 · ')+torque.toFixed(1)+' N·m')
}
function openStudy(tab){
 endDemo()
 play(false);closeMenus()
 if(tuning||expanded)showAdjust(false)
 lab=true
 document.body.classList.add('tuning')
 $('.muscles').hidden=$('.stats').hidden=true;el('lab').hidden=false
 labKey=chosen[0]||ex.keys[0]
 const menu=el('labMuscle')
 menu.innerHTML=ex.keys.map(k=>'<option value="'+k+'" '+(k===labKey?'selected':'')+'>'+anatomy[k]+'</option>').join('')
 if(!chosen.length){chosen=[labKey];displayState()}
 populateStudy()
 switchStudy(tab)
 if(window.innerWidth<=850)$('.workspace').scrollIntoView?.({block:'start'})
}
function populateStudy(){
 const e=experiment(custom),v=clamp(e.value,...custom.limits[e.key])
 setText('tryChange','对照实验 · '+e.label+' '+desc(e.key,v))
 const changes=['width','lean','height','twist','deviation','shoulder','scap','wrist','depth','bias'].filter(k=>custom.settings[k]!==reference.settings[k])
 setText('watch',(changes.length?'B 相对 A 改变了'+changes.map(k=>options[k][0]).join('、')+'。':'当前 A 与 B 设置相同。')+e.watch)
 el('sampling').innerHTML=steps.map((time,i)=>{
  const val=moment(angleAt(time),kg)
  return '<button data-sample="'+i+'">'+labels[i]+'<b>'+val.toFixed(1)+'</b></button>'
 }).join('')
 $$('[data-sample]').forEach((n,i)=>n.onclick=()=>seek(steps[i]))
 const [from,to,fiber]=attachments[labKey]
 setText('fromRegion',from);setText('toRegion',to);setText('fiber',fiber)
 el('pathCard').style.setProperty('--tone',colors[ex.keys.indexOf(labKey)])
 schedule()
}
function switchStudy(tab){
 endDemo()
 studyTab=tab
 const checks=tab==='check'
 el('segmentBody').hidden=checks;el('checkBody').hidden=!checks
 pressed(el('segmentTab'),!checks);pressed(el('checkTab'),checks)
 if(checks)selectIssue('weak')
 else el('tryBlock').hidden=false
 el('lab').scrollTop=0
 schedule()
}
function selectIssue(k){
 endDemo()
 const demo=deviationExample(custom)
 el('demonstrate').hidden=!demo||k==='pain'
 if(demo)setText('demonstrate','代偿演示 · '+demo[2])
 issue=k
 const danger=k==='pain',e=experiment(ex)
 $$('[data-issue]').forEach(n=>pressed(n,n.dataset.issue===k))
 el('outcomes').hidden=el('tryBlock').hidden=danger
 if(danger){play(false);setSplit(false)}
 const source=ex.anchor?'核对滑轮位置、传动比和把手，标重未必等于手上张力。':ex.hanging?'模型按静止、两手均分体重估算，摆动和加速度会改变结果。':ex.leg?'脚掌支撑、肢段比例和关节活动度都可能与模型不同。':'惯性、肢段重量和身体比例都可能改变实际难度。'
 const reason={weak:'酸胀感不明显，仍可能有肌肉参与。先看轨迹是否稳定，不必为了追求感觉而加重。',other:'协同肌或握力可能先疲劳。其他部位有感觉本身不能证明代偿。',stage:'力矩大时未必最吃力。肌肉在不同角度产生力矩的能力也会改变。'}[k]
 el('checkText').innerHTML=danger?'<p class="caution">'+painText+'</p>':'<p>'+reason+source+'</p><h4>① 先核对能看见的动作</h4><p>'+lessons[ex.id].cue+'</p><h4>② 一次只改一项</h4><p>'+e.check+'</p><h4>③ 怎样判断有没有改善</h4><p>无疼痛时，用相同视角、节奏和舒适幅度比较两次。观察轨迹是否更稳、回程是否可控。不要以酸痛或颜色作为达标条件。</p>'
 setText('feedback','')
 $$('[data-result]').forEach(n=>pressed(n,false))
}
function updateLab(p,phase,torque){
 if(studyTab==='check')return
 const seg=t<1.2?0:t<2.4?1:t<3.2?2:t<4.6?3:4
 setText('phaseLabel',ex.joint+'外力矩 · N·m')
 $$('[data-sample]').forEach((n,i)=>pressed(n,i===seg))
 const position=seg===2?'停留':ex.phases[phase]+(seg===0||seg===3?'前半程':'后半程')
 setText('phaseReading',position+' · 当前 '+torque.toFixed(1)+' N·m，等效力臂 '+(p.arm*100).toFixed(1)+' cm。点按上方数值跳转到去程及回程各自 25%、75% 的行程位置或停留段。外力矩无法确定肌肉间的负荷分配。')
 const cue=lengthCue(ex,labKey,phase)
 setText('lengthCue',cue)
 const trend=lengthCue(ex,labKey,0)
 const dir=trend.includes('缩短')?-1:trend.includes('伸长')?1:0
 const u=(angleAt(t)-ex.range[0])/(ex.range[1]-ex.range[0])
 el('strand').setAttribute('transform','translate(140 21) scale('+(dir ? .83+dir*u*.15 : 1)+' '+(1-dir*u*.16)+') translate(-140 -21)')
 const i=ex.keys.indexOf(labKey)
 setText('roleCue',anatomy[labKey]+' · '+(p.assisted?'外力可能助动，角色未判定':'常见角色为'+ex.roles[i])+'。实际张力未知。')
}
function wireStudy(){
 click('demonstrate',()=>{
  if(savedCustom){endDemo();return}
  const demo=deviationExample(custom)
  savedCustom=custom;custom={...reference,demo}
  el('demoNote').hidden=false;el('tryBlock').hidden=true
  setText('demoNote',demo[3]+' 这里只演示可能的差异，未判断你的动作。')
  setText('demonstrate','结束演示 · 恢复设置')
  t=0;lastEdit=demo[0];activate(true,false);switchView('side');setSplit(true);play(true)
 })
 click('study',()=>openStudy('segment'));click('different',()=>openStudy('check'))
 click('segmentTab',()=>switchStudy('segment'));click('checkTab',()=>switchStudy('check'))
 click('leaveLab',()=>showAdjust(false));click('studyMath',()=>showGuide(true))
 click('sources',()=>explain('heat'))
 click('split',()=>setSplit(!split));click('splitTune',()=>setSplit(!split))
 click('tuneLab',()=>{showAdjust(true);setSplit(true)})
 click('tryChange',()=>{
  play(false)
  const e=experiment(custom)
  custom=configure(ex.id,{...reference.settings,[e.key]:e.value});reference=referenceFor(custom)
  lastEdit=e.key;activate(true,false);switchView(e.view);setSplit(true);populateStudy()
  toast('已从参考姿势只改变'+options[e.key][0])
 })
 el('labMuscle').onchange=e=>{
  labKey=e.target.value;chosen=[labKey];tracking=false;displayState();populateStudy()
 }
 $$('[data-issue]').forEach(n=>n.onclick=()=>selectIssue(n.dataset.issue))
 $$('[data-result]').forEach(n=>n.onclick=()=>{
  if(n.dataset.result==='worse'){selectIssue('pain');return}
  $$('[data-result]').forEach(b=>pressed(b,b===n))
  setText('feedback',n.dataset.result==='better'?'先保留这个调整，在相同条件下复查几次。更可控仍不能证明某块肌肉刺激更大。':'不必强行模仿模型。恢复舒适设置，记录哪里、哪一段感觉不同，可请合格教练现场核对。')
 })
}

function setupAdjust(){
 click('leanQuick',()=>{play(false);showAdjust(true,'torso');switchView('side')})
 click('intensityHelp',()=>explain('heat'));click('concepts',()=>explain('glossary'));click('lesson',()=>explain('lesson'))
 click('enterTune',()=>showAdjust(!tuning));click('toTune',()=>showAdjust(true));click('backMuscles',()=>showAdjust(false))
 $$('.subnav button').forEach(b=>b.onclick=()=>showAdjust(true,b.dataset.panel))
 click('explainMoment',()=>showGuide(true))
 click('refPose',()=>{setSplit(false);play(false);referenceMode=true;activate(true,false)})
 click('myPose',()=>{play(false);referenceMode=false;activate(true,false)})
 click('resetPose',()=>{play(false);custom=reference;lastEdit='gear';referenceMode=false;activate(true,true);toast('已重置姿势，保留器械、训练侧和重量')})
}

function load(delta){
 if(ex.gear==='bodyweight'){
  const mass=ex.settings.mass
  if(delta){adjustSettings({mass:clamp(mass+delta,35,160)},'mass',true);return}
  setText('kg',mass);el('lighter').disabled=mass<=35;el('heavier').disabled=mass>=160
  drawCurve();schedule();return
 }
 if(ex.leg&&delta){
  kg=clamp(kg+delta,1,60);activate(true,false);return
 }
 kg=clamp(kg+delta,ex.hanging?35:1,ex.hanging?160:60);setText('kg',kg)
 el('lighter').disabled=kg<=(ex.hanging?35:1);el('heavier').disabled=kg>=(ex.hanging?160:60)
 drawCurve();schedule()
}
function switchView(v){closeMenus();if(v==='body'){el('isolate').checked=false;displayState()}scene.changeView(v)}
const pop=[['view','views'],['option','options'],['speed','speeds']]
function closeMenus(){
 for(const [button,panel] of pop){el(panel).hidden=true;el(button).setAttribute('aria-expanded','false')}
}
import {createPackage} from './package-content.js'
let urls=[]
function saveOffline(){
 play(false);closeMenus()
 const dialog=el('dialog')
 if(dialog.open)dialog.close()
 setText('dialogTitle','保存离线版')
 const source=typeof kinePageParts!=='undefined'&&kinePageParts[1]?kinePageParts.join(''):null
 const blob=(data,type)=>{
  const url=URL.createObjectURL(new Blob([data],{type}))
  urls.push(url)
  return url
 }
 const file=source?blob(source,'text/html;charset=utf-8'):location.href.split('#')[0]
 const zip=source?blob(createPackage(new TextEncoder().encode(source)),'application/zip'):'./KineLab-Deploy.zip'
 el('dialogBody').innerHTML=`<p class="saveLead">模型、字体和程序都在文件里。保存一次，断网也能打开全部 ${Object.keys(actions).length} 个动作。</p>
 <div class="saveLinks">
 <a href="${file}" download="KineLab.html">${icon('Download')}<span><strong>单文件网页</strong><small>保存后用浏览器打开</small></span><b>HTML</b></a>
 <a href="${zip}" download="KineLab-Deploy.zip">${icon('Download')}<span><strong>转发与静态部署包</strong><small>内含网页和中文说明</small></span><b>ZIP</b></a></div>
 <p>转发时建议选 ZIP。接收人解压后用浏览器打开 index.html，无需登录。聊天软件的文件预览可能无法运行 3D 模型。</p>
 <p class="disclaimer">文件内含全部动作，不含本次调节记录。离线文件不会自动更新。</p>`
 dialog.addEventListener('close',()=>{
  const saved=urls;urls=[]
  setTimeout(()=>saved.forEach(url=>URL.revokeObjectURL(url)),60000)
 },{once:true})
 dialog.showModal();dialog.scrollTop=0
}
function showGuide(isFormula=false){
 play(false);closeMenus()
 setText('dialogTitle',isFormula?'力矩如何计算':'操作指南')
 el('dialogBody').innerHTML=isFormula?mechanics():guidance
 if(!isFormula){
  el('download').hidden=location.protocol==='file:'
  click('download',saveOffline)
 }
 el('dialog').showModal();el('dialog').scrollTop=0
}
import {installSize,proportions} from './anthropometry.js'
import {openCalibration,loadSize} from './calibration.js'
let currentSize=loadSize()
function previewSize(p){
 const calc=profile=>{
  installSize(profile)
  const model=configure(custom.id,custom.settings)
  if(model.leg)model.kg=kg
  return getMoment(model,getAngle(model,t),kg).toFixed(1)
 }
 try{
  return custom.joint+'关节外力矩 · '+t.toFixed(1)+' 秒　标准 '+calc(null)+' → 当前 '+calc(p)+' N·m。同一进度与负荷下的单侧估计。'
 }finally{installSize(currentSize)}
}
function applySize(p,note){
 showAdjust(false)
 const view=scene.state.view
 second?.dispose();second=null
 scene.dispose();currentSize=p;installSize(p)
 scene=createScene(canvas,schedule)
 custom=configure(custom.id,custom.settings);reference=referenceFor(custom)
 activate(false,true);switchView(view)
 toast(note||(p?'已按你的比例更新全部动作':'已恢复标准模型并清除个人尺寸'))
}
function wire(){
 click('profile',()=>{play(false);closeMenus();endDemo();openCalibration(currentSize,applySize,previewSize)})
 const touch=matchMedia('(pointer: coarse)').matches||window.innerWidth<650
 const refreshHint=()=>{
  $('.hint').innerHTML=window.innerWidth<=365?'拖动器械调节姿势':(touch||window.innerWidth<650)?'单指旋转<span>·</span>双指缩放<span>·</span>拖动器械调姿势':icon('Mouse')+'拖动旋转<span>·</span>滚轮缩放<span>·</span>拖动器械调节姿势'
 }
 refreshHint();window.addEventListener('resize',refreshHint)
 $$('i[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
 setupAdjust();wireStudy()
 click('chooseExercise',showLibrary);click('library',showLibrary)
 click('openAtlas',showAtlas)
 click('closeAtlas',()=>showAdjust(false))
 click('atlasTune',()=>showAdjust(true))
 click('selectAll',()=>{chosen=liveKeys().length===ex.keys.length?[]:ex.keys.slice();tracking=false;displayState()})
 click('resetAtlas',()=>{chosen=ex.keys.slice(0,2);activeKey=chosen[0];tracking=false;el('isolate').checked=false;switchView('free');displayState()})
 click('inspect',()=>{chosen=[activeKey];tracking=false;el('isolate').checked=true;displayState();switchView('free');scene.setFocus()})
 el('soloAtlas').onchange=()=>{el('isolate').checked=el('soloAtlas').checked;el('isolate').onchange()}
 click('share',share)
 click('offline',saveOffline)
 el('offline').hidden=location.protocol==='file:'
 el('share').hidden=!location.protocol.startsWith('http')
 window.addEventListener('hashchange',openShared)
 for(const [button,panel] of pop)click(button,()=>{
  const open=el(panel).hidden;closeMenus();el(panel).hidden=!open;el(button).setAttribute('aria-expanded',String(open))
 })
 document.addEventListener('pointerdown',e=>{if(!pop.some(([b,p])=>el(b).contains(e.target)||el(p).contains(e.target)))closeMenus()})
 $$('#views button').forEach(b=>b.onclick=()=>switchView(b.dataset.v))
 $$('#speeds button').forEach(b=>b.onclick=()=>{
  speed=Number(b.dataset.speed);$('#speed span').textContent=b.textContent
  $$('#speeds button').forEach(n=>pressed(n,n===b));closeMenus()
 })
 click('help',()=>showGuide());click('math',()=>showGuide(true));click('close',()=>el('dialog').close())
 el('dialog').addEventListener('click',e=>{if(e.target===el('dialog')&&e.target.getBoundingClientRect){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el('dialog').close()}})
 click('fullscreen',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw new Error()}
  catch(e){document.body.classList.toggle('immersive');fullscreenChanged()}
 })
 function fullscreenChanged(){
  const full=!!document.fullscreenElement||document.body.classList.contains('immersive')
  el('fullscreen').innerHTML=icon(full?'Minimize':'Maximize')
  el('fullscreen').setAttribute('aria-label',full?'退出全屏':'全屏');el('fullscreen').title=full?'退出全屏':'全屏';schedule()
 }
 document.addEventListener('fullscreenchange',fullscreenChanged)
 click('play',()=>play(!playing));click('restart',()=>seek(0))
 click('loop',()=>{loop=!loop;pressed(el('loop'),loop);toast(loop?'已开启循环播放':'本轮结束后停止')})
 click('lighter',()=>load(-1));click('heavier',()=>load(1))
 click('zoomIn',()=>scene.zoom(1.15));click('zoomOut',()=>scene.zoom(1/1.15))
 click('focus',()=>scene.setFocus())
 click('reset',()=>switchView('free'))
 for(const k of ['muscle','bone'])click(k+'View',()=>{mode=k;el('isolate').checked=false;displayState()})
 el('isolate').onchange=()=>{if(el('isolate').checked && scene.state.view==='body')scene.changeView('free');displayState()}
 $$('#options input').forEach(n=>n.onchange=()=>{el('grid').hidden=!el('gridOpt').checked;schedule()})
 scrub.oninput=()=>{interacting();seek(+scrub.value/1000)}
 scrub.onpointerdown=()=>play(false)
 $$('.phases button').forEach(n=>n.onclick=()=>seek(+n.dataset.jump/1000))
 const plot=$('.plot')
 function seekCurve(e){const r=plot.getBoundingClientRect();interacting();seek(6*(e.clientX-r.left)/r.width)}
 plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);seekCurve(e)}
 plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))seekCurve(e)}
 document.addEventListener('keydown',e=>{
  if(e.target.matches('[data-param],select')||el('dialog').open||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape'){
   if(lab)showAdjust(false)
   closeMenus()
   if(document.body.classList.contains('immersive')){document.body.classList.remove('immersive');fullscreenChanged()}
  }
  if(e.code==='Space'&&!e.repeat&&!e.target.matches('input[type=checkbox],button:not(#play)')){play(!playing);e.preventDefault()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){seek(t+(e.key==='ArrowRight'?.05:-.05));e.preventDefault()}
  if(e.key.toLowerCase()==='r')switchView('free')
  if(e.key==='+'||e.key==='=')scene.zoom(1.13)
  if(e.key==='-')scene.zoom(1/1.13)
 })
 const pointers=new Map()
 let action='',selection=null,start,offset,prevAngle
 function local(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function dual(){
  const [a,b]=pointers.values()
  return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 canvas.onpointerdown=e=>{
  if(!ready)return
  const p=local(e);pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId)
  if(pointers.size>1){action='pinch';return}
  selection=scene.pick(p.x,p.y)
  action=e.button===2||e.shiftKey?'pan':selection==='handle'?'weight':'orbit'
  start=p
  if(action==='weight'){
   play(false);prevAngle=angleAt(t);const h=scene.points().hand
   offset={x:h.x-p.x,y:h.y-p.y}
  }
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointermove=e=>{
  const p=local(e),prev=pointers.get(e.pointerId)
  if(!prev)return
  interacting()
  if(pointers.size===2){
   const before=dual();pointers.set(e.pointerId,p);const after=dual()
   scene.zoom(after.d/Math.max(3,before.d));scene.move(after.x-before.x,after.y-before.y,true);return
  }
  pointers.set(e.pointerId,p)
  if(action==='weight'){
   const a=scene.drag(p.x+offset.x,p.y+offset.y)
   if(a!==prevAngle){t=getTime(ex,a,(a-prevAngle)*(ex.range[1]-ex.range[0])<0);prevAngle=a;schedule()}
  }else if(action==='orbit'||action==='pan')scene.move(p.x-prev.x,p.y-prev.y,action==='pan')
 }
 function end(e){
  if(!pointers.has(e.pointerId))return
  const p=local(e)
  if(e.type==='pointerup'&&action==='orbit'&&Number.isInteger(selection)&&Math.hypot(start.x-p.x,start.y-p.y)<5){toggle(selection)}
  pointers.delete(e.pointerId);if(pointers.size===0)action=''
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 canvas.onwheel=e=>{e.preventDefault();interacting();scene.zoom(Math.exp(clamp(-e.deltaY*.0012,-.22,.22)))}
 canvas.ondblclick=()=>switchView('free')
 new ResizeObserver(schedule).observe(canvas)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)play(false)})
}
try{
 installSize(currentSize)
 wire()
 scene=createScene(canvas,schedule)
 ready=true
 openShared();update();el('loading').hidden=true
 document.fonts.ready.then(schedule)
}catch(e){
 console.error(e)
 el('loading').innerHTML='三维模型暂时无法显示。<br>请重新加载页面，或尝试使用新版浏览器。<button onclick="location.reload()" style="color:var(--accent)">重新加载</button>'
}
