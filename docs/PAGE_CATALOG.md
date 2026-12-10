# 页面与工程结构清单

**本方案已按用户要求回退。当前仅五个物理HTML，最新清单、文件位置与验证结果见 [五页结构](FIVE_PAGE_STRUCTURE.md)。下文保留为上一轮历史记录。**

本轮仅拆分当前P03参考图工作台，未采用未确认P04内容。技术栈仍为原生HTML/CSS/JavaScript，经典脚本按顺序加载，无框架、打包工具或后端依赖。

## 打开方式

统一页面壳：`prototype-p03.html`；原入口`prototype.html`继续有效。

- 本机服务：在项目目录运行`node preview.cjs`，打开`http://127.0.0.1:4173/prototype.html`。
- 离线：双击`prototype.html`或`prototype-p03.html`，在地址末尾加下表中的`#...`。
- 每个地址可以直接打开、刷新、收藏，无需先点过导航。浏览器返回/前进使用同一hash路由。`#lab`保留兼容；`#simulate/...`为独立实验入口。
- 同一页面壳共享内存状态，刷新仍按原来行为重置，不新增持久化。不同标签页之间不共享学习记录。

以下访问地址均以`http://127.0.0.1:4173/prototype.html`为前缀；例如`#learn`的完整地址为`http://127.0.0.1:4173/prototype.html#learn`。

## 主页面及教学单元

| 页面 | 地址后缀 | 布局与页面行为代码 | 数据/内容来源 | 共享组件 |
|---|---|---|---|---|
| 首页 | `#home` | `assets/pages/home.js` | 保留原首页内容；媒体见`shared/media-symbols.js` | 导航、设计系统、媒体署名 |
| Learn 信息来源与开口特征训练 | `#learn` / `#learn/features` | `pages/learn/features.js` | `data/feature-lesson.js`、P03学习设计ACT-01、IMG-007/011 | workbench、字段、图片、抽象符号 |
| 初始判断 | `#start` / `#learn/initial` | `pages/learn/initial.js` | 原ACT-00、IMG-001/005 | shell、图片、字段 |
| 固定与移动比较 | `#compare` / `#learn/compare` | `pages/learn/compare.js` | 原ACT-03、IMG-003/005 | shell、图片、字段 |
| 陌生材料柜迁移与修订 | `#transfer` / `#learn/transfer` | `pages/learn/transfer.js` | 原TRANSFER-01题干、变化卡与量规 | shell、字段、学习状态 |
| Analyze案例研习 | `#analyze` | `pages/analyze/cases.js` | `data/cases/CASE-*.js`，来自P03案例分析与学习设计；默认CASE-007 | shell、图片、初答/修订字段 |
| Simulate实验主入口 | `#lab` / `#simulate` | `pages/simulate/index.js` | 原实验选择与文案 | shell、实验选项、workbench |
| Share方案与记录导出 | `#share` | `pages/share.js` | 当前会话中的迁移方案与修订，原JSON导出行为 | shell、学习状态 |

表内`pages/`、`data/`、`shared/`均位于`assets/`下。内容依据完整保存在`docs/P03-Case-Analysis.md`、`docs/P03-Learning-Design.md`；本轮未修改教学原文。

## 每个案例可独立维护与访问

12个案例共用已有案例布局`assets/pages/analyze/cases.js`，每个案例的数据文件独立；不复制12份相同布局。

| 页面名称 | 地址后缀 | 独立内容文件 | 图片 |
|---|---|---|---|
| 大型柜体综合收纳 | `#analyze/CASE-001` | `assets/data/cases/CASE-001.js` | IMG-001 |
| 鞋子正反交错与层高 | `#analyze/CASE-002` | `assets/data/cases/CASE-002.js` | IMG-002 |
| 倒置纸巾与固定位置 | `#analyze/CASE-003` | `assets/data/cases/CASE-003.js` | IMG-003 |
| 茶具成套与上下互补 | `#analyze/CASE-004` | `assets/data/cases/CASE-004.js` | IMG-004/010 |
| 高频关联物品移动篮 | `#analyze/CASE-005` | `assets/data/cases/CASE-005.js` | IMG-005 |
| 厨房悬浮与连接改造 | `#analyze/CASE-006` | `assets/data/cases/CASE-006.js` | IMG-006 |
| 柜门松紧带与原位取用 | `#analyze/CASE-007` | `assets/data/cases/CASE-007.js` | IMG-007 |
| 园艺挂钩与二次设计 | `#analyze/CASE-008` | `assets/data/cases/CASE-008.js` | IMG-008 |
| 布基胶带与再次归位 | `#analyze/CASE-009` | `assets/data/cases/CASE-009.js` | IMG-009 |
| 滑轨洞洞板 | `#analyze/CASE-010` | `assets/data/cases/CASE-010.js` | IMG-011 |
| 可调层板 | `#analyze/CASE-011` | `assets/data/cases/CASE-011.js` | IMG-012 |
| 门后窄缝药品收纳边界 | `#analyze/CASE-012` | `assets/data/cases/CASE-012.js` | IMG-013 |

