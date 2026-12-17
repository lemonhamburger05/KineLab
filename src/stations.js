import {Vector3,Group,Mesh,BoxGeometry,MeshStandardMaterial} from 'three'
import {legBody,stance,spinBody,knee,hinge} from './lower.js'
const rad=Math.PI/180
export function registerStations(add,recipes,notes){
 for(const [id,name,en,gear,kg,width,range,yaw] of [
  ['bench','杠铃卧推','Barbell Bench Press','barbell',20,68,[0,100],-56],
  ['pullup','引体向上','Pull-up','rail',65,68,[161,26],-137],
  ['seatedPull','坐姿高位下拉','Seated Lat Pulldown','cableBar',18,74,[161,26],-134]]){
  const bench=id==='bench',seat=id==='seatedPull'
  notes[id]=bench?{cue:'平躺在凳面上，脚踩稳，双手对称。让手腕与前臂对齐，在舒适范围内向上推。',feel:'比较胸前和上臂后侧的参与。上推同时涉及肩水平内收和伸肘。',avoid:'不要用胸部反弹。先用轻负荷和安全保护，独自练习不要试极限重量。'}:
  seat?{cue:'调好座椅和压腿垫，双手正握。把肘带向身体两侧，杆在面前移动。',feel:'下拉需要肩内收与屈肘，背部与手臂可以同时用力。',avoid:'避免向颈后拉或用大幅度后仰甩动配重。回程控制速度。'}:
  {cue:'双手正握单杠，控制身体摆动。把肘向下带，平稳上移至舒适高度。',feel:'手固定在杆上，身体靠近手。观察肘弯曲和上臂靠拢时背部与手臂的配合。',avoid:'不要伸脖子够杆或踢腿借力。若难以控制回落，改用辅助引体或轻重量下拉。'}
  recipes[id]=[gear,[gear],width,180]
  add(id,name,en,'肩','举臂',range,bench?'pec tri deltFront pecTop':'lat teresMajor bic trap',bench?'主力 协同 协同 协同':'主力 协同 协同 稳定',bench?'上推 停留 下放':seat?'下拉 停留 还原':'上拉 停留 回落',kg,yaw,
   {station:true,bench,seat,hanging:id==='pullup',down:seat,bounds:{width:bench?[54,78]:[54,84],lean:seat?[-14,0]:[0,0],scap:[-8,8],wrist:[-8,8],shoulder:[0,0],height:[191,222]},...(seat?{anchor:[0,2.06,-.26],lean:-6}:{})})
 }
}
export function stationBody(ex){
 return ex.bench?legBody(-90*rad,-82*rad,0):ex.seat?legBody(ex.settings.lean*rad,-84*rad,0):legBody(0,0,0)
}
export function stationPose(ex,t,angle,{vector,frame,spread,lu}){
 const x=-ex.settings.width/200
 if(ex.bench){
  const pitch=1+81*t,dx=(x+.167)/lu
  return {upperDir:spread(vector(pitch),Math.max(-.88,dx*(1-.54*t)-.22*(1-t))),foreDir:vector(90),foreFrame:frame(90),forcedX:x,tracking:-5+5*t,upRotation:0}
 }
 const w=ex.settings.width/100
 const lateral=Math.min(.85,(w/2-.17)/lu*(.50+.50*t)+.07*t)
 const beta=168+5*t-26*t**4
 return {upperDir:spread(vector(angle),-lateral),foreDir:vector(beta),foreFrame:frame(beta),forcedX:x,tracking:4-10*t}
}
export function lockRail(body,center){
 const grip=spinBody(center,body)
 const offset=new Vector3(0,2.17-grip.y,.20-grip.z)
 const state=stance(body)
 for(const key of ['shift','kneeShift','ankleShift'])state[key].add(offset)
}
function hingeHeight(flat){
 const angle=(flat?-82:-84)*rad
 return knee.y+(hinge.y-knee.y)*Math.cos(angle)-.013*Math.sin(angle)-(.445+.415*Math.cos(angle)-.013*Math.sin(angle))
}
export function stationProps(){
 const group=new Group(),seat=new Group(),bench=new Group()
 group.add(seat,bench)
 function block(obj,w,h,d,x,y,z,color=0x494e59){
  const mesh=new Mesh(new BoxGeometry(w,h,d),new MeshStandardMaterial({color,roughness:.67,metalness:.24}))
  mesh.position.set(x,y,z);obj.add(mesh)
 }
 for(const obj of [seat,bench]){
  const flat=obj===bench
  const delta=hingeHeight(flat)
  obj.position.y=delta
  block(obj,.315,.072,flat?1.08:.37,0,flat?.36:.348,flat?-.79:-.37,0x282f37)
  for(const z of flat?[-1.12,-.42]:[-.45,-.27]){
   block(obj,.065,.325,.075,0,.165,z)
   block(obj,.47,.042,.096,0,.02,z)
  }
 }
 block(seat,.43,.063,.085,0,.602,-.16,0x323a44)
 for(const s of [-1,1])block(seat,.034,.37,.034,.22*s,.43,-.16)
 return {group,set(ex){bench.visible=!!ex.bench;seat.visible=!!ex.seat}}
}
