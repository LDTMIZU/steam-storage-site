// One world unit = one centimetre. Editing and validation use data, never scene meshes.
import {validateModel,modelBounds,scaleModel} from './parametric/schema.mjs';
import {mountSurfaces,mountObject,installed,connected,attachmentCandidate,rodThroughHoleClear} from './connections';
import {spaceKind,spaceName,spaceInterior,hasShelves,spaceTypes,spaceParts} from './spaces';
import {rotatedSize,rotationOf} from './rotation';
import {organiserCatalog,organiserSurfaces} from './organisers';
import {publicCatalog,publicDefinition} from './public-catalog';
import {stageItem,outsideTarget,stagingBounds} from './staging';
import {dailyCatalog} from './daily';
import {isBoxContainer,containerSurface,partBounds} from './collision-shapes';
export const catalog = [
  {type:'box',name:['规则盒体','Box'],size:[26,18,22],color:'#7995b6',category:'objects'},
  {type:'cylinder',name:['圆柱罐','Canister'],size:[16,25,16],color:'#91a585',category:'objects'},
  {type:'ring',name:['环形物品','Tape roll'],size:[20,20,7],innerDiameter:10,color:'#cca15c',category:'objects'},
  {type:'container',name:['开放容器','Open container'],size:[28,12,24],color:'#ba8c72',category:'objects'},
  {type:'book',name:['书籍','Book'],size:[5,26,19],color:'#7d9689',category:'objects'},
  {type:'mug',name:['带柄杯子','Handled mug'],size:[15,13,11],color:'#c5917e',category:'objects'},
  {type:'pouch',name:['柔性包装','Soft pouch'],size:[18,24,9],color:'#c9b783',category:'objects'},
  {type:'clothes',name:['折叠衣物','Folded clothes'],size:[28,9,24],color:'#9da8bd',category:'objects'},
  {type:'partition',name:['分隔板','Divider'],size:[2,45,35],color:'#d6ccb9',category:'structures'},
  {type:'tray',name:['开放收纳盒','Storage tray'],size:[32,8,24],color:'#c5b493',category:'structures'},
  {type:'basket',name:['收纳篮','Basket'],size:[30,18,25],color:'#9ba88b',category:'structures'},
  {type:'hook',name:['挂钩','Hook'],size:[5,12,8],color:'#a1acb5',category:'connectors'},
  {type:'rod',name:['挂杆','Rod'],size:[30,2,2],color:'#a1acb5',category:'connectors'},
  {type:'clip',name:['夹子','Clip'],size:[7,8,4],color:'#bb8c76',category:'connectors'},
  {type:'band',name:['松紧带','Elastic band'],size:[22,3,14],color:'#b99d68',category:'connectors'},
  {type:'telescopicRod',name:['伸缩杆','Adjustable rod'],size:[32,2,2],color:'#a1acb5',category:'connectors'},
 {type:'pegHook',name:['洞洞板挂件','Pegboard hook'],size:[4,10,7],color:'#a1acb5',category:'connectors'},
 {type:'adhesiveHook',name:['粘贴式挂钩（几何安装）','Adhesive hook (geometric mount)'],size:[6,10,7],color:'#b9b6a9',category:'connectors'},
 ...dailyCatalog,...publicCatalog,...organiserCatalog,
];
export const initialDesign=()=>({
  version:3,id:'cabinet-study',name:['开放柜设计','Open cabinet study'],
  cabinet:{id:'cabinet',kind:'cabinet',width:80,height:120,depth:40,thickness:2},
  shelves:[{id:'shelf-1',name:['层板 01','Shelf 01'],height:60}],
  objects:[
    {...catalog[0],id:'box',name:['储备盒','Supply box'],size:[30,22,24],position:[-19,13,3],yaw:0,fixed:false},
    {...catalog[1],id:'cylinder',name:['圆柱罐','Canister'],size:[18,32,18],position:[20,18,3],yaw:0,fixed:false},
    {...catalog[2],id:'ring',name:['胶带卷','Tape roll'],size:[22,22,8],innerDiameter:12,position:[-13,72,5],yaw:0,fixed:false},
  ],
});
export const itemName=(item,en)=>Array.isArray(item?.name)?item.name[en?1:0]:item?.name||'';
export const uid=prefix=>`${prefix}-${crypto.randomUUID()}`;
export const round=v=>Math.round(v*100)/100;
export const isConnector=o=>o.category==='connectors';
export function entity(d,id){return id==='cabinet'?{...d.cabinet,type:'cabinet',name:spaceName(d.cabinet)}:d.shelves.find(s=>s.id===id)||d.objects.find(o=>o.id===id?.split(':')[0]);}
export const dimensions=rotatedSize;
export function bounds(o){const size=dimensions(o);return {min:o.position.map((v,i)=>v-size[i]/2),max:o.position.map((v,i)=>v+size[i]/2)};}
export function overlaps(a,b){return a.min.every((v,i)=>v<b.max[i]-.03&&a.max[i]>b.min[i]+.03);}
export const interior=spaceInterior;
export function shelfBounds(c,s){const a=interior(c);return {min:[a.min[0],s.height-c.thickness/2,a.min[2]],max:[a.max[0],s.height+c.thickness/2,a.max[2]]};}
function flatPose(o){const q=rotationOf(o),{x,y,z,w}=q;return Math.max(Math.abs(2*x*y+2*z*w),Math.abs(1-2*x*x-2*z*z),Math.abs(2*y*z-2*x*w))>.9995;}
export function surfaces(d,exclude){const c=d.cabinet,a=interior(c),sb=stagingBounds(c);return [{id:'staging-ground',height:sb.floor,min:[sb.minX,sb.floor,sb.minZ],max:[sb.maxX,10000,sb.maxZ]},...(spaceKind(c)==='wall'?[]:[{id:'base',height:a.min[1],min:a.min,max:a.max}]),...d.shelves.map(s=>({id:s.id,height:s.height+c.thickness/2,min:a.min,max:a.max})),...d.objects.filter(o=>o.id!==exclude&&!o.pending&&!o.connection&&!o.installation).flatMap(o=>{const extra=organiserSurfaces(o);if(extra.length)return extra;const inside=containerSurface(o);if(inside)return [inside];if(((['box','book','notebook','clothes'].includes(o.type)||publicDefinition(o)?.flatTop)||(['tshirt','towel'].includes(o.type)&&o.state==='folded')||(o.type==='carton'&&o.state==='flat'))&&flatPose(o)){const b=bounds(o);return [{id:o.id,height:b.max[1],min:b.min,max:b.max}];}return [];})].sort((a,b)=>a.height-b.height);}
export function supported(o,d){const b=bounds(o);return surfaces(d,o.id).find(s=>Math.abs(b.min[1]-s.height)<.15&&[0,2].every(i=>b.min[i]>=s.min[i]-.03&&b.max[i]<=s.max[i]+.03));}
export function validate(d,onlyId=null){
  const {cabinet:c,shelves}=d,objects=d.objects.filter(o=>!o.pending),a=interior(c),issues=[];
  for(const s of shelves)if(s.height-c.thickness/2<c.thickness-.03||s.height+c.thickness/2>c.height-c.thickness+.03)issues.push({type:'shelfBoundary',ids:[s.id]});
  for(let i=0;i<shelves.length;i++)for(let j=i+1;j<shelves.length;j++)if(Math.abs(shelves[i].height-shelves[j].height)<c.thickness-.03)issues.push({type:'shelfOverlap',ids:[shelves[i].id,shelves[j].id]});
  for(const o of objects){
    if(onlyId&&o.id!==onlyId)continue;
    const b=bounds(o),axes=spaceKind(c)==='desktop'||outsideTarget(o,c)?[]:['X','Y','Z'].filter((_,i)=>b.min[i]<a.min[i]-.2||b.max[i]>a.max[i]+.2);
    for(const part of spaceParts(c).filter(p=>p.obstacle)){const b2={min:part.position.map((v,i)=>v-part.size[i]/2),max:part.position.map((v,i)=>v+part.size[i]/2)};if(overlaps(b,b2))issues.push({type:'shelf',ids:[o.id,'cabinet']});}

    for(const s of shelves)if(overlaps(b,shelfBounds(c,s)))issues.push({type:'shelf',ids:[o.id,s.id]});
    if(o.installation&&!installed(o,d))issues.push({type:'mount',ids:[o.id]});if(o.connection&&!connected(o,d))issues.push({type:'connection',ids:[o.id]});
    if(!o.simulationPose&&!installed(o,d)&&!connected(o,d)&&!supported(o,d))issues.push({type:'support',ids:[o.id]});
  }
  const parts=new Map();const get=o=>{if(!parts.has(o.id))parts.set(o.id,partBounds(o));return parts.get(o.id);};
  for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++)if((!onlyId||objects[i].id===onlyId||objects[j].id===onlyId)&&!rodThroughHoleClear(objects[i],objects[j])&&overlaps(bounds(objects[i]),bounds(objects[j]))&&get(objects[i]).some(a=>get(objects[j]).some(b=>overlaps(a,b))))issues.push({type:'overlap',ids:[objects[i].id,objects[j].id]});
  for(const o of d.objects.filter(o=>o.pending))issues.push({type:'pending',ids:[o.id]});return issues;
}
export function issueText(issue,d,en){
  const n=issue.ids.map(id=>itemName(entity(d,id),en));
  return ({mount:en?`${n[0]} has no valid mounting panel.`:`${n[0]}没有有效安装板面。`,connection:en?`${n[0]} no longer fits its attachment. Detach it or revise the connector.`:`${n[0]}的连接不再适配，请解除连接或调整连接件。`,pending:en?`${n[0]} is waiting for a suitable placement. Free some space and retry.`:`${n[0]}待放置，请腾出空间后重新放置。`,boundary:en?`${n[0]} extends beyond the usable interior (${issue.axes?.join(', ')}).`:`${n[0]}超出柜内可用边界（${issue.axes?.join('、')}轴）。`,shelf:en?`${n[0]} intersects ${n[1]}.`:`${n[0]}与${n[1]}发生重叠。`,support:en?`${n[0]} has no full-footprint contact with the base or a shelf.`:`${n[0]}的底部未完全接触底板或层板。`,overlap:en?`${n.join(' and ')} have overlapping bounding boxes.`:`${n.join('与')}的外包络发生重叠。`,shelfBoundary:en?`${n[0]} is outside the cabinet interior.`:`${n[0]}超出柜内可用高度。`,shelfOverlap:en?`${n.join(' and ')} overlap.`:`${n.join('与')}发生重叠。`})[issue.type];
}
export function placeOn(o,d,surfaceId){const s=surfaces(d,o.id).find(s=>s.id===surfaceId);return s?{...o,position:[o.position[0],round(s.height+dimensions(o)[1]/2),o.position[2]],supportId:s.id,parentId:d.objects.some(p=>p.id===s.id&&isBoxContainer(p))?s.id:null}:o;}
export function snapPosition(o,position,d,{grid=true,support=true}={}){
  const p=position.map(v=>Math.max(-500,Math.min(500,grid?Math.round(v*2)/2:round(v))));let supportId=null;
  const h=dimensions(o)[1],foot=p[1]-h/2;for(const s of surfaces(d,o.id).sort((a,b)=>Math.abs(a.height-foot)-Math.abs(b.height-foot))){const next=placeOn({...o,position:p},d,s.id),b=bounds(next);if([0,2].every(i=>b.min[i]>=s.min[i]-.03&&b.max[i]<=s.max[i]+.03)){return next;}}
  return {...o,position:p,supportId};
}
export function findPlacement(o,d){
  const a=interior(d.cabinet),[w,h,z]=dimensions(o),obstacles=[...d.objects.filter(p=>p.id!==o.id&&!p.pending).flatMap(partBounds),...d.shelves.map(s=>shelfBounds(d.cabinet,s))];
  for(const s of surfaces(d,o.id).filter(s=>s.id!=='staging-ground'))for(let depth=s.min[2]+z/2;depth<=s.max[2]-z/2+.01;depth+=Math.max(Math.min(z/2,4),1))for(let x=s.min[0]+w/2;x<=s.max[0]-w/2+.01;x+=Math.max(Math.min(w/2,4),1)){
    const next={...o,position:[round(x),round(s.height+h/2),round(depth)],supportId:s.id,parentId:d.objects.some(p=>p.id===s.id&&isBoxContainer(p))?s.id:null,pending:false,fixed:false};
    const b=bounds(next);if(b.max[1]<=a.max[1]+.03&&!obstacles.some(obstacle=>overlaps(b,obstacle)))return next;
  }
  return null;
}
export function newObject(type,d){const base=catalog.find(c=>c.type===type);if(!base)return null;const n=d.objects.filter(o=>o.type===type).length+1,o={...structuredClone(base),id:uid(type),name:base.name.map(nm=>`${nm} ${String(n).padStart(2,'0')}`),position:[0,d.cabinet.height*.72,0],yaw:0,fixed:false};
 if(['hook','rod','telescopicRod','pegHook','adhesiveHook','pegboard','underBasket'].includes(type))return findMountPlacement(o,d);
 return o.category==='objects'||['tray','basket',...organiserCatalog.filter(c=>!['pegboard','underBasket'].includes(c.type)).map(c=>c.type)].includes(o.type)?stageItem(o,d):findPlacement(o,d);}

