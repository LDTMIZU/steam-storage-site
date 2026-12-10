import {connectorBase} from './connections';
import {organiserParts} from './organisers';
import {publicShapes,publicContainerSurface} from './public-models';
import {publicDefinition} from './public-catalog';
import {Quaternion,Vector3,Euler} from 'three';
import {compositeShapes} from './parametric/registry';
import {attachmentParts,hasAttachmentParts} from './attachment-parts';
import {rotationOf} from './rotation';
export const isOpenContainer=o=>['container','tray','basket','cup','mug'].includes(o.type)||(o.type==='carton'&&o.state!=='flat');
export const isBoxContainer=o=>['container','tray','basket'].includes(o.type)||(o.type==='carton'&&o.state!=='flat');
export function localShapes(o){
 if(['telescopicRod','pegHook','adhesiveHook'].includes(o.type))o={...o,type:connectorBase(o)};
 const pieces=organiserParts(o);if(pieces)return pieces;
 if(publicDefinition(o))return publicShapes(o);
 if(o.type==='composite')return compositeShapes(o.composition);
 if(hasAttachmentParts(o))return attachmentParts(o);
 const [w,h,d]=o.size,parts=[],box=(size,position=[0,0,0],quaternion)=>parts.push({shape:'box',size,position,quaternion});
 if(isBoxContainer(o)){
  const t=Math.min(.8,w/8,h/5,d/8);box([w,t,d],[0,-h/2+t/2,0]);for(const x of [-w/2+t/2,w/2-t/2])box([t,h-t,d],[x,t/2,0]);for(const z of [-d/2+t/2,d/2-t/2])box([w-2*t,h-t,t],[0,t/2,z]);
 }else if(['ring','tape'].includes(o.type)){
  const n=32,inner=(o.innerDiameter||w*.5)/2,r=(w/2+inner)/2,thick=w/2-inner;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;box([2*r*Math.sin(Math.PI/n)+.08,thick,d],[Math.cos(a)*r,Math.sin(a)*r,0],new Quaternion().setFromEuler(new Euler(0,0,a+Math.PI/2)).toArray());}
 }else if(['mug','cup'].includes(o.type)){
  const r=Math.min(d/2,w*.35),t=Math.min(.65,r*.15),x=-w*.12;parts.push({shape:'cylinder',size:[2*r,t,2*r],position:[x,-h/2+t/2,0]});
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;box([2*(r-t/2)*Math.sin(Math.PI/24)+.04,h-t,t],[x+Math.sin(a)*(r-t/2),t/2,Math.cos(a)*(r-t/2)],new Quaternion().setFromEuler(new Euler(0,a,0)).toArray());}
  for(let i=0;i<12;i++){const a=-Math.PI/2+i/11*Math.PI;box([.8,h*.12,.8],[w*.26+Math.cos(a)*w*.2,Math.sin(a)*h*.25,0],new Quaternion().setFromEuler(new Euler(0,0,-a)).toArray());}
 }else if(o.type==='cylinder')parts.push({shape:'cylinder',size:[w,h,d],position:[0,0,0]});
 else if(o.type==='towel'&&o.state==='rolled')parts.push({shape:'cylinder',size:[w,d,w],position:[0,0,0],quaternion:new Quaternion().setFromEuler(new Euler(Math.PI/2,0,0)).toArray()});
 else if(o.type==='rod')parts.push({shape:'cylinder',size:[d,w,d],position:[0,0,0],quaternion:new Quaternion().setFromEuler(new Euler(0,0,Math.PI/2)).toArray()});
 else box([w,h,d]);
 return parts;
}
const boundsCache=new WeakMap();
export function partBounds(o){const key=JSON.stringify([o.type,o.state,o.size,o.position,o.quaternion,o.yaw,o.innerDiameter,o.composition]),cached=boundsCache.get(o);if(cached?.key===key)return cached.value;const value=computePartBounds(o);boundsCache.set(o,{key,value});return value;}
function computePartBounds(o){const q=rotationOf(o);return localShapes(o).map(p=>{const local=new Quaternion(...(p.quaternion||[0,0,0,1])),rot=q.clone().multiply(local),pos=new Vector3(...p.position).applyQuaternion(q).add(new Vector3(...o.position)),half=p.size.map(v=>v/2),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){const v=new Vector3(x*half[0],y*half[1],z*half[2]).applyQuaternion(rot).add(pos).toArray();for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i]);}}return {min,max};});}
export function containerSurface(o){if(publicDefinition(o)&&Math.abs(rotationOf(o).x)+Math.abs(rotationOf(o).z)<.02){const inside=publicContainerSurface(o);if(inside)return inside;}if(!isBoxContainer(o)||Math.abs(rotationOf(o).x)+Math.abs(rotationOf(o).z)>.001)return null;const [w,h,d]=o.size,t=Math.min(.8,w/8,h/5,d/8),q=rotationOf(o),s=Math.abs(q.y)>.5&&Math.abs(q.y)<.9?[d,w]:[w,d];return {id:o.id,height:o.position[1]-h/2+t,min:[o.position[0]-s[0]/2+t,0,o.position[2]-s[1]/2+t],max:[o.position[0]+s[0]/2-t,0,o.position[2]+s[1]/2-t]};}
