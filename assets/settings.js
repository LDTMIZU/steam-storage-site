// Shared interface preferences. Learning records remain under their original lifecycle.
const UI_KEY='storage-lab-interface-v1';
const uiDefaults={language:'zh',theme:'light',size:'normal',accent:'blue',collapsed:false};
let uiPrefs={...uiDefaults};
try{const saved=JSON.parse(localStorage.getItem(UI_KEY)||'{}');for(const key of ['language','theme','size','accent'])if(({language:['zh','en'],theme:['light','dark'],size:['normal','large','larger'],accent:['blue','sage','gold','coral']})[key].includes(saved[key]))uiPrefs[key]=saved[key];if(typeof saved.collapsed==='boolean')uiPrefs.collapsed=saved.collapsed;}catch{}
const uiWords={zh:{settings:'设置',close:'关闭',expand:'展开导航',collapse:'收起导航',language:'界面语言',theme:'界面明暗',size:'字体大小',light:'浅色',dark:'深色',normal:'标准',large:'较大',larger:'更大',note:'语言设置用于导航与设置面板，教学内容保留原文。',nav:['Learn 学习','Analyze 案例','Simulate 实验','Share 分享'],home:'收纳智慧实验室首页'},en:{settings:'Settings',close:'Close',expand:'Open navigation',collapse:'Collapse navigation',language:'Interface language',theme:'Appearance',size:'Text size',light:'Light',dark:'Dark',normal:'Standard',large:'Large',larger:'Larger',note:'Language applies to navigation and settings. Lessons remain in their original language.',nav:['Learn','Analyze','Simulate','Share'],home:'Storage Intelligence Lab home'}};
const uiIcon=(path)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const menuIcon=uiIcon('<path d="M4 6h16M4 12h16M4 18h16"/>');
const gearIcon=uiIcon('<path d="m9 3-1 3-3 1-2 5 2 5 3 1 1 3h6l1-3 3-1 2-5-2-5-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>');
document.querySelector('header').id='site-sidebar';
document.querySelector('header').insertAdjacentHTML('afterbegin',`<button class="sidebar-toggle" type="button" aria-controls="site-sidebar">${menuIcon}<span class="toggle-label"></span></button>`);
document.querySelector('header').insertAdjacentHTML('beforeend',`<div class="settings-footer"><button class="settings-trigger" type="button" aria-haspopup="dialog" aria-controls="interface-settings">${gearIcon}<span></span></button><div class="settings-colors" role="group"><button type="button" data-accent="blue"></button><button type="button" data-accent="sage"></button><button type="button" data-accent="gold"></button><button type="button" data-accent="coral"></button></div></div>`);
document.body.insertAdjacentHTML('beforeend',`<button class="sidebar-shade" type="button" tabindex="-1" aria-label="关闭导航"></button><dialog id="interface-settings" class="settings-panel" aria-labelledby="settings-title"><div class="settings-heading"><h2 id="settings-title"></h2><button type="button" class="settings-close" aria-label="关闭">×</button></div><label for="ui-language" data-ui-label="language"></label><select id="ui-language" data-ui-pref="language"><option value="zh">简体中文</option><option value="en">English</option></select><label for="ui-theme" data-ui-label="theme"></label><select id="ui-theme" data-ui-pref="theme"><option value="light" data-ui-word="light"></option><option value="dark" data-ui-word="dark"></option></select><label for="ui-size" data-ui-label="size"></label><select id="ui-size" data-ui-pref="size"><option value="normal" data-ui-word="normal"></option><option value="large" data-ui-word="large"></option><option value="larger" data-ui-word="larger"></option></select><p class="settings-note"></p></dialog>`);
const uiDialog=document.querySelector('#interface-settings');
const narrowScreen=()=>matchMedia('(max-width:800px)').matches;
function saveUI(){try{localStorage.setItem(UI_KEY,JSON.stringify(uiPrefs));}catch{}applyUISettings();}
function applyUISettings(){
 const w=uiWords[uiPrefs.language],root=document.documentElement;
 root.dataset.theme=uiPrefs.theme;root.dataset.textSize=uiPrefs.size;root.dataset.uiLanguage=uiPrefs.language;root.dataset.accent=uiPrefs.accent;root.lang=uiPrefs.language==='zh'?'zh-CN':'en';
 root.style.colorScheme=uiPrefs.theme;
 document.querySelector('meta[name="color-scheme"]').content=uiPrefs.theme;
 document.body.classList.toggle('sidebar-collapsed',uiPrefs.collapsed);
 const expanded=narrowScreen()?document.body.classList.contains('sidebar-mobile-open'):!uiPrefs.collapsed;
 const toggle=document.querySelector('.sidebar-toggle');toggle.setAttribute('aria-expanded',String(expanded));toggle.setAttribute('aria-label',expanded?w.collapse:w.expand);toggle.title=expanded?w.collapse:w.expand;toggle.querySelector('span').textContent=w.collapse;
 const logo=document.querySelector('header .logo');logo.setAttribute('aria-label',w.home);logo.querySelector('b').textContent=uiPrefs.language==='zh'?'收纳智慧实验室':'Storage Intelligence Lab';
 document.querySelectorAll('header nav a').forEach((a,i)=>{a.innerHTML=`<span class="nav-number">0${i+1}</span><span class="nav-label">${w.nav[i]}</span>`;a.setAttribute('aria-label',w.nav[i]);a.title=w.nav[i];});
 document.querySelector('header nav').setAttribute('aria-label',uiPrefs.language==='zh'?'主导航':'Main navigation');
 const trigger=document.querySelector('.settings-trigger');trigger.querySelector('span').textContent=w.settings;trigger.title=w.settings;trigger.setAttribute('aria-label',w.settings);
 document.querySelector('#settings-title').textContent=w.settings;
 document.querySelector('.settings-close').setAttribute('aria-label',w.close);
 document.querySelector('.sidebar-shade').setAttribute('aria-label',w.close);
 document.querySelectorAll('[data-ui-label]').forEach(e=>e.textContent=w[e.dataset.uiLabel]);
 document.querySelectorAll('[data-ui-word]').forEach(e=>e.textContent=w[e.dataset.uiWord]);
 document.querySelectorAll('[data-ui-pref]').forEach(e=>e.value=uiPrefs[e.dataset.uiPref]);
 document.querySelector('.settings-note').textContent=uiPrefs.language==='zh'?'语言切换会更新页面文字。':'Language changes the page text.';
 document.querySelectorAll('[data-accent]').forEach(b=>{const names=uiPrefs.language==='zh'?{blue:'蓝色',sage:'鼠尾草绿',gold:'金色',coral:'珊瑚橙'}:{blue:'Blue',sage:'Sage',gold:'Gold',coral:'Coral'};b.setAttribute('aria-label',names[b.dataset.accent]);b.title=names[b.dataset.accent];b.setAttribute('aria-pressed',String(b.dataset.accent===uiPrefs.accent));});
 if(typeof translateInterface==='function')translateInterface();
 document.querySelector('header nav').inert=narrowScreen()&&!expanded;
}
document.querySelector('.sidebar-toggle').addEventListener('click',()=>{if(narrowScreen())document.body.classList.toggle('sidebar-mobile-open');else uiPrefs.collapsed=!uiPrefs.collapsed;saveUI();});
function closeMobileNav(){document.body.classList.remove('sidebar-mobile-open');applyUISettings();}
document.querySelector('.sidebar-shade').addEventListener('click',closeMobileNav);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!uiDialog.open)closeMobileNav();});
document.querySelector('.settings-trigger').addEventListener('click',()=>uiDialog.showModal());
document.querySelector('.settings-close').addEventListener('click',()=>uiDialog.close());
uiDialog.addEventListener('click',e=>{if(e.target===uiDialog){const r=uiDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)uiDialog.close();}});
uiDialog.addEventListener('change',e=>{const key=e.target.dataset.uiPref;if(key){uiPrefs[key]=e.target.value;saveUI();if(key==='language')render();}});
document.querySelector('.settings-colors').addEventListener('click',e=>{const b=e.target.closest('[data-accent]');if(b){uiPrefs.accent=b.dataset.accent;saveUI();}});
matchMedia('(max-width:800px)').addEventListener('change',closeMobileNav);
applyUISettings();
