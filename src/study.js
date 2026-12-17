// Representative attachment regions. A line of action is not a muscle fascicle.
export const attachments={
 bic:['肩胛骨盂上结节与喙突','桡骨粗隆及前臂筋膜','两头向下汇合，跨肩和肘'],
 brach:['肱骨前面下半部','尺骨粗隆与冠突','沿上臂前方向下'],
 brad:['肱骨外上髁上嵴','桡骨茎突附近','沿前臂拇指侧向下'],
 tri:['肩胛骨盂下结节与肱骨后面','尺骨鹰嘴','三头向肘后汇聚，长头还跨肩'],
 deltFront:['锁骨外侧段','肱骨三角肌粗隆','自肩前向下外侧'],
 deltSide:['肩峰','肱骨三角肌粗隆','肩外侧，多羽状排列'],
 deltBack:['肩胛冈','肱骨三角肌粗隆','自肩后向下外侧'],
 pec:['锁骨内侧、胸骨和上部肋软骨等','肱骨结节间沟外侧唇','扇形向上臂汇聚，各束方向不同'],
 pecTop:['锁骨内侧半','肱骨结节间沟外侧唇','向下外侧汇入胸大肌腱'],
 trap:['枕骨、项韧带、颈胸椎棘突','锁骨外侧、肩峰和肩胛冈','上束斜向下，中束近水平，下束斜向上'],
 lat:['下胸椎棘突、胸腰筋膜、髂嵴与下位肋等','肱骨结节间沟底','从背部向腋后方汇聚'],
 supra:['肩胛骨冈上窝','肱骨大结节上部','从肩胛冈上方向外'],
 cuff:['肩胛骨冈下窝','肱骨大结节中部','自肩胛骨后面向外上方'],
 teresMajor:['肩胛骨下角后面附近','肱骨结节间沟内侧唇','向外上方绕至肱骨前内侧'],
 teresMinor:['肩胛骨外侧缘后面','肱骨大结节下部','斜向外上方'],
 subscap:['肩胛下窝','肱骨小结节','从肩胛骨肋面向外汇聚'],
 coraco:['肩胛骨喙突','肱骨中段内侧','沿上臂内侧向下'],
 radial:['肱骨内、外上髁及外上髁上嵴等','第 2、3 掌骨底附近','拇指侧多条屈、伸肌，走向和作用不同'],
 ulnar:['肱骨内、外上髁与尺骨等','豌豆骨及第 5 掌骨底等','小指侧屈、伸肌，不能合成单一肌长'],
 gluteMax:['髂骨后部、骶骨和尾骨等','髂胫束和股骨臀肌粗隆','斜向下外方'],
 gluteMed:['髂骨外面','股骨大转子','扇形向下汇聚'],
 vastLat:['股骨大转子附近与粗线外侧唇等','经髌骨与髌韧带至胫骨粗隆','向下内侧汇入股四头肌腱'],
 vastMed:['股骨转子间线与粗线内侧唇等','经髌骨与髌韧带至胫骨粗隆','向下外侧汇入股四头肌腱'],
 rectFem:['髂前下棘及髋臼上缘附近','经髌骨与髌韧带至胫骨粗隆','沿大腿前方，跨髋和膝'],
 bicFem:['坐骨结节与股骨粗线等','腓骨头','沿大腿后外侧，短头不跨髋'],
 semiT:['坐骨结节','胫骨近端内侧鹅足区','沿大腿后内侧向下'],
 semiM:['坐骨结节','胫骨内侧髁后面','沿大腿后内侧深层向下'],
 adductor:['耻骨下支、坐骨支和坐骨结节','股骨粗线、内收肌结节等','扇形分布，不同束作用不同'],
 gastroc:['股骨内外侧髁附近','跟腱至跟骨后面','两头向下汇合，跨膝和踝'],
 soleus:['胫骨比目鱼肌线与腓骨近端等','跟腱至跟骨后面','在腓肠肌深面向下'],
 tibAnt:['胫骨外侧髁与外侧面等','内侧楔骨和第 1 跖骨底','沿小腿前方转向足内侧']
}
// Predict only simple excursion directions. Never estimate fascicle length in mm.
export function lengthCue(a,k,phase){
 const i=a.keys.indexOf(k)
 if(phase===1)return '姿势保持 · 肌纤维长度未知'
 let shortening
 if(k==='brach'||k==='brad'||(['bic','tri'].includes(k)&&a.joint==='肘'&&!['facePull','highRow'].includes(a.id))){
  if(a.joint==='肘')shortening=(a.range[1]>a.range[0])!==(k==='tri')
 }else if(a.pattern==='squat'&&['vastLat','vastMed','gluteMax'].includes(k))shortening=false
 else if(a.pattern==='hinge'&&k==='gluteMax')shortening=false
 else if(a.pattern==='calf'&&['gastroc','soleus','tibAnt'].includes(k))shortening=k!=='tibAnt'
 else if(['externalRotation','highRotation','internalRotation'].includes(a.id)&&['cuff','teresMinor','subscap'].includes(k))shortening=(a.id==='internalRotation')===(k==='subscap')
 else if(['lateral','scaption'].includes(a.id)&&['deltSide','supra'].includes(k))shortening=true
 else if(a.bench&&k==='pec')shortening=true
 else if(['seatedPull','latPull','pullup','pulldown'].includes(a.id)&&['lat','teresMajor'].includes(k))shortening=true
 if(shortening===undefined)return a.roles[i]==='稳定'?'以稳定为主 · 长度未判定':'多束或多关节影响 · 长度未判定'
 return (shortening!==(phase===2)?'趋于缩短':'趋于伸长')+' · 按主要关节推断'
}

