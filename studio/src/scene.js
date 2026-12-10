import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeCabinet,makeItem,rounded,material,disposeGroup } from './geometry';
import { validate,moveEntity,entity,supported,surfaces,placeOn,bounds } from './model';
import {spaceViewBounds,spaceKind} from './spaces';
import {localShapes} from './collision-shapes';
import {rotationOf} from './rotation';
import {mountObject,attachmentCandidate,followConnection} from './connections';
import {smartRelease,releaseIssues} from './smart-placement';
import {validObject} from './placement';
import {createPhysics} from './physics';

export function createScene(host,initial,callbacks){
  let lastInput=null,rebuildToken=0,ghost=null;let design=initial,selected=null,pendingSize=false,viewName='iso',options={grid:true,support:true},cabinetKey='',physics=null,physicsRunning=false,lastFrame=performance.now(),lastPublish=0,disposed=false;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e8e6df');
  const orthographicCamera=new THREE.OrthographicCamera(-100,100,100,-100,.1,3000);
  const perspectiveCamera=new THREE.PerspectiveCamera(32,1,.1,3000);
  let camera=perspectiveCamera,perspectiveFit=0;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.VSMShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;host.appendChild(renderer.domElement);
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive storage design canvas');
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.06);
  scene.environment=environment.texture;scene.environmentIntensity=.35;room.dispose();pmrem.dispose();
  const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=true;orbit.dampingFactor=.16;orbit.minZoom=.3;orbit.maxZoom=5;orbit.maxPolarAngle=Math.PI*.94;
  const transform=new TransformControls(camera,canvas);transform.setMode('translate');transform.setSize(.7);transform.setTranslationSnap(.5);scene.add(transform.getHelper());
  const hemi=new THREE.HemisphereLight('#fff8ed','#9a9b94',1.65);scene.add(hemi);
  const key=new THREE.DirectionalLight('#fff3df',3.8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0001;key.shadow.normalBias=.08;key.shadow.radius=5;key.shadow.blurSamples=8;scene.add(key,key.target);
  const fill=new THREE.DirectionalLight('#e2ecff',1.3);fill.position.set(100,140,-80);scene.add(fill);
  const stageCanvas=document.createElement('canvas');stageCanvas.width=512;stageCanvas.height=80;const stageContext=stageCanvas.getContext('2d');stageContext.fillStyle='#6f7874';stageContext.font='28px sans-serif';stageContext.fillText('待收纳 · TO ORGANISE',16,50);const stageTexture=new THREE.CanvasTexture(stageCanvas),stageLabel=new THREE.Mesh(new THREE.PlaneGeometry(100,16),new THREE.MeshBasicMaterial({map:stageTexture,transparent:true,depthWrite:false}));stageLabel.rotation.x=-Math.PI/2;stageLabel.position.set(0,-.35,100);scene.add(stageLabel);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000),material('#d7d5cd',.95));floor.rotation.x=-Math.PI/2;floor.position.y=-.6;floor.receiveShadow=true;scene.add(floor);
  const grid=new THREE.GridHelper(700,70,'#b7bbb4','#bfc2b9');grid.position.y=-.5;grid.material.transparent=true;grid.material.opacity=.18;scene.add(grid);
  const contactCanvas=document.createElement('canvas');contactCanvas.width=128;contactCanvas.height=128;const ctx=contactCanvas.getContext('2d');
  const gradient=ctx.createRadialGradient(64,64,12,64,64,64);gradient.addColorStop(0,'rgba(58,53,43,.22)');gradient.addColorStop(.6,'rgba(58,53,43,.12)');gradient.addColorStop(1,'rgba(58,53,43,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const contactTexture=new THREE.CanvasTexture(contactCanvas),contact=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));contact.rotation.x=-Math.PI/2;contact.position.y=-.45;contact.renderOrder=1;scene.add(contact);
  const guide=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#174cff',transparent:true,opacity:.09,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4,side:THREE.DoubleSide}));guide.rotation.x=-Math.PI/2;guide.renderOrder=3;guide.visible=false;scene.add(guide);
  let cabinet=null;const relations=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#7897be',transparent:true,opacity:.65,depthTest:false}));relations.renderOrder=9;relations.visible=false;scene.add(relations);
  function relationLines(){relations.visible=!!options.engineering;const points=[];if(options.engineering)for(const o of design.objects.filter(p=>!p.pending)){const target=design.objects.find(p=>p.id===o.connection?.targetId),surface=supported(o,design),anchor=o.installation?.anchor;if(target||surface||anchor){points.push(...o.position,...(target?.position||anchor||[o.position[0],surface.height,o.position[2]]));}}relations.geometry.dispose();relations.geometry=new THREE.BufferGeometry();relations.geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));}

  const entries=new Map(),contacts=new Map(),transitions=[];
  function addEntry(id,group,size,keyValue,position){
    group.position.set(...position);group.userData.id=id;group.traverse(o=>{if(o.isMesh)o.userData.id=id;});
    const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...size)),new THREE.LineBasicMaterial({color:'#174cff',depthTest:false,transparent:true,opacity:.85}));edge.renderOrder=10;edge.visible=false;
    // Envelope is a sibling of the fitted model, so transforms and actual dimensions remain identical.
    group.add(edge);scene.add(group);entries.set(id,{group,edge,key:keyValue});
  }
  function paintIssues(issues){const conflicts=new Set(issues.filter(i=>i.type!=='support').flatMap(i=>i.ids));for(const [id,{group,edge}]of entries){edge.visible=!!options.engineering&&(id===selected||conflicts.has(id));edge.material.color.set(conflicts.has(id)?'#cd5148':'#174cff');group.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material.emissive.set(id===selected?'#174cff':'#000000');o.material.emissiveIntensity=id===selected?.12:0;}});}}

  function projection(resetFit=false){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    camera.updateMatrixWorld();const c=design.cabinet,b=spaceViewBounds(c),right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);let x=0,y=0;
    for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){const p=new THREE.Vector3(sx*Math.max(c.width,300)/2,sy*b.height/2,sz*(b.depth+220)/2);x=Math.max(x,Math.abs(p.dot(right)));y=Math.max(y,Math.abs(p.dot(up)));}
    if(camera.isPerspectiveCamera){
      camera.aspect=w/h;
      const back=new THREE.Vector3(0,0,1).applyQuaternion(camera.quaternion),tanV=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2),tanH=tanV*camera.aspect;
      let fit=1;
      for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){const p=new THREE.Vector3(sx*Math.max(c.width,300)/2,sy*b.height/2,sz*(b.depth+220)/2);fit=Math.max(fit,p.dot(back)+1.21*Math.max(Math.abs(p.dot(right))/tanH,Math.abs(p.dot(up))/tanV));}
      // Preserve the user's relative dolly zoom and pan while fitting a resized viewport.
      const ratio=!resetFit&&perspectiveFit?camera.position.distanceTo(orbit.target)/perspectiveFit:1;
      camera.position.copy(orbit.target).addScaledVector(back,fit*ratio);perspectiveFit=fit;
      orbit.minDistance=fit*.25;orbit.maxDistance=fit*6;
    }else{
      const half=Math.max(y,x/(w/h))*1.21;
      camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;
    }
    camera.updateProjectionMatrix();orbit.update();renderer.setSize(w,h);pendingSize=false;
  }
  function view(name=viewName){
    if(direct)onCancel();
    // Flush residual damping before changing cameras, then rebind both control systems.
    const damping=orbit.enableDamping;orbit.enableDamping=false;orbit.update();
    camera=name==='iso'?perspectiveCamera:orthographicCamera;orbit.object=camera;transform.camera=camera;
    orbit.minDistance=0;orbit.maxDistance=Infinity;perspectiveFit=0;
    viewName=name;const c=design.cabinet,b=spaceViewBounds(c),centre=new THREE.Vector3(0,b.height/2,80),distance=Math.max(c.width,b.height,b.depth)*3;
    const elevated=['drawer','customContainer','desktop'].includes(spaceKind(c));
    const directions={iso:elevated?[1,1.6,1.7]:[.8,.55,1.7],front:[0,0,1],side:[1,0,0],top:[0,1,.0001]};
    camera.up.set(0,1,0);camera.position.copy(centre).add(new THREE.Vector3(...directions[name]).normalize().multiplyScalar(distance));orbit.target.copy(centre);camera.zoom=1;camera.lookAt(centre);orbit.update();projection(true);orbit.enableDamping=damping;
  }
  function update(next,id,settings=options){
    if(direct&&(id!==direct.id||!next.objects.some(o=>o.id===direct.id)||JSON.stringify(next.cabinet)!==JSON.stringify(design.cabinet)))onCancel();
    if(next!==lastInput){const structural=!lastInput||JSON.stringify([next.cabinet,next.shelves])!==JSON.stringify([lastInput.cabinet,lastInput.shelves]);lastInput=next;if(physics&&!structural){next=physics.update(next);}else{const token=++rebuildToken;physics?.dispose();physics=null;createPhysics(next).then(session=>{if(disposed||token!==rebuildToken){session.dispose();return;}physics=session;physicsRunning=true;design=session.current;}).catch(e=>callbacks.notice?.('物理引擎启动失败：'+e.message,'Physics failed: '+e.message));}}else if(physics)next=physics.current;
    design=next;selected=id;options=settings;transform.setTranslationSnap(settings.grid?.5:null);
    const c=next.cabinet,t=c.thickness,keyValue=JSON.stringify(c),cabinetChanged=keyValue!==cabinetKey;
    if(cabinetChanged){
      transform.detach();if(cabinet)disposeGroup(cabinet);cabinet=makeCabinet(c);cabinet.traverse(o=>{o.userData.id='cabinet';});scene.add(cabinet);cabinetKey=keyValue;
      stageLabel.position.z=c.depth/2+15;contact.scale.set(c.width*1.6,c.depth*2,1);
      key.position.set(-c.width*.6,c.height*3,c.depth*1.6);key.target.position.set(0,c.height*.35,0);
      const extent=Math.max(c.width,c.height,c.depth)*1.4;Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:c.height*5+400});key.shadow.camera.updateProjectionMatrix();
    }
    const ids=new Set([...next.objects.filter(o=>!o.pending).map(o=>o.id),...next.shelves.map(s=>s.id)]);
    for(const [eid,entry]of entries)if(!ids.has(eid)){if(transform.object===entry.group)transform.detach();disposeGroup(entry.group);entries.delete(eid);const shadow=contacts.get(eid);if(shadow){disposeGroup(shadow);contacts.delete(eid);}}
    for(const shelf of next.shelves){
      const k=JSON.stringify([c.width,c.depth,t]),size=[c.width-2*t,t,c.depth-t];
      if(entries.get(shelf.id)?.key!==k){const old=entries.get(shelf.id);if(old){if(transform.object===old.group)transform.detach();disposeGroup(old.group);}const group=new THREE.Group();group.add(rounded(size,material('#d9ceba'),[0,0,0],.35));addEntry(shelf.id,group,size,k,[0,shelf.height,t/2]);}
      entries.get(shelf.id).group.position.set(0,shelf.height,t/2);
    }
    for(const item of next.objects.filter(o=>!o.pending)){
      const k=JSON.stringify([item.type,item.state,item.size,item.color,item.innerDiameter,item.composition]);
      if(entries.get(item.id)?.key!==k){const old=entries.get(item.id),animate=old&&old.state!==item.state&&!matchMedia('(prefers-reduced-motion: reduce)').matches;if(old){if(transform.object===old.group)transform.detach();if(!animate)disposeGroup(old.group);else{old.edge.visible=false;old.group.traverse(o=>{if(o.isMesh)o.castShadow=false;});}}const group=new THREE.Group();group.add(makeItem(item));addEntry(item.id,group,item.size,k,item.position);entries.get(item.id).state=item.state;if(animate)transitions.push({old:old.group,next:group,start:performance.now()});}
      const group=entries.get(item.id).group;group.position.set(...item.position);group.quaternion.copy(rotationOf(item));
      if(!contacts.has(item.id)){const decal=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));decal.rotation.x=-Math.PI/2;decal.renderOrder=2;scene.add(decal);contacts.set(item.id,decal);}
      const shadow=contacts.get(item.id);shadow.visible=false;shadow.position.set(item.position[0],item.position[1]-item.size[1]/2+.025,item.position[2]);shadow.rotation.z=-group.rotation.y;shadow.scale.set(item.size[0]*1.3,item.size[2]*1.4,1);
    }
    grid.visible=!!options.engineering&&options.grid;
    if(options.engineering&&id&&entries.has(id)){
      const shelf=next.shelves.some(s=>s.id===id);transform.showX=!shelf;transform.showY=true;transform.showZ=!shelf;
      if(transform.object!==entries.get(id).group)transform.attach(entries.get(id).group);
    }else transform.detach();
    relationLines();paintIssues(validate(next));renderer.shadowMap.needsUpdate=true;
    if(cabinetChanged)view(viewName);
  }
  transform.addEventListener('dragging-changed',e=>{
    physicsRunning=!e.value;
    orbit.enabled=!e.value;canvas.style.cursor=e.value?'grabbing':'default';callbacks.drag?.(e.value);
    if(!e.value)guide.visible=false;
    if(!e.value&&transform.object)callbacks.move(transform.object.userData.id,transform.object.position.toArray());
  });
  transform.addEventListener('objectChange',()=>{
    if(!transform.dragging||!transform.object)return;
    const id=transform.object.userData.id,draft=moveEntity(design,id,transform.object.position.toArray(),options),data=entity(draft,id),group=transform.object;
    if(data.position)group.position.set(...data.position);else group.position.set(0,data.height,design.cabinet.thickness/2);
    const surface=data.position&&options.support?supported(data,draft):null;guide.visible=!!surface;if(surface){guide.scale.set(draft.cabinet.width-4,draft.cabinet.depth-2,1);guide.position.set(0,surface.height+.04,1);}
    for(const o of draft.objects){const shadow=contacts.get(o.id);if(shadow){shadow.visible=!!supported(o,draft);shadow.position.set(o.position[0],o.position[1]-o.size[1]/2+.025,o.position[2]);}}
    const issues=validate(draft);paintIssues(issues);callbacks.preview({issues,design:draft});renderer.shadowMap.needsUpdate=true;
  });
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null,direct=null;
  function cast(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);}
  function pick(e){cast(e);const meshes=[];cabinet.traverse(o=>{if(o.isMesh)meshes.push(o);});for(const {group}of entries.values())group.traverse(o=>{if(o.isMesh)meshes.push(o);});return ray.intersectObjects(meshes,false)[0];}
  const onDown=e=>{
    down=[e.clientX,e.clientY,!!transform.axis];if(e.button!==0||options.engineering)return;
    const hit=pick(e),id=hit?.object.userData.id;if(!id||id==='cabinet')return;
    const o=entity(design,id);if(o?.connection){callbacks.select(id);callbacks.notice?.('请先解除连接，再单独移动物品。','Detach the item before moving it separately.');e.stopImmediatePropagation();return;}
    if(!o)return;canvas.focus({preventScroll:true});physicsRunning=false;direct={mode:(viewName==='top'||e.shiftKey)?'horizontal':'vertical',anchorPosition:o.position?[...o.position]:[0,o.height,0],anchorMouse:[e.clientX,e.clientY],anchorHit:null,id,start:[e.clientX,e.clientY],previous:o,offset:o.position?hit.point.clone().sub(new THREE.Vector3(...o.position)):new THREE.Vector3(),preview:null,valid:false};orbit.enabled=false;canvas.setPointerCapture(e.pointerId);callbacks.select(id);e.stopImmediatePropagation();
  };
  let pendingPointer=null;
  const processMove=e=>{
    if(!direct)return;e.stopImmediatePropagation();if(Math.hypot(e.clientX-direct.start[0],e.clientY-direct.start[1])<4)return;
    cast(e);const o=direct.previous;let next=null;
    if(!o.position){const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),new THREE.Vector3(0,o.height,1)),point=ray.ray.intersectPlane(plane,new THREE.Vector3());if(point)next=moveEntity(design,o.id,[0,point.y,1],options);}
    else{
      const horizontal=viewName==='top'||!!e.shiftKey,mode=horizontal?'horizontal':'vertical';
      if(direct.mode!==mode){direct.keyOffset=[0,0,0];direct.mode=mode;direct.anchorPosition=[...(direct.intent||o.position)];direct.anchorMouse=[e.clientX,e.clientY];direct.anchorHit=null;}
      const base=direct.anchorPosition,normal=horizontal?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,new THREE.Vector3(...base));const hit=Math.abs(ray.ray.direction.dot(normal))>.08?ray.ray.intersectPlane(plane,new THREE.Vector3()):null;
      if(hit&&!direct.anchorHit){direct.anchorHit=hit.toArray();direct.anchorMouse=[e.clientX,e.clientY];}
      let position=[...base];if(hit&&direct.anchorHit){position=base.map((v,i)=>v+hit.getComponent(i)-direct.anchorHit[i]);}else{const scale=Math.max(40,camera.position.distanceTo(orbit.target))*.0015,dx=(e.clientX-direct.anchorMouse[0])*scale,dy=(e.clientY-direct.anchorMouse[1])*scale;if(horizontal){const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);right.y=0;right.normalize();position=[base[0]+right.x*dx-right.z*dy,base[1],base[2]+right.z*dx+right.x*dy];}else position=[base[0]+dx,base[1]-dy,base[2]];}
      if(direct.keyOffset)position=position.map((v,i)=>v+direct.keyOffset[i]);
      if(options.grid)position=position.map((v,i)=>((horizontal&&i===1)||(!horizontal&&i===2))?v:Math.round(v*2)/2);direct.intent=position;const placed=smartRelease({...o,position,fromPosition:direct.lastValid?.position||o.position},design);next=placed?{...design,objects:design.objects.map(p=>p.id===o.id?placed:p)}:null;
    }

    if(o.installation){const surface=o.installation,normal=new THREE.Vector3(...surface.normal),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,new THREE.Vector3(...surface.anchor)),point=ray.ray.intersectPlane(plane,new THREE.Vector3());if(point){const mounted=mountObject(o,design,surface.surfaceId,point.toArray());if(mounted){next={...design,objects:design.objects.map(p=>p.id===o.id?mounted:p)};next.objects=next.objects.map(p=>p.connection?.targetId===o.id?followConnection(p,mounted):p);}}}
    else if(o.position){for(const target of design.objects.filter(p=>p.installation)){const candidate=attachmentCandidate(o,target);if(candidate&&ray.ray.distanceToPoint(new THREE.Vector3(...candidate.position))<Math.max(7,Math.min(...o.size)*.7)){next={...design,objects:design.objects.map(p=>p.id===o.id?candidate:p)};break;}}}
    if(next&&o.position&&!o.installation&&!entity(next,o.id)?.connection){const proposed=entity(next,o.id),placed=smartRelease({...proposed,fromPosition:direct.lastValid?.position||o.position},next);next=placed?{...next,objects:next.objects.map(p=>p.id===o.id?placed:p)}:null;}
    if(!next&&ghost)ghost.visible=false;if(next&&o.position){const data=entity(next,o.id);if(!ghost){ghost=makeItem(data);ghost.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.opacity=.28;m.material.depthWrite=false;m.castShadow=false;m.raycast=()=>{};}});scene.add(ghost);}ghost.visible=true;ghost.position.set(...data.position);ghost.quaternion.copy(rotationOf(data));}
    direct.preview=next;const related=new Set([direct.id,...design.objects.filter(p=>p.connection?.targetId===direct.id).map(p=>p.id)]);direct.valid=!!next&&(o.position?releaseIssues(entity(next,o.id),next):validate(next)).filter(i=>i.type!=='support').every(i=>!i.ids.some(id=>related.has(id)));
    if(direct.valid)direct.lastValid=entity(next,direct.id);
    const data=next&&entity(next,direct.id),entry=entries.get(direct.id);if(data&&entry){if(data.position)entry.group.position.set(...(direct.intent||data.position));else entry.group.position.y=data.height;}
    if(next)for(const p of next.objects){const entry=entries.get(p.id);if(entry){entry.group.position.set(...(p.id===direct.id&&direct.intent?direct.intent:p.position));entry.group.quaternion.copy(rotationOf(p));}}
    guide.visible=false;guide.material.color.set(direct.valid?'#174cff':'#ce594c');if(data?.position){const b=bounds(data);guide.position.set(data.position[0],b.min[1]+.05,data.position[2]);guide.scale.set(b.max[0]-b.min[0],b.max[2]-b.min[2],1);}
    entry?.group.traverse(m=>{if(m.isMesh&&m.material.emissive){m.material.emissive.set(direct.valid?'#174cff':'#ce594c');m.material.emissiveIntensity=.22;}});
    if(!direct.started){direct.started=true;callbacks.drag?.(true);}renderer.shadowMap.needsUpdate=true;
  };
  const onMove=e=>{if(!direct)return;e.stopImmediatePropagation();pendingPointer={clientX:e.clientX,clientY:e.clientY,shiftKey:e.shiftKey,stopImmediatePropagation(){}};};
  const onUp=e=>{
    if(direct){if(pendingPointer){processMove(pendingPointer);pendingPointer=null;}e.stopImmediatePropagation();if(direct.intent&&direct.previous.position&&!direct.previous.installation){const release=smartRelease({...direct.previous,position:direct.intent,fromPosition:direct.lastValid?.position||direct.previous.position,noSnap:true},design);direct.valid=!!release&&!releaseIssues(release,design).length;direct.preview=release?{...design,objects:design.objects.map(o=>o.id===release.id?release:o)}:null;}const drag=direct;direct=null;physicsRunning=true;if(ghost){disposeGroup(ghost);ghost=null;}orbit.enabled=true;guide.visible=false;callbacks.drag?.(false);callbacks.preview(null);update(design,selected,options);if((drag.preview&&drag.valid)||drag.lastValid){const o=drag.valid?entity(drag.preview,drag.id):drag.lastValid;if(o.position)callbacks.place(o);else callbacks.move(drag.id,[0,o.height,1]);}else if(Math.hypot(e.clientX-drag.start[0],e.clientY-drag.start[1])>=4)callbacks.notice?.('此处没有可用的释放位置，已恢复原位置。','This placement is invalid. The previous position has been restored.');down=null;return;}
    if(!down||down[2]||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){down=null;return;}down=null;callbacks.select(pick(e)?.object.userData.id||null);
  };
  const onCancel=()=>{pendingPointer=null;if(!direct)return;direct=null;physicsRunning=true;if(ghost){disposeGroup(ghost);ghost=null;}down=null;orbit.enabled=true;guide.visible=false;callbacks.drag?.(false);callbacks.preview(null);update(design,selected,options);};
  function nudge(delta){if(!direct?.previous.position)return false;if(pendingPointer){processMove(pendingPointer);pendingPointer=null;}direct.keyOffset=(direct.keyOffset||[0,0,0]).map((v,i)=>v+delta[i]);direct.intent=(direct.intent||direct.previous.position).map((v,i)=>v+delta[i]);const raw={...direct.previous,position:direct.intent},release=smartRelease({...raw,fromPosition:direct.lastValid?.position||direct.previous.position,noSnap:true},design);direct.preview=release?{...design,objects:design.objects.map(o=>o.id===release.id?release:o)}:null;direct.valid=!!release;if(release)direct.lastValid=release;const entry=entries.get(raw.id);entry.group.position.set(...raw.position);if(!ghost){ghost=makeItem(raw);ghost.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.opacity=.28;m.material.depthWrite=false;m.castShadow=false;m.raycast=()=>{};}});scene.add(ghost);}ghost.visible=!!release;if(release){ghost.position.set(...release.position);ghost.quaternion.copy(rotationOf(release));}renderer.shadowMap.needsUpdate=true;return true;}
  const escape=e=>{if(e.key==='Escape'&&direct){e.preventDefault();onCancel();}};window.addEventListener('keydown',escape);
  window.addEventListener('blur',onCancel);
  canvas.addEventListener('pointerdown',onDown,true);canvas.addEventListener('pointermove',onMove,true);canvas.addEventListener('pointerup',onUp,true);canvas.addEventListener('pointercancel',onCancel,true);
  const observer=new ResizeObserver(()=>{pendingSize=true;});observer.observe(host);
  function updateBackgroundDepth(){
    if(!camera.isPerspectiveCamera){scene.fog=null;return;}
    const distance=camera.position.distanceTo(orbit.target),c=design.cabinet,b=spaceViewBounds(c),extent=Math.max(c.width,b.height,b.depth);
    if(!scene.fog)scene.fog=new THREE.Fog(scene.background,1,2);
    scene.fog.near=distance+extent*1.5;scene.fog.far=distance+extent*6;
    // Centimetre-scale overlays need a practical near plane; 0.1 cm wasted depth precision.
    const near=Math.max(.1,Math.min(5,distance*.01)),far=Math.max(3000,scene.fog.far+extent);if(camera.near!==near||camera.far!==far){camera.near=near;camera.far=far;camera.updateProjectionMatrix();}
  }
  function cameraInspection(){
    camera.updateMatrixWorld();const back=new THREE.Vector3(0,0,1).applyQuaternion(camera.quaternion),right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),distance=camera.position.distanceTo(orbit.target);
    const widthAt=offset=>{const centre=orbit.target.clone().addScaledVector(back,offset),a=centre.clone().addScaledVector(right,-5).project(camera),b=centre.clone().addScaledVector(right,5).project(camera);return Math.abs(b.x-a.x)*canvas.clientWidth/2;};
    return {type:camera.isPerspectiveCamera?'perspective':'orthographic',fov:camera.fov||null,near:camera.near,far:camera.far,position:camera.position.toArray(),zoom:camera.zoom,target:orbit.target.toArray(),sampleScale:{near:widthAt(distance*.1),far:widthAt(-distance*.1)},controlsBound:orbit.object===camera&&transform.camera===camera};
  }
  function inspect(){const project=point=>{const p=new THREE.Vector3(...point).project(camera);return [(p.x+1)/2*canvas.clientWidth,(1-p.y)/2*canvas.clientHeight];};return {attachmentTargets:design.objects.flatMap(o=>design.objects.flatMap(target=>{const candidate=attachmentCandidate(o,target);return candidate?[{itemId:o.id,targetId:target.id,screen:project(candidate.position),valid:validObject(candidate,design)}]:[];})),design:structuredClone(design),physics:physics?{...physics.inspect(),running:physicsRunning}:null,selected,ghost:ghost?.visible?{position:ghost.position.toArray()}:null,engineering:!!options.engineering,gizmoVisible:!!transform.object,visibleBounds:[...entries].filter(([,e])=>e.edge.visible).length,issues:validate(design),orbitEnabled:orbit.enabled,camera:cameraInspection(),objects:[...entries].map(([id,{group}])=>{const p=group.position.clone().project(camera);const data=design.objects.find(o=>o.id===id),part=data&&localShapes(data)[0],pick=part?new THREE.Vector3(...part.position).applyQuaternion(rotationOf(data)).add(new THREE.Vector3(...data.position)).toArray():group.position.toArray();return {id,pickScreen:project(pick),position:group.position.toArray(),screen:[(p.x+1)/2*canvas.clientWidth,(1-p.y)/2*canvas.clientHeight],envelope:new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3()).toArray()};}),canvas:[canvas.width,canvas.height],renderer:{...renderer.info.render},memory:{...renderer.info.memory}};}
  if(new URLSearchParams(location.search).has('studioDebug')){host.studioInspect=inspect;host.studioProject=point=>{const p=new THREE.Vector3(...point).project(camera);return [(p.x+1)/2*canvas.clientWidth,(1-p.y)/2*canvas.clientHeight];};}
  update(initial,null);view('iso');
  renderer.setAnimationLoop(()=>{if(pendingPointer){const input=pendingPointer;pendingPointer=null;processMove(input);}const now=performance.now(),dt=(now-lastFrame)/1000;lastFrame=now;if(physics&&physicsRunning){physics.step(dt);design=physics.current;for(const o of design.objects){const e=entries.get(o.id);if(e){e.group.position.set(...o.position);e.group.quaternion.copy(rotationOf(o));}const shadow=contacts.get(o.id);if(shadow)shadow.visible=false;}if(physics.inspectActivity())renderer.shadowMap.needsUpdate=true;if(now-lastPublish>250){lastPublish=now;callbacks.physicsPreview?.(physics.snapshot());if(options.engineering)relationLines();}}if(pendingSize)projection();for(let i=transitions.length-1;i>=0;i--){const a=transitions[i],t=Math.min(1,(now-a.start)/180);for(const [group,alpha]of [[a.old,1-t],[a.next,t]])group.traverse(o=>{if(o.isMesh){o.material.transparent=t<1;o.material.opacity=alpha;o.material.depthWrite=t>=1;}});if(t===1){disposeGroup(a.old);transitions.splice(i,1);}}orbit.update();updateBackgroundDepth();renderer.render(scene,camera);});
  return {nudge,cancelManipulation:onCancel,capture:()=>physics?physics.snapshot():structuredClone(design),update,view,inspect,dispose(){disposed=true;if(ghost)disposeGroup(ghost);physics?.dispose();renderer.setAnimationLoop(null);observer.disconnect();window.removeEventListener('keydown',escape);window.removeEventListener('blur',onCancel);canvas.removeEventListener('pointerdown',onDown,true);canvas.removeEventListener('pointermove',onMove,true);canvas.removeEventListener('pointerup',onUp,true);canvas.removeEventListener('pointercancel',onCancel,true);transform.dispose();orbit.dispose();for(const a of transitions)disposeGroup(a.old);for(const {group}of entries.values())disposeGroup(group);for(const shadow of contacts.values())disposeGroup(shadow);disposeGroup(cabinet);disposeGroup(floor);disposeGroup(stageLabel);stageTexture.dispose();disposeGroup(grid);disposeGroup(contact);disposeGroup(guide);disposeGroup(relations);contactTexture.dispose();environment.dispose();renderer.dispose();canvas.remove();delete host.studioInspect;delete host.studioProject;}};
}




