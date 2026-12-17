# KineLab 运动解剖实验室

36 个训练动作，包括 30 个上肢和 6 个腿臀动作，可切换单手和双手、对称杠铃和龙门架器械。动作调节支持同一进度的姿势对照、腕与前臂分区及针对性提示。鼠标和触屏都可旋转视角、调整姿势、切换肌肉和骨架。可通过时间轴或力矩曲线比较抬起、停留、放下三个阶段。

## 观察示例

- 在动作库搜索「小圆肌」或「冈上肌」，再打开一个动作。切换到背面查看肩袖，点「单独聚焦」分辨深层结构。大圆肌和喙肱肌也能独立高亮，两者均不属于肩袖。
- 选择「腿臀」，练习徒手或哑铃深蹲、髋铰链、罗马尼亚硬拉与提踵。在「细分肌群」中同时勾选多块肌肉，在「动作调节」中对比不同前倾和膝踝角度。
- 31 个肌肉或肌群分区按动作列出，部分是肌群或同一肌肉的分部。73 种动作与器械组合包含徒手变式。

## 离线与部署

dist/index.html 是完整单文件网页，可改名为 KineLab.html 后在现代浏览器中打开。dist/KineLab-Deploy.zip 是可直接解压到静态站点根目录的部署包。运行时不从第三方加载脚本、字体或模型。可以先在动作库选「俯身」再点标题旁的角度，在侧视图比较各角度的力矩。手臂轨迹避让时，计算采用实际显示的握点和关节。

## 本地构建

需要 Node.js 20 或更高版本。进入解压后的目录运行以下命令。

```sh
npm ci
npm run build
node test.mjs
WIRE=1 LIMIT_MM=6 node contact.mjs bent sweep
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

用现代浏览器访问 http://127.0.0.1:3000/ 。构建产物 dist/index.html 已内嵌全部运行资源，可以单独保存。部分受管设备会限制打开本地 HTML 文件。

## 文件

- index.html 和 style.css 定义界面与移动端布局。
- main.js 管理播放、输入、标注、曲线及教学文案。
- 缺少 WebGL 2 时 raster.js 使用同一网格进行软件光栅化。scene.js 管理 Three.js 渲染、选取、标注投影和相机。
- lower.js 处理腰髋、膝和踝的联动，clearance.js 检查手、腕和器械在腹部及大腿前的活动空间。extra.js 和 upper.js 拓展动作库。legs.js 解算下肢姿势，details.js 管理肩部细分结构。
- motion.js 包含动作参数、动作阶段、姿态解算与外力矩估算。rig.js 处理骨骼关节与网格的近似形变。cable.js 构建绳索器械并计算绳索切线。
- weight.js 构建握姿和哑铃。bar.js 构建直杆、曲杆和双头绳。coach.js 提供动作提示与术语解释。
- geo.bin、data.json 为已简化的模型缓冲及其索引，含不同精度的网格。每组分别存储位置、法线、遮蔽值、肌腱权重和差分索引。长度和偏移由 data.json 提供，具体解码见 scene.js。
- thumbs 为肌肉结构的缩略图。
- build.mjs 压缩模型并将样式、字体、脚本及所有资源嵌入 HTML。
- 在本目录执行 python3 package.py 可在项目根目录生成源码压缩包，不随公开网页发布。

## 教学边界

一轮 6 秒。上肢外力矩按关节中心、外力作用点与方向估算，取位置矢量与外力叉积的模。共用器械按双手均分外力，独立器械按单侧计算。哑铃重力竖直向下，绳索按理想 1∶1 滑轮的切线方向拉动手柄，忽略肢体自重、摩擦和惯性。下肢按双侧对称和准静态模型估算，膝、髋考虑分段体重和两手负荷，踝按前脚掌的简化支撑点估算。肌肉随姿势形变是教学示意。颜色区分结构。亮度由动作角色、姿势、外力臂与负荷等启发式规则生成，不能衡量个人肌力或激活率。模型对腹部、下肢、手臂和常用器械做近似避让。D 形把手按整个动作采样，在不改变滑轮高度的前提下选择朝向和滑轮水平位置。几何包络和离散采样不能覆盖全部网格接触，极端姿势仍可能有局部重叠。

## 模型和许可

- BodyParts3D - The Database Center for Life Science - CC BY-SA 2.1 Japan. https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html · https://creativecommons.org/licenses/by-sa/2.1/jp/
- Z-Anatomy - The libre 3D atlas of anatomy · Gauthier Kervyn 等。https://github.com/Z-Anatomy
- 已对人体结构做筛选、减面、网格合并、重新着色、缩略图渲染和动画适配。改编的人体模型及缩略图按 CC BY-SA 4.0 共享，详见 https://creativecommons.org/licenses/by-sa/4.0/ 。
- Three.js、Lucide、Inter 及 fflate 的许可文本随构建后的 HTML 一起提供。
