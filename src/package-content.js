import {strToU8,zipSync} from 'fflate'
const instructions=`KineLab 运动解剖实验室
39 个动作 · 76 种动作和器械组合

离线使用
解压后，使用电脑上的 Chrome、Edge、Safari 或 Firefox 打开 index.html。也可以把 index.html 单独改名为 KineLab.html 后转发。模型、字体、程序均已内嵌，无需登录或联网。手机聊天软件的文件预览可能无法运行 3D 网页，请先保存文件，再用支持本地 HTML 和 JavaScript 的浏览器打开。若设备不允许打开本地网页，请使用静态部署方式。

我的模型
输入身高后，使用本机照片或视频标记同侧关节，或手填尺寸。操作无需联网，默认不保存。对比同一动作下的估算外力矩。点「亮度为估计」查看研究与局限，打开 PubMed 原文页面时才需联网。肌肉亮度不能用于判断实际发力或个人训练效果。

查看细分肌群
在动作库按肌肉搜索。可用「绳索肩外旋」查看冈下肌和小圆肌，用「徒手深蹲」对比臀大肌和股外侧肌。点「细分肌群」选择多块肌肉或单独聚焦。发力仅作教学示意。

体验俯身对比
选择「动作库」中的「俯身」，打开俯身杠铃划船，点击标题下方的俯身角度。在同一进度下切换不同角度，查看侧面的角度弧线、肌肉亮度与单侧关节外力矩。预设值用于比较，无法替代个人动作评估。

独立部署
把 index.html 直接上传至静态网站根目录并设为默认首页，或在支持解包的静态托管平台上传此 ZIP。无需构建命令、数据库、API 密钥或外部 CDN。请启用 HTTPS，按 text/html 和 UTF-8 提供网页，确保托管环境允许内联脚本和 data: 图片及字体。部署到子目录也可运行。站点可用性取决于域名和托管网络，请在目标网络测试。模型来源与许可见网页内的「操作指南」。

正式版更新后，已转发的离线文件不会自动更新。请重新下载并转发新文件。
`
const fixed={level:7,mtime:new Date(2025,0,1)}
export function createPackage(entry){
 const files={'index.html':entry,'使用与部署说明.txt':strToU8('\uFEFF'+instructions)}
 return zipSync(files,fixed)
}
