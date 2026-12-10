# SIM-01：三维工作台 Phase 1 交付与验证

日期：2026-12-08。状态：实现完成，等待用户体验验收；未进入 Phase 2，未冻结最终规格。

## 本轮范围

只替换 Simulate 的主界面，建立可运行的三维视觉及基础操作原型。主页、Learn、Analyze、Share，以及公共设计文件均未修改。旧实验脚本 `assets/page-scripts/simulate.js` 保持原样，旧页面与当时的完整 assets 副本保存在 `prototype-versions/simulate-before-SIM01/`。不执行 Git 提交或推送。

本轮要验证的问题：真实厚度的柜体、三种抽象物品、可控移动与即时几何反馈，能否构成自然的设计起点？这里的完成仅表示技术与操作检查通过，不代表用户已经认可视觉和体验。

## 使用

1. 直接双击项目根目录的 `simulate.html`，或先打开 `index.html`，再点击 Simulate。
2. 保持 HTML 和 `assets` 文件夹的相对位置；无须启动本地服务。已有本地预览地址仍可使用。
3. 拖动画布旋转，滚轮缩放，右键拖动平移。顶部可切换立体、正视、侧视和俯视。
4. 点击可见物品或右侧物品列表选中；拖动彩色坐标轴移动，也可输入 X/Y/Z 中心坐标。旋转按钮绕竖直 Y 轴旋转 90°。
5. 拖动层板滑块观察净高及冲突变化。滑块也支持方向键、Home 和 End。
6. 点击“重置示例”恢复初始状态。刷新也会重置，本阶段不保存设计。

已构建文件随项目提供，体验时无须安装依赖、联网或启动服务。初次交付曾使用 ES 模块构建，受到浏览器 file:// 读取限制；根据用户反馈改为包含全部依赖的普通脚本（IIFE），恢复双击 HTML 直接使用。源代码仍保留 React 与模块化组织。

## 实际文件

| 文件 | 职责 |
| --- | --- |
| `simulate.html` | 保留公共样式、导航，以普通脚本挂载独立工作台，支持直接打开 |
| `assets/studio-shell.js` | Simulate 专属公共导航适配；语言切换不销毁 React 场景 |
| `studio/src/main.jsx` | 小型操作栏、物品选择、位置编辑、旋转、层板及反馈；中英文文案 |
| `studio/src/model.js` | 独立设计数据、尺寸、外包络、边界/层板/物品重叠及底部接触检查 |
| `studio/src/scene.js` | Three.js 程序建模、光照、阴影、相机、拾取和变换工具；资源释放 |
| `studio/src/studio.css` | 工作台局部设计、Tailwind utilities；不引入全局 preflight |
| `studio/src/components/ui/button.tsx` | 官方 shadcn Button 源码及局部适配 |
| `studio/src/components/ui/slider.tsx` | 官方 shadcn Slider 源码及局部适配 |
| `studio/src/lib/utils.js` | shadcn 类名合并工具 |
| `studio/package.json`、`studio/package-lock.json` | 独立依赖及锁定版本 |
| `studio/vite.config.js`、`studio/jsconfig.json`、`studio/components.json` | 局部构建、路径及组件配置 |
| `studio/build.cmd`、`studio/.gitignore` | 本地重建入口及依赖目录排除 |
| `assets/studio/studio.js`、`assets/studio/studio.css` | 浏览器直接使用的已构建产物；应从源代码重建，避免手改 |
| `tmp/studio-interactions.cjs` | 实际浏览器交互验证脚本 |
| `tmp/studio-native-browser.cjs` | 默认 Edge 启动及实际 WebGL 渲染验证 |
| `tmp/studio-smoke.cjs` | 场景首次加载检查 |

继续开发时修改 `studio/src/`，然后双击 `studio/build.cmd`；或在 studio 目录运行 `node node_modules/vite/bin/vite.js build`。在具备 npm 的开发环境重新安装时，进入 studio 运行 `npm ci`，再运行 `npm run build`。当前环境只有 Node，没有全局 npm；本轮临时下载官方 npm 工具用于依赖安装，未改变系统工具配置。

## 技术与新增依赖

没有将全站迁移到 React；只有 simulate.html 加载工作台构建产物。

- Three.js 0.187.0，含 OrbitControls、TransformControls 和 RoundedBoxGeometry。
- React / React DOM 19.3.1。
- 真实 shadcn/ui Button 与 Slider 源码，使用 Radix Slot / Slider、class-variance-authority、clsx、tailwind-merge。
- Lucide React 1.88.0。
- Tailwind CSS 4.3.5、Vite 8.4.1、React 与 Tailwind 的 Vite 插件。
- 未添加物理引擎、React Three Fiber、账号服务、云数据库、在线模型或外部材质请求。

shadcn 来源为官方注册表：

- <https://ui.shadcn.com/r/styles/new-york-v4/button.json>
- <https://ui.shadcn.com/r/styles/new-york-v4/slider.json>

沿用官方组件结构与变体。适配包括：将官方 `cn` 导入改为本地工具，将聚合 Radix 导入改为所需的两个独立包；Slider 的可访问名称传到实际滑块手柄；颜色、边框及间距由工作台品牌变量调整。TSX 组件由 Vite 转译，项目无需迁移其他脚本。

参考官方接口：<https://threejs.org/docs/pages/TransformControls>、<https://threejs.org/docs/pages/OrbitControls>、<https://ui.shadcn.com/docs/components/radix/slider>。

## 设计决定与实现边界

