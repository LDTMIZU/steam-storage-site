document.querySelector("header").innerHTML="\n  <a class=\"logo\" href=\"#home\" aria-label=\"收纳智慧实验室首页\">\n    <span class=\"mark\" aria-hidden=\"true\"></span>\n    <span><b>收纳智慧实验室</b><small>STORAGE INTELLIGENCE LAB</small></span>\n  </a>\n  <nav aria-label=\"主导航\">\n    <a href=\"#learn\"><span>01</span>观察</a>\n    <a href=\"#analyze\"><span>02</span>案例</a>\n    <a href=\"#lab\"><span>03</span>实验</a><a href=\"#share\"><span>04</span>分享</a>\n  </nav>\n";
const IKEA_SRC='https://www.ikea.com/ie/en/p/skadis-pegboard-combination-white-s79546521/';
const PHOTOS={
  scissors:'assets/photos/scissors.jpg',
  tape:'assets/photos/tape.jpg',
  spoon:'assets/photos/spoon.jpg',
  case:'assets/photos/case.jpg'
};
const IKEA=PHOTOS.case;
const CREDIT={
  scissors:'<a href="https://commons.wikimedia.org/wiki/File:Tijeras.JPG" target="_blank" rel="noreferrer">Tijeras.JPG</a> · Luispihormiguero / Roquex · 公共领域 · 本地副本未修改',
  tape:'<a href="https://commons.wikimedia.org/wiki/File:Adhesive_tapes_clear.JPG" target="_blank" rel="noreferrer">Adhesive tapes clear.JPG</a> · BarberJP · 公共领域 · 本地副本未修改',
  spoon:'<a href="https://commons.wikimedia.org/wiki/File:Stainless_steel_spoon.jpg" target="_blank" rel="noreferrer">Stainless steel spoon.jpg</a> · Janakiraman janaki · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> · 本地副本未修改',
  case:'<a href="'+IKEA_SRC+'" target="_blank" rel="noreferrer">IKEA · SKÅDIS 洞洞板组合</a> · © Inter IKEA Systems B.V. · 课程原型内本地引用，未获独立转载许可；公开版本需替换为授权图片或自主实拍'
};
const SYM={
  hole:'<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/>',
  core:'<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 2v7M24 39v7"/>',
  handle:'<rect x="13" y="20" width="22" height="8" rx="4"/><path d="M7 24h4M37 24h4"/>',
  cradle:'<path d="M12 13v13a12 12 0 0 0 24 0V13"/><path d="M7 13h34"/>',
  plane:'<path d="M10 6h28v36H10z"/><path d="M10 12h28"/>',
  hook:'<path d="M18 6v14a8 8 0 0 0 16 0v-4"/><path d="M10 6h16"/>'
};
const SYM_NAME={hole:'孔洞',core:'中空轴',handle:'长柄',cradle:'承托',plane:'垂直面',hook:'挂钩'};
const SYM_MEAN={hole:'可穿过',core:'可套入',handle:'可搭挂',cradle:'可放置',plane:'可重复布置',hook:'可连接'};
const sym=(n,cls='')=>'<svg class="sym '+cls+'" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+SYM[n]+'</svg>';
const credit=t=>'<p class="credit">'+t+'</p>';
const clone=o=>JSON.parse(JSON.stringify(o));

