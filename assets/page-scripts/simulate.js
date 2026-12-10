function labSVG(kind){
  if(kind===0)return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#47504a"/><stop offset="1" stop-color="#20251f"/></linearGradient></defs><path d="M18 62V44a32 32 0 0 1 64 0v18" fill="none" stroke="url(#hp)" stroke-width="10" stroke-linecap="round"/><rect x="9" y="54" width="21" height="33" rx="10" fill="#2c322c" stroke="#525d54" stroke-width="1.5"/><rect x="70" y="54" width="21" height="33" rx="10" fill="#2c322c" stroke="#525d54" stroke-width="1.5"/><rect x="14" y="59" width="11" height="23" rx="5.5" fill="#626c60"/><rect x="75" y="59" width="11" height="23" rx="5.5" fill="#626c60"/></svg>';
  if(kind===1)return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="20" y="8" width="62" height="84" rx="4" fill="#3f5648"/><rect x="26" y="14" width="50" height="72" fill="#eee7d7"/><path d="M31 22h40M31 30h33M31 38h37" stroke="#b9b09d" stroke-width="2"/><rect x="20" y="8" width="62" height="84" rx="4" fill="#3f5648" opacity=".92"/><rect x="20" y="8" width="9" height="84" rx="3" fill="#314538"/><path d="M66 8v84" stroke="#b07b4d" stroke-width="5"/><rect x="20" y="8" width="62" height="84" rx="4" fill="none" stroke="#29392f" stroke-width="2"/></svg>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M41 47 74 10l8 7-32 35Z" fill="#c2c6bf" stroke="#8d928a" stroke-width="2"/><path d="M59 47 26 10l-8 7 32 35Z" fill="#b6bbb3" stroke="#8d928a" stroke-width="2"/><circle cx="50" cy="51" r="4.5" fill="#6c7269"/><circle cx="37" cy="69" r="14" fill="none" stroke="#b06a45" stroke-width="7.5"/><circle cx="63" cy="69" r="14" fill="none" stroke="#b06a45" stroke-width="7.5"/></svg>';
}
function roomHTML(){
  const run=S.lab.runs[S.lab.plan];
  const ev=run.event;
  const storedA=S.lab.plan==='A'?run.items.filter(x=>x==='stored').length:0;
  const deskItems=run.items.map((loc,i)=>loc==='desk'?'<button class="drag-item '+(i===ev&&!run.done?'':'idle ')+(run.selected===i?'selected':'')+'" style="left:'+(42+i*10.5)+'%;bottom:27%" data-drag="'+i+'" aria-label="'+EVENTS[i].name+'" '+(i===ev&&!run.done?'':'tabindex="-1"')+'>'+labSVG(i)+'</button>':'').join('');
  const hung=run.items.map((loc,i)=>loc==='stored'&&S.lab.plan==='B'?'<div class="hung hung-'+i+'">'+labSVG(i)+'</div>':'').join('');
  const bothDone=S.lab.runs.A.done&&S.lab.runs.B.done;
  const summary=run.done?'<div class="summary"><div class="summary-card"><div class="kicker">准备出门</div><h2>这次，<br>桌子上留下了什么？</h2><ul>'+EVENTS.map((e,i)=>'<li><span>'+e.name+'</span><b>'+(run.items[i]==='stored'?'已归位':'留在桌面')+'</b></li>').join('')+'</ul><p>这是你刚才的真实操作记录。换一种方案，再做同样三件事。</p><div class="actions"><button class="btn solid small" data-lab="plan" data-plan="'+(S.lab.plan==='A'?'B':'A')+'">换'+(S.lab.plan==='A'?'开放挂架':'收纳盒')+'体验 →</button></div></div></div>':'';
  return '<div class="room">'+
    '<div class="light"></div><div class="window"></div><div class="art"></div>'+
    '<div class="board">'+hung+'<div class="hit board-hit" data-target="board" tabindex="0" role="button" aria-label="洞洞板"></div>'+
      '<svg class="hook" viewBox="0 0 40 70" aria-hidden="true"><path d="M20 5v36a9 9 0 0 0 18 0v-5" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M17 6h6" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>'.repeat(3)+
    '</div>'+
    '<div class="desk"></div><div class="shelf"><i></i><i></i><i></i><i></i></div><div class="laptop"></div><div class="mug"></div>'+
    '<div class="box '+(run.boxOpen?'open':'')+'"><div class="box-lid" data-lab="lid" role="button" tabindex="0" aria-label="'+(run.boxOpen?'合上盒盖':'打开盒盖')+'"></div><div class="box-body"><span class="box-count">'+(storedA?'已收 '+storedA+' 件':'')+'</span></div><div class="hit box-hit" data-target="box" tabindex="0" role="button" aria-label="收纳盒"></div></div>'+
    '<svg class="plant" viewBox="0 0 120 170" aria-hidden="true"><path d="M60 112C54 82 42 64 22 48c3 27 15 50 38 64Z" fill="#5b7a58"/><path d="M60 112c3-33 10-53 27-70 4 29-6 53-27 70Z" fill="#4e6d4c"/><path d="M60 118c-13-18-25-25-42-28 7 20 21 31 42 28Z" fill="#6d8b63"/><path d="M60 118c13-18 25-25 42-28-7 20-21 31-42 28Z" fill="#5f7f5a"/><path d="M60 126V88" stroke="#4b6547" stroke-width="3"/><path d="M37 118h46l-6 40H43Z" fill="#d9cfba"/><path d="M37 118h46l-2 10H39Z" fill="#e9e1ce"/></svg>'+
    '<div class="chair"></div>'+
    deskItems+
    '<div class="event-chip"><b>片段 '+(Math.min(ev+1,3))+' / 3</b>'+(run.done?'准备出门':EVENTS[Math.min(ev,2)].name)+'</div>'+
    '<div class="room-note">数字绘制场景 · 操作与记录来自你本次的选择</div>'+
    (S.lab.toast&&!run.done?'<div class="toast show">'+S.lab.toast+'</div>':'')+
    summary+
  '</div>'+
  '<div class="metrics"><div><b>'+run.actions+'</b><small>归位动作</small></div><div><b>'+run.skips+'</b><small>暂缓次数</small></div><div><b>'+run.items.filter(x=>x==='desk').length+' / 3</b><small>桌面遗留</small></div></div>'+
  (bothDone?'<div class="compare"><b>同一组生活事件：</b>收纳盒 '+(S.lab.runs.A.actions)+' 次动作、'+S.lab.runs.A.skips+' 次暂缓；开放挂架 '+(S.lab.runs.B.actions)+' 次动作、'+S.lab.runs.B.skips+' 次暂缓。差异来自你刚才的操作路径，不是对别人行为的预测。</div>':'');
}
function labPanel(){
  const run=S.lab.runs[S.lab.plan], plan=S.lab.plan, done=run.done, ev=Math.min(run.event,2), name=EVENTS[ev].name;
  if(done){
    const other=plan==='A'?'B':'A';
    return '<div class="stepnum">三件事之后</div><h2>你在同样的事件里，<br>做出了自己的选择。</h2><p class="intro">换成另一种方案，再做一遍。记录会分别保留，方便比较你实际完成的操作。</p>'+
      '<div class="actions"><button class="btn solid" data-lab="plan" data-plan="'+other+'">换'+(other==='A'?'收纳盒':'开放挂架')+'体验 →</button><button class="btn" data-lab="reset">重新体验</button></div>'+
      logHTML(run);
  }
  const stored=run.items[ev]==='stored';
  let title='',intro='',steps='',actions='',hint='';
  if(plan==='A'){
    if(!run.boxOpen&&!stored){
      title='先把盒盖打开。';intro=EVENTS[ev].text;steps=stepList(['打开收纳盒','把'+name+'放进去','合上收纳盒'],0);
      actions='<button class="btn solid" data-lab="lid">打开盒盖</button>';
      hint='盒盖打开后，把'+name+'拖进盒子；也可以先点物品，再点盒子。';
    }else if(run.boxOpen&&!stored){
      title='把'+name+'放进盒子。';intro='盒子已经打开。现在把'+name+'放进去，再合上盖子。';steps=stepList(['打开收纳盒','把'+name+'放进去','合上收纳盒'],1);
      actions='<button class="btn" data-lab="place">用按钮放入</button>';
      hint='拖动物品到盒子里。如果不方便拖动，也可以点这个按钮完成同一动作。';
    }else{
      title='最后，把盒盖合上。';intro='物品已经放好。合上盖子，才算完成这次归位。';steps=stepList(['打开收纳盒','把'+name+'放进去','合上收纳盒'],2);
      actions='<button class="btn solid" data-lab="lid">合上盒盖</button>';
      hint='这一步也会计入操作次数。';
    }
  }else{
    title='把'+name+'挂到洞洞板。';intro=EVENTS[ev].text;steps=stepList(['找到空钩','把'+name+'挂上去'],0);
    actions='<button class="btn" data-lab="place">用按钮挂上</button>';
    hint='拖动'+name+'到洞洞板上；也可以先点物品，再点洞洞板。';
  }
  return '<div class="stepnum">生活片段 '+(ev+1)+' / 3</div><h2>'+title+'</h2><p class="intro">'+intro+'</p>'+
    '<ol class="task-steps">'+steps+'</ol>'+
    '<div class="task-actions">'+actions+'</div>'+
    '<p class="hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 11V6a2 2 0 1 1 4 0v5M12 11V4a2 2 0 1 1 4 0v7M16 11V6a2 2 0 1 1 4 0v8a7 7 0 0 1-7 7h-3a7 7 0 0 1-6-3l-2-3a2 2 0 0 1 3-2l2 2"/></svg><span>'+hint+'</span></p>'+
    '<button class="skip-link" data-lab="skip">先出门，暂时不归位 →</button>'+
    '<p class="sym-note" style="margin-top:16px"><a class="link" href="prototype-p01.html#simulate">继续体验：几何匹配与频率成本 ↗</a></p>'+
    logHTML(run);
}
function stepList(list,active){
  return list.map((t,i)=>'<li class="'+(i<active?'done ':'')+(i===active?'on':'')+'">'+t+'</li>').join('');
}
function logHTML(run){
  return '<details class="log"><summary><span>本次经过 · '+run.log.length+' 条</span></summary><div class="log-body">'+(run.log.length?run.log.slice().reverse().map(t=>'<div>'+t+'</div>').join(''):'<div>还没有操作。你的每一次打开、放入、挂上与暂缓都会留在这里。</div>')+'</div></details>';
}
function lab(){
  const run=S.lab.runs[S.lab.plan];
  return '<div class="wrap"><div class="lab-top"><div><div class="kicker">实验 01 · 生活里的归位</div><h1 style="font-size:clamp(28px,3vw,40px);margin-top:10px">下课以后，<br>三件物品的去处。</h1></div><div class="plan-tabs" role="tablist">'+
    '<button class="plan-tab '+(S.lab.plan==='A'?'on':'')+'" data-lab="plan" data-plan="A" role="tab" aria-selected="'+(S.lab.plan==='A')+'"><i>A</i><span><b>收纳盒</b><small>隐藏 · 防尘 · 多一步</small></span></button>'+
    '<button class="plan-tab '+(S.lab.plan==='B'?'on':'')+'" data-lab="plan" data-plan="B" role="tab" aria-selected="'+(S.lab.plan==='B')+'"><i>B</i><span><b>开放挂架</b><small>顺手 · 可见 · 少一步</small></span></button>'+
  '</div></div>'+
  '<div class="lab-wrap"><section>'+roomHTML()+'</section><aside class="lab-panel">'+labPanel()+'</aside></div></div>';
}