export function findMountPlacement(o,d){const a=interior(d.cabinet);for(const face of mountSurfaces(d))for(let y=a.max[1]-Math.max(o.size[1]/2,8);y>a.min[1]+8;y-=12){const axis=face.id==='back'?0:2;for(let v=a.min[axis]+6;v<a.max[axis]-4;v+=10){const mounted=mountObject({...o,position:axis===0?[v,y,0]:[0,y,v]},d,face.id);if(mounted&&!validate({...d,objects:[...d.objects,mounted]}).some(i=>i.ids.includes(o.id)))return mounted;}}return null;}

export function editSize(o,index,value,d){
  if(o.type==='composite'){try{const composition=scaleModel(o.composition,value/o.size[index]),next={...o,composition,size:modelBounds(composition).size};const s=supported(o,d);return s?placeOn(next,d,s.id):next;}catch{return o;}}
  const size=[...o.size];size[index]=Math.max(.2,Math.min(200,value));
  if(o.type==='rod')size[1]=size[2]=index===0?size[1]:size[index];
  if(o.type==='cylinder')size[0]=size[2]=index===1?size[0]:size[index];
  if(['ring','tape'].includes(o.type))size[0]=size[1]=index===2?size[0]:size[index];
  const s=supported(o,d),next={...o,size:size.map(round)};
  if(['ring','tape'].includes(o.type))next.innerDiameter=Math.min(o.innerDiameter,size[0]-2);
  return s?placeOn(next,d,s.id):next;
}
export function changeObjectState(o,state,d){const base=catalog.find(c=>c.type===o.type),from=base?.states?.find(s=>s.id===o.state),to=base?.states?.find(s=>s.id===state);if(!from||!to)return o;const bottom=bounds(o).min[1],next={...o,state,previousSize:[...o.size],size:to.size.map((n,i)=>Math.max(.2,round(n*o.size[i]/from.size[i]))),quaternion:[0,0,0,1],yaw:0};next.position=[o.position[0],round(bottom+next.size[1]/2),o.position[2]];const s=supported(o,d);return s?placeOn(next,d,s.id):next;}
export function addShelf(d){const t=d.cabinet.thickness,levels=[t,...d.shelves.map(s=>s.height).sort((a,b)=>a-b),d.cabinet.height-t];let best=[0,0];for(let i=1;i<levels.length;i++)if(levels[i]-levels[i-1]>best[1]-best[0])best=[levels[i-1],levels[i]];const n=d.shelves.length+1;return {id:uid('shelf'),name:[`层板 ${String(n).padStart(2,'0')}`,`Shelf ${String(n).padStart(2,'0')}`],height:round((best[0]+best[1])/2)};}
export function moveEntity(d,id,p,settings){if(d.shelves.some(s=>s.id===id))return {...d,shelves:d.shelves.map(s=>s.id===id?{...s,height:Math.max(-50,Math.min(300,round(settings?.grid?Math.round(p[1]*2)/2:p[1])))}:s)};return {...d,objects:d.objects.map(o=>o.id===id?snapPosition(o,p,d,settings):o)};}
export function clearances(d){const t=d.cabinet.thickness,s=d.shelves.map(s=>s.height).sort((a,b)=>a-b);return [t,...s.map(v=>v+t/2)].map((v,i)=>round((s[i]!==undefined?s[i]-t/2:d.cabinet.height-t)-v));}
export function stats(d){const a=interior(d.cabinet);return {count:d.objects.filter(o=>o.category==='objects'||o.type==='tray'||o.type==='basket').length,interiorLitres:round(a.max.reduce((v,n,i)=>v*(n-a.min[i]),1)/1000)};}
export function newSpace(kind){const spec=spaceTypes.find(s=>s.kind===kind);if(!spec)return null;const d={version:3,id:uid('design'),name:[`${spec.name[0]}设计`,`${spec.name[1]} design`],cabinet:{...spec,kind:spec.baseKind||kind,preset:spec.baseKind?kind:undefined,id:'cabinet',thickness:2},shelves:[],objects:[]};if(['cubby','openRack'].includes(kind))d.shelves=[.33,.66].map((v,i)=>({id:uid('shelf'),name:[`层板${i+1}`,`Shelf ${i+1}`],height:Math.round(spec.height*v)}));if(kind==='wardrobe'){const rod=mountObject({...catalog.find(c=>c.type==='rod'),id:uid('rod'),position:[0,spec.height-20,0],size:[spec.depth-8,2,2],yaw:0,fixed:false},d,'left');if(rod)d.objects.push(rod);}return d;}