const OBJECTS=[
  {
    id:'scissors',name:'剪刀',no:'01',photo:PHOTOS.scissors,alt:'一把放在浅灰背景上的金属剪刀实物照片',
    credit:CREDIT.scissors,feature:'hole',featureName:'孔洞',
    hl:{left:'66.5%',top:'33%',width:'11.5%',height:'16%',radius:'50%'},
    obs:{q:'先只看照片。除了“能剪东西”，哪一处结构可能和收纳有关？',options:['握环中间的通孔','金属表面的光泽','剪刀上的品牌标记'],correct:0},
    why:'握环中间留下了一个贯穿的通孔。它不依赖颜色、材质或品牌，只保留一条几何条件：有东西可以穿过去。',
    apply:{q:'宿舍墙面不能打孔。哪一个做法成立？',options:['用免钉挂钩穿过握环，先确认墙面与承重','只要有孔，随便挂在哪里都行','挂得越高，越省空间'],correct:0,
      ok:'保留了必要条件，也承认了安装条件。还可以和平放方案比较取用、归位与清洁的成本。',
      bad:'“有孔”只是一个候选条件。墙面材质、挂钩承重、取放高度都需要额外确认。'},
    transfer:{q:'同一面洞洞板上，为什么剪刀能被挂住，旁边的网篮却要放在托架上？',options:['先看物品有没有可利用的孔、环或长柄，再看墙面能提供什么连接','所有物品都应该挂起来','挂不上去的物品不适合收纳'],correct:0,
      ok:'连接方式由物品结构与空间条件共同决定。墙面不是万能答案，容器与托盘也是同一套语言。',
      bad:'物品名称不能决定收纳方式。回到可观察的结构，再判断连接是否成立。'}
  },
  {
    id:'tape',name:'胶带',no:'02',photo:PHOTOS.tape,alt:'一卷透明胶带与胶带座的照片，卷芯中间可见通孔',
    credit:CREDIT.tape,feature:'core',featureName:'中空轴',
    hl:{left:'56%',top:'37%',width:'22%',height:'29%',radius:'50%'},
    obs:{q:'这卷胶带放在桌上。哪一处结构能让它被固定住？',options:['卷芯中间的通孔','胶带表面的反光','透明外壳的形状'],correct:0},
    why:'胶带绕着一个圆筒卷起来，中间留下贯穿的轴孔。只要有一根直径合适的杆，就能限制它的位置，而不需要额外的盒子。',
    apply:{q:'要让它套在杆上并且不晃，哪一个条件最关键？',options:['杆的直径略小于卷芯，并且两端固定牢靠','杆比卷芯细得越多越好','杆比卷芯粗，塞进去更稳'],correct:0,
      ok:'尺寸匹配与固定方式共同成立。太细会晃，太粗装不进，这也是“可连接”的边界。',
      bad:'连接不是越紧越好，而是尺寸、间隙与固定方式都在可用范围内。'},
    transfer:{q:'同一面墙上，胶带被放在小托架上，而不是直接套在钩子上。为什么？',options:['托架为卷芯提供承托与限位，不要求有合适的横杆','胶带不能挂在任何地方','托架只是为了好看'],correct:0,
      ok:'同一个中空轴，遇到不同的连接条件。没有合适横杆时，承托是另一种成立的方式。',
      bad:'“中空轴”不等于“必须套杆”。连接条件不成立时，承托是合理的替代。'}
  },
  {
    id:'spoon',name:'汤勺',no:'03',photo:PHOTOS.spoon,alt:'一把放在白色纸面上的不锈钢汤勺实物照片',
    credit:CREDIT.spoon,feature:'handle',featureName:'长柄',
    hl:{left:'43.5%',top:'43%',width:'14%',height:'48%',radius:'40%'},
    obs:{q:'先不急着找挂钩。这把汤勺的哪一处，可能决定它怎么被放下？',options:['细长的握柄','勺面的弧度','金属的反光'],correct:0},
    why:'握柄把勺面送到够远的地方，也提供了一段可以插入、搭挂或被夹住的直线。它不一定是孔，但同样是一条可被利用的几何条件。',
    apply:{q:'要把汤勺放进一个窄口容器，哪一个条件最关键？',options:['柄的粗细、长度与容器口、深度是否匹配','勺面越亮越好','柄越长就一定越好'],correct:0,
      ok:'长柄带来杠杆，也带来限制。容器太浅会倒，口太窄放不进，都需要实测。',
      bad:'长度只是其中一个变量。重心、容器深度与取放动作会一起决定是否好用。'},
    transfer:{q:'墙上的笔筒承托着长柄工具。汤勺也能直接放进去吗？',options:['先比较柄长、粗细、重心与笔筒深度','有长柄就一定合适','只要能插进去就稳固'],correct:0,
      ok:'长柄提供了一个候选条件，但重心与容器深度决定它是否站得住。迁移的是判断顺序。',
      bad:'长度只是其中一个变量。重心、容器深度与取放动作会一起决定是否好用。'}
  }
];

const EVENTS=[
  {name:'耳机',title:'课程结束，耳机还留在桌上',text:'朋友在楼下等你。你是现在把它收好，还是回来再说？',short:'耳机'},
  {name:'笔记本',title:'记完笔记，准备出门吃饭',text:'笔记本合上了。桌面上还留着它，和一只要带走的杯子。',short:'笔记本'},
  {name:'剪刀',title:'拆完快递，剪刀还没有归位',text:'纸箱已经拆开。剪刀留在桌边，你准备出门。',short:'剪刀'}
];

const defaultRun=()=>({event:0,items:['desk','desk','desk'],boxOpen:false,actions:0,skips:0,log:[],done:false,selected:null});
let S={
  learn:{o:0,items:OBJECTS.map(()=>({step:0,choice:-1,checked:false,wrong:false}))},
  case:{found:[],note:'',revealed:false,transfer:-1,transferChecked:false},
  lab:{plan:'A',runs:{A:defaultRun(),B:defaultRun()},toast:''}
};
let toastTimer=null;

const $=s=>document.querySelector(s);
const app=$('#app');

function header(page){
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));
}