function showToast(msg){
  S.lab.toast=msg;render();
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{S.lab.toast='';render();},2200);
}
function currentRun(){return S.lab.runs[S.lab.plan];}
function advance(run){
  run.event++;
  run.selected=null;
  if(run.event>=EVENTS.length){
    run.done=true;run.event=EVENTS.length-1;
    S.lab.toast='';clearTimeout(toastTimer);
  }
}
function tryPlace(idx,target){
  const run=currentRun();
  if(run.done||idx!==run.event||run.items[idx]!=='desk')return;
  const name=EVENTS[idx].name;
  if(S.lab.plan==='A'){
    if(target!=='box'){showToast('这件物品要放进盒子。');return;}
    if(!run.boxOpen){showToast('盒盖还关着，先打开它。');return;}
    run.actions++;run.items[idx]='stored';run.selected=null;
    run.log.push(name+'：放入收纳盒');
    showToast('放好了 · 现在合上盒盖');
  }else{
    if(target!=='board'){showToast('这件物品要挂到洞洞板上。');return;}
    run.actions++;run.items[idx]='stored';
    run.log.push(name+'：挂上洞洞板');
    advance(run);
    showToast('挂好了 · 下一件');
  }
}
function openCloseLid(){
  const run=currentRun();
  if(run.done||S.lab.plan!=='A')return;
  const ev=run.event;
  if(!run.boxOpen){
    if(run.items[ev]==='stored'){showToast('这件已经放好了，合上盒盖即可。');return;}
    run.boxOpen=true;run.actions++;run.log.push(EVENTS[ev].name+'：打开收纳盒');
    showToast('盒子打开了 · 把'+EVENTS[ev].name+'放进去');
  }else{
    if(run.items[ev]!=='stored'){showToast('先把'+EVENTS[ev].name+'放进盒子。');return;}
    run.boxOpen=false;run.actions++;run.log.push(EVENTS[ev].name+'：合上收纳盒');
    advance(run);
    render();
  }
}
function skipEvent(){
  const run=currentRun();
  if(run.done)return;
  const ev=run.event;
  run.skips++;run.boxOpen=false;run.selected=null;
  run.log.push(EVENTS[ev].name+'：选择暂时不归位');
  advance(run);
  showToast('已记录 · 下一件');
}
function resetRun(){
  S.lab.runs[S.lab.plan]=defaultRun();
  render();
}
function placeByButton(){
  const run=currentRun();
  if(run.done)return;
  tryPlace(run.event,S.lab.plan==='A'?'box':'board');
}

