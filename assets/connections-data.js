// Cognitive development, not a reusable lesson template. Module 03 only.
const CONNECTION_STEPS=[
 {title:['没有孔，就不能挂吗？','No hole means no possibility?'],intro:['这个硬盒没有挂孔，旁边只有一个固定挂钩。先试着直接连接，再看看能否创造一个新的连接位置。','This rigid box has no hanging hole. Only a fixed hook is available. Try a direct connection, then create a new attachment point.'],purpose:'从依赖物品原有结构转向创造连接条件'},
 {title:['看清楚，究竟是什么在固定','What actually holds it?'],intro:['真实案例中，包装盒靠近柜门，开口仍然用于抽取。对照右侧分解示意，点选三个部分，沿着接触关系追踪固定路径。','In this case, a package sits against a cabinet door while its opening remains accessible. Select the three parts of the explanatory diagram to trace their contact.'],purpose:'具体识别物品、中间件、空间之间的作用'},
 {title:['工具不同，作用可以归纳','Different tools, shared mechanisms'],intro:['不必记住工具清单。观察它们怎样限制物品移动：穿过、夹持、环抱或承托。点选机制，比较接触位置与受力方向。','Rather than memorize tools, observe how they restrain motion: pass through, grip, wrap or support. Compare contact points and directions.'],purpose:'从工具名称抽象到约束机制'},
 {title:['增加一层，把两端连起来','Add a bridge between both ends'],intro:['回到没有孔的硬盒。给它增加一个中间件，再把中间件接到墙面。连接必须从物品一直延续到固定表面。','Return to the box without a hole. Add an intermediary, then connect it to the wall. The contact chain must reach all the way from object to surface.'],purpose:'生成物品—中间件—空间完整策略'},
 {title:['固定住之后，还能取用吗？','Held in place, but still usable?'],intro:['固定与使用可能发生冲突。上下移动带子，再尝试抽取内容物；观察带子是否挡住开口和取物路径。','Holding and using can conflict. Move the band, then try dispensing. Observe whether it blocks the opening and access path.'],purpose:'通过反例修正只追求固定的思路'},
 {title:['换成软袋，重新搭一座桥','A new object needs a new bridge'],intro:['给定新情境：软布袋没有挂环，要放在不能打孔的非金属瓷砖旁。选择中间件与安装方式，观察哪一端仍未接通。','New context: a soft pouch has no loop and sits by nonmetal tile where drilling is prohibited. Choose an intermediary and installation method; inspect which end remains disconnected.'],purpose:'陌生物品与明确约束下的迁移'},
 {title:['带走一套连接设计方法','A method for designing connections'],intro:['从“买什么挂钩”转向“怎样让物品、连接件、空间与使用动作配合”。','Move from “Which hook should I buy?” to “How can object, intermediary, space and use work together?”'],purpose:'形成可迁移到现实的操作方法'}
];
const CONNECTION_METHODS=[
 {name:['穿过','Pass through'],condition:['需要物品已有通孔，或由中间件提供环。孔径和连接件尺寸必须匹配。','Requires an existing opening or an added loop, with matching sizes.']},
 {name:['夹持','Grip'],condition:['在边缘两侧接触；边缘要能承受夹力与拉力，也要检查是否妨碍开合。','Contacts both sides of an edge. Check clamping, pulling and opening.']},
 {name:['环抱','Wrap'],condition:['绕过盒身形成约束；形状与松紧决定是否会滑脱，取物口需留空。','Wraps the body. Shape and tension affect slipping; leave access clear.']},
 {name:['承托','Support'],condition:['从下方承接重量；不需要挂孔，但要留出支撑面和取放路径。','Supports from below without an opening. Needs a support surface and access.']}
];
