import React,{useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Box,RotateCcw,Plus,Focus,Orbit,Magnet,Grid2X2,MousePointer2,Undo2,Redo2,Save,FolderOpen,Check} from 'lucide-react';
import {Button} from './components/ui/button';
import {Input} from './components/ui/input';
import {initialDesign,validate,itemName,newObject,addShelf,moveEntity,entity,findPlacement,findMountPlacement,uid,stats,parseDesign,newSpace,deleteEntity,dependents,interior} from './model';
import {stageItem} from './staging';
import {PhotoModeler} from './parametric/modeler';
import {readMyItems,storeMyItems} from './parametric/personal-library';
import {validateModel,modelBounds} from './parametric/schema.mjs';
import {bounds} from './model';
import {constrainEdit} from './placement';
import {spaceName,spaceTypes,hasShelves} from './spaces';
import {DeleteDialog,SpaceDialog} from './workflow-dialogs';
import {createScene} from './scene';
import {libraryThumbnails} from './thumbnails';
import {Library} from './library';
import {Inspector} from './inspector';
import './studio.css';
import './editor.css';
import './parametric/modeler.css';

function Studio(){
  const [modeling,setModeling]=useState(null),[personal,setPersonal]=useState(()=>{try{return {items:readMyItems(),error:''};}catch(e){return {items:[],error:e.message};}});
  const SAVE_KEY='storage-studio-design-v2';
  const [design,setDesign]=useState(initialDesign),designRef=useRef(design);
  const [selected,setSelected]=useState('cabinet'),[preview,setPreview]=useState(null),[view,setView]=useState('iso'),[failure,setFailure]=useState('');
  const [prefs,setPrefs]=useState(()=>({...document.documentElement.dataset})),[images,setImages]=useState({}),[libraryOpen,setLibraryOpen]=useState(true),[inspectorOpen,setInspectorOpen]=useState(true),[notice,setNotice]=useState(null),[dragging,setDragging]=useState(false);
  const [snapping,setSnapping]=useState({grid:true,support:true,engineering:false}),snapRef=useRef(snapping);
  const [deletePending,setDeletePending]=useState(null),[spacePending,setSpacePending]=useState(null);
  const [simulationPreview,setSimulationPreview]=useState(null),[moveStep,setMoveStep]=useState(1);
  const locked=false;
  const host=useRef(null),engine=useRef(null),selectedRef=useRef(selected);
  const history=useRef({past:[],future:[],group:null,time:0}),savedJSON=useRef(null);
  const [hasSaved,setHasSaved]=useState(()=>{try{return !!localStorage.getItem(SAVE_KEY);}catch{return false;}});
  selectedRef.current=selected;snapRef.current=snapping;
  const en=prefs.uiLanguage==='en',t=(zh,eng)=>en?eng:zh;
  const change=(operation,group=null)=>{
    const previous=engine.current?.capture()||designRef.current;designRef.current=previous;let next=typeof operation==='function'?operation(previous):operation;
    if(group!=='physics-result')next=constrainEdit(next,previous);
    if(JSON.stringify(next)===JSON.stringify(previous)){setPreview(null);setNotice(['此修改无法形成有效放置，已保留原状态。','This change cannot produce a valid placement. The previous state was kept.']);return;}
    const h=history.current,now=Date.now();if(!group||group!==h.group||now-h.time>700){h.past.push(previous);if(h.past.length>60)h.past.shift();}h.group=group;h.time=now;h.future=[];
    designRef.current=next;setSimulationPreview(null);setDesign(next);setPreview(null);setNotice(next.objects.some(o=>o.pending)?['有物品暂时无法放置，已保留在场景列表中；腾出空间后可重新放置。','Some items are awaiting placement in the scene list. Free some space and retry.']:null);
  };
  const travel=forward=>{const h=history.current,from=forward?h.future:h.past,to=forward?h.past:h.future;if(!from.length)return;to.push(designRef.current);const next=from.pop();h.group=null;designRef.current=next;setSimulationPreview(null);setDesign(next);setPreview(null);if(!entity(next,selectedRef.current))setSelected('cabinet');};
  const flash=(zh,eng)=>setNotice([zh,eng]);
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(null),5500);return()=>clearTimeout(timer);},[notice]);
  useEffect(()=>{
    const watcher=new MutationObserver(()=>setPrefs({...document.documentElement.dataset}));watcher.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-ui-language','data-accent','data-text-size']});
    try{engine.current=createScene(host.current,designRef.current,{select:id=>{setSelected(id);setPreview(null);setInspectorOpen(true);},move:(id,p)=>change(d=>moveEntity(d,id,p,snapRef.current)),place:o=>change(d=>({...d,objects:d.objects.map(p=>p.id===o.id?o:p)})),preview:setPreview,drag:setDragging,physicsPreview:next=>{if(next){designRef.current=next;setSimulationPreview(next);}},notice:(zh,eng)=>setNotice([zh,eng])});}
    catch(e){console.error(e);setFailure(e.message);}
    const timer=setTimeout(()=>{try{setImages(libraryThumbnails());}catch(e){console.warn('Library previews unavailable',e.message);}},80);
    return()=>{clearTimeout(timer);watcher.disconnect();engine.current?.dispose();};
  },[]);
  useEffect(()=>{engine.current?.update(design,selected,snapping);},[design,selected,snapping]);
  const working=simulationPreview||preview?.design||design,issues=preview?.issues||validate(working),c=design.cabinet,counts=stats(design);
  const choose=id=>{setSelected(id);setInspectorOpen(true);setPreview(null);};
  const changeView=key=>{engine.current?.view(key);setView(key);};
  const add=(type,quantity=1)=>{const d=engine.current?.capture()||designRef.current;let next={...d,objects:[...d.objects]},added=[];for(let i=0;i<Math.min(50,quantity);i++){if(next.objects.length>=100)break;const o=newObject(type,next);if(!o)break;next.objects.push(o);added.push(o);}if(!added.length){flash('没有有效安装位置或已达到100个对象上限。','No mounting position is available, or the 100-object limit was reached.');return;}change(next);choose(added.at(-1).id);flash(`已添加${added.length}个物品${added[0].category==='objects'?'至待收纳区':''}。`,`${added.length} items added${added[0].category==='objects'?' to the staging area':''}.`);};
  const compositionItem=(input,source,old)=>{const composition=validateModel(input),size=modelBounds(composition).size;return {...(old||{}),type:'composite',category:'objects',id:old?.id||uid('composite'),name:[composition.name,composition.name],composition,size,color:composition.components[0].color,source:{kind:source},position:old?[old.position[0],bounds(old).min[1]+size[1]/2,old.position[2]]:[0,0,0],yaw:old?.yaw||0,fixed:false};};
  const importModel=(model,source)=>{if(designRef.current.objects.length>=100)return {error:t('对象数量已达到上限。','Object limit reached.')};const item=stageItem(compositionItem(model,source),designRef.current);if(!item)return {error:t('当前空间没有足够的有效支撑位置。请调整空间后再添加。','No supported free position is available. Rearrange the space before adding.')};change(d=>({...d,objects:[...d.objects,item]}));choose(item.id);setModeling(null);return {ok:true};};
  const saveTemplate=(model,source,thumbnail,templateId)=>{if(personal.error)return {error:t('物品库读取失败，为避免覆盖原数据，本次不能保存。','The library could not be read. Saving is blocked to protect its data.')};try{if(!model.dimensionsConfirmed)throw Error(t('请先确认尺寸。','Confirm dimensions first.'));const entry={id:templateId||uid('template'),model:structuredClone(model),source,thumbnail,updatedAt:new Date().toISOString()},items=templateId?personal.items.map(i=>i.id===templateId?entry:i):[...personal.items,entry];storeMyItems(items);setPersonal({items,error:''});return {ok:true,id:entry.id};}catch(e){return {error:e.message};}};
  const applyModel=(model,source)=>{const old=designRef.current.objects.find(o=>o.id===modeling?.itemId);if(!old)return {error:t('原物品不存在。','The original item is missing.')};const next=compositionItem(model,source,old);change(d=>({...d,objects:d.objects.map(o=>o.id===old.id?next:o)}));const applied=designRef.current.objects.find(o=>o.id===old.id);if(JSON.stringify(applied.composition)!==JSON.stringify(next.composition))return {error:t('修改后无法合理放置，已保留原物品。','The edited item cannot be placed. The original was kept.')};setModeling(null);return {ok:true};};
  const deleteTemplate=id=>{if(!window.confirm(t('删除这个本地模板？已添加的场景物品不受影响。','Delete this saved template? Existing scene instances are unaffected.')))return;try{const items=personal.items.filter(i=>i.id!==id);storeMyItems(items);setPersonal({items,error:''});}catch(e){flash(e.message,e.message);}};
  const addNewShelf=()=>{const d=designRef.current;if(!hasShelves(d.cabinet))return;if(d.shelves.length>=12){flash('当前最多可添加 12 块层板。','Up to 12 shelves are supported.');return;}const shelf=addShelf(d);change({...d,shelves:[...d.shelves,shelf]});choose(shelf.id);};
  const finishDelete=(id,cascade)=>{const next=deleteEntity(designRef.current,id,cascade);change(next);if(!entity(next,selectedRef.current))setSelected('cabinet');setDeletePending(null);};
  const remove=arg=>{const id=typeof arg==='string'?arg:selectedRef.current;if(!id||id==='cabinet')return;const related=dependents(designRef.current,id);if(related.length)setDeletePending({id,count:related.length,name:itemName(entity(designRef.current,id),en)});else finishDelete(id,false);};
  const copy=()=>{const d=designRef.current,o=d.objects.find(o=>o.id===selectedRef.current);if(!o)return;if(d.objects.length>=100){flash('对象数量已达到上限。','Object limit reached.');return;}const duplicate=(['hook','rod'].includes(o.type)?findMountPlacement:stageItem)({...structuredClone(o),connection:null,connectionId:null,installation:null,fixed:false,pending:false,id:uid(o.type),name:[`${itemName(o,false)} 副本`,`${itemName(o,true)} copy`]},d);if(!duplicate){flash('没有足够的空间放置副本。','No supported space is available for a copy.');return;}change({...d,objects:[...d.objects,duplicate]});choose(duplicate.id);};
  const fresh=(example=false)=>{if(!window.confirm(t('替换当前设计？未保存的修改将丢失。','Replace the current design? Unsaved changes will be lost.')))return;const next=initialDesign();if(!example){next.objects=[];next.shelves=[];next.name=['未命名设计','Untitled design'];}change(next);choose('cabinet');changeView('iso');};
  const save=()=>{try{designRef.current=engine.current?.capture()||designRef.current;const raw=JSON.stringify(designRef.current);localStorage.setItem(SAVE_KEY,raw);savedJSON.current=raw;setHasSaved(true);flash('当前设计已保存在此浏览器。','Design saved in this browser.');return true;}catch{flash('浏览器无法保存本地数据，请检查存储设置。当前设计仍保留在画布中。','Local storage is unavailable. Check browser storage settings; your current design remains on the canvas.');return false;}};
  const switchSpace=withSave=>{if(withSave&&!save())return;change(newSpace(spacePending));choose('cabinet');changeView('iso');setSpacePending(null);if(withSave)flash('切换前的设计已保存；当前新空间尚未保存。','The previous design was saved; the new space is not saved yet.');};
  const restore=()=>{if(!window.confirm(t('恢复上次保存的设计？当前未保存的修改将被替换。','Restore the saved design? Current unsaved changes will be replaced.')))return;try{const raw=localStorage.getItem(SAVE_KEY),loaded=parseDesign(raw);change(loaded,'physics-result');savedJSON.current=JSON.stringify(loaded);choose('cabinet');changeView('iso');flash('已恢复上次保存的设计。','Saved design restored.');}catch{flash('保存的数据无法读取；当前设计未改变。','Unable to read the saved design. The current design is unchanged.');}};
  useEffect(()=>{
    const onKey=e=>{if(document.querySelector('dialog[open]')){if((e.ctrlKey||e.metaKey)&&['s','z','y'].includes(e.key.toLowerCase()))e.preventDefault();return;}const typing=e.target.closest('input,textarea,select,[contenteditable="true"]');if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();document.activeElement?.blur();save();return;}if(typing||document.querySelector('dialog[open]'))return;const directions={w:[0,0,-1],s:[0,0,1],a:[-1,0,0],d:[1,0,0],q:[0,-1,0],e:[0,1,0]};if(!e.ctrlKey&&!e.metaKey&&e.target.closest('.studio')&&directions[e.key.toLowerCase()]){const item=designRef.current.objects.find(o=>o.id===selectedRef.current);if(item&&!item.connection&&!item.installation){e.preventDefault();const direction=directions[e.key.toLowerCase()];if(engine.current?.nudge(direction.map(v=>v*moveStep)))return;change(d=>({...d,objects:d.objects.map(o=>o.id===item.id?{...o,noSnap:true,fromPosition:o.position,position:o.position.map((v,i)=>v+direction[i]*moveStep)}:o)}));}return;}if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();travel(e.shiftKey||e.key.toLowerCase()==='y');}else if(e.key==='Delete'){e.preventDefault();remove();}};
    document.addEventListener('keydown',onKey);return()=>document.removeEventListener('keydown',onKey);
  });
  return <div className="studio st-v2" data-theme={prefs.theme}>
    <div className="st-heading"><div><div className="st-eyebrow">SIMULATE / STORAGE DESIGN STUDIO</div><h1>{t('收纳设计工作台','Storage Design Studio')}</h1></div><div className="st-design-name"><span className="st-status-dot"/><Input disabled={locked} aria-label={t('设计名称','Design name')} value={itemName(design,en)} maxLength={100} onChange={e=>{const value=e.target.value;change(d=>({...d,name:[value,value]}),'design-name');}}/><span className="st-session">{savedJSON.current===JSON.stringify(design)?t('已保存','Saved'):t('尚未保存','Unsaved')}</span></div></div>
    <div className="st-toolbar">
      <div className="st-toolbar-start"><Button variant="outline" size="sm" onClick={()=>fresh()} disabled={locked} data-action="new"><Plus/>{t('新建','New')}</Button><Button variant="ghost" size="sm" onClick={()=>fresh(true)} disabled={locked} data-action="reset"><RotateCcw/>{t('示例','Example')}</Button><Button variant="ghost" size="icon-sm" onClick={()=>travel(false)} disabled={locked||!history.current.past.length} aria-label={t('撤销','Undo')} data-action="undo"><Undo2/></Button><Button variant="ghost" size="icon-sm" onClick={()=>travel(true)} disabled={locked||!history.current.future.length} aria-label={t('重做','Redo')} data-action="redo"><Redo2/></Button><span className="st-toolbar-divider"/>
        <div className="st-view-group" role="group" aria-label={t('切换视角','Camera views')}>{[['iso',t('立体','3D')],['front',t('正视','Front')],['side',t('侧视','Side')],['top',t('俯视','Top')]].map(([key,label])=><Button key={key} variant="ghost" size="sm" aria-pressed={view===key} onClick={()=>changeView(key)} data-view={key}>{key==='iso'&&<Box/>}{label}</Button>)}<Button variant="ghost" size="icon-sm" aria-label={t('自动取景','Fit to cabinet')} onClick={()=>changeView(view)}><Focus/></Button></div>
      </div>
      <div className="st-toolbar-end"><Button variant="ghost" size="sm" aria-pressed={snapping.engineering} data-action="engineering" onClick={()=>setSnapping(s=>({...s,engineering:!s.engineering}))}>{t('工程辅助','Engineering aids')}</Button>{snapping.engineering&&<><Button variant="ghost" size="sm" aria-pressed={snapping.grid} onClick={()=>setSnapping(s=>({...s,grid:!s.grid}))} disabled={locked} data-action="grid"><Grid2X2/>{t('网格','Grid')}</Button><Button variant="ghost" size="sm" aria-pressed={snapping.support} onClick={()=>setSnapping(s=>({...s,support:!s.support}))} data-action="snap" disabled title={t('现实放置约束始终开启','Placement constraints always remain active')}><Magnet/>{t('支撑约束已开启','Support required')}</Button></>}<span className="st-toolbar-divider"/><Button variant="ghost" size="icon-sm" onClick={restore} disabled={locked||!hasSaved} aria-label={t('恢复已保存设计','Restore saved design')} data-action="restore"><FolderOpen/></Button><Button variant="outline" size="sm" onClick={save} disabled={locked} data-action="save"><Save/>{t('保存','Save')}</Button></div>
    </div>

    <div className="st-workspace">
      <Library en={en} open={libraryOpen} setOpen={setLibraryOpen} images={images} add={add} selectCabinet={()=>choose('cabinet')} addShelf={addNewShelf} cabinet={c} onSpace={kind=>setSpacePending(kind)} disabled={locked} onModel={()=>setModeling({})} personal={personal} addPersonal={i=>{const result=importModel(i.model,i.source);if(result.error)flash(result.error,result.error);}} editPersonal={i=>setModeling({template:i})} deletePersonal={deleteTemplate}/>
      <div className="st-canvas-wrap"><div className="st-scene" ref={host} data-testid="studio-scene"/><div className="st-scene-label"><span>{spaceName(c)[en?1:0]}</span><b>{c.width} × {c.height} × {c.depth} <small>cm</small></b></div><div className="st-canvas-count"><span>{counts.count}</span>{t('件物品','items')}</div><div className="st-canvas-help">{dragging?<><MousePointer2 size={14}/><span>{t('移动中','Moving')}{snapping.grid?t(' · 0.5 cm 网格',' · 0.5 cm grid'):''}{snapping.support?t(' · 有效支撑面吸附',' · snap to valid support'):''}</span></>:<><Orbit size={14}/><span>{t('拖动调整左右/上下 · Shift拖动调整前后 · WASDQE微调','Drag left/up · Shift-drag depth · WASDQE nudge')}</span></>}</div>{notice&&<div className="st-notice" role="status">{notice[en?1:0]}</div>}{failure&&<div className="st-webgl-error" role="alert">{t('无法启动三维画布，请检查浏览器图形加速。','Unable to start the 3D canvas. Check browser graphics acceleration.')}<small>{failure}</small></div>}</div>
      <Inspector design={working} selected={selected} select={choose} change={change} remove={remove} copy={copy} addShelf={addNewShelf} en={en} open={inspectorOpen} setOpen={setInspectorOpen} issues={issues} editComposite={id=>setModeling({itemId:id})} nudge={delta=>{if(engine.current?.nudge(delta))return;change(d=>({...d,objects:d.objects.map(o=>o.id===selectedRef.current?{...o,noSnap:true,fromPosition:o.position,position:o.position.map((v,i)=>v+delta[i])}:o)}));}} moveStep={moveStep} setMoveStep={setMoveStep} engineering={snapping.engineering} disabled={locked}/>
    </div>
    <div className="st-footer"><span><span className="st-status-dot"/>{t('即时几何反馈','Live geometry feedback')} · {issues.length?t(`${issues.length} 项提示`,`${issues.length} notices`):t('无冲突','No conflicts')}</span><span>{t('可用区域','Usable region')} {interior(c).max.map((v,i)=>Math.round((v-interior(c).min[i])*100)/100).join(' × ')} cm</span><span>{t('几何连接不代表真实承重或安装强度','Geometric attachment does not verify real loads or mounting strength')}</span></div>
    {modeling&&<PhotoModeler en={en} initial={modeling.template?.model||design.objects.find(o=>o.id===modeling.itemId)?.composition} source={modeling.template?.source||design.objects.find(o=>o.id===modeling.itemId)?.source?.kind||'manual'} templateId={modeling.template?.id} onClose={()=>setModeling(null)} onAdd={importModel} onApply={modeling.itemId?applyModel:null} onSave={saveTemplate}/>}
    {deletePending&&<DeleteDialog en={en} {...deletePending} onDelete={cascade=>finishDelete(deletePending.id,cascade)} cancel={()=>setDeletePending(null)}/>}
    {spacePending&&<SpaceDialog en={en} name={spaceTypes.find(s=>s.kind===spacePending).name[en?1:0]} onSwitch={switchSpace} cancel={()=>setSpacePending(null)}/>}
  </div>;
}
createRoot(document.getElementById('studio-root')).render(<Studio/>);