/* ---------- drag ---------- */
let drag=null;
function targetAt(x,y){
  const el=document.elementFromPoint(x,y);
  const hit=el?el.closest('[data-target]'):null;
  if(hit)return hit;
  for(const h of document.querySelectorAll('[data-target]')){
    const r=h.getBoundingClientRect();
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return h;
  }
  return null;
}
function clearLive(){
  document.querySelectorAll('.hit.live').forEach(e=>e.classList.remove('live'));
}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.drag-item');
  if(!el)return;
  const idx=+el.dataset.drag, run=currentRun();
  if(run.done||idx!==run.event||run.items[idx]!=='desk')return;
  const room=el.closest('.room');
  if(!room)return;
  e.preventDefault();
  const r=room.getBoundingClientRect();
  drag={idx,el,room,r,sx:e.clientX,sy:e.clientY,moved:false,w:el.offsetWidth,h:el.offsetHeight};
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
  if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;drag.el.classList.add('dragging');}
  if(!drag.moved)return;
  drag.el.style.left=(e.clientX-drag.r.left-drag.w/2)+'px';
  drag.el.style.top=(e.clientY-drag.r.top-drag.h/2)+'px';
  drag.el.style.bottom='auto';
  const t=targetAt(e.clientX,e.clientY);
  document.querySelectorAll('.hit.live').forEach(x=>x.classList.remove('live'));
  if(t)t.classList.add('live');
});
document.addEventListener('pointerup',e=>{
  if(!drag)return;
  const d=drag;drag=null;
  d.el.classList.remove('dragging');
  clearLive();
  if(!d.moved){
    const run=currentRun();
    run.selected=d.idx;
    showToast('已选中 '+EVENTS[d.idx].name+' · 再点一下盒子或洞洞板');
    return;
  }
  const t=targetAt(e.clientX,e.clientY);
  if(t)tryPlace(d.idx,t.dataset.target);
  else{showToast('放回桌面了 · 再试一次');}
});

