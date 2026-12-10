import * as THREE from 'three';
import { makeItem,makeCabinet,rounded,material,disposeGroup } from './geometry';
import { catalog,initialDesign } from './model';
import {spaceTypes} from './spaces';

// Render the exact same procedural geometry as the editor, once per library item.
export function libraryThumbnails(){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(180,140);renderer.setPixelRatio(1);renderer.setClearColor('#000000',0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff8ed','#adb3b9',2.3));const key=new THREE.DirectionalLight('#fff5e1',3);key.position.set(-60,100,90);scene.add(key);
  const camera=new THREE.OrthographicCamera(-40,40,30,-30,.01,2000),images={};
  const list=[...catalog,...spaceTypes.map(s=>({...s,type:`space:${s.kind}`})),{type:'shelf'}];
  try{for(const item of list){
    const model=item.type.startsWith('space:')?makeCabinet({...item,thickness:2}):item.type==='shelf'?rounded([60,2,30],material('#d6c8b0')):makeItem(item);
    const b=new THREE.Box3().setFromObject(model),centre=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3()),distance=Math.max(size.x,size.y,size.z)*4;
    camera.position.copy(centre).add(new THREE.Vector3(1,.8,1.6).normalize().multiplyScalar(distance));camera.lookAt(centre);camera.updateMatrixWorld();
    const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);let x=0,y=0;
    for(const a of [-1,1])for(const c of [-1,1])for(const d of [-1,1]){const v=new THREE.Vector3(a*size.x/2,c*size.y/2,d*size.z/2);x=Math.max(x,Math.abs(v.dot(right)));y=Math.max(y,Math.abs(v.dot(up)));}
    const half=Math.max(y,x/(180/140))*1.2;camera.left=-half*180/140;camera.right=half*180/140;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();scene.add(model);renderer.render(scene,camera);images[item.type]=renderer.domElement.toDataURL('image/png');disposeGroup(model);
  }}finally{renderer.dispose();}
  return images;
}