export function experiment(a){
 const pair=(key,value,label,watch,check,view='side')=>({key,value,label,watch,check,view})
 if(a.station)return pair('width',56,'改变双手握距','比较肘的位置与前臂倾角。握距会改变外力臂，无法据此判定哪块肌肉增长更多。',a.bench?'看腕是否折向手背，身体和脚是否稳定。':'看身体是否摆动、左右肘是否同步，避免伸颈够杆。','front')
 if(a.pattern==='squat')return pair('lean',40,'增加前倾','下蹲深度不变时，比较臀部位置和膝外力矩。前倾本身不能判定动作对错。','从侧面看脚跟是否抬起。若抬起，先缩小下蹲幅度，复查脚掌接触。')
 if(a.pattern==='hinge')return pair('depth',30,'增加屈膝','保持相同前倾，对照臀部后移和膝盖前移的幅度。','若俯身变成深蹲，先徒手尝试让臀部向后移动，保持背部自然。')
 if(a.pattern==='calf')return pair('depth',18,'缩小提踵幅度','观察脚跟高度。不同幅度下的支撑点会改变，当前模型固定在前脚掌。','检查脚踝有无外翻或弹跳。扶稳后放慢回落，不要强求高度。')
 if(['externalRotation','internalRotation','highRotation'].includes(a.id))return pair('shoulder',12,'上臂前移','留意肘的位置和手腕方向。显示的是肩外力矩总量，不能代表单一旋转分量。','保持肘位置相对稳定，避免整个人转身带动手。先空手观察。','front')
 if(['lateral','scaption','yRaise','shrug','press','front'].includes(a.id))return pair('lean',a.id==='yRaise'?42:10,'改变躯干倾角','观察手相对肩的水平距离。抬臂需要肩胛参与，斜方肌有感觉并不自动说明代偿。','看起始时是否先摆动躯干。可减轻负重后复查，允许肩胛自然上回旋。')
 if(a.id==='wristCurl')return pair('shoulder',14,'前移上臂','留意前臂倾角如何改变腕部外力矩。','观察肘部是否跟着上下移动。先支撑前臂再轻负荷复试。')
 if(a.joint==='肘'&&!['facePull','highRow'].includes(a.id))return pair('shoulder',15,'肘向前移','比较肘到阻力线的距离。肘前移会改变几何关系，不能单独用来判断肱二头肌的刺激。','若目标是固定上臂屈伸肘，侧面拍一组轻负重动作，看肘是否随手大幅前后移动。')
 if(a.anchor)return pair('height',a.settings.height>a.limits.height[0]+15?a.limits.height[0]:a.limits.height[1],'改变滑轮高度','比较绳索方向与肩、肘的位置。设备标重可能与手上实际张力不同。','核对滑轮高度与传动比。观察是否用身体摆动替代手臂运动。')
 return pair('lean',a.lean?38:12,'改变躯干倾角','对比躯干和器械的相对位置。手臂与背部可能共同发力。','检查每次重复的躯干倾角是否一致，减重后再比较肘与肩的路径。')
}
export const evidence=`<h3>怎样读这些结果</h3>
<p><b>模型计算</b>　外力矩由姿势、阻力方向和负荷推算。在其他条件相同的情况下，外力线离关节中心越远，外力矩越大。它不能分解出每块肌肉的张力。</p>
<p><b>教学推断</b>　角色、收缩类型和长度趋势根据常见解剖功能简化。不同肌束、跨关节效应、肌腱弹性和共同收缩可能改变结果。亮度采用人为设定的权重，无个人标定，不宜跨肌肉或动作排名。</p>
<p><b>无法判定</b>　影像标点只用于估计肢段比例，网页不测量训练姿势、速度、疲劳或肌电。没有感到酸胀不等于动作无效，感受强也不能证明增肌效果更好。</p>
<h3>可查阅的依据</h3>
<p><a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs" target="_blank" rel="noreferrer">OpenStax《解剖与生理学》11.5 上肢</a> · <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs" target="_blank" rel="noreferrer">11.6 下肢</a>　核对主要附着区和功能。</p>
<p><a href="https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2017.00985/full" target="_blank" rel="noreferrer">Vigotsky 等，Interpreting Signal Amplitudes in Surface Electromyography Studies in Sport and Rehabilitation Sciences</a>　即便有表面肌电，也不能简单换算成肌力或长期增肌效果。</p>
<p>上述资料提供原理依据。网站的动作轨迹、配色算法和训练提示尚未逐项经过专业人员独立审核或人体实验验证。外链需联网。</p>`

// Illustrative movement deviations, only used in the comparison viewer.
export function deviationExample(a){
 if(['barCurl','curl','hammer','ezCurl','reverseCurl'].includes(a.id)&&!a.anchor)return ['shoulder',20,'肘部前移','以固定上臂弯举为目标，观察 B 在上举时肘逐渐前移。若这是无意的，可减重后再看肘的位置。']
 if(['lateral','press','front','scaption'].includes(a.id)&&!a.anchor)return ['lean',-10,'上举时后仰','B 在抬臂时逐渐后仰。若目标是保持躯干稳定，缩小抬臂幅度，再试着保持胸廓与骨盆相对稳定。']
 if(['row','underRow'].includes(a.id))return ['lean',-19,'拉起时抬身','B 拉起时逐渐直起躯干。若想固定髋角，先轻负荷分开练习俯身和拉肘。']
 if(a.seat)return ['lean',-8,'下拉时后仰','B 随下拉逐渐后仰。若计划固定躯干，先减轻配重并核对压腿垫。']
 return null
}
