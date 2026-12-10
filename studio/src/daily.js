// Everyday objects and state envelopes. Presets describe shape, never true material volume.
export const dailyCatalog=[
 {type:'tshirt',name:['T恤','T-shirt'],group:'textiles',size:[55,6,48],state:'loose',states:[{id:'loose',name:['自然散放','Loose'],size:[55,6,48]},{id:'folded',name:['折叠','Folded'],size:[28,7,24]}],color:'#9eafbd'},
 {type:'trousers',name:['裤子','Trousers'],group:'textiles',size:[32,5,54],color:'#7f8e9c'},
 {type:'towel',name:['毛巾','Towel'],group:'textiles',size:[55,1,35],state:'unfolded',states:[{id:'unfolded',name:['展开','Unfolded'],size:[55,1,35]},{id:'folded',name:['折叠','Folded'],size:[28,4,18]},{id:'rolled',name:['卷起','Rolled'],size:[12,12,30]}],color:'#bfa58e'},
 {type:'socks',name:['袜子','Socks'],group:'textiles',size:[20,4,25],color:'#c5bda3'},
 {type:'shoes',name:['鞋子','Shoes'],group:'textiles',size:[24,12,32],color:'#939f92'},
 {type:'scissors',name:['剪刀','Scissors'],group:'office',size:[11,2,22],color:'#7c99af'},
 {type:'tape',name:['胶带','Tape'],group:'office',size:[10,10,5],innerDiameter:5,color:'#c7a363'},
 {type:'notebook',name:['笔记本','Notebook'],group:'office',size:[18,2,25],color:'#a28a77'},
 {type:'pen',name:['笔','Pen'],group:'office',size:[1.4,1.4,16],color:'#708ba1'},
 {type:'ruler',name:['尺子','Ruler'],group:'office',size:[4,.4,30],color:'#c2ad7c'},
 {type:'headphones',name:['耳机','Headphones'],group:'digital',size:[20,21,9],color:'#87939d'},
 {type:'cable',name:['充电线','Charging cable'],group:'digital',size:[34,3,25],state:'loose',states:[{id:'loose',name:['松散','Loose'],size:[34,3,25]},{id:'coiled',name:['盘绕','Coiled'],size:[12,3,12]}],color:'#a6a49a'},
 {type:'charger',name:['充电器','Charger'],group:'digital',size:[6,7,4],color:'#d4d0c5'},
 {type:'mouse',name:['鼠标','Mouse'],group:'digital',size:[7,4,12],color:'#9fae9c'},
 {type:'phone',name:['手机','Phone'],group:'digital',size:[7.5,1,15.5],color:'#85969f'},
 {type:'tissueBox',name:['纸巾盒','Tissue box'],group:'daily',size:[23,12,13],color:'#c3ae88'},
 {type:'cup',name:['水杯','Cup'],group:'daily',size:[15,13,11],color:'#bb8d79'},
 {type:'bottle',name:['洗护用品','Toiletry bottle'],group:'daily',size:[8,22,6],color:'#9aac9a'},
 {type:'food',name:['袋装食品','Bagged food'],group:'daily',size:[18,24,9],color:'#b8ab7b'},
 {type:'carton',name:['纸箱','Carton'],group:'daily',size:[35,25,28],state:'open',states:[{id:'open',name:['展开箱体','Open box'],size:[35,25,28]},{id:'flat',name:['压平','Flattened'],size:[50,.8,42]}],color:'#ba9b74'},
].map(o=>({...o,category:'objects'}));
export const everydayGroups=[['public','日常模型 · Kenney','Everyday models · Kenney'],['textiles','衣物与纺织品','Clothes & textiles'],['office','学习与办公','Study & office'],['digital','数码用品','Electronics'],['daily','生活与日用','Everyday essentials'],['geometry','基础几何','Basic geometry']];
