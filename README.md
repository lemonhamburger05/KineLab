# KineLab 运动解剖实验室

[打开三维实验室](https://lemonhamburger05.github.io/KineLab/) · [离线部署包](https://lemonhamburger05.github.io/KineLab/KineLab-Deploy.zip)

通过旋转视角、逐帧回放、同时高亮多块肌肉，观察 39 个动作的姿势与相对发力。无需登录，模型、程序和字体都内嵌在网页里。

## 我的模型与研究依据

点「我的模型」输入身高，可在本机选择照片或视频帧标记 8 个位置，也可输入实测尺寸。核对标准和当前比例的力矩，应用后观察 39 个动作。媒体不会上传。点「亮度为估计」查阅研究与限制。所有动作仍待[独立专业复核](src/REVIEW.md)。

## 试一试

- [哑铃弯举](https://lemonhamburger05.github.io/KineLab/#exercise=curl) 点「分段对比」，比较去程、回程相同位置的肘外力矩。点「感受不同？」可以并排观察上臂前移的示例。
- 新增杠铃卧推、坐姿高位下拉、引体向上。肌肉亮度为教学估计，起止点与走向只作示意。可查看 [模型假设与复核清单](src/README.md)。

- [绳索肩外旋](https://lemonhamburger05.github.io/KineLab/#exercise=externalRotation) 对照冈下肌和小圆肌。进入「细分肌群」，勾选其他结构或单独聚焦。
- [徒手深蹲](https://lemonhamburger05.github.io/KineLab/#exercise=squat) 暂停在底部，改变屈膝和躯干前倾角度，比较股外侧肌和臀大肌。
- [站姿提踵](https://lemonhamburger05.github.io/KineLab/#exercise=calfRaise) 查看腓肠肌和深层比目鱼肌。

颜色与亮度是教学示意，不能代表个人肌电、精确受力或医疗评估。

## 本地使用和维护

解压部署包，用现代浏览器打开 index.html 即可离线使用。仓库根目录是 GitHub Pages 的发布目录。完整源代码、测试和模型在 [src](src/README.md) 中。修改后在仓库根目录运行以下命令，再将更新的文件一并提交。

```sh
cd src
npm ci
node test.mjs
npm run build
cp dist/index.html dist/KineLab-Deploy.zip ../
```

## 模型和许可

- BodyParts3D - The Database Center for Life Science - CC BY-SA 2.1 Japan. https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html · https://creativecommons.org/licenses/by-sa/2.1/jp/
- Z-Anatomy - The libre 3D atlas of anatomy · Gauthier Kervyn 等。https://github.com/Z-Anatomy
- 已对人体结构做筛选、减面、网格合并、重新着色、缩略图渲染和动画适配。改编的人体模型及缩略图按 CC BY-SA 4.0 共享，详见 https://creativecommons.org/licenses/by-sa/4.0/ 。
- Three.js、Lucide、Inter 及 fflate 的许可文本随构建后的 HTML 一起提供。
