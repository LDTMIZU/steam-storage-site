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
import {stagingBounds} from './staging';
import {buildZoneRegistry,detectCurrentZone,resolvePointerToZone} from './spatial-zones';
import {solveInZone} from './zone-solver';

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
  const stageCanvas=document.createElement('canvas');stageCanvas.width=512;stageCanvas.height=80;const stageContext=stageCanvas.getContext('2d');stageContext.fillStyle='#6f7874';stageContext.font='28px sans-serif';stageContext.fillText('外部 · 待收纳区 · STAGING',16,50);const stageTexture=new THREE.CanvasTexture(stageCanvas),stageLabel=new THREE.Mesh(new THREE.PlaneGeometry(100,16),new THREE.MeshBasicMaterial({map:stageTexture,transparent:true,depthWrite:false}));stageLabel.rotation.x=-Math.PI/2;stageLabel.position.set(0,-.35,100);scene.add(stageLabel);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000),material('#d7d5cd',.95));floor.rotation.x=-Math.PI/2;floor.position.y=-.6;floor.receiveShadow=true;scene.add(floor);
  // Bounded external staging mat & frame (makes the external working area explicit)
  const stagingMat=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#e5e1d5',transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));stagingMat.rotation.x=-Math.PI/2;stagingMat.position.y=-.54;stagingMat.renderOrder=0;scene.add(stagingMat);
  const rectFrameGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.5,0,-.5),new THREE.Vector3(.5,0,-.5),new THREE.Vector3(.5,0,.5),new THREE.Vector3(-.5,0,.5),new THREE.Vector3(-.5,0,-.5)]);
  const stagingBorder=new THREE.Line(rectFrameGeo,new THREE.LineBasicMaterial({color:'#b5ae9a',transparent:true,opacity:.75,depthWrite:false}));stagingBorder.position.y=-.5;stagingBorder.renderOrder=1;scene.add(stagingBorder);
  const grid=new THREE.GridHelper(700,70,'#b7bbb4','#bfc2b9');grid.position.y=-.5;grid.material.transparent=true;grid.material.opacity=.18;scene.add(grid);
  const contactCanvas=document.createElement('canvas');contactCanvas.width=128;contactCanvas.height=128;const ctx=contactCanvas.getContext('2d');
  const gradient=ctx.createRadialGradient(64,64,12,64,64,64);gradient.addColorStop(0,'rgba(58,53,43,.22)');gradient.addColorStop(.6,'rgba(58,53,43,.12)');gradient.addColorStop(1,'rgba(58,53,43,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const contactTexture=new THREE.CanvasTexture(contactCanvas),contact=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));contact.rotation.x=-Math.PI/2;contact.position.y=-.45;contact.renderOrder=1;scene.add(contact);
  // Layer 4: Spatial feedback overlay (Active Zone Highlight + Object Footprint)
  const zoneFill=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#174cff',transparent:true,opacity:.11,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide}));zoneFill.rotation.x=-Math.PI/2;zoneFill.renderOrder=3;zoneFill.visible=false;scene.add(zoneFill);
  const zoneFrame=new THREE.Line(rectFrameGeo,new THREE.LineBasicMaterial({color:'#174cff',transparent:true,opacity:.88,depthTest:false}));zoneFrame.renderOrder=8;zoneFrame.visible=false;scene.add(zoneFrame);
  const guide=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#174cff',transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:THREE.DoubleSide}));guide.rotation.x=-Math.PI/2;guide.renderOrder=4;guide.visible=false;scene.add(guide);
  const guideFrame=new THREE.Line(rectFrameGeo,new THREE.LineBasicMaterial({color:'#174cff',transparent:true,opacity:.95,depthTest:false}));guideFrame.renderOrder=9;guideFrame.visible=false;scene.add(guideFrame);
  const plumbGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0)]);
  const plumbLine=new THREE.Line(plumbGeo,new THREE.LineDashedMaterial({color:'#174cff',dashSize:3,gapSize:2,transparent:true,opacity:.92,depthTest:false}));plumbLine.renderOrder=10;plumbLine.visible=false;scene.add(plumbLine);
  const plumbDot=new THREE.Mesh(new THREE.CircleGeometry(1.4,16),new THREE.MeshBasicMaterial({color:'#174cff',transparent:true,opacity:.92,depthTest:false}));plumbDot.rotation.x=-Math.PI/2;plumbDot.renderOrder=10;plumbDot.visible=false;scene.add(plumbDot);
  function showZoneOverlay(zone,itemObj,valid=true,elevation=0){
    if(!zone){zoneFill.visible=false;zoneFrame.visible=false;guide.visible=false;guideFrame.visible=false;plumbLine.visible=false;plumbDot.visible=false;return;}
    const color=!valid?'#ce594c':zone.scope==='internal'?'#174cff':'#c48829';
    const zw=zone.bounds.maxX-zone.bounds.minX,zd=zone.bounds.maxZ-zone.bounds.minZ,zcx=(zone.bounds.minX+zone.bounds.maxX)/2,zcz=(zone.bounds.minZ+zone.bounds.maxZ)/2;
    zoneFill.visible=true;zoneFill.material.color.set(color);zoneFill.material.opacity=!valid?.14:zone.scope==='internal'?.12:.09;zoneFill.position.set(zcx,zone.height+.08,zcz);zoneFill.scale.set(zw,zd,1);
    zoneFrame.visible=true;zoneFrame.material.color.set(color);zoneFrame.position.set(zcx,zone.height+.12,zcz);zoneFrame.scale.set(zw,1,zd);
    if(itemObj?.position){
      const b=bounds(itemObj),fw=b.max[0]-b.min[0],fd=b.max[2]-b.min[2];
      guide.visible=true;guide.material.color.set(color);guide.position.set(itemObj.position[0],zone.height+.14,itemObj.position[2]);guide.scale.set(fw,fd,1);
      guideFrame.visible=true;guideFrame.material.color.set(color);guideFrame.position.set(itemObj.position[0],zone.height+.18,itemObj.position[2]);guideFrame.scale.set(fw,1,fd);
      if(elevation>.5){
        const bottomY=b.min[1],posAttr=plumbLine.geometry.attributes.position;
        posAttr.setXYZ(0,itemObj.position[0],zone.height+.16,itemObj.position[2]);
        posAttr.setXYZ(1,itemObj.position[0],bottomY,itemObj.position[2]);
        posAttr.needsUpdate=true;plumbLine.computeLineDistances();
        plumbLine.material.color.set(color);plumbLine.visible=true;
        plumbDot.material.color.set(color);plumbDot.position.set(itemObj.position[0],zone.height+.19,itemObj.position[2]);plumbDot.visible=true;
      }else{plumbLine.visible=false;plumbDot.visible=false;}
    }else{guide.visible=false;guideFrame.visible=false;plumbLine.visible=false;plumbDot.visible=false;}
  }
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
      const sb=stagingBounds(c),sw=sb.maxX-sb.minX,sd=sb.maxZ-sb.minZ,scz=(sb.minZ+sb.maxZ)/2;
      stagingMat.scale.set(sw,sd,1);stagingMat.position.set(0,-.54,scz);
      stagingBorder.scale.set(sw,1,sd);stagingBorder.position.set(0,-.5,scz);
      stageLabel.position.set(0,-.35,sb.maxZ-10);contact.scale.set(c.width*1.6,c.depth*2,1);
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
    if(!direct){const selObj=id&&next.objects.find(o=>o.id===id&&!o.pending);if(selObj&&!selObj.installation&&!selObj.connection){const z=detectCurrentZone(selObj,buildZoneRegistry(next,selObj.id));callbacks.zoneChange?.(z?{scope:z.scope,kind:z.kind,name:z.name,clearance:z.clearance,valid:true,reason:null,dragging:false}:null);}else callbacks.zoneChange?.(null);}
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
  function applySolvedDrag(solved){
    const o=solved.object,z=solved.zone,entry=entries.get(direct.id),elev=solved.elevation||0;
    direct.solved=solved;direct.valid=solved.valid;direct.elevation=elev;
    direct.preview={...design,objects:design.objects.map(p=>p.id===o.id?o:p)};
    if(solved.valid)direct.lastValid=o;
    if(entry){entry.group.position.set(...o.position);entry.group.quaternion.copy(rotationOf(o));entry.group.traverse(m=>{if(m.isMesh&&m.material.emissive){m.material.emissive.set(solved.valid?(z.scope==='internal'?'#174cff':'#c48829'):'#ce594c');m.material.emissiveIntensity=.22;}});}
    showZoneOverlay(z,o,solved.valid,elev);
    callbacks.zoneChange?.({scope:z.scope,kind:z.kind,name:z.name,clearance:z.clearance,elevation:elev,valid:solved.valid,reason:solved.reason,dragging:true});
    renderer.shadowMap.needsUpdate=true;
  }
  const onDown=e=>{
    down=[e.clientX,e.clientY,!!transform.axis];if(e.button!==0||options.engineering)return;
    const hit=pick(e),id=hit?.object.userData.id;if(!id||id==='cabinet')return;
    const o=entity(design,id);if(o?.connection){callbacks.select(id);callbacks.notice?.('请先解除连接，再单独移动物品。','Detach the item before moving it separately.');e.stopImmediatePropagation();return;}
    if(!o)return;canvas.focus({preventScroll:true});physicsRunning=false;
    let zones=null,dragState=null,startZone=null;
    if(o.position&&!o.installation){
      zones=buildZoneRegistry(design,id);startZone=detectCurrentZone(o,zones);
      let grabOffset=[0,0];
      if(startZone&&Math.abs(ray.ray.direction.y)>=.24){
        const t=(startZone.height-ray.ray.origin.y)/ray.ray.direction.y;
        if(t>0){const p=ray.ray.origin.clone().addScaledVector(ray.ray.direction,t);grabOffset=[Math.max(-30,Math.min(30,o.position[0]-p.x)),Math.max(-30,Math.min(30,o.position[2]-p.z))];}
      }
      dragState={activeZoneId:startZone?.id||null,pendingZoneId:null,pendingZoneStart:null,grabOffset,lastPointer:[e.clientX,e.clientY],lastXZ:[o.position[0],o.position[2]]};
      showZoneOverlay(startZone,o,true,0);
      if(startZone)callbacks.zoneChange?.({scope:startZone.scope,kind:startZone.kind,name:startZone.name,clearance:startZone.clearance,elevation:0,valid:true,reason:null,dragging:true});
    }
    direct={id,item:o,start:[e.clientX,e.clientY],previous:o,zones,dragState,elevation:0,shiftStartY:null,shiftStartElev:0,lastValid:o,solved:null,preview:null,valid:true,started:false};
    orbit.enabled=false;canvas.setPointerCapture(e.pointerId);callbacks.select(id);e.stopImmediatePropagation();
  };
  let pendingPointer=null;
  const processMove=e=>{
    if(!direct)return;e.stopImmediatePropagation();if(Math.hypot(e.clientX-direct.start[0],e.clientY-direct.start[1])<4)return;
    cast(e);const o=direct.item;
    if(!direct.started){direct.started=true;callbacks.drag?.(true);}
    // 1. Shelf: pure 1-DoF vertical drag
    if(!o.position){
      const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),new THREE.Vector3(0,o.height,1)),point=ray.ray.intersectPlane(plane,new THREE.Vector3());
      if(point){
        const next=moveEntity(design,o.id,[0,point.y,1],options),data=entity(next,o.id),entry=entries.get(o.id);
        direct.preview=next;direct.valid=!validate(next).some(i=>i.ids.includes(o.id));if(direct.valid)direct.lastValid=data;
        if(entry)entry.group.position.y=data.height;renderer.shadowMap.needsUpdate=true;
      }
      return;
    }
    // 2. Wall/panel mounted connector: slide on its mounting surface
    if(o.installation){
      const surface=o.installation,normal=new THREE.Vector3(...surface.normal),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,new THREE.Vector3(...surface.anchor));
      if(Math.abs(ray.ray.direction.dot(normal))>.2){
        const point=ray.ray.intersectPlane(plane,new THREE.Vector3());
        if(point){
          const mounted=mountObject(o,design,surface.surfaceId,point.toArray());
          if(mounted){
            const next={...design,objects:design.objects.map(p=>p.id===o.id?mounted:p)};
            next.objects=next.objects.map(p=>p.connection?.targetId===o.id?followConnection(p,mounted):p);
            direct.preview=next;direct.valid=!releaseIssues(mounted,next).length;if(direct.valid)direct.lastValid=mounted;
            for(const p of next.objects){const entry=entries.get(p.id);if(entry){entry.group.position.set(...p.position);entry.group.quaternion.copy(rotationOf(p));}}
            renderer.shadowMap.needsUpdate=true;
          }
        }
      }
      return;
    }
    // 3. Check magnetic attachment onto installed hooks/rods
    for(const target of design.objects.filter(p=>p.installation)){
      const candidate=attachmentCandidate(o,target);
      if(candidate&&ray.ray.distanceToPoint(new THREE.Vector3(...candidate.position))<Math.max(7,Math.min(...o.size)*.7)){
        const next={...design,objects:design.objects.map(p=>p.id===o.id?candidate:p)},valid=!releaseIssues(candidate,next).length;
        direct.preview=next;direct.valid=valid;if(valid)direct.lastValid=candidate;
        const entry=entries.get(o.id);if(entry){entry.group.position.set(...candidate.position);entry.group.quaternion.copy(rotationOf(candidate));}
        showZoneOverlay(null);
        callbacks.zoneChange?.({scope:'internal',kind:'mount',name:['柜内 · 挂接点','Inside · Attachment'],clearance:Infinity,valid,reason:valid?null:['挂接位置冲突','Attachment blocked'],dragging:true});
        renderer.shadowMap.needsUpdate=true;
        return;
      }
    }
    // 4. Shift-drag: lock horizontal (x, z) & activeZone, adjust vertical elevation (plumb-line drop)
    if(e.shiftKey){
      const ds=direct.dragState,zone=direct.zones.find(z=>z.id===ds.activeZoneId)||direct.zones[0];
      if(!zone)return;
      if(direct.shiftStartY===null){direct.shiftStartY=e.clientY;direct.shiftStartElev=direct.elevation||0;}
      let unitsPerPx=.25;
      if(camera.isOrthographicCamera){unitsPerPx=((camera.top-camera.bottom)/camera.zoom)/Math.max(1,canvas.clientHeight);}
      else{const dist=camera.position.distanceTo(orbit.target);unitsPerPx=(2*dist*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2))/Math.max(1,canvas.clientHeight);}
      const nextElev=Math.max(0,direct.shiftStartElev+(direct.shiftStartY-e.clientY)*unitsPerPx);
      ds.lastPointer=[e.clientX,e.clientY];
      const solved=solveInZone(direct.item,zone,ds.lastXZ,design,{...options,elevation:nextElev});
      applySolvedDrag(solved);
      return;
    }
    if(direct.shiftStartY!==null){
      // Resuming horizontal drag after Shift release: re-anchor grabOffset to prevent jump
      direct.shiftStartY=null;direct.dragState.lastPointer=[e.clientX,e.clientY];
      const z0=direct.zones.find(z=>z.id===direct.dragState.activeZoneId);
      if(z0&&Math.abs(ray.ray.direction.y)>=.24){
        const t=(z0.height-ray.ray.origin.y)/ray.ray.direction.y;
        if(t>0){const p=ray.ray.origin.clone().addScaledVector(ray.ray.direction,t);direct.dragState.grabOffset=[direct.dragState.lastXZ[0]-p.x,direct.dragState.lastXZ[1]-p.z];}
      }
    }
    // 5. Default Surface-First horizontal placement & sub-space switching (Layer 1-3)
    const resolved=resolvePointerToZone({ray:ray.ray,camera,orbitTarget:orbit.target,zones:direct.zones,dragState:direct.dragState,pointerXY:[e.clientX,e.clientY],canvasHeight:canvas.clientHeight});
    if(!resolved)return;
    const solved=solveInZone(direct.item,resolved.zone,[resolved.x,resolved.z],design,{...options,elevation:direct.elevation||0});
    applySolvedDrag(solved);
  };
  const onMove=e=>{if(!direct)return;e.stopImmediatePropagation();pendingPointer={clientX:e.clientX,clientY:e.clientY,shiftKey:e.shiftKey,stopImmediatePropagation(){}};};
  const onUp=e=>{
    if(direct){if(pendingPointer){processMove(pendingPointer);pendingPointer=null;}e.stopImmediatePropagation();const drag=direct;direct=null;physicsRunning=true;if(ghost){disposeGroup(ghost);ghost=null;}orbit.enabled=true;showZoneOverlay(null);callbacks.drag?.(false);callbacks.preview(null);update(design,selected,options);if(drag.started){if((drag.preview&&drag.valid)||drag.lastValid){const o=drag.valid&&drag.preview?entity(drag.preview,drag.id):drag.lastValid;if(o.position)callbacks.place({...o,zonePlaced:true});else callbacks.move(drag.id,[0,o.height,1]);}else callbacks.notice?.('此处没有可用的释放位置，已恢复原位置。','This placement is invalid. The previous position has been restored.');}down=null;return;}
    if(!down||down[2]||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){down=null;return;}down=null;callbacks.select(pick(e)?.object.userData.id||null);
  };
  const onCancel=()=>{pendingPointer=null;if(!direct)return;direct=null;physicsRunning=true;if(ghost){disposeGroup(ghost);ghost=null;}down=null;orbit.enabled=true;showZoneOverlay(null);callbacks.drag?.(false);callbacks.preview(null);callbacks.zoneChange?.(null);update(design,selected,options);};
  function nudge(delta){
    if(!direct?.item?.position||!direct.zones)return false;
    if(pendingPointer){processMove(pendingPointer);pendingPointer=null;}
    const ds=direct.dragState,zone=direct.zones.find(z=>z.id===ds.activeZoneId)||direct.zones[0];
    if(!zone)return false;
    let targetZone=zone;
    if(Math.abs(delta[1])>0){
      const comps=direct.zones.filter(z=>z.kind==='compartment'||z.kind==='external').sort((a,b)=>a.height-b.height);
      const idx=comps.findIndex(z=>z.id===zone.id);
      if(idx>=0){const nextIdx=Math.max(0,Math.min(comps.length-1,idx+(delta[1]>0?1:-1)));targetZone=comps[nextIdx];ds.activeZoneId=targetZone.id;}
    }
    const nextX=Math.max(targetZone.bounds.minX,Math.min(targetZone.bounds.maxX,ds.lastXZ[0]+delta[0]));
    const nextZ=Math.max(targetZone.bounds.minZ,Math.min(targetZone.bounds.maxZ,ds.lastXZ[1]+delta[2]));
    ds.lastXZ=[nextX,nextZ];direct.started=true;
    applySolvedDrag(solveInZone(direct.item,targetZone,ds.lastXZ,design,options));
    return true;
  }
  function rotateActive(deg=90){
    if(!direct?.item?.position||!direct.zones)return false;
    const q=rotationOf(direct.item).clone().premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(deg))).normalize();
    direct.item={...direct.item,yaw:((direct.item.yaw||0)+deg+360)%360,quaternion:q.toArray()};
    direct.started=true;
    const ds=direct.dragState,zone=direct.zones.find(z=>z.id===ds.activeZoneId)||direct.zones[0];
    if(zone)applySolvedDrag(solveInZone(direct.item,zone,ds.lastXZ,design,options));
    return true;
  }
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
  return {nudge,rotateActive,cancelManipulation:onCancel,capture:()=>physics?physics.snapshot():structuredClone(design),update,view,inspect,dispose(){disposed=true;if(ghost)disposeGroup(ghost);physics?.dispose();renderer.setAnimationLoop(null);observer.disconnect();window.removeEventListener('keydown',escape);window.removeEventListener('blur',onCancel);canvas.removeEventListener('pointerdown',onDown,true);canvas.removeEventListener('pointermove',onMove,true);canvas.removeEventListener('pointerup',onUp,true);canvas.removeEventListener('pointercancel',onCancel,true);transform.dispose();orbit.dispose();for(const a of transitions)disposeGroup(a.old);for(const {group}of entries.values())disposeGroup(group);for(const shadow of contacts.values())disposeGroup(shadow);disposeGroup(cabinet);disposeGroup(floor);disposeGroup(stagingMat);disposeGroup(stagingBorder);disposeGroup(stageLabel);stageTexture.dispose();disposeGroup(grid);disposeGroup(contact);disposeGroup(zoneFill);disposeGroup(zoneFrame);disposeGroup(guide);disposeGroup(guideFrame);disposeGroup(plumbLine);disposeGroup(plumbDot);plumbGeo.dispose();rectFrameGeo.dispose();disposeGroup(relations);contactTexture.dispose();environment.dispose();renderer.dispose();canvas.remove();delete host.studioInspect;delete host.studioProject;}};
}




