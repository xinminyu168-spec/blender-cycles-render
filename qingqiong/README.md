# 焰穹纪 · 青穹殿

从 [青穹殿入口](./index.html) 进入。下载后保留整个 qingqiong 文件夹，解压并用支持 WebGL 2 的新版 Chrome 或 Edge 打开 index.html。无需安装游戏客户端或启动服务器。

## 观看

- 拖动转头，滚轮或双指推拉。W A S D 飞行，Q 和 E 升降，Shift 加速。手机左侧摇杆移动，右侧加减升降。
- M 选择观景点，方向键切换，空格巡游，N 切换昼夜，H 隐藏界面，F 全屏，R 回起点。右上角可开启林间声景或保存纯场景截图。
- 默认显示三维实景。高清原画使用委托人补发的 6752 × 2880 原始 JPEG，按需载入，未经缩小或二次压缩。滚轮、双击或双指放大，1 : 1 按物理像素查看。独立原画用于美术对照。

## 尺度和方法

世界单位为米，Y 向上。初始视点在 (0, 1.82, 132)，朝向负 Z，仰角为 atan(0.244)，以首张 1280 × 546 参考图估算焦距 795 像素。以 3 米为建筑层高，屋架、飞檐、架空平台另计。主楼群依树根地势设置不同高度的台基。单张参考图没有标定数据，树背、隐藏地形和尺寸均为推断。采用自由观察相机，可穿过建筑和枝叶，不模拟人物碰撞。

树屋通过双道绕枝抱箍、四根吊索、平台底梁和后置交叉索构成承重路径。桥面按跨度下垂，陡坡改为台阶。这是视觉结构设计，未做材料强度、风荷载或活树生长的工程校核。

## 开发

Node 24 与 pnpm 11。执行 `pnpm install --frozen-lockfile` 和 `node build.mjs`，启动静态服务器或直接打开页面。交付包含预编译包 play.js、离线资源包 pack.js 与全部必要资源。动物雕刻源见 art/sculpt.py，Blender 5.3 可在后台运行该脚本重新生成网格。浏览器用 DecompressionStream 解码量化顶点包。场景由可复现种子的曲线扫掠、实例化、分层叶簇、体积光采样、景深遮蔽与泛光构成。材质使用直接光与天空光近似，不含离线路径追踪。

## 资源与技术参考

- [Three.js](https://threejs.org/) r180，许可见 THREE-LICENSE.txt。构建器 [esbuild](https://esbuild.github.io/)。
- [Poly Haven CC0](https://polyhaven.com/license) 的 [Bark Brown 02](https://polyhaven.com/a/bark_brown_02)、[Forest Ground 04](https://polyhaven.com/a/forest_ground_04)、[Mossy Rock](https://polyhaven.com/a/mossy_rock)、[Rough Wood](https://polyhaven.com/a/rough_wood)。包中也含 [Mossy Cobblestone](https://polyhaven.com/a/mossy_cobblestone) 备选材质。
- 参考 [SpeedTree 叶簇](https://docs.unity.com/en-us/speedtree-modeler/10/clusters)、[实时体积光](https://cg.iit.bme.hu/~szirmay/lightshaft.pdf)、[树上悬挂结构示意](https://patents.google.com/patent/US20050269158A1/en) 和 [NVIDIA 大地形分级渲染](https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-2-terrain-rendering-using-gpu-based-geometry) 的方法。场景生成、着色器、控制及音效代码为本项目编写。
- 《焰穹纪》设定与原图由委托人提供。未上传原始设定集。上述第三方开源许可不适用于委托素材。
