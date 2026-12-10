# 当前网站：五个独立 HTML

本清单取代上一轮细粒度模块方案。本轮从结构整理前P03恢复，再作最小拆分，没有采用P04内容或改变UI。

| 页面 | 文件/访问地址 | 专属布局与交互 | 数据来源 |
|---|---|---|---|
| 主页 | `index.html`；`http://127.0.0.1:4173/index.html` | `assets/page-scripts/index.js` | 原P03首页和本地照片 |
| 理论学习 | `learn.html`；`http://127.0.0.1:4173/learn.html` | `assets/page-scripts/learn.js` | 原特征训练、初始判断、比较和迁移内容 |
| 案例研习 | `analyze.html`；`http://127.0.0.1:4173/analyze.html` | `assets/page-scripts/analyze.js` | 原`assets/case-data.js`与`assets/cases/` |
| 交互实验室 | `simulate.html`；`http://127.0.0.1:4173/simulate.html` | `assets/page-scripts/simulate.js` | 原维护、层高、规则盒、频率、亲手归位代码 |
| 设计社区 | `share.html`；`http://127.0.0.1:4173/share.html` | `assets/page-scripts/share.js` | 原方案摘要和学习记录JSON导出 |

每个HTML只加载自己的模块脚本，模块内子内容不新增HTML。社区没有新增账号、评论或发布功能。

## 共享文件

- `assets/common.css`：原HTML内基础样式，原样提取。
- `assets/learning.css`：恢复原P03工作台样式，不修改规则值。
- `assets/common.js`：公共导航、符号、媒体信息、初始状态、原有教学数据与基础渲染组件。
- `assets/events.js`：公共字段采集与事件分发；模块专属动作处理在各自page-scripts文件。
- `assets/page-navigation.js`：物理HTML链接与会话记录的跨页交接。
- `assets/case-data.js`、`assets/photos/`、`assets/cases/`：共享原数据和图片。

仍是原生HTML/CSS/JavaScript，没有框架、构建器、包安装或新后端。

## 模块内导航

- `learn.html#learn`为学习；`#start`、`#compare`、`#transfer`为同HTML中的原初始判断、比较、迁移。
- `analyze.html#analyze`内用原按钮切换12个案例。
- `simulate.html#lab`内用原按钮切换5类实验。
- `share.html#share`显示原摘要与记录导出。

模块间链接已指向实际HTML文件，公共导航也采用HTML跳转。为维持原跨模块学习流程，仅在显式跨页导航时用sessionStorage一次性交接当前内存记录，目标页读取后即清除。刷新仍清空当前状态；无账号、云端或长期保存。

## 使用与历史文件

双击`index.html`即可使用；也可运行`node preview.cjs`后访问表中地址，默认入口已改为index.html。

`prototype.html`、`prototype-p03.html`仅为旧地址兼容跳转，不是额外活跃模块。P01/P02位于`prototype-versions/legacy-html/`；上一轮过细目录封存到`archive/superseded-structure/`，不再加载。P03回退基准与未确认P04仍独立保留。

## 实际浏览器检查

本机无头Edge、1440×1000、file://：

- 对照原P03的五个主页面和初始判断/比较/迁移共8种状态：可见正文与全部元素位置、尺寸相同。
- 实验、社区、初始判断、比较、迁移截图像素一致；学习页两轮对照分别为像素一致及5个像素的微小差异；首页与案例照片有栅格化差异。各页内容与几何均未变，图片文件未修改。
- 学习提交→analyze.html→案例提交→learn.html比较→simulate.html→learn.html迁移→share.html导出，真实跨HTML导航与记录传递通过。
- 动作168/56步、层高不足30cm、规则盒9/10个与72%/80%、维护待归位12步均与原值相同。
- 亲手归位打开/放入/关闭累计3步；迁移提交后显示变化卡；JSON下载文件名正确。
- 五个无hash入口能直接打开；导航指向HTML文件；旧prototype.html#learn正确跳转。未捕获页面JS错误。
- 各模块动作移入专属脚本后再次执行检查，结果通过。

原始检查脚本及结果：`tmp/five-pages-check/`。截图：`docs/evidence/five-pages-learn.jpg`。这是开发者检查，不是学习成效验证；未执行完整多设备/无障碍审计。

本轮到此停止，等待指定下一个优化页面，不自动提交或推送Git。
