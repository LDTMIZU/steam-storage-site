// Five physical HTML pages; hashes address only sub-content inside each module.
const pageFiles={home:'index.html',learn:'learn.html',start:'learn.html',compare:'learn.html',transfer:'learn.html',analyze:'analyze.html',lab:'simulate.html',simulate:'simulate.html',share:'share.html'};
function currentViewName(){return (location.hash||'#'+document.body.dataset.page).slice(1);}
function render(){const key=currentViewName();const fallback=document.body.dataset.page;app.innerHTML=(PAGE_VIEWS[key]||PAGE_VIEWS[fallback])();header(key);applyWorkbenchSkin();linkPages();applyUISettings();}
function linkPages(){document.querySelectorAll('a[href^="#"]').forEach(a=>{const key=a.hash.slice(1),file=pageFiles[key];if(file)a.setAttribute('href',file+a.hash);});}
// Carry the existing in-memory learning record only across an explicit page transition.
// The handoff is consumed once; refreshing the target page still starts a fresh session.
const handoffKey='storage-lab-page-handoff';
try{const raw=sessionStorage.getItem(handoffKey);sessionStorage.removeItem(handoffKey);if(raw&&performance.getEntriesByType('navigation')[0]?.type!=='reload'){const record=JSON.parse(raw,(_k,v)=>v==='__storage_nan__'?NaN:v);Object.assign(P,record.P);S=record.S;}}catch{}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank')return;const u=new URL(a.href,location.href);if(!Object.values(pageFiles).some(f=>u.pathname.endsWith('/'+f)))return;if(u.pathname===location.pathname)return;try{sessionStorage.setItem(handoffKey,JSON.stringify({P,S},(_k,v)=>typeof v==='number'&&Number.isNaN(v)?'__storage_nan__':v));}catch{}});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
render();
