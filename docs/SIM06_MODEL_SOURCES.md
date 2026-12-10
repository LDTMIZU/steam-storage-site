# SIM-06 模型来源与物理属性

2026-12-10。30个原始GLB合计 552640 字节，逐文件校验Git blob与SHA-256。

作者均为Kenney。原作者分别明确标注Food Kit、Furniture Kit为CC0；镜像授权文件随资产保存。未将其他数据集的整体授权套用于单个未知模型。

- [Food Kit原作者与CC0声明](https://kenney.nl/assets/food-kit)
- [Furniture Kit原作者与CC0声明](https://kenney.nl/assets/furniture-kit)
- [固定镜像提交](https://github.com/Hidencod/tge-assets/tree/910146fb1a9e598f9eafd3bf0fa6ef8294d5f693)
- [逐模型路径、下载地址、哈希、尺寸与物理属性](../assets/models/kenney/manifest.json)

尺寸、密度、摩擦及质量均是模拟近似。Rapier依据碰撞体密度计算质量、重心与转动惯量，未提供实测承重。空心模型使用逐三角面薄壳凸体；其余按网格分组凸包、薄片盒或圆柱近似。新模型没有开放挂钩/挂杆适配。

为保持双击simulate.html即可运行，原始GLB预处理为本地顶点数据随工作台脚本打包；浏览器不再向素材网站请求。纹理调色板烘焙为顶点色，保持模型几何；不是运行时GLTF流式加载。碰撞形状按类型及尺寸缓存，实例在添加时创建。

|物品|原始文件|默认尺寸cm|密度kg/m³（估计）|碰撞表示|
|---|---|---|---|---|
|食品纸袋|food-kit-bag.glb|16×24×10|120|hull|
|玩具熊|furniture-kit-bear.glb|22×32×18|45|hull|
|食用油瓶|food-kit-bottle-oil.glb|7×25×7|700|hull|
|餐碗|food-kit-bowl.glb|16×7×16|900|bowl|
|罐头|food-kit-can.glb|8×12×8|650|cylinder|
|封口纸箱|furniture-kit-cardboardboxclosed.glb|30×25×28|70|hull|
|开口纸箱|furniture-kit-cardboardboxopen.glb|32×25×30|70|openbox|
|饮品纸盒|food-kit-carton.glb|7×20×7|500|hull|
|包装巧克力|food-kit-chocolate-wrapper.glb|8×1.8×18|400|hull|
|键盘|furniture-kit-computerkeyboard.glb|44×2.5×15|300|hull|
|砧板|food-kit-cutting-board.glb|22×2×34|450|hull|
|平底锅|food-kit-frying-pan.glb|25×5×43|950|pan|
|玻璃杯|food-kit-glass.glb|8×14×8|1200|glass|
|蜂蜜罐|food-kit-honey.glb|9×14×9|650|hull|
|刀具架|food-kit-knife-block.glb|15×30×13|450|hull|
|台灯|furniture-kit-lamproundtable.glb|22×38×22|200|hull|
|笔记本电脑|furniture-kit-laptop.glb|33×23×24|300|hull|
|胡椒研磨器|food-kit-pepper-mill.glb|7×23×7|500|hull|
|靠垫|furniture-kit-pillow.glb|38×12×38|30|hull|
|餐盘|food-kit-plate.glb|24×2.5×24|1000|plate|
|汤锅|food-kit-pot.glb|32×17×25|700|pot|
|收音机|furniture-kit-radio.glb|25×15×10|300|hull|
|擀面杖|food-kit-rollingpin.glb|5×5×40|450|hull|
|盐罐|food-kit-shaker-salt.glb|6×11×6|800|hull|
|饮料瓶|food-kit-soda-bottle.glb|7×23×7|600|hull|
|音箱|furniture-kit-speaker.glb|18×30×20|300|hull|
|烤面包机|furniture-kit-toaster.glb|28×18×18|200|hull|
|餐叉|food-kit-utensil-fork.glb|3×1.5×20|2000|hull|
|餐匙|food-kit-utensil-spoon.glb|4×2×20|1800|hull|
|打蛋器|food-kit-whisk.glb|7×7×29|250|hull|