每个数据文件保留原有U/V/A/H、题目和图片索引；图片位于`assets/cases/`。`assets/case-data.js`仅建立共享注册表，由HTML按CASE顺序加载各条目。案例切换按钮同步更新当前地址，不重置已保存初答。

## 每个实验独立入口

| 页面 | 地址后缀 | 独立页面/参数模块 | 逻辑和内容来源 | 共享组件 |
|---|---|---|---|---|
| 维护条件概念演示 | `#simulate/dynamic` | `pages/simulate/maintenance.js` | `models/maintenance.js`、`data/maintenance-events.js`，原EXP-03 | shell、字段、状态显示 |
| 层高与取放 | `#simulate/height` | `pages/simulate/height.js` | 原EXP-01层高参数；`models/calculations.js` | `shared/calculation-view.js` |
| 规则盒朝向 | `#simulate/geometry` | `pages/simulate/geometry.js` | 原EXP-01规则盒参数；`models/calculations.js` | 同上 |
| 频率与动作成本 | `#simulate/cost` | `pages/simulate/cost.js` | 原EXP-02参数；`models/calculations.js` | 同上 |
| 亲手归位 | `#simulate/hands` | `pages/simulate/hands/view.js`、`actions.js`、`drag.js` | `data/hands-events.js`、`app/legacy-state.js`，原三件物品情境 | 共用符号、反馈、旧事件适配 |

计算页面的共同布局没有复制到三个文件；各实验字段、参数入口单独维护，计算行为保持原式。未增加实验类型。

## 原有较早单元的兼容入口

原先HTML中仍存在、但已被当前P03主导航替代的教学单元没有删除或当作新功能重写：

| 原有单元 | 地址后缀 | 页面代码 | 内容数据 |
|---|---|---|---|
| 剪刀观察训练 | `#learn/objects/scissors` | `assets/pages/learn/object-lessons.js` | `assets/data/object-lessons.js`中的剪刀条目 |
| 胶带观察训练 | `#learn/objects/tape` | 同上 | 同文件胶带条目 |
| 汤勺观察训练 | `#learn/objects/spoon` | 同上 | 同文件汤勺条目 |
| 较早的SKÅDIS拆解 | `#analyze/skadis` | `assets/pages/analyze/skadis.js` | 原页面的观察点、题目与媒体数据 |

这些入口只便于独立审查已有实现，不替换当前P03教学路径。

## 公共结构与维护位置

- `prototype-p03.html`：唯一当前页面壳、公共导航HTML、顺序加载清单，不再内嵌整站CSS/JS。
- `assets/styles/base.css`：从原HTML原样提取的基础样式；`assets/learning.css`保留当前工作台视觉，不修改规则值。
- `assets/shared/navigation.js`：导航状态；`workbench.js`：原有工作台组合；`media-symbols.js`：照片信息、署名、几何符号；`learning-components.js`：字段、图片、shell等基础渲染。
- `assets/app/router.js`：唯一路由解析与渲染入口，替代先前多次覆盖render的方式。
- `assets/app/learning-state.js`、`legacy-state.js`：原有会话状态。
- `assets/app/learning-events.js`：字段输入与页面动作分发；各页动作处理就在相应页面文件中。
- `assets/app/legacy-events.js`：保留较早训练与亲手归位的原事件适配。
- `assets/models/`：现有模型与计算，教学数据不放入路由代码。

使用经典脚本维持原生技术栈与file://可用性；不引入ES模块服务器限制。脚本加载顺序以HTML为准，函数名暂保留原名，避免本轮扩大为命名重构。不要恢复已移除的旧大脚本`assets/learning.js`，它的内容已分配到上述模块。
