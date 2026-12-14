# 焰穹纪 · 青穹殿

[青穹殿](./index.html) 与 [苍穹林海](./world.html) 是相连的两张实时三维网页。建议先从青穹殿看起，再点右下的「探索林海」。下载后保留整个 qingqiong 文件夹，解压并用支持 WebGL 2 的新版 Chrome 或 Edge 打开 index.html。无需安装游戏客户端或启动服务器。

## 观看

- 拖动转头，滚轮或双指推拉。W A S D 飞行，Q 和 E 升降，Shift 加速。手机左侧摇杆移动，右侧加减升降。
- G 进入上帝视角。拖动环绕，右键或双指平移，滚轮或双指缩放，双击要看的物件更换环绕中心。「俯视」可配合「隐冠」查看街巷。「环绕」让相机自动绕行一周，再按 G 可从当前位置接手飞行。
- 按 X 或点上帝视角中的「剖面」进入树腹。可拖动 1.8–42 米高度滑杆，亦可直达门厅、草木房、藏契阁、正殿。再按 X 恢复整树。
- J 启动「入殿」。沿约 99.62 米的连贯路线，从树根石阶穿过门厅、草木房和藏契阁，到达树心正殿。可暂停、改速、拖动进度或中途转为自由飞行。
- 在青穹殿按 C 进入同机位对照。左侧看原画，右侧看实时三维。拖动分界线，或选全景、正殿、门厅、西枝、东枝、鹿鸣坡再放大平移。Home 看整幅三维，End 看整幅原画。Esc 退出。
- T 可选晴光、晨雾、雷雨、晚秋、落雪、雨后、春日花信、暮霞或一分钟轮转。在「听雨潭」轻点水面泛起波纹。按 Q 沉入水下，E 浮出。
- M 选择观景点或在林海地图上落点，方向键切换，空格巡游，N 切换昼夜，H 隐藏界面，F 全屏，R 回起点。右上角可开启林间声景或保存纯场景截图。
- 默认显示三维实景。高清原画使用委托人补发的 6752 × 2880 原始 JPEG，按需载入，未经缩小或二次压缩。滚轮、双击或双指放大，1 : 1 按物理像素查看。独立原画用于美术对照。

## 尺度和方法

世界单位为米，Y 向上。初始视点在 (0, 1.82, 132)，朝向负 Z，仰角为 atan(0.244)，以首张 1280 × 546 参考图估算焦距 795 像素。以 3 米为建筑层高，屋架、飞檐、架空平台另计。四座主要房间与三条上行阶道在同一块树体中开凿，东侧根部另设小屋。台基间保留厚木、屋架与楼梯。水平剖面沿真实网格求交。外部有 11 处主要悬居与桥亭。单张参考图没有标定数据，树背、隐藏地形和尺寸均为推断。采用自由观察相机，可穿过建筑和枝叶，不模拟人物碰撞。

西枝与东枝有 11 处木台，42 根主吊索和 2 处主斜撑。吊点沿实际枝杈截面安置。偏离主干较远的木台从侧枝引下吊索，平台底梁和后侧交叉索一起约束摆动。桥面按跨度下垂，陡坡设踏步。三处货篮靠卷扬索升降，按变绳长阻尼摆近似风中的偏移。悬居为视觉结构设计，尚未进行材料强度、风荷载、连接件和活树生长的工程校核。

四层门槛的设计标高分别为 6.84、12.21、15.81、23.76 米。剖面切开后能看见墙后的树心与连接各层的梯井。室内门后进深按图纸从约 9.28 米到 12.08 米。以上均为三维设计尺寸。

青穹殿包含林荫前景、树心殿室、东西悬街、檐下住户、听雨潭及水下环境。晴雨、风、树叶、木瓦积雪、鱼群、飞鸟和林间声景在浏览器实时更新。使用水面镜像、深度吸收、水下焦散和局部波纹近似水体。风、动物行为、四季和水流属于视觉和声音模拟，未求解完整的动物生态、流体和气候系统。

