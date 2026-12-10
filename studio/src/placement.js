import {stageItem,outsideTarget} from './staging';
import {smartRelease} from './smart-placement';
import {installed,connected,mountObject,followConnection,attachmentCandidate} from './connections';
import {bounds,dimensions,surfaces,supported,validate,findPlacement,placeOn} from './model';

// All editor entry points use this boundary. Physics snapshots deliberately bypass it.
export function validObject(o,d){return !validate({...d,objects:[...d.objects.filter(p=>p.id!==o.id),o]}).some(i=>i.ids.includes(o.id));}
export function settle(o,d,{surfaceId,near=true}={}){
  if(o.installation){const mounted=mountObject(o,d,o.installation.surfaceId);return mounted&&validObject(mounted,d)?mounted:null;}if(o.connection)return connected(o,d)&&validObject(o,d)?o:null;
  const levels=surfaces(d,o.id).filter(s=>!surfaceId||s.id===surfaceId);
  const foot=bounds(o).min[1];
  if(near)levels.sort((a,b)=>Math.abs(a.height-foot)-Math.abs(b.height-foot)||a.height-b.height);
  for(const s of levels){const size=dimensions(o);if([0,2].some(i=>size[i]>s.max[i]-s.min[i]+.03))continue;const position=o.position.map((v,i)=>i===1?v:Math.max(s.min[i]+size[i]/2,Math.min(s.max[i]-size[i]/2,v)));const next=placeOn({...o,position,fixed:false,pending:false},d,s.id);if(validObject(next,d))return next;}
  return null;
}
export function constrainEdit(next,previous){let d={...next,objects:next.objects.map(o=>({...o}))};if(JSON.stringify(next.cabinet)!==JSON.stringify(previous.cabinet))for(let i=0;i<d.objects.length;i++){const o=d.objects[i],old=previous.objects.find(p=>p.id===o.id);if(old&&outsideTarget(old,previous.cabinet)&&bounds(o).min[2]<next.cabinet.depth/2+16){const n=stageItem(o,d);if(n)d.objects[i]=n;}}for(let i=0;i<d.objects.length;i++){const o=d.objects[i],old=previous.objects.find(p=>p.id===o.id);if(!old||JSON.stringify(o)===JSON.stringify(old))continue;if(!o.installation&&!o.connection&&['size','position','quaternion'].some(k=>JSON.stringify(o[k])!==JSON.stringify(old[k]))){const {zonePlaced,...clean}=o;const placed=smartRelease({...clean,fromPosition:zonePlaced?undefined:(clean.fromPosition||old.position),noSnap:zonePlaced?true:clean.noSnap},d);if(placed){const {releaseTargetId,...released}=placed;d.objects[i]=released;}else d.objects[i]=old;}if(o.installation){const mounted=mountObject(o,d,o.installation.surfaceId);if(mounted)d.objects[i]=mounted;}if(o.connection){const target=d.objects.find(p=>p.id===o.connection.targetId);if(target){const n=attachmentCandidate(o,target);if(n)d.objects[i]=n;}}}for(let i=0;i<d.objects.length;i++){const o=d.objects[i],target=d.objects.find(p=>p.id===o.connection?.targetId);if(target){const n=attachmentCandidate(o,target);if(n)d.objects[i]=n;}}
 if(JSON.stringify([d.cabinet,d.shelves])!==JSON.stringify([previous.cabinet,previous.shelves]))d.objects=d.objects.map(o=>{if(!o.installation)return o;const mounted=mountObject(o,d,o.installation.surfaceId,o.installation.anchor);return mounted||{...o,installation:null};});
 const changed=new Set([...d.shelves.filter(s=>JSON.stringify(s)!==JSON.stringify(previous.shelves.find(p=>p.id===s.id))),...d.objects.filter(o=>JSON.stringify(o)!==JSON.stringify(previous.objects.find(p=>p.id===o.id)))].map(o=>o.id));if(validate(d).some(i=>['shelfBoundary','shelfOverlap','shelf'].includes(i.type)&&i.ids.some(id=>changed.has(id))))return previous;return d;}