- **尺寸可靠优先。** 数据和渲染均以厘米为单位。柜体外尺寸 80×120×40 cm，柜板厚 2 cm；内部为 76×116×38 cm。层板高度指板中心距柜底的高度，厚度 2 cm。初始上下净高均为 57 cm。
- **三类几何各有辨识度。** 灰蓝储备盒包含盖缝与内嵌拉手，鼠尾草绿圆柱罐具有独立盖体，暖黄胶带卷具有实际贯穿孔和浅色内芯。细节包含在声明尺寸以内。
- **产品模型风格。** 暖白倒角柜板、浅木纹背板、哑光材质、环境光与柔和方向光，浅色地面与克制网格。场景保留浅色材质观察环境，暗色设置调整周边界面。
- **真实选择与操作。** 柜板能遮挡拾取；不会隔着柜板选中物品。选中显示蓝色外包络与三轴工具；拖动期间关闭相机操作，结束后恢复。平移步长为 0.5 cm；没有加入自动重力或落地动画。
- **检查对应对象。** 越界、层板相交及物品包围盒重叠显示红框并给出具体对象名称。没有底板或层板接触时以黄框提示。允许用户继续移动修正，不自动阻止穿插。
- **数据独立。** Three.js 不作为唯一状态来源。数据对象拥有独立 ID、类型、尺寸、位置、朝向及颜色，几何检查读取同一数据；后续保存与编辑可沿用。
- **样式隔离。** 仅 Simulate 加载构建 CSS，没有 Tailwind preflight；自定义规则以 `.studio` 或该页 body 为作用域，公共样式未改。
- **轻量性能。** 不加载照片级模型或环境贴图；视角变化复用已有阴影，只有几何变化才更新阴影；设备像素比上限为 2；销毁场景时释放控件、几何、材质及纹理。
- **阶段边界。** 正式组件库、自由添加/删除/复制、柜体尺寸编辑、撤销重做、保存与方案比较均留在后续阶段。没有展示这些未实现操作的按钮。

## 浏览器验证

2026-12-08，使用实际 Microsoft Edge / Chromium 运行，检查并保存真实 WebGL 画面。

主交互测试在软件 WebGL 下运行，验证环境无须依赖显卡。另一次使用默认 Edge 启动参数，确认通过本机 NVIDIA 显卡实际渲染，非静态图片替代。

已通过：

1. 首屏渲染、尺寸比例、柜板结构、贯穿孔、阴影与材质；初始无冲突。
2. 对比 Three.js 实际模型外包络与数据声明尺寸，三类物品一致（允许浮点误差）。
3. 直接点击画布物品完成真实射线拾取；90°旋转同步改变数据与模型。
4. 修改 X 坐标产生越界，修改位置产生物品重叠，具体对象反馈正确。
5. 用键盘调整真实 Slider 到最小值，层板与两件下层物品相交时均出现冲突；胶带失去支撑时提示。
6. 修改 Y 坐标产生底部未接触提示；重置恢复初始状态。
7. 实际鼠标旋转、滚轮缩放及右键平移，相机数据正确变化。
8. 实际拖动 TransformControls 轴，物品位置更新；拖动时相机禁用，结束恢复。
9. 四种快捷视角均正常。
10. 中英文、主题及强调色切换保持当前设计；当前导航高亮正常。较大字体及更大字体不产生横向溢出。
11. 折叠侧栏及调整浏览器大小后画布跟随重绘；390 px 窄屏无横向溢出。
12. 其他四页仍能加载导航和原有内容；公共 JS/CSS 及旧实验脚本与保留版本逐字节一致。未对其他模块作修改。
13. 完整测试期间没有页面脚本错误。

直接打开修正后，使用 `node tmp/studio-interactions.cjs --file` 在真实 file:// 地址重新运行完整交互测试，全部通过。模块格式是本次限制的原因；不需要更换技术栈或降低三维功能。构建输出由 ES 模块改为 IIFE，并移除了强制启动预览的提示。

首次检查发现并修复：库模式构建残留 `process.env.NODE_ENV` 导致加载失败；盖体与主体共面、胶带内圈相交导致闪纹；Slider 手柄缺少可访问名称；语言重绘导致物理页面导航失去高亮。均已在最终版本重新验证。

## 截图

- `docs/evidence/SIM01-studio.png`：默认立体画面。
- `docs/evidence/SIM01-gizmo.png`：正视选中及三轴工具。
- `docs/evidence/SIM01-boundary.png`：物品越界。
- `docs/evidence/SIM01-shelf-conflict.png`：层板相交与失去接触提示。
- `docs/evidence/SIM01-english-dark.png`：英文与暗色界面。
- `docs/evidence/SIM01-mobile.png`：窄屏布局。
- `docs/evidence/SIM01-larger-text.png`：更大字号。

截图是实现与迭代证据，不代表用户已经验收。

## 已知限制与下一阶段

圆柱和环形采用轴对齐外包络近似检查，环孔不用于避让或连接判定，可能出现包围盒重叠但实际几何未接触的情况。这里没有精确物理碰撞、承重或稳定性计算。底部接触检查仅针对柜体底板和层板，不检测物品叠放支撑。移动层板不会带动物品；它会明确提示悬浮或穿插，需要分别调整。

当前柜体尺寸、物品数量和尺寸固定，不提供方案保存。操作适合桌面鼠标，窄屏只提供基本可访问布局。对于仅依赖键盘的用户，可通过物品列表、坐标输入和层板滑块完成基础操作，但三维视角的任意旋转仍主要依靠指针。

验收后建议 Phase 2 沿用此场景与数据模型，建立正式顶部工具栏、左右组件库与属性面板，再加入面板折叠及宽度调整。先确认模型比例、材质、选中拖动与反馈是否自然，再推进自由搭建；本轮到此停止。
