const LEARN_GROUPS=[['基础设计','Design foundations'],['生活方式','Everyday routines'],['设计智慧','Design thinking']];
const LEARN_COURSES=[
 {name:['物品与形态','Objects and form'],desc:['发现物品本身具有的设计潜力','Discover the design potential of everyday objects.'],image:'assets/photos/scissors.jpg'},
 {name:['空间与结构','Space and structure'],desc:['重新认识身边可以利用的空间','Rediscover the spaces available around you.'],image:'assets/cases/IMG-001.png'},
 {name:['连接与组合','Connections and combinations'],desc:['探索物品与空间之间的连接方式','Explore connections between objects and spaces.'],image:'assets/photos/case.jpg'},
 {name:['频率与分区','Frequency and zones'],desc:['根据不同的使用节奏安排物品','Arrange items around different rhythms of use.'],image:'assets/cases/IMG-005.webp'},
 {name:['取用与归位','Access and return'],desc:['让收纳适应真实的生活习惯','Fit storage to real daily habits.'],image:'assets/cases/IMG-003.png'},
 {name:['分类与关联','Grouping and relationships'],desc:['发现物品之间不同的组合关系','Discover different relationships between items.'],image:'assets/cases/IMG-006.webp'},
 {name:['目标与取舍','Goals and trade-offs'],desc:['找到真正适合自己的收纳方案','Find storage that fits your needs.'],image:'assets/cases/IMG-010.webp'},
 {name:['条件与边界','Conditions and limits'],desc:['理解优秀设计在什么情况下成立','Understand the conditions that make a design work.'],image:'assets/cases/IMG-007.webp'},
 {name:['时间与变化','Time and change'],desc:['创造能够适应未来的收纳系统','Design storage that can adapt over time.'],image:'assets/photos/lab-scene.jpg'}
];
const LEARN_OBJECTS=[
 {name:['剪刀','Scissors'],image:'assets/photos/scissors.jpg',mark:[66.5,33,11.5,16],feature:['握环中的通孔','A through opening in the handle'],explain:['握环原本方便手指用力，也留下可被连接件穿过的空间。','The handle fits your fingers and also leaves space for a connector.']},
 {name:['胶带','Tape'],image:'assets/photos/tape.jpg',mark:[56,37,22,29],feature:['中间的卷芯','The central core'],explain:['卷芯支持胶带转动，也可能为收纳提供连接位置。','The core allows rotation and may also provide a storage connection.']},
 {name:['汤勺','Spoon'],image:'assets/photos/spoon.jpg',mark:[43.5,43,14,48],feature:['细长的柄','A slender handle'],explain:['长柄让勺面伸得更远，也可能与深度合适的容器配合。','The handle extends reach and may fit a container of suitable depth.']}
];
const LEARN_FEATURES=[
 {name:['中心孔洞','Central opening'],text:['孔洞可能支持穿杆或悬挂。需要匹配孔径、杆径与固定方式。','An opening may accept a rod or hook. Check diameter and attachment.']},
 {name:['平整侧面','Flat side'],text:['离开胶带座后，卷体的平整侧面可能支持叠放。需要检查接触与稳定性。','Outside the dispenser, flat sides may allow stacking. Check contact and stability.']},
 {name:['圆形轮廓','Circular outline'],text:['卷体可尝试立式排列；同时要用槽、挡边等结构限制滚动。','The roll could stand upright, with a groove or stop to prevent rolling.']}
];
const LEARN_COMBOS=[
 {name:['孔洞 + 挂钩','Opening + hook'],image:'assets/photos/scissors.jpg',diagram:0,text:['挂钩穿过握环，限制向下移动。需要匹配孔径和承重，也可以改用抽屉平放。','A hook through the handle restrains downward movement. Check size and load; flat drawer storage is another option.']},
 {name:['平面 + 支撑面','Flat side + support'],image:'assets/photos/tape.jpg',diagram:1,text:['支撑面承托物品，接触面积与重心影响稳定性。平放与叠放都要考虑取用。','A surface supports the object. Contact area and center of mass affect stability and access.']},
 {name:['长柄 + 容器','Handle + container'],image:'assets/photos/spoon.jpg',diagram:3,text:['容器约束细长的柄，底部提供支撑。深度不够或重心过高时可能倾倒。','A container restrains the handle and supports its base. Insufficient depth or a high center of mass may cause tipping.']}
];
const LEARN_TRANSFER=[
 ['可以考虑夹住袋口边缘，再连接挂钩。要检查包装是否耐夹、内容物重量及封口功能，不能仅凭照片认定可靠。','Clipping the package edge is a possibility. Check tear resistance, weight and seal function; a photo does not prove reliability.'],
 ['容器承托也是合理方案，柔软包装无需自己承重。代价是占用放置面，并要检查找寻与取用是否方便。','A container is also reasonable: the flexible package need not bear its own load. It uses shelf space and may affect visibility and access.'],
 ['不能直接推定抽取口适合承重。优先保护取物功能，比较夹持包装边缘或容器承托的替代方案。','A dispensing opening is not automatically a support point. Preserve access and compare clipping the edge with container support.']
];
const LEARN_STEPS=[['物品不只有一种身份','Objects have more than one identity'],['一卷胶带的多种可能','Many possibilities in one roll'],['不同物品，相同特征','Different objects, shared features'],['从形态到收纳策略','From form to storage strategy'],['相似的形状，不同的作用','Similar shapes, different functions'],['换一个物品试试看','Try a different object'],['把判断方法带走','Take the method with you']];