苍穹林海沿东西 4,000 米、南北 2,500 米铺开，水平投影 10 平方千米。以青穹为原点，−Z 指向北。三千丈按约一万米推演。林海用分块地形、程序植被与多级细节表现远景。夜市、月语花海、垂天瀑、枯黄林带和忘语之根等的确切位置与可见细节按设定演绎。外围房屋、树木的几何与室内细节少于青穹殿。

## 树腹与悬街

`art/chambers.json` 记录室内净宽、楼板高度、入口与阶梯的配合尺寸。`art/heartwood.py` 对树身和根脊求并，再减去房间、阶井、露台与连通廊。生成体以 16 位坐标压缩存放。运行环境需要 Python、NumPy、SciPy、scikit-image 及 fast-simplification。执行 `python art/heartwood.py .1625 128360` 可以重建网格。`src/heart.js` 与 `src/joinery.js` 负责同坐标系内的踏步、四层开口、弧形露台和屋面。`src/dwell.js` 生成抱箍与悬屋，`src/section.js` 负责水平剖切。正面可见位置尽量依据透视拟合，入口后的动线和背面空间属于创作性补全。

## 开发

Node 24 与 pnpm 11。执行 `pnpm install --frozen-lockfile` 和 `node build.mjs`，启动静态服务器或直接打开页面。交付包含预编译包 `play.js`、离线资源包 `pack.js`、`fields.js` 与全部必要资源。浏览器用 DecompressionStream 解码量化顶点包。场景使用曲线放样、实例化、分层叶簇、体积光采样、景深、遮蔽与泛光。

- Blender 5.3 可以在后台分别运行 `art/sculpt.py`、`art/watcher.py`、`art/wayfarers.py`，重新生成动物与行旅角色网格。共享工具位于 `art/forms.py`。
- 运行 `pnpm test` 会在内存构建与网页一致的静态模型，再对廊桥、石阶、门口、露台和室内动线检查支承面与净空，并核对 11 座悬居的几何吊点。测试为离散采样，忽略柔性叶片、布幔和活动角色。支点包围的是平台几何中心，未计算实际重心。
- `pnpm bake` 使用本机 Zig C++ 或环境变量 CXX 指定的编译器重建光照。脚本建立场景三角网和光源列表，按 BVH 遮挡计算室内灯光、一次漫反射以及室外遮蔽，输出三份压缩体素场。最终使用 `node build.mjs` 打包。光场静态采样配合实时日照、近景阴影、水面反射和天气效果，有效范围以主殿和悬街为中心。降水由俯视深度图约束。建筑大改后需要重新烘焙。

## 资源与技术参考

- [Three.js](https://threejs.org/) r180，许可见 THREE-LICENSE.txt。构建器 [esbuild](https://esbuild.github.io/)。
- [Poly Haven CC0](https://polyhaven.com/license) 的 [Bark Brown 02](https://polyhaven.com/a/bark_brown_02)、[Forest Ground 04](https://polyhaven.com/a/forest_ground_04)、[Mossy Rock](https://polyhaven.com/a/mossy_rock)、[Rough Wood](https://polyhaven.com/a/rough_wood)。另外使用 [Moss Wood](https://polyhaven.com/a/moss_wood)、[Wood Planks](https://polyhaven.com/a/wood_planks) 和 [Grey Roof Tiles 02](https://polyhaven.com/a/grey_roof_tiles_02)。包中也含 [Mossy Cobblestone](https://polyhaven.com/a/mossy_cobblestone) 备选材质。
- 参考 [SpeedTree 叶簇](https://docs.unity.com/en-us/speedtree-modeler/10/clusters)、[实时体积光](https://cg.iit.bme.hu/~szirmay/lightshaft.pdf)、[树上悬挂结构示意](https://patents.google.com/patent/US20050269158A1/en) 和 [NVIDIA 大地形分级渲染](https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-2-terrain-rendering-using-gpu-based-geometry) 的方法。场景生成、着色器、控制及音效代码为本项目编写。
- 《焰穹纪》设定与原图由委托人提供。未上传原始设定集。上述第三方开源许可不适用于委托素材。
