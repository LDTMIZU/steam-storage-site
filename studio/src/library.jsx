import React,{useState} from 'react';
import {Camera,Plus,PanelLeftClose,PanelLeftOpen,Box} from 'lucide-react';
import {Button} from './components/ui/button';
import {Tabs,TabsList,TabsTrigger,TabsContent} from './components/ui/tabs';
import {Collapsible,CollapsibleTrigger,CollapsibleContent} from './components/ui/collapsible';
import {catalog,itemName} from './model';
import {spaceTypes,spaceKind,hasShelves} from './spaces';
import {AI_PHOTO_MODELING_ENABLED,LOCAL_PHOTO_MODELING_ENABLED} from './parametric/features.mjs';
import {MyItems} from './parametric/my-items';
import {everydayGroups} from './daily';

  function Tile({item,onClick,en,disabled,images}){const t=(a,b)=>en?b:a;return <button disabled={disabled} className="st-library-tile" data-add={item.type} onClick={onClick} aria-label={(item.type==='cabinet'?t('编辑','Edit'):t('添加','Add'))+' '+itemName(item,en)}><span className="st-thumbnail">{images[item.type]?<img src={images[item.type]} alt=""/>:<Box/>}<Plus size={13}/></span><strong>{itemName(item,en)}</strong>{item.size&&<small>{item.size.join(' × ')} cm</small>}</button>;}
export function Library({en,open,setOpen,images,add,selectCabinet,addShelf,cabinet,onSpace,onModel,personal,addPersonal,editPersonal,deletePersonal,disabled=false}){
  const t=(zh,eng)=>en?eng:zh;
  const [group,setGroup]=useState('textiles'),[quantity,setQuantity]=useState(1);

  return <Collapsible className={`st-library ${open?'':'st-panel-closed'}`} open={open} onOpenChange={setOpen}>
    <div className="st-panel-heading"><h2>{t('组件库','Library')}</h2><CollapsibleTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={open?t('收起组件库','Collapse library'):t('展开组件库','Expand library')}>{open?<PanelLeftClose/>:<PanelLeftOpen/>}</Button></CollapsibleTrigger></div>
    <CollapsibleContent className="st-library-content">
      <Button className="pm-photo-entry" variant="outline" disabled={disabled} data-action={(AI_PHOTO_MODELING_ENABLED||LOCAL_PHOTO_MODELING_ENABLED)?'photo-model':'manual-model'} onClick={onModel}>{(AI_PHOTO_MODELING_ENABLED||LOCAL_PHOTO_MODELING_ENABLED)?<Camera/>:<Box/>}{(AI_PHOTO_MODELING_ENABLED||LOCAL_PHOTO_MODELING_ENABLED)?t('AI 拍照建模','AI photo modeling'):t('组合建模','Composite modeling')}</Button><Tabs defaultValue="objects" className="st-library-tabs">
        <TabsList aria-label={t('组件分类','Component categories')} className="st-library-categories">{[['spaces',t('空间','Space')],['objects',t('物品','Items')],['structures',t('组织','Structure')],['connectors',t('连接','Connect')],['mine',t('我的','Mine')]].map(([id,label])=><TabsTrigger key={id} value={id} data-category={id}>{label}</TabsTrigger>)}</TabsList>
        <TabsContent value="mine"><MyItems en={en} items={personal.items} error={personal.error} onAdd={addPersonal} onEdit={editPersonal} onDelete={deletePersonal} disabled={disabled}/></TabsContent><TabsContent value="spaces"><p className="st-library-note">{t('选择实际收纳空间','Choose a storage space')}</p><div className="st-library-grid">{spaceTypes.map(s=><button key={s.kind} className="st-library-tile" disabled={disabled} data-space={s.kind} aria-pressed={(cabinet.preset||spaceKind(cabinet))===s.kind} onClick={()=>(cabinet.preset||spaceKind(cabinet))===s.kind?selectCabinet():onSpace(s.kind)}><span className="st-thumbnail">{images[`space:${s.kind}`]?<img src={images[`space:${s.kind}`]} alt=""/>:<Box/>}</span><strong>{itemName(s,en)}</strong><small>{(cabinet.preset||spaceKind(cabinet))===s.kind?t('当前空间 · 点击编辑','Current · Edit'):t('创建新空间','Create space')}</small></button>)}</div></TabsContent>
        {['objects','structures','connectors'].map(category=><TabsContent value={category} key={category}><p className="st-library-note">{category==='objects'?t('点击添加到场景','Click to add to the scene'):category==='structures'?t('改变空间内部的组织方式','Organise the space'):t('挂钩与挂杆自动安装到有效板面','Hooks and rods mount on valid panels')}</p>{category==='objects'&&<div className="st-batch"><span>{t('添加数量','Add quantity')}</span><div>{[1,5,10,20].map(n=><button key={n} aria-pressed={quantity===n} data-quantity={n} onClick={()=>setQuantity(n)}>×{n}</button>)}<input aria-label={t('自定义添加数量','Custom quantity')} type="number" min="1" max="50" value={quantity} onChange={e=>setQuantity(Math.max(1,Math.min(50,Number(e.target.value)||1)))}/></div></div>}{category==='objects'&&<select className="st-library-group" aria-label={t('物品分类','Item category')} value={group} onChange={e=>setGroup(e.target.value)}>{everydayGroups.map(([id,zh,eng])=><option key={id} value={id}>{en?eng:zh}</option>)}</select>}<div className="st-library-grid">{category==='structures'&&hasShelves(cabinet)&&<Tile en={en} disabled={disabled} images={images} item={{type:'shelf',name:['层板','Shelf']}} onClick={addShelf}/>} {catalog.filter(o=>o.category===category&&(category!=='objects'||(o.group||'geometry')===group)).map(item=><Tile en={en} disabled={disabled} images={images} key={item.type} item={item} onClick={()=>add(item.type,category==='objects'?quantity:1)}/>)}</div>{category==='connectors'&&<p className="st-library-note">{t('挂钩支持剪刀与耳机，挂杆支持胶带卷。夹子与松紧带暂为外形模型；不验证承重。','Hooks fit scissors and headphones; rods fit tape rolls. Clips and bands are shape models only. Load capacity is not verified.')}</p>}</TabsContent>)}
      </Tabs>
    </CollapsibleContent>
  </Collapsible>;
}

