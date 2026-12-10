# 浏览器本地拍照建模：技术试验与停止记录

日期：2026-12-09。范围：当前 `simulate.html` 内的可逆试验，没有创建独立网站或测试页面。

**结论：本地推理执行及离线运行跑通，但本轮分类可靠性没有通过验收。已关闭实验开关，恢复稳定的“组合建模”入口，保留全部实验代码。** 不能将本轮结果解释为可靠的自动拍照建模功能。

## 修改前确认与保护

- 稳定版本是 SIM-05.2：外部 AI 关闭；本地手动组合建模、个人物品库、六种实体素材、Three.js/Rapier、现实放置、翻转与连接功能可用。
- 原照片上传、格式检查、三维预览、尺寸校准、部件编辑、导入和保存已有真实实现。水瓶按钮是明确的固定示例，不能当作图像识别。
- 外部多模态服务没有接通；本轮没有继续接入火山方舟、OpenAI 或其他云端推理，也不需要 API Key、Ollama 或 Python 后端。
- 修改前源码、依赖配置和静态产物保存在 `prototype-versions/simulate-before-local-vision/`。未 Git reset、提交或推送，未删除既有方案与模板。
- 外部开关 `AI_PHOTO_MODELING_ENABLED` 始终为 false。本轮新增独立 `LOCAL_PHOTO_MODELING_ENABLED`，测试时为 true，交付时按停止条件设为 **false**。

## 实现的实验链路

复用现有拍照弹窗：上传/拍摄 → 以百分比指定裁切区域 → Canvas 缩放 → Worker 内图像分类 → 可靠性门槛 → 几何模板 → 原有组合 Schema 和预览 → 用户校准与导入。

- 裁切参考原图百分比。本轮不是分割模型；只有背景较均匀时，用边缘背景差异估计前景范围与主要颜色。复杂背景时明确改用裁切区域宽高比，颜色需人工核对。
- 分类只使用实际像素，不向推理模块传文件名。不支持/不可靠的类别不会自动生成模型。
- 模板只调用既有 `cylinder`、`frustum`、`ellipsoid`、`box`。水瓶为三个部件，鼠标为扁椭球，书籍和包装盒为盒体。真实尺度、深度和遮挡参数标为模板默认/估计。
- 胶带卷没有开放：既有组合素材注册表没有真实空心几何，不用实心圆柱伪装孔洞。
- 手动选模板与示例始终明确标注；已有素材参数编辑与颜色修改继续可用。
- 首次识别才加载独立运行资源，使用 Blob Worker，兼容直接打开 HTML；没有将 Transformers.js 初始化加入全站启动流程。
- 复用已加载的模型和浏览器 CacheStorage。取消当前任务时中止 Worker，忽略旧结果；任务完成后保留模型供下一张照片复用。
- 照片只在主线程 Canvas 和本机 Worker 间传递，不写入个人物品库。模型生成后只保存结构参数；诊断数据也不自动上传。

## 选择的版本与来源

| 项目 | 实际版本或大小 |
|---|---|
| Transformers.js | `@huggingface/transformers` **3.8.1**，精确版本依赖 |
| ONNX Runtime Web | `1.22.0-dev.20250409-89f8206ba4`（依赖实际安装版本） |
| 模型 | `onnx-community/mobilenet_v2_1.0_224` |
| 固定 revision | `c5903ea5f5bb219f02c85a778af0fedf14f502d8` |
| 权重精度 | q8，`onnx/model_quantized.onnx` |
| 权重大小 | **3,696,179 B** |
| config / processor | 69,787 B / 408 B |
| 推理运行时 WASM | 21,596,019 B |
| 完整惰性资源脚本（磁盘未压缩） | **34,758,838 B**，约33.15 MiB，含 Base64 编码和 Worker 代码 |

