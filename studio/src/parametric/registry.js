import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {primitives,componentBounds} from './schema.mjs';

function geometry(type,p){switch(type){
 case 'box':return p.rounding>0?new RoundedBoxGeometry(p.width,p.height,p.depth,3,p.rounding):new THREE.BoxGeometry(p.width,p.height,p.depth);
 case 'plate':return new THREE.BoxGeometry(p.width,p.height,p.thickness);
 case 'cylinder':return new THREE.CylinderGeometry(p.radius,p.radius,p.height,40);
 case 'frustum':return new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,40);
 case 'cone':return new THREE.ConeGeometry(p.radius,p.height,40);
 case 'ellipsoid':return new THREE.SphereGeometry(1,32,20).scale(p.radiusX,p.radiusY,p.radiusZ);
 default:throw Error('Unsupported primitive');
}}
export const primitiveRegistry=Object.fromEntries(Object.entries(primitives).map(([id,spec])=>[id,{id,...spec,createGeometry:params=>geometry(id,params),createCollider:params=>{
 const b=componentBounds({type:id,params,position:[0,0,0],rotation:[0,0,0]}),size=b.max.map((v,i)=>v-b.min[i]);
 if(spec.collider==='box')return {shape:'box',size};if(id==='cylinder')return {shape:'cylinder',size};
 const g=geometry(id,params),points=Array.from(g.attributes.position.array);g.dispose();return {shape:'convex',size,points};
 }}]));

export function makeComposite(model,material){const group=new THREE.Group(),height=model.components.length?Math.max(...model.components.map(c=>componentBounds(c).max[1])):0;for(const c of model.components){const mesh=new THREE.Mesh(primitiveRegistry[c.type].createGeometry(c.params),material(c.color));mesh.position.set(c.position[0],c.position[1]-height/2,c.position[2]);mesh.rotation.set(...c.rotation,'XYZ');mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.partId=c.id;group.add(mesh);}return group;}
export function compositeShapes(model){const height=Math.max(...model.components.map(c=>componentBounds(c).max[1]));return model.components.map(c=>({...primitiveRegistry[c.type].createCollider(c.params),position:[c.position[0],c.position[1]-height/2,c.position[2]],quaternion:new THREE.Quaternion().setFromEuler(new THREE.Euler(...c.rotation,'XYZ')).toArray()}));}
