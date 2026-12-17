import ledger from './review.json' with {type:'json'}
// Relevance is to a movement family and measured outcome, never the simulated scores.
export const papers=[
 [36810497,'Coratella · 2023','双手弯举 · 肩屈与杠型','表面肌电','barCurl ezCurl','curl hammer reverseCurl cable','10 名健美运动员用 8RM 负荷做 6 次。直杆和曲杆弯举中，加入肩屈时肱二头肌在抬起阶段的肌电较高，放下阶段则相反。','同一改动在不同阶段可有不同表现。不能据此要求所有人抬肘，也不能推算每个角度的肌力。'],
 [36976950,'Coratella · 2023','弯举 · 握法与阶段','表面肌电','barCurl','curl ezCurl hammer reverseCurl cable','10 名竞技健美运动员比较双手旋后、旋前和中立握法。上举时旋后握的肱二头肌与肱桡肌肌电较高。','不能把上举结果照搬到回程，也不代表单手、不同把手或不同负重下的个人排名。'],
 [24662157,'Andersen · 2014','高位下拉 · 握距','肌电与负荷','seatedPull','latPull','15 名男性使用肩峰间距的 1、1.5、2 倍正握做 6RM 下拉。全程背阔肌肌电相近，单看离心阶段，宽握高于窄握。','整段与分阶段统计可以不同。没有证据说明握得越宽就一定越好。'],
 [34198674,'Saeterbakken · 2021','杠铃卧推 · 握距','肌电与负荷','bench','','28 名男性比较三种握距的 6RM 卧推。总体上宽握时肱三头肌肌电低于中握和窄握。','训练经验不同的亚组结果有差异，研究并未确定你的最佳握距。'],
 [33596542,'Straub · 2021','深蹲 · 躯干与小腿前倾','关节力矩','','squat dbSquat','16 人完成 8 种杠铃深蹲。在屈膝 60° 和 90° 处，躯干前倾增加与伸膝力矩降低相关，小腿前倾增加则相反。','器械和负荷位置与徒手、哑铃版本不同。伸膝力矩无法分配到某一块股四头肌。'],
 [38156065,'Kinoshita · 2023','提踵 · 站姿与坐姿','肌肉体积','calfRaise dbCalfRaise','','14 名未训练者一侧腿站姿、另一侧坐姿，训练 12 周。站姿的腓肠肌体积增幅较大，比目鱼肌增幅相近。','这是长期训练结果，不能推断某次提踵的即时刺激。'],
 [26383875,'Prinold · 2016','引体向上 · 握法与肩胛','运动学','pullup','seatedPull','11 名常做引体向上的参与者比较三种握法。不同握法下肩胛骨运动轨迹存在差异。','轨迹差异不能单独预测个人损伤，也不能说明肌肉激活强度。'],
 [15296366,'Reinold · 2004','肩外旋 · 冈下肌与小圆肌','肌内肌电','','externalRotation highRotation','10 名健康受试者比较 7 种肩部练习。侧卧肩外旋的冈下肌和小圆肌肌电在所测练习中最高。','侧卧、站姿绳索及高位外旋的阻力方向不同，结果不能直接移植。'],
 [40692697,'Larsen · 2025','侧平举 · 哑铃与绳索','肌肉厚度','lateral','scaption','24 名有训练经验者训练 8 周，匹配动作幅度后两种器械的三角肌中束厚度增长相近。','个别角度的力矩差异不能直接预测长期增肌差异。'],
 [19197209,'Fenwick · 2009','划船 · 躯干负荷','脊柱负荷','row','underRow lowRow highRow','7 名健康男性比较 3 种划船。站姿俯身划船的腰椎负荷估计高于反向划船。','样本较小。负荷差异不能直接解释为个人受伤风险。'],
 [40085810,'Crawford · 2025','罗马尼亚硬拉 · 腘绳肌','肌肉结构','','rdl hipHinge','偏重离心的罗马尼亚硬拉与北欧腿弯举训练 6 周后，肌束长度、羽状角和肌肉横截面积的变化相近。','训练方案、器械与本演示有差异，不能预测单次动作中肌束的实时长度。'],
 [32153422,'Hussain · 2020','下压 · 速度和疲劳','表面肌电','pushdown','','25 人以不同速度和强度进行肱三头肌下压至力竭。三个头的肌电疲劳表现随条件而异。','本模型未模拟疲劳，不能根据亮度判断力竭或决定安全负重。']
]
const matches=(s,id)=>s.split(' ').includes(id)
export function showResearch(ex,details){
 const el=id=>document.getElementById(id)
 const grade=p=>matches(p[4],ex.id)?2:matches(p[5],ex.id)?1:0
 const relevant=papers.filter(grade).sort((a,b)=>grade(b)-grade(a))
 const review=ledger[ex.id]
 const status=review.status==='reviewed'?'已复核部分内容 · '+review.scope+' · '+review.reviewer+' · '+review.date:'待独立专业复核'
 el('dialogTitle').textContent='研究依据与局限'
 el('dialogBody').innerHTML=`<section class="papers"><h3>${ex.title}</h3>
 <div class="reviewState"></div>
 <p>按研究与动作的相关性分级。A 为同类动作，B 为相近动作，C 为本库暂无对应研究。分级不评价研究质量。即便是 A，器械、负荷和人群也可能不同。</p>
 <div class="calBar"><button id="byAction">当前动作 · ${relevant.length}</button><button id="allPapers">全部 · ${papers.length}</button></div>
 <input id="queryPaper" type="search" aria-label="搜索文献" placeholder="搜索肌肉、动作、作者或 PMID">
 <div id="paperList"></div><p class="calHint">根据 PubMed 摘要整理，非系统综述。RM 指某一负重下最多能完成的重复次数。打开外部文献需联网。</p>
 <details><summary>复核流程与勘误</summary>按动作核对关节轴、力线、教学用语及适用人群。复核需记录资质、版本、范围和利益冲突。<br><a target="_blank" rel="noreferrer" href="https://github.com/lemonhamburger05/KineLab/blob/main/src/REVIEW.md">查看复核清单</a>　<a target="_blank" rel="noreferrer" href="https://github.com/lemonhamburger05/KineLab/issues/new?title=${encodeURIComponent('内容复核 · '+ex.name)}">反馈疑点</a>　仅描述动作、阶段和资料出处，请勿在公开反馈中提交个人信息或影像。</details>
 <div class="studyNotes">${details}</div></section>`
 el('dialogBody').querySelector('.reviewState').textContent=(relevant.length?grade(relevant[0])===2?'A · 同类动作':'B · 相近动作':'C · 教学推断')+'　'+status+'。亮度是教学估计，个人比例只改变几何条件。'
 let all=false
 const render=()=>{
  const query=el('queryPaper').value.trim().toLowerCase()
  el('byAction').setAttribute('aria-pressed',String(!all));el('allPapers').setAttribute('aria-pressed',String(all))
  el('paperList').innerHTML=(all?papers:relevant).filter(p=>p.join(' ').toLowerCase().includes(query)).map(p=>{
   const [id,author,title,type,,,result,limit]=p
   return `<article><small>${['其他动作','B · 相近动作','A · 同类动作'][grade(p)]}　${type}</small><h4>${title}</h4><p>${result}</p><div>${limit}</div><a target="_blank" rel="noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/${id}/">${author}　PMID ${id} ↗</a></article>`
  }).join('')||'<p class="calHint">没有匹配的研究。可切换到全部文献，或查看下方模型假设。</p>'
 }
 const mode=v=>{all=v;el('queryPaper').value='';render()}
 el('byAction').onclick=()=>mode(false);el('allPapers').onclick=()=>mode(true);el('queryPaper').oninput=render
 mode(false);el('dialog').showModal();el('dialog').scrollTop=0
}