const P={id:crypto.randomUUID(),initial:null,feature:null,hint:0,case:6,answers:{},revisions:{},revealed:{},transfer:null,revision:'',rule:'budget',event:0,a:3,b:1,exp:'dynamic',values:{},notes:{}};
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imgpath=n=>`assets/cases/IMG-${String(n).padStart(3,'0')}.${n<4?'png':'webp'}`;
const figure=(n,text)=>`<figure><img src="${imgpath(n)}" alt="${safe(text)}"><figcaption>IMG-${String(n).padStart(3,'0')} · ${safe(text)}</figcaption></figure>`;
const credit3='<small>用户提供的案例截图；原视频、作者与授权尚未核实。画面可见不等于实测效果。</small>';
const field=(key,label,value='')=>`<label>${label}<textarea data-save="${key}">${safe(value)}</textarea></label>`;
const input=(id,label,v)=>`<label>${label}<input type="number" data-num="${id}" value="${safe(P.values[id]??v)}"></label>`;
function shell(title,body){return `<section class="p3"><div class="kicker">Storage design thinking</div><h1>${title}</h1>${body}</section>`;}
function applyWorkbenchSkin(){
  const page=currentViewName();
  const labels={learn:['观察与抽象','OBJECT → DESIGN LOGIC'],analyze:['真实案例研习','EVIDENCE → STRATEGY'],lab:['交互实验室','CONDITION → COMPARISON'],start:['初始判断','CONTEXT → CHOICE'],compare:['方案比较','BENEFIT → TRADE-OFF'],transfer:['陌生情境迁移','TRANSFER → REVISION'],share:['方案与学习记录','REFLECT → SHARE']};
  const p3=app.querySelector('.p3');
  if(!document.querySelector('.side-caption'))document.querySelector('header').insertAdjacentHTML('beforeend','<div class="side-caption">A Design Lab for<br>Everyday Storage<br><br>从观察，到设计。</div><div class="palette" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
  const navText=['Learn 学习','Analyze 案例','Simulate 实验','Share 分享'];
  document.querySelectorAll('header nav a').forEach((a,i)=>{if(i<4)a.innerHTML='<span>0'+(i+1)+'</span>'+navText[i];});
  if(!p3)return;
  let stage=page==='learn'?(P.feature?P.notes.featureRevision?.trim()?2:1:0):page==='analyze'?1:['lab','compare'].includes(page)?2:['transfer','share'].includes(page)?3:0;
  let meta=document.createElement('div');meta.className='workspace-meta';meta.innerHTML=`<span>${labels[page]?.[0]||'设计学习'} &nbsp; · &nbsp; ${labels[page]?.[1]||'STORAGE THINKING'}</span><span>当前阶段 <span class="meter" aria-hidden="true"><i style="width:${(stage+1)*25}%"></i></span> ${stage+1} / 4</span>`;
  p3.prepend(meta);const h=p3.querySelector('h1');
  const flow=document.createElement('div');flow.className='work-stages';flow.setAttribute('aria-label','观察、抽象、应用、迁移流程');
  flow.innerHTML=[['Observe · 观察','看真实物品与使用动作'],['Abstract · 抽象','提取特征，分清信息依据'],['Apply · 应用','组合策略，检查条件与代价'],['Transfer · 迁移','换个情境，再修订方案']].map(([t,d],i)=>`<div class="${stage===i?'current':''}" ${stage===i?'aria-current="step"':''}><b>${i+1}</b><span><strong>${t}</strong><small>${d}</small></span></div>`).join('');h.after(flow);
  if(page!=='learn')return;
  const grid=p3.querySelector('.p3-grid');if(!grid)return;
  const source=grid.children[0],task=grid.children[1];
  const pictures=Array.from(source.querySelectorAll('img')).map(i=>({src:i.getAttribute('src'),alt:i.alt}));
  grid.className='observe-bench';
  source.className='reference-rail';
  source.innerHTML=`<section><h3>真实物品 / Real objects</h3>${pictures.map((p,i)=>`<button data-focus-photo="${i}" aria-label="观察${safe(p.alt)}"><img src="${safe(p.src)}" alt="${safe(p.alt)}"><small>${i===0?'包装与柜门':'胶带与板面'} ↗</small></button>`).join('')}</section><section><h3>抽象语言 / Structure</h3><div class="abstract-preview">${P.feature?`${SYM.hole}<strong>开口的功能</strong><br>取用接口与承重连接需要区分。`:'先完成右侧观察任务。<br>提交后在这里提取结构语言。'}</div></section>`;
  const canvas=document.createElement('section');canvas.className='observe-canvas';canvas.setAttribute('aria-label','物品观察画布');
  canvas.innerHTML=`<div class="canvas-toolbar"><strong>观察画布 / Object study</strong><small>真实案例照片</small></div><img class="focus-photo" src="${safe(pictures[0].src)}" alt="${safe(pictures[0].alt)}"><div class="canvas-legend">${safe(pictures[0].alt)} · 点击左侧切换对照</div>`;
  grid.insertBefore(canvas,task);task.className='observe-task';
  const footer=document.createElement('section');footer.className='bench-footer';footer.innerHTML='<div><h3>01 · 看得到什么？</h3><p>先记录结构与动作，不从照片推断频率或重量。</p></div><div><h3>02 · 还不知道什么？</h3><p>把安装、载荷与长期可靠性留为待核实条件。</p></div><div><h3>03 · 让证据支持判断</h3><p>原图来自用户提供素材，原视频与授权未核实。记录初答，再比较解释。</p></div>';grid.after(footer);
  source.querySelectorAll('[data-focus-photo]').forEach(b=>b.addEventListener('click',()=>{const p=pictures[+b.dataset.focusPhoto];canvas.querySelector('img').src=p.src;canvas.querySelector('img').alt=p.alt;canvas.querySelector('.canvas-legend').textContent=p.alt+' · 点击左侧切换对照';source.querySelectorAll('[data-focus-photo]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
}
