import React,{useState} from 'react';
import {Button} from '../components/ui/button';
import {NumberField} from '../fields';
import {primitives,defaultComponent,validateModel} from './schema.mjs';

export function ComponentEditor({model,onChange,en}){const [active,setActive]=useState(model.components[0].id),[error,setError]=useState(''),t=(a,b)=>en?b:a,part=model.components.find(c=>c.id===active)||model.components[0];
 const commit=parts=>{try{const next=validateModel({...model,components:parts,dimensionsConfirmed:false});onChange(next);setError('');}catch(e){setError(e.message);}};
 const update=patch=>commit(model.components.map(c=>c.id===part.id?{...c,...patch}:c));
 return <div className="pm-component-editor"><label>{t('选择部件','Choose a part')}<select aria-label={t('选择部件','Choose a part')} value={part.id} onChange={e=>{setActive(e.target.value);setError('');}}>{model.components.map((c,i)=><option key={c.id} value={c.id}>{i+1} · {primitives[c.type].name[en?1:0]} · {c.id}</option>)}</select></label>
 <label>{t('基础素材','Primitive')}<select aria-label={t('部件素材','Part primitive')} value={part.type} onChange={e=>{const next=defaultComponent(e.target.value,part.id);update({...next,position:part.position,rotation:part.rotation,color:part.color});}}>{Object.entries(primitives).map(([id,p])=><option key={id} value={id}>{p.name[en?1:0]}</option>)}</select></label>
 <div className="pm-fields">{Object.entries(primitives[part.type].params).map(([key,spec])=><NumberField key={`${part.id}-${part.type}-${key}`} label={spec.name[en?1:0]} value={part.params[key]} min={spec.min} max={spec.max} step={.1} onCommit={v=>update({params:{...part.params,[key]:v}})}/>)}</div>
 <p className="st-hint">{t('位置以部件中心为准。左右、前后以物品自身为参照；上下从物品底部算起。','Positions refer to the part centre: left/right and front/back within the object, and height above its base.')}</p>
 <div className="pm-fields">{['左右位置','上下位置','前后位置'].map((label,i)=><NumberField key={`${part.id}-p${i}`} label={en?['Left/right','Height above base','Front/back'][i]:label} value={part.position[i]} min={-300} max={300} onCommit={v=>update({position:part.position.map((p,j)=>j===i?v:p)})}/>)}</div>
 <div className="pm-fields">{['前后倾斜','水平转向','左右倾斜'].map((label,i)=><NumberField key={`${part.id}-r${i}`} label={en?['Tilt forward/back','Turn horizontally','Tilt sideways'][i]:label} value={part.rotation[i]*180/Math.PI} min={-360} max={360} step={15} unit="°" onCommit={v=>update({rotation:part.rotation.map((p,j)=>j===i?v*Math.PI/180:p)})}/>)}</div>
 <label className="pm-color">{t('部件颜色','Part colour')}<input type="color" aria-label={t('部件颜色','Part colour')} value={part.color} onChange={e=>update({color:e.target.value})}/></label>
 <div className="pm-actions"><Button variant="outline" size="sm" disabled={model.components.length>=12} data-action="part-add" onClick={()=>{const id=`part-${crypto.randomUUID().slice(0,8)}`,c=defaultComponent('box',id);commit([...model.components,c]);setActive(id);}}>{t('增加部件','Add part')}</Button><Button variant="outline" size="sm" disabled={model.components.length<=1} data-action="part-delete" onClick={()=>commit(model.components.filter(c=>c.id!==part.id))}>{t('删除部件','Delete part')}</Button></div>{error&&<p role="alert" className="st-warning">{error}</p>}
 </div>;
}