const event3=['初始整理完毕','开始使用耳机','结束使用耳机','拆快递','快递处理结束','手机充电','结束充电','一天结束'];
function simulate3(step,cost,rule){let loc=Array(4).fill('home'),spent=0;const uses={1:[0],3:[1,2],5:[3]},ends={2:[0],4:[1,2],6:[3]};for(let e=1;e<=step;e++){for(const i of uses[e]||[])loc[i]='in_use';for(const i of ends[e]||[]){if(rule==='always'||(rule==='budget'&&cost<=1)){loc[i]='home';spent+=cost;}else loc[i]='pending';}if(e===7&&rule==='end'){spent+=loc.filter(x=>x==='pending').length*cost;loc=loc.map(x=>x==='pending'?'home':x);}}return {loc,spent,pending:loc.filter(x=>x==='pending').length};}
function experiments3(){let tabs=[['dynamic','维护条件'],['height','层高与取放'],['geometry','规则盒朝向'],['cost','频率与动作'],['hands','亲手归位']];let body='';if(P.exp==='hands')body=lab();else if(P.exp==='dynamic'){body=`${field('prediction','开始前预测：结果会怎样，依赖什么规则？',P.notes.prediction)}<div class="fields"><label>情境<select data-rule>${[['always','每次完成归位'],['budget','单件动作预算1步'],['end','结束后统一整理']].map(([v,t])=>`<option value="${v}" ${P.rule===v?'selected':''}>${t}</option>`).join('')}</select></label>${input('a','A 每件归位模型步骤',3)}${input('b','B 每件归位模型步骤',1)}</div><button data-p="applyRule">应用步骤假设</button><h2>${P.event} / 7 · ${event3[P.event]}</h2><div class="inventory">${['A','B'].map((p,j)=>{let r=simulate3(P.event,j?P.b:P.a,P.rule);return `<article><h2>${p} · ${j?'开放就近':'隐藏分隔'}</h2><ul>${r.loc.map((s,i)=>`<li class="${s}">${['🎧 耳机','✂ 剪刀','◉ 胶带','⌁ 充电线'][i]} <strong>${{home:'规定位置',in_use:'正在使用',pending:'待归位'}[s]}</strong></li>`).join('')}</ul><p>已完成 ${r.spent} 步 · 待归位需要 ${r.pending*(j?P.b:P.a)} 步</p></article>`}).join('')}</div><button data-event3="${Math.max(0,P.event-1)}">← 后退</button><button class="primary" data-event3="${Math.min(7,P.event+1)}">前进 →</button><button data-event3="0">重置事件</button>${field('explain','哪条规则造成结果？模型遗漏什么，如何收集现实观察？',P.notes.explain)}<div class="note">这是按预设规则运行的概念演示，用来比较动作与维护条件，不预测真实用户的归位行为。正在使用不等于凌乱。</div>`;}else{const fields=P.exp==='height'?[['h','下区净高 cm（5–53整数）',29],['box','上区盒高 cm',28]]:P.exp==='geometry'?[['W','抽屉宽 cm',40],['D','抽屉深 cm',30],['w','盒宽 cm',12],['d','盒深 cm',8]]:[['T','天数（正整数）',7],['f','每日完整任务次数',4],['at','A 取用步数',3],['ar','A 归位步数',3],['bt','B 取用步数',1],['br','B 归位步数',1],['sa','A 一次性设置／补充步骤',0],['sb','B 一次性设置／补充步骤',0]];body=`<div class="p3-grid"><div class="p3-images">${figure(P.exp==='height'?12:P.exp==='geometry'?2:5,'真实案例启发 · 数字不来自原图测量')}</div><section>${field('predict'+P.exp,'计算前预测／本次改变的变量',P.notes['predict'+P.exp])}<div class="fields">${fields.map(f=>input(...f)).join('')}</div><button class="primary" data-p="calculate">计算</button><div id="modelResult" class="result" role="status"></div>${field('modelReflection'+P.exp,'解释结果、适用范围与一项现实补证需求',P.notes['modelReflection'+P.exp])}<div class="note">${P.exp==='height'?'总高60 cm，层板2 cm，两个区域各需2 cm取放净空；宽深已给定适配。可尝试24/34或28/30，再把高盒改为36。未模拟孔距、材料和承重。':P.exp==='geometry'?'仅比较两种统一方向网格，忽略间隙、抽屉结构与高度；不证明混合排列全局最优，不套用鞋子不规则外形。':'步数不是秒数或心理负担。试把B取用改5、归位改2。每日抽纸次数不能直接当作储备柜取整包次数。'}</div></section></div>`;}
return shell('实验室 · 改变一个条件',`<div class="p3-tabs">${tabs.map(([v,t])=>`<button data-exp3="${v}">${t}</button>`).join('')}</div>${body}<a class="btn solid" href="#transfer">为陌生材料柜设计 →</a>`);}
function calculate3(){let n=(id,d)=>Number(P.values[id]??d);let out='';if(P.exp==='height'){let h=n('h',29),b=n('box',28);out=Number.isInteger(h)&&h>=5&&h<=53&&Number.isFinite(b)&&b>0?`下区 ${h} cm：${h>=20?'可取放':'不足20cm'}；上区 ${58-h} cm：${58-h>=b+2?'可取放':'不足'+(b+2)+'cm'}`:'请输入5–53的整数层高及正数盒高';}else if(P.exp==='geometry'){let v=[n('W',40),n('D',30),n('w',12),n('d',8)];if(v.some(x=>!Number.isFinite(x)||x<=0))out='尺寸待输入，必须为正数';else{let[W,D,w,d]=v,a=Math.floor(W/w)*Math.floor(D/d),b=Math.floor(W/d)*Math.floor(D/w);out=`同向 ${a} 个 / ${(100*a*w*d/W/D).toFixed(0)}%；旋转 ${b} 个 / ${(100*b*w*d/W/D).toFixed(0)}% · 模型底面积利用率`;}}else{let t=n('T',7),f=n('f',4),a=n('at',3)+n('ar',3),b=n('bt',1)+n('br',1),sa=n('sa',0),sb=n('sb',0);let vals=[t,f,a,b,sa,sb,n('at',3),n('ar',3),n('bt',1),n('br',1)];out=vals.some(x=>!Number.isFinite(x)||x<0)||t<=0||!Number.isInteger(t)?'天数须为正整数，其余参数须为非负数；未知请补充输入':`重复动作 A ${t*f*a} 步 / B ${t*f*b} 步；加一次性成本后 A ${t*f*a+sa} / B ${t*f*b+sb} 步`;}$('#modelResult').textContent=out;P.notes['result'+P.exp]=out;}