选择依据是官方兼容用例和真实文件，不是虚构模型 ID：[转换模型说明](https://huggingface.co/onnx-community/mobilenet_v2_1.0_224/blob/main/README.md)、[原模型说明](https://huggingface.co/google/mobilenet_v2_1.0_224)、[量化配置](https://huggingface.co/docs/transformers.js/en/guides/dtypes)、[WebGPU 文档](https://huggingface.co/docs/transformers.js/guides/webgpu)。这是一种 ImageNet 分类模型，不是分割或视觉语言模型。

### 下载与运行资源的实际区别

1. 官方 Hugging Face 主站在本机连接超时。
2. 公开镜像能读取同一固定版本文件，但返回的跨域响应不允许本地 HTML 浏览器直接使用，真实浏览器下载失败。没有通过关闭浏览器安全策略绕过。
3. 为继续验证本地推理，将上述固定版本的三个文件作为**随包资源**保存，构建时嵌入惰性脚本。当前实验界面明确标为本地资源，不再提供实际上不起作用的下载源选择。
4. 因此成功测试中的浏览器远程模型下载量是 **0**。上表34.76MB是本地脚本磁盘大小，不是伪造的网络传输测量；构建下载的实际文件字节与 SHA256 保存在 `studio/local-vision-model/manifest.json`。

没有下载大型视觉语言模型。代价是本地运行资源仍较大，因此不能只用“权重3.7MB”代表完整使用负担。

## 设备与浏览器

- Windows `10.0.26300`（系统内核版本）。
- Intel Core Ultra 9 275HX，24个逻辑处理器，系统报告约31 GiB内存。
- NVIDIA GeForce RTX 5070 Ti Laptop GPU；WebGPU 报告 NVIDIA / Blackwell，WebGL 确认实际 GPU 名称。
- Microsoft Edge **158.0.4370.61**，Playwright 启动实际浏览器，1600×1000；使用当前 `file://.../simulate.html?studioDebug=1`。
- 实测支持 secure context、WebGPU adapter、Worker、OffscreenCanvas、WASM 与 CacheStorage。
- 默认尝试 WebGPU。另以当前实际页面的 `localVisionDevice=wasm` 调试参数运行 WASM 比较，没有安装或使用 Python 推理服务。

## 未用于模板设计的真实照片实测

模板代码写完后才下载并查看以下实拍照片。采用本轮原始门槛：top-1 ≥0.45、与第二名差值 ≥0.12，并且类别必须在开放映射内。没有为通过照片而降低门槛或把文件名当类别。

| 测试输入 | 场景 | 实际 top-1 / score | 推理时间 | 界面全流程时间 | 自动建模 |
|---|---|---|---:|---:|---|
| 水瓶 | 绿色瓶子，较简单背景 | spotlight / 0.108 | 546 ms | 3991 ms（首次） | 拒绝，无假模型 |
| 鼠标 | 白色鼠标，桌面与阴影 | spotlight / 0.090 | 233 ms | 293 ms | 拒绝 |
| 书籍 | 单本黄色闭合书籍 | spotlight / 0.178 | 220 ms | 288 ms | 拒绝 |
| 包装盒 | 单个白色闭合包装盒 | spotlight / 0.256 | 212 ms | 284 ms | 拒绝 |
| 不支持类别 | 狗，复杂自然背景 | balloon / 0.090 | 208 ms | 279 ms | 正确拒绝建模，但分类本身也错误 |
| 复杂背景书籍 | 桌面上叠放的书与其他物品 | spotlight / 0.276 | 201 ms | 276 ms | 拒绝 |
| 复杂背景包装 | 红色礼盒、促销标牌与文字 | switch / 0.051 | 210 ms | 285 ms | 拒绝 |

**四个目标类别没有一个达到可靠自动建模条件。** 这触发用户指定的停止条件，未继续增加类别、换成大型模型或切换云端。

其他观察：

- 冷初始化约2641ms，已加载模型的后续单张推理约201–233ms。速度达标，可靠性不达标。
- WASM 单独比较水瓶：冷初始化约1240ms，单张推理约1550ms，分类结果与 WebGPU 同样错误。没有证据据此把问题归因于 GPU 一项。
- 检查得到非空的 `[1,3,224,224]` 输入，数值范围约 `[-0.835,1]`。这不能证明整个预处理/导出/量化链路正确；**确切误识别原因尚未定位**，不将本次失败推广为所有小模型都不可用。
- 未通过“同类不同物品自动拟合”和“可靠多主体判断”的验收。当前分类模型不具备真实目标检测/分割能力，不能声称已解决多主体或严重裁切识别。
- 全流程记录到最大帧间隔约1383ms，但包含截图和其他浏览器操作，不能单独作为推理卡顿基准；没有据此宣称界面完全无卡顿。

## 网络、缓存与离线

`tmp/local-vision-acceptance.cjs` 直接操作当前网页上传按钮、实际模型和导入按钮，监听全部 HTTP/HTTPS 请求。

- 七张照片、手动模板、导入及离线测试期间 **HTTP/HTTPS 请求0，照片/特征/设计数据外发0，pageerror为0**。
- 在同一浏览器上下文缓存完成后，设置网络离线并刷新实际页面，再上传水瓶照片。三个公开模型资源均从 CacheStorage 命中，推理真实执行；冷初始化2629ms、推理509ms、全流程4178ms。
- 离线分类仍错误，系统仍拒绝建模。**已验证离线执行，不是已验证可靠离线识别。** 未测试跨浏览器重启及其他浏览器的缓存行为。
- 记录过 ONNX 节点分配警告，不把它们当成应用崩溃；详细诊断保留在开发检查中，默认产品界面不显示张量或概率。

完整原始结果：[LOCAL-VISION-results.json](evidence/LOCAL-VISION-results.json)。

## 场景集成与稳定版本回归

因为自动分类不合格，**没有声称成功导入“自动识别的模型”**。通过明确标注“手动选择模板”的路径验证了：颜色/裁切分析 → Schema → 三维预览 → 尺寸确认 → 个人物品库 → 一个逻辑物品导入 → 整体翻转、复制、删除、撤销、方案保存与物理恢复。

关闭实验开关并重新构建后：

- `tmp/studio-SIM052-freeze.cjs`：手动组合建模、部件编辑、个人模板、三向翻转、历史、保存加载、物理恢复、中英文界面通过；HTTP请求与控制台error均为0。
- `tmp/studio-SIM052-server.mjs`：外部代理继续暂停，即使有密钥也不发起推理。
- `tmp/local-final-acceptance.cjs`：剪刀/耳机挂钩、胶带挂杆、真实关节、联动删除、撤销重做和保存加载通过。
- `tmp/local-final-stage3.cjs`、`tmp/local-final-storage.cjs`：直接拖拽、无效放置恢复、工程辅助、盒书堆叠、开放容器及连接回归通过。
- 正常构建成功。主页、Learn、Analyze、Share 未修改；没有重写几何、Schema、碰撞或物理体系。

## 截图及测试照片来源

- [水瓶实际识别失败反馈](evidence/LOCAL-VISION-test-bottle-unsplash.jpg.png)
- [鼠标反馈](evidence/LOCAL-VISION-test-mouse-unsplash.jpg.png)
- [单本书籍反馈](evidence/LOCAL-VISION-test-book-yellow.jpg.png)
- [包装盒反馈](evidence/LOCAL-VISION-test-box-white.jpg.png)
- [离线刷新后执行](evidence/LOCAL-VISION-test-offline-after-reload.png)
- [恢复后的稳定手动建模](evidence/SIM052-manual-modeler.png)

照片仅作本地验收，不是生成图片或内置识别示例；原文件位于 `docs/evidence/local-vision-inputs/`。

| 文件 | 来源 |
|---|---|
| bottle-unsplash.jpg | [Unsplash 原图](https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700&q=85&fit=max) |
| mouse-unsplash.jpg | [Unsplash 原图](https://images.unsplash.com/photo-1527814050087-3793815479db?w=700&q=85&fit=max) |
| book-yellow.jpg | [PNW Production / Pexels](https://www.pexels.com/photo/close-up-of-closed-book-8251058/) |
| box-white.jpg | [Egor Komarov / Unsplash](https://unsplash.com/photos/a-closed-white-cardboard-box-on-a-white-surface-73rC6UnE4Ko) |
| unsupported-dog.jpg | [PyTorch Hub 测试照片](https://github.com/pytorch/hub/blob/master/images/dog.jpg) |
| book-unsplash.jpg | [Unsplash 原图](https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700&q=85&fit=max) |
| box-unsplash.jpg | [Unsplash 原图](https://images.unsplash.com/photo-1607082349566-187342175e2f?w=700&q=85&fit=max) |

## 实际修改与保留文件

- `studio/package.json`、`package-lock.json`：增加精确版 Transformers.js 依赖，保留供未来重现。
- `studio/src/parametric/features.mjs`：本地试验独立开关，当前 false；外部开关也为 false。
- `studio/src/library.jsx`、`parametric/modeler.jsx`：复用原入口/上传/预览，加入本地分支、状态、裁切和明确手动模板；关闭开关时只显示稳定的组合建模。
- `studio/src/parametric/local-vision/worker.js`：实际 Transformers.js Worker、WebGPU/WASM、公开资源缓存及计时。
- `studio/src/parametric/local-vision/client.js`：惰性加载、任务取消、过期结果保护和模型复用。
- `studio/src/parametric/local-vision/image.js`：Canvas 缩放、简化前景/颜色与裁切估计。
- `studio/src/parametric/local-vision/templates.js`：真实分类结果映射、可靠性门槛、已有素材模板。无文件名推断。
- `studio/local-vision-model/`：固定版本模型文件、参数及实际字节/哈希清单。
- `studio/build-local-vision.mjs`、`assets/local-vision/worker-source.js`：可重建的独立惰性资源，不在当前正常启动时加载。
- `assets/studio/studio.js`、`studio.css`：正常构建产物；开发记录与本报告。

## 回退与未来恢复

当前已完成回退：刷新原 `simulate.html`，只显示稳定“组合建模”和个人物品库。本地识别代码及约35MB实验资源不会在正常启动时初始化或加载。不需要整体回滚或删除同期功能。

只有在用户决定继续试验时：

1. 将 `LOCAL_PHOTO_MODELING_ENABLED` 显式设为 true；外部 API 开关继续保持 false。
2. 在 `studio/` 执行 `node build-local-vision.mjs`，然后 `node node_modules/vite/bin/vite.js build`。
3. 直接打开同一 `simulate.html`；`tmp/local-vision-acceptance.cjs` 可重放当前照片、网络和离线测试。WASM比较使用相同页面的 `localVisionDevice=wasm` 查询参数。
4. 先定位实际分类失败原因，再决定是否更换其他小型兼容模型；不要从本次速度结果推断识别质量，也不要打开云端 API 兜底。

本轮已按停止条件结束，保留结果供用户决定后续方向。