export function dependents(d,id){const ids=new Set([id]);let changed=true;while(changed){changed=false;for(const o of d.objects){if(ids.has(o.id))continue;const support=supported(o,d);if([o.parentId,o.supportId,o.connectionId,o.connection?.targetId,o.installation?.targetId,support?.id?.split(':')[0]].some(ref=>ref&&ids.has(ref))){ids.add(o.id);changed=true;}}}return [...ids].filter(i=>i!==id);}
export function deleteEntity(d,id,cascade=false){const deleted=new Set([id,...(cascade?dependents(d,id):[])]);return {...d,shelves:d.shelves.filter(s=>!deleted.has(s.id)),objects:d.objects.filter(o=>!deleted.has(o.id)).map(o=>{const n={...o};for(const key of ['supportId','parentId','connectionId'])if(deleted.has(n[key]))n[key]=null;if(deleted.has(n.installation?.targetId))n.installation=null;if(deleted.has(n.connection?.targetId)){n.connection=null;n.fixed=false;}return n;})};}
export function parseDesign(raw){
  const d=JSON.parse(raw),finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max,names=v=>Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==='string'&&n.length<=120);
  if(![2,3].includes(d?.version)||!names(d.name)||!d.cabinet||!['width','height','depth'].every(k=>finite(d.cabinet[k],10,240))||d.cabinet.thickness!==2||!spaceTypes.some(s=>s.kind===(d.cabinet.kind||'cabinet'))||!Array.isArray(d.objects)||d.objects.length>100||!Array.isArray(d.shelves)||d.shelves.length>12)throw Error('Invalid design');
  d.version=3;d.cabinet.kind=d.cabinet.kind||'cabinet';if(d.cabinet.doorAngle!==undefined&&!finite(d.cabinet.doorAngle,0,120))throw Error('Invalid door');
  const ids=new Set(['cabinet']);
  for(const s of d.shelves){if(typeof s.id!=='string'||ids.has(s.id)||!names(s.name)||!finite(s.height,-50,300))throw Error('Invalid shelf');ids.add(s.id);}
  for(const o of d.objects){if((o.type!=='composite'&&!catalog.some(c=>c.type===o.type))||typeof o.id!=='string'||ids.has(o.id)||!names(o.name)||!Array.isArray(o.size)||o.size.length!==3||!o.size.every(v=>finite(v,.2,10000))||!Array.isArray(o.position)||o.position.length!==3||!o.position.every(v=>finite(v,-10000,10000))||![0,90,180,270].includes(o.yaw)||!/^#[0-9a-f]{6}$/i.test(o.color))throw Error('Invalid object');if(o.quaternion&&(!Array.isArray(o.quaternion)||o.quaternion.length!==4||!o.quaternion.every(v=>finite(v,-1.001,1.001))||Math.abs(o.quaternion.reduce((a,v)=>a+v*v,0)-1)>.02))throw Error('Invalid rotation');if(o.type==='ring'&&!finite(o.innerDiameter,1,o.size[0]-1))throw Error('Invalid ring');if(o.type==='cylinder'&&o.size[0]!==o.size[2]||o.type==='ring'&&o.size[0]!==o.size[1])throw Error('Invalid diameter');if(o.type==='composite'){o.composition=validateModel(o.composition);o.size=modelBounds(o.composition).size;o.category='objects';}else o.category=catalog.find(c=>c.type===o.type).category;ids.add(o.id);}
  for(const o of d.objects)for(const key of ['parentId','supportId','connectionId'])if(o[key]&&o[key]!=='base'&&!ids.has(o[key]))o[key]=null;
  for(const o of d.objects){const base=catalog.find(c=>c.type===o.type)||{category:'objects'};if(base.states&&!base.states.some(s=>s.id===o.state))throw Error('Invalid object state');if(typeof o.fixed!=='boolean')o.fixed=base.category==='connectors'||o.type==='partition';}
  for(const o of d.objects){const tuple=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>finite(x,-10000,10000));if(o.installation&&(!tuple(o.installation.anchor,3)||!tuple(o.installation.normal,3)))throw Error('Invalid installation');if(o.connection&&(!tuple(o.connection.relativePosition,3)||!tuple(o.connection.relativeQuaternion,4)||typeof o.connection.targetId!=='string'))throw Error('Invalid connection');if(o.connection&&(!ids.has(o.connection.targetId)||!connected(o,d)))o.connection=null;if(o.installation&&!installed(o,d))o.installation=null;}return d;
}


