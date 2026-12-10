import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeComposite} from './registry';
import {material,disposeGroup} from '../geometry';

export function ModelPreview({model,exploded=false,en=false,onThumbnail}){
 const host=useRef(null),runtime=useRef(null),thumb=useRef(onThumbnail);thumb.current=onThumbnail;
 useEffect(()=>{let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});}catch{host.current.textContent=en?'3D preview unavailable.':'无法启动三维预览。';return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#e9e7e0');renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;host.current.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.05,2000),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
  scene.add(new THREE.HemisphereLight('#fff9ef','#8d969b',2));const key=new THREE.DirectionalLight('#fff4e3',3);key.position.set(-40,80,60);scene.add(key);let group=null;
  const resize=()=>{const w=host.current.clientWidth,h=host.current.clientHeight;if(w&&h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}};const observer=new ResizeObserver(resize);observer.observe(host.current);
  runtime.current={set(model,exploded){if(group)disposeGroup(group);group=makeComposite(model,material);if(exploded)group.children.forEach((mesh,i)=>mesh.position.y+=i*Math.max(2,model.components.length));scene.add(group);const box=new THREE.Box3().setFromObject(group),size=box.getSize(new THREE.Vector3()),centre=box.getCenter(new THREE.Vector3());controls.target.copy(centre);const distance=Math.max(size.y,size.x/Math.max(camera.aspect,.5),size.z)*2.8;camera.position.copy(centre).add(new THREE.Vector3(1,.45,1.8).normalize().multiplyScalar(distance));camera.near=Math.max(.02,distance/1000);camera.far=Math.max(2000,distance*10);camera.updateProjectionMatrix();controls.update();renderer.render(scene,camera);if(!exploded)thumb.current?.(renderer.domElement.toDataURL('image/png'));},inspect(){return {parts:group?.children.map(m=>({id:m.userData.partId,position:m.position.toArray(),geometry:m.geometry.type})),frame:renderer.info.render.frame};}};
  resize();if(new URLSearchParams(location.search).has('studioDebug'))host.current.modelInspect=()=>runtime.current?.inspect();renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);});
  return()=>{observer.disconnect();renderer.setAnimationLoop(null);controls.dispose();if(group)disposeGroup(group);renderer.dispose();renderer.domElement.remove();runtime.current=null;};
 },[]);
 useEffect(()=>{runtime.current?.set(model,exploded);},[model,exploded]);
 return <div className="pm-preview" ref={host} data-testid="model-preview" aria-label={en?'Rotatable composite model':'可旋转的组合模型'}/>;
}
