import * as THREE from 'three';
import {connectorBase} from './connections';
import {organiserParts} from './organisers';
import {makePublicItem} from './public-models';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {spaceParts,hasShelves,spaceKind} from './spaces';
import {attachmentParts,hasAttachmentParts} from './attachment-parts';
import {makeComposite} from './parametric/registry';
import {makeDaily} from './daily-geometry';

export const material=(color,roughness=.67)=>new THREE.MeshStandardMaterial({color,roughness,metalness:0});
export function rounded(size,mat,position=[0,0,0],radius=.35){
  const r=Math.min(radius,...size.map(n=>n/2-.001));
  const mesh=new THREE.Mesh(new RoundedBoxGeometry(...size,3,Math.max(.001,r)),mat);mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
export function disposeGroup(group){const geometry=new Set(),materials=new Set();group.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));});geometry.forEach(g=>g.userData.release?g.userData.release():g.dispose());materials.forEach(m=>m.dispose());group.removeFromParent();}
function tube(points,r,mat){const geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),32,r,8,false);const mesh=new THREE.Mesh(geometry,mat);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;}
function annulus(outer,inner,depth,mat,bevel=.12){const shape=new THREE.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);const hole=new THREE.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:48});geo.translate(0,0,-depth/2);const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;}
function compact(group){
  group.updateMatrixWorld(true);const batches=new Map(),old=new Set();
  group.traverse(o=>{if(!o.isMesh)return;old.add(o.geometry);const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);});
  const merged=new THREE.Group();for(const [mat,geometries]of batches){const mesh=new THREE.Mesh(mergeGeometries(geometries),mat);mesh.castShadow=true;mesh.receiveShadow=true;merged.add(mesh);geometries.forEach(g=>g.dispose());}old.forEach(g=>g.dispose());return merged;
}
export function makeItem(item){const pieces=organiserParts(item);if(pieces){const group=new THREE.Group(),mat=material(item.color);for(const p of pieces)group.add(rounded(p.size,mat,p.position,.12));return group;}
  if(['telescopicRod','pegHook','adhesiveHook'].includes(item.type))item={...item,type:connectorBase(item)};
  if(item.type.startsWith('public-'))return makePublicItem(item);
  if(item.type==='composite')return makeComposite(item.composition,material);
  const original=item,alias={tape:'ring',cup:'mug',food:'pouch',carton:'container'};if(alias[item.type]&&!(item.type==='carton'&&item.state==='flat'))item={...item,type:alias[item.type]};
  const group=new THREE.Group(),[w,h,d]=item.size,mat=material(item.color),lighter=material(new THREE.Color(item.color).lerp(new THREE.Color('#fff4e1'),.18)),dark=material(new THREE.Color(item.color).multiplyScalar(.76));
  const addBox=(s,m,p,r)=>group.add(rounded(s,m,p,r));
  if(hasAttachmentParts(item)){for(const p of attachmentParts(item))group.add(rounded(p.size,p.accent?dark:mat,p.position,Math.min(...p.size)*.35));return compact(group);}
  const daily=makeDaily(original,{rounded,material,tube});
  if(daily)group.add(daily);
  else if(item.type==='box'){
    addBox([w,h-1.2,d],mat,[0,-.6,0],.9);addBox([w,1.2,d],lighter,[0,h/2-.6,0],.4);
    addBox([w*.3,.65,.2],dark,[0,.3,d/2-.1],.08);
    addBox([w*.35,h*.19,.08],material('#e8e1d1'),[0,-h*.22,d/2+.02],.25);
  }else if(item.type==='cylinder'){
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,h-1.1,64),mat);mesh.position.y=-.55;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    const lid=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,1.1,64),material('#bea380'));
    lid.position.y=h/2-.55;lid.castShadow=true;lid.receiveShadow=true;group.add(lid);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(w/2-.25,.2,8,64),dark);rim.rotation.x=Math.PI/2;rim.position.y=h/2-1.25;group.add(rim);
  }else if(item.type==='ring'){
    // Equal outer height and width; the core shares the same opening as the declared inner diameter.
    group.add(annulus(w/2-.12,item.innerDiameter/2+.4,d-.24,mat));
    const core=annulus(item.innerDiameter/2+.2,item.innerDiameter/2+.04,d-.08,material('#dfd0b1'),.04);group.add(core);
  }else if(['container','tray','basket'].includes(item.type)){
    const t=Math.min(.8,w/8,h/5,d/8);addBox([w,t,d],mat,[0,-h/2+t/2,0],.25);
    if(item.type==='basket'){
      const bars=9;
      for(let i=0;i<bars;i++){const x=-w/2+t+(w-2*t)*i/(bars-1);for(const z of [-d/2+t/2,d/2-t/2])addBox([t*.75,h-t,t*.8],mat,[x,t/2,z],.2);}
      for(let i=0;i<7;i++){const z=-d/2+t+(d-2*t)*i/6;for(const x of [-w/2+t/2,w/2-t/2])addBox([t*.8,h-t,t*.75],mat,[x,t/2,z],.2);}
      for(let i=1;i<=3;i++){const y=-h/2+h*i/4;for(const z of [-d/2+t/2,d/2-t/2])addBox([w,t*.55,t*.65],lighter,[0,y,z],.1);for(const x of [-w/2+t/2,w/2-t/2])addBox([t*.65,t*.55,d],lighter,[x,y,0],.1);}
    }else{
      for(const x of [-w/2+t/2,w/2-t/2])addBox([t,h-t,d],mat,[x,t/2,0],.3);
      for(const z of [-d/2+t/2,d/2-t/2])addBox([w-2*t,h-t,t],mat,[0,t/2,z],.3);
    }
    for(const z of [-d/2+t/2,d/2-t/2])addBox([w,t,t],lighter,[0,h/2-t/2,z],.25);
    for(const x of [-w/2+t/2,w/2-t/2])addBox([t,t,d],lighter,[x,h/2-t/2,0],.25);
  }else if(item.type==='book'){
    const cover=Math.min(.3,w*.1);addBox([w-cover*2,h-.8,d-.6],material('#e4dfd0'),[0,0,.2],.12);
    for(const x of [-w/2+cover/2,w/2-cover/2])addBox([cover,h,d],mat,[x,0,0],.12);
    addBox([w,h,.8],mat,[0,0,-d/2+.4],.35);
    for(let i=1;i<6;i++)addBox([w*.65,.035,.035],material('#cac3b0'),[0,-h/2+h*i/6,d/2-.08],.01);
    addBox([w*.7,h*.13,.035],lighter,[0,h*.2,-d/2-.02],.03);
  }else if(item.type==='mug'){
    const r=d/2,wall=Math.min(.7,d*.09),profile=[[0,-h/2],[r-wall,-h/2],[r,-h/2+wall],[r,h/2-wall],[r-wall,h/2],[r-wall,-h/2+wall*1.7],[0,-h/2+wall*1.7]];
    const cup=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),mat);cup.castShadow=true;cup.receiveShadow=true;group.add(cup);
    const handle=new THREE.Mesh(new THREE.TorusGeometry(h*.27,wall*.75,10,48),lighter);handle.scale.x=.72;handle.position.set(r+h*.12,0,0);handle.castShadow=true;group.add(handle);
  }else if(item.type==='pouch'){
    addBox([w,h*.9,d],mat,[0,-h*.05,0],Math.min(d*.38,2));
    addBox([w*.92,h*.065,d*.55],lighter,[0,h*.465,0],.25);
    addBox([w*.9,.25,d*.5],dark,[0,h*.405,0],.08);
    addBox([w*.56,h*.3,.1],material('#e7dfc8'),[0,-h*.06,d/2-.03],.8);
  }else if(item.type==='clothes'){
    const layer=h/3;
    for(let i=0;i<3;i++)addBox([w*(1-i*.015),layer-.15,d],i===1?lighter:mat,[i===1?.25:0,-h/2+layer*(i+.5),0],Math.min(layer*.4,1.8));
    group.add(tube([[-w*.34,h/2-.12,d*.2],[-w*.2,h/2+.01,d*.15],[0,h/2+.01,d*.12],[w*.34,h/2-.12,d*.2]],.055,dark));
    addBox([w*.12,.15,d*.25],lighter,[-w*.32,h/2,d*.25],.06);
  }else if(item.type==='partition')addBox([w,h,d],mat,[0,0,0],.25);
  else if(item.type==='hook'){
    addBox([w*.7,h*.5,.7],mat,[0,h*.25,-d*.4],.4);
    group.add(tube([[0,h*.4,-d*.35],[0,-h*.22,-d*.35],[0,-h*.43,0],[0,-h*.3,d*.43],[0,-h*.05,d*.43]],Math.min(w*.12,.7),lighter));
  }else if(item.type==='rod'){
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(d/2,d/2,w,32),mat);rod.rotation.z=Math.PI/2;rod.castShadow=true;group.add(rod);
  }else if(item.type==='clip'){
    for(const z of [-d*.24,d*.24]){const jaw=rounded([w,h,d*.28],mat,[0,0,z],.4);jaw.rotation.x=z>0?-.12:.12;group.add(jaw);}
    group.add(tube([[-w*.25,h*.18,-d*.4],[-w*.25,h*.7,0],[w*.25,h*.7,0],[w*.25,h*.18,d*.4]],.3,material('#b1b5b2',.4)));
  }else if(item.type==='band'){
    // Open rectangular loop; its enclosing box is intentionally used for validation.
    const t=Math.min(1,w*.07,d*.08);for(const z of [-d/2+t/2,d/2-t/2])addBox([w,h,t],mat,[0,0,z],.3);for(const x of [-w/2+t/2,w/2-t/2])addBox([t,h,d],mat,[x,0,0],.3);
  }
  // Fit every procedural detail inside the declared envelope, preserving exact editable dimensions.
  const model=compact(group);model.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(model),s=b.getSize(new THREE.Vector3()),centre=b.getCenter(new THREE.Vector3());
  const body=new THREE.Group();body.add(model);model.position.sub(centre);body.scale.set(w/s.x,h/s.y,d/s.z);
  return body;
}
export function makeCabinet(c){
  const group=new THREE.Group(),t=c.thickness,ivory=material('#ddd5c6'),wood=material('#bda17c');
  for(const part of spaceParts(c)){const mesh=rounded(part.size,part.material==='wood'?wood:ivory,part.position,.35);if(part.rotation)mesh.rotation.set(...part.rotation);group.add(mesh);}
  if(spaceKind(c)==='drawer'){group.add(rounded([Math.min(18,c.width*.25),1.2,2.2],material('#8e948b'),[0,c.height*.55,c.depth/2+1],.5));}
  // Recessed narrow shelf-pin bores, modeled as tiny dark disks within the side walls.
  const ys=[];if(hasShelves(c))for(let y=12;y<c.height-8;y+=8)ys.push(y);
  if(ys.length){const holes=new THREE.InstancedMesh(new THREE.CircleGeometry(.17,10),material('#a59b89'),ys.length*4),dummy=new THREE.Object3D();let index=0;for(const side of [-1,1])for(const z of [-c.depth/2+5,c.depth/2-5])for(const y of ys){dummy.rotation.y=side===-1?Math.PI/2:-Math.PI/2;dummy.position.set(side*(c.width/2-t-.015),y,z);dummy.updateMatrix();holes.setMatrixAt(index++,dummy.matrix);}group.add(holes);}
  return group;
}