const PAGE_VIEWS={lab:experiments3,simulate:experiments3};

document.addEventListener('click',e=>{
  const lb=e.target.closest('[data-lab]');
  if(lb){
    const act=lb.dataset.lab;
    if(act==='plan'){S.lab.plan=lb.dataset.plan;S.lab.toast='';render();return;}
    if(act==='lid'){openCloseLid();return;}
    if(act==='place'){placeByButton();return;}
    if(act==='skip'){
      const r=currentRun();
      if(r.done)return;
      if(S.lab.plan==='A'&&r.boxOpen&&r.items[r.event]==='stored'){showToast('已经放进盒子了，合上盖子就好。');return;}
      skipEvent();return;
    }
    if(act==='reset'){resetRun();return;}
  }
  const target=e.target.closest('[data-target]');
  if(target){
    const run=currentRun();
    if(run.selected===null){
      const ev=run.event;
      if(S.lab.plan==='A'&&!run.boxOpen)showToast('先打开盒盖。');
      else if(run.done)return;
      else showToast('先点一下要归位的'+EVENTS[ev].name+'，再点这里。');
      return;
    }
    tryPlace(run.selected,target.dataset.target);
    return;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  const el=e.target.closest('[data-lab="lid"],[data-target],[data-drag]');
  if(!el)return;
  if(el.dataset.drag!==undefined){
    e.preventDefault();
    const run=currentRun();
    if(run.done||+el.dataset.drag!==run.event)return;
    run.selected=+el.dataset.drag;
    showToast('已选中 '+EVENTS[+el.dataset.drag].name+' · 再点一下目标');
    render();
  }
});

function handlePageAction(action){switch(action){case'applyRule':{let a=P.values.a??3,b=P.values.b??1;if(![a,b].every(v=>Number.isInteger(v)&&v>=0))return alert('请输入非负整数步骤');P.a=a;P.b=b;break;}case'calculate':calculate3();return;}return true;}
