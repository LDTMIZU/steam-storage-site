import * as THREE from 'three';

// Stylised everyday silhouettes; state changes select presets, not fabric simulation.
export function makeDaily(item,{rounded,material,tube}){
 const [w,h,d]=item.size,g=new THREE.Group(),mat=material(item.color,.82),light=material(new THREE.Color(item.color).lerp(new THREE.Color('#fff6e3'),.24),.85),dark=material(new THREE.Color(item.color).multiplyScalar(.73),.8);
 const box=(s,p,m=mat,r=.5)=>g.add(rounded(s,m,p,r));
 const ellipsoid=(size,pos,m=mat)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),m);mesh.scale.set(...size.map(n=>n/2));mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;};
 const cloth=(points,thickness,wave=.5)=>{const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p[0]*w,p[1]*d))),geo=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSize:.2,bevelThickness:.12,bevelSegments:2,steps:1});geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+Math.sin(x*.21+z*.13)*wave+Math.sin(z*.24)*wave*.4);}geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);};
 if(item.type==='tshirt'){
  if(item.state==='folded'){box([w,h*.85,d],[0,0,0],mat,1.2);box([w*.9,h*.2,d*.85],[0,h*.42,-d*.02],light,.8);g.add(tube([[-w*.18,h*.57,-d*.42],[0,h*.47,-d*.27],[w*.18,h*.57,-d*.42]],.25,dark));}
  else{cloth([[-.22,-.46],[-.46,-.32],[-.53,-.08],[-.34,.03],[-.27,-.07],[-.28,.45],[-.08,.49],[.27,.44],[.29,-.06],[.38,.02],[.53,-.13],[.45,-.34],[.2,-.47],[.12,-.4],[-.12,-.4]],Math.max(.8,h*.3),h*.22);g.add(tube([[-w*.24,h*.25,d*.22],[-w*.07,h*.55,d*.07],[w*.1,h*.23,-d*.1]],.1,light));}
 }else if(item.type==='trousers'){
  box([w,h*.6,d*.28],[0,h*.16,-d*.34],mat,1);for(const side of [-1,1]){const leg=rounded([w*.43,h*.8,d*.8],mat,[side*w*.24,0,d*.1],1.1);leg.rotation.y=side*.06;g.add(leg);}box([w*.91,h*.16,d*.07],[0,h*.48,-d*.44],dark,.2);g.add(tube([[0,h*.45,-d*.4],[0,h*.35,-d*.12]],.13,light));
 }else if(item.type==='towel'){
  if(item.state==='rolled'){
   const body=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,d,48),mat);body.rotation.x=Math.PI/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
   for(const side of [-1,1]){const points=[];for(let i=0;i<80;i++){const a=i*.16,r=w*.04+(w*.43)*i/79;points.push([Math.cos(a)*r,Math.sin(a)*r,side*(d/2+.05)]);}g.add(tube(points,.08,dark));}
  }else if(item.state==='folded'){box([w,h*.55,d],[0,-h*.2,0],mat,.6);box([w*.98,h*.5,d*.97],[0,h*.25,0],light,.55);}
  else{cloth([[-.49,-.5],[.46,-.48],[.5,.45],[.29,.5],[-.48,.47]],h*.65,.15);for(const side of [-1,1])g.add(tube([[-w*.45,h*.7,side*d*.4],[0,h*.52,side*d*.4],[w*.43,h*.55,side*d*.4]],.07,light));}
 }else if(item.type==='socks'){
  for(const side of [-1,1]){const sock=new THREE.Group(),stem=rounded([w*.35,h*.55,d*.68],mat,[0,0,-d*.1],1),toe=rounded([w*.43,h*.6,d*.32],light,[w*.06,0,d*.28],1.3);sock.add(stem,toe);sock.position.x=side*w*.26;sock.rotation.y=side*.1;g.add(sock);box([w*.36,h*.22,d*.08],[side*w*.26,h*.3,-d*.4],dark,.2);}
 }else if(item.type==='shoes'){
  for(const side of [-1,1]){const x=side*w*.25;box([w*.43,h*.17,d],[x,-h*.4,0],light,1.2);ellipsoid([w*.4,h*.83,d*.93],[x,-h*.05,0]);const opening=new THREE.Mesh(new THREE.TorusGeometry(w*.12,.5,8,24),dark);opening.rotation.x=Math.PI/2;opening.scale.z=1.3;opening.position.set(x,h*.3,-d*.24);g.add(opening);for(let i=0;i<4;i++)g.add(tube([[x-w*.12,h*.35,-d*.04+i*d*.08],[x+w*.12,h*.35,-d*.06+i*d*.08]],.14,light));}
 }else if(item.type==='scissors'){
  for(const side of [-1,1]){const ring=new THREE.Mesh(new THREE.TorusGeometry(w*.2,w*.065,10,32),mat);ring.rotation.x=Math.PI/2;ring.scale.y=1.25;ring.position.set(side*w*.25,0,d*.29);g.add(ring);const blade=rounded([w*.12,h*.4,d*.64],material('#adb4b6',.38),[side*w*.12,0,-d*.18],.15);blade.rotation.y=side*.16;g.add(blade);}ellipsoid([w*.18,h*.7,w*.18],[0,.3,0],dark);
 }else if(item.type==='notebook'){
  box([w*.96,h*.72,d*.96],[0,0,.05],material('#ddd6c4'),.25);for(const y of [-h*.45,h*.45])box([w,h*.15,d],[0,y,0],mat,.2);box([w*.06,h,d],[-w*.47,0,0],dark,.15);box([w*.02,h*.2,d*.98],[w*.3,h*.56,0],dark,.06);box([w*.4,.04,d*.13],[0,h*.55,-d*.22],light,.08);
 }else if(item.type==='pen'){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(w*.37,w*.43,d*.82,24),mat);m.rotation.x=Math.PI/2;g.add(m);const tip=new THREE.Mesh(new THREE.ConeGeometry(w*.4,d*.13,24),material('#a8aeb0',.3));tip.rotation.x=Math.PI/2;tip.position.z=d*.47;g.add(tip);box([w*.18,h*.15,d*.2],[w*.2,h*.45,-d*.28],dark,.04);
 }else if(item.type==='ruler'){
  box([w,h,d],[0,0,0],mat,.1);for(let i=0;i<=30;i++)box([w*(i%5===0?.55:.25),.04,.08],[-w*.12,h/2+.03,-d*.48+i*d*.032],dark,.01);
 }else if(item.type==='headphones'){
  const points=[];for(let i=0;i<=32;i++){const a=i/32*Math.PI;points.push([Math.cos(a)*w*.4,Math.sin(a)*h*.48,0]);}g.add(tube(points,w*.045,mat));for(const side of [-1,1]){box([w*.21,h*.42,d],[side*w*.4,-h*.13,0],mat,1.3);box([w*.11,h*.32,d*.8],[side*w*.29,-h*.13,0],dark,1.1);}g.add(tube(points,w*.021,light));
 }else if(item.type==='cable'){
  const points=[];if(item.state==='coiled'){for(let i=0;i<130;i++){const a=i*.17,r=w*.26+i/130*w*.15;points.push([Math.cos(a)*r,Math.sin(a*.5)*h*.12,Math.sin(a)*r]);}}
  else for(let i=0;i<75;i++){const t=i/74;points.push([(t-.5)*w,Math.sin(t*12)*h*.2,Math.sin(t*9)*d*.4]);}
  g.add(tube(points,.25,mat));for(const p of [points[0],points.at(-1)]){box([w*.09,h*.6,d*.08],[p[0],p[1],p[2]],light,.2);}
 }else if(item.type==='charger'){
  box([w,h*.77,d],[0,-h*.1,0],mat,.6);for(const x of [-w*.2,w*.2])box([w*.1,h*.25,d*.16],[x,h*.4,0],material('#a5aba9',.32),.1);box([w*.32,h*.08,.06],[0,-h*.13,d/2+.03],dark,.1);
 }else if(item.type==='mouse'){
  ellipsoid([w,h,d],[0,0,0]);box([w*.03,.15,d*.42],[0,h*.47,-d*.23],dark,.04);ellipsoid([w*.13,h*.12,d*.14],[0,h*.49,-d*.12],dark);
 }else if(item.type==='phone'){
  box([w,h,d],[0,0,0],dark,.65);box([w*.92,.08,d*.94],[0,h/2+.02,0],material('#34464d',.42),.5);box([w*.25,.05,d*.02],[0,h/2+.08,-d*.44],mat,.1);
 }else if(item.type==='tissueBox'){
  box([w,h*.7,d],[0,-h*.15,0],mat,.8);box([w*.88,.25,d*.76],[0,h*.22,0],light,.5);box([w*.34,.1,d*.07],[0,h*.24,0],dark,.2);cloth([[-.13,-.03],[-.09,-.2],[.12,-.15],[.15,.03]],h*.09,.35);const sheet=g.children.at(-1);sheet.position.y=h*.28;sheet.rotation.x=.5;
 }else if(item.type==='bottle'){
  box([w,h*.77,d],[0,-h*.11,0],mat,1.4);box([w*.48,h*.1,d*.55],[0,h*.32,0],light,.4);box([w*.75,h*.08,d*.2],[w*.1,h*.43,0],dark,.25);box([w*.52,h*.3,.1],[0,-h*.08,d/2+.03],light,.4);
 }else if(item.type==='carton'&&item.state==='flat'){
  box([w,h*.6,d],[0,0,0],mat,.12);for(const x of [-w*.23,w*.23])box([.12,.05,d],[x,h*.4,0],dark,.01);box([w,.05,.12],[0,h*.4,0],dark,.01);
 }else return null;
 return g;
}
