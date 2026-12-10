# SIM-05.2：AI 拍照建模冻结记录

> 后续补充：浏览器本地识别已完成一轮可逆试验，因分类不可靠仍保持关闭。当前产品状态不变，详见 [实测与停止记录](LOCAL_PHOTO_MODELING_EXPERIMENT.md)。

日期：2026-12-09。状态：按用户最新决定暂停 AI 开发，保留稳定的本地组合建模。该记录优先于 SIM-05 中的启用 AI 配置说明。

## 当前产品行为

- 原“AI 拍照建模”入口改为独立的“组合建模”。默认直接打开可编辑的本地手动模型，保留水瓶组合示例。
- 不显示照片上传、相机、图片预览、识别、AI 服务配置、密钥、第三方发送或付费提示。中文和英文界面均已检查。
- 弹窗不再探测本地代理 `/health`，不会发起识别请求。无需配置任何 API Key，也无需启动本地 AI 服务。
- 代理共享同一个默认关闭的功能开关。即使环境里配置了密钥，识别请求仍返回 `410 feature_paused`，不执行外部 fetch；直接运行代理脚本只说明功能暂停并退出，不监听端口。
- 不删除任何现有个人模板、组合对象、来源信息或场景方案；已有模板仍可编辑和再次添加。

## 保留的功能与源代码

稳定保留：六类基础素材、严格组合 Schema、真实三维预览、等比校准、部件参数编辑、整体操作、个人物品库及持久化。

原有 Three.js 渲染、日常用品、支撑与碰撞规则、堆叠和容器、直接拖拽、三轴90°翻转、挂钩挂杆关系、Rapier 模拟、撤销重做、方案保存加载保持原实现。

以下源代码保留供未来恢复：

- `studio/src/parametric/modeler.jsx`：照片读取/格式校验、取消与过期请求保护、AI 请求、服务配置及照片预览分支保留在源码；当前均由关闭的开关隔离。
- `studio/server/photo-model.mjs`：原本的本地代理及校验实现保留，当前有功能停用保护。
- `studio/server/ark-adapter.mjs`：暂停前形成的方舟适配草稿，含指定地址与模型、关闭思考的 payload、结构化输出适配和错误/usage 解析。**没有集成进代理或完成真实调用，不应标记为可用接入。**
- `studio/server/photo-model.env.example` 与忽略规则：保留历史配置模板，当前不用填写。
- `studio/src/parametric/schema.mjs`、`registry.js` 及预览/编辑/物品库模块继续作为本地功能使用，数据格式未改。

冻结前相关源码与 bundle 另存 `prototype-versions/simulate-before-SIM05.2/`，不包含真实密钥。未执行 Git Reset、提交或推送。

## 实际修改文件

| 文件 | 本轮调整 |
|---|---|
| `studio/src/parametric/features.mjs` | 新增共享开关，`AI_PHOTO_MODELING_ENABLED=false` |
| `studio/src/library.jsx` | 将入口切换为独立“组合建模” |
| `studio/src/parametric/modeler.jsx` | 停用上传、识别、探测及配置分支；默认本地手动模型；隐藏 AI 文案，保留原源码 |
| `studio/src/parametric/modeler.css` | 移除照片面板后单列显示现有建模内容，未重做工作台布局 |
| `studio/server/photo-model.mjs` | 加入服务端停用保护，CLI 不启动代理 |
| `assets/studio/studio.js`、`studio.css` | 重建静态产物，仍支持直接双击 HTML |
| `docs/SIM05_PARAMETRIC_MODELING.md`、`ITERATION_LOG.md`、本文件 | 记录最新冻结决定及状态 |

主页、Learn、Analyze、Share、模型 Schema、素材注册表、现有物理与放置代码均未在本轮修改。

## 必要回归测试

使用 Microsoft Edge / Playwright，直接打开 `file://simulate.html?studioDebug=1`。

- `tmp/studio-SIM052-freeze.cjs`：没有 AI/上传/配置入口；中英文界面检查；独立组合建模、三部件示例、部件编辑、个人模板、添加、三轴翻转、复制/删除/撤销/重做、方案保存加载和物理恢复通过。整个过程 **HTTP/HTTPS 请求数为0、页面错误为0、控制台 error 为0**。
- `tmp/studio-SIM052-server.mjs`：带测试密钥也返回暂停状态；识别请求 `410`；外部 fetch 调用数为0。
- `tmp/studio-SIM052-acceptance.cjs`：剪刀/耳机—挂钩、胶带—挂杆、真实关节、移动关联、删除、撤销重做及保存加载通过。
- `tmp/studio-SIM052-stage3.cjs`：直接拖拽、无效放置恢复及工程辅助开关通过。
- `tmp/studio-SIM052-storage.cjs`：书籍盒体堆叠、容器内部收纳与物理、拖拽连接、不适配物品检查通过。
- 构建成功；直接运行 `node studio/server/photo-model.mjs` 正常退出，不启动服务。
- 比对冻结前快照，Schema、注册表、部件编辑、预览、个人模板存储与列表模块内容完全保留；四个其他页面 HTML 哈希未变。

截图：[独立组合建模](evidence/SIM052-manual-modeler.png)、[工作台与个人物品库](evidence/SIM052-workbench.png)、[连接功能回归](evidence/SIM052-regression-connections-final.png)。

## 完成状态、未完成事项与未来恢复

已完成：SIM-05 的 Phase A/B 本地建模；原代理与接口测试；本轮冻结及工作台回归。

未完成：真实多模态识别质量验证；方舟草稿正式集成；上传图片压缩；真实 Token 用量持久记录；免费额度耗尽的完整产品处理；水瓶、鼠标和第三种日常物品的真实端到端识别测试。没有进行收费/免费真实推理调用，也没有把测试替身结果记为识别成功。

未来只有在用户明确恢复该方向后再进行：

1. 保留当前手动功能与数据，读取此记录及 SIM-05 文档，不整体回滚项目。
2. 优先按已确定方向完成火山方舟适配：基础地址 `https://ark.cn-beijing.volces.com/api/v3`，模型 `doubao-seed-2-1-pro-260915`，密钥仅通过服务端 `ARK_API_KEY` 提供。草稿不是已完成的接入，不能仅切开关就宣称可用。
3. 按届时官方文档重新核实图片、结构化 Schema 和模型支持；完成压缩、简短提示、关闭不必要思考、输出/重试限制、实际 usage 记录及免费额度保护。免费使用需要在方舟账号核实“安心体验模式”，不能只靠请求地址保证不扣费。
4. 经授权后配置凭据并进行真实三类图片测试；明确区分本地测试、模拟服务响应与真实识别结果。
5. 最后显式启用共享开关并重新构建，逐项恢复照片与识别界面；回归验证网络、取消、失败反馈、既有模型与物理功能。

当前不要求用户执行以上步骤或配置密钥。本轮停止于冻结完成，等待后续修改指令。
