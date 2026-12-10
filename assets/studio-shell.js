// Simulate-only adapter. Keep the shared sidebar, preserve the React tree on language changes.
function currentViewName(){return 'lab';}
function translateInterface(){}
function render(){
  if(!document.getElementById('studio-root'))app.innerHTML='<div id="studio-root"></div>';
  header('lab');applyWorkbenchSkin();
  const files={home:'index.html',learn:'learn.html',analyze:'analyze.html',lab:'simulate.html',share:'share.html'};
  document.querySelectorAll('#site-sidebar a[href^="#"]').forEach(a=>{const file=files[a.hash.slice(1)];if(file)a.href=file;});
  document.querySelectorAll('#site-sidebar nav a').forEach(a=>a.classList.toggle('active',new URL(a.href).pathname.endsWith('/simulate.html')));
  applyUISettings();
}
render();
