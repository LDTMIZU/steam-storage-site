import RAPIER from '@dimforge/rapier3d-compat';
import {Quaternion,Euler} from 'three';
import {spaceParts} from './spaces';
import {publicDefinition} from './public-catalog';
import {rotationOf} from './rotation';
import {installed,connected} from './connections';
import {localShapes} from './collision-shapes';

// Rapier uses metres, seconds and kg. All public design data remains in centimetres.
const M=.01;
let ready;
export function initialisePhysics(){return ready||(ready=RAPIER.init());}
export async function createPhysics(input,motion=[]){
 await initialisePhysics();
 let current=structuredClone(input);const world=new RAPIER.World({x:0,y:-9.81,z:0}),bodies=new Map(),owners=new Map();
 world.timestep=1/60;world.numSolverIterations=12;world.integrationParameters.numInternalPgsIterations=2;world.integrationParameters.normalizedAllowedLinearError=.0002;world.integrationParameters.normalizedPredictionDistance=.005;world.integrationParameters.contact_natural_frequency=60;world.integrationParameters.maxCcdSubsteps=4;
 const addCollider=(part,body)=>{
  const [w,h,d]=part.size,desc=part.shape==='convex'?RAPIER.ColliderDesc.convexHull(new Float32Array(part.points.map(v=>v*M))):part.shape==='cylinder'?RAPIER.ColliderDesc.cylinder(h*M/2,w*M/2):RAPIER.ColliderDesc.cuboid(w*M/2,h*M/2,d*M/2);
  if(!desc)throw Error('Invalid convex collider');
  desc.setTranslation(...part.position.map(v=>v*M)).setFriction(part.friction??.5).setRestitution(.015).setDensity(part.density??350);
  if(part.quaternion)desc.setRotation({x:part.quaternion[0],y:part.quaternion[1],z:part.quaternion[2],w:part.quaternion[3]});
  return world.createCollider(desc,body);
 };
 // Ground matches the renderer's floor. Structures remain fixed throughout a simulation session.
 const fixed=world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
 addCollider({shape:'box',size:[30000,10,30000],position:[0,-5.6,0]},fixed);
 for(const p of spaceParts(current.cabinet)){const q=p.rotation?new Quaternion().setFromEuler(new Euler(...p.rotation)).toArray():undefined;addCollider({...p,shape:'box',quaternion:q},fixed);}
 for(const shelf of current.shelves){const c=current.cabinet;addCollider({shape:'box',size:[c.width-4,2,c.depth-2],position:[0,shelf.height,1]},fixed);}
 function addBody(o){
  const q=rotationOf(o),desc=(installed(o,current)?RAPIER.RigidBodyDesc.fixed():RAPIER.RigidBodyDesc.dynamic()).setTranslation(...o.position.map(v=>v*M)).setRotation(q);
  if(!installed(o,current))desc.setCcdEnabled(true).setLinearDamping(.15).setAngularDamping(.18).setCanSleep(true);
  const body=world.createRigidBody(desc);for(const part of localShapes(o)){const density=o.density??publicDefinition(o)?.density??(['book','notebook'].includes(o.type)?700:o.type==='carton'?80:['cylinder','bottle'].includes(o.type)?650:300);const collider=addCollider({...part,density,friction:o.friction??.5},body);owners.set(collider.handle,o.id);}bodies.set(o.id,body);
 }
 for(const o of current.objects.filter(o=>!o.pending))addBody(o);
 for(const p of motion){const body=bodies.get(p.id);if(body&&!body.isFixed()){body.setLinvel(p.velocity,true);body.setAngvel(p.angularVelocity,true);}}
 const joints=[];
 function rebuildJoints(){for(const joint of joints)world.removeImpulseJoint(joint,true);joints.length=0; for(const o of current.objects.filter(o=>!o.pending&&connected(o,current))){const parent=bodies.get(o.connection.targetId),child=bodies.get(o.id),p=o.connection.relativePosition,q=o.connection.relativeQuaternion;const joint=world.createImpulseJoint(RAPIER.JointData.fixed({x:p[0]*M,y:p[1]*M,z:p[2]*M},{x:q[0],y:q[1],z:q[2],w:q[3]},{x:0,y:0,z:0},{x:0,y:0,z:0,w:1}),parent,child,true);joint.setContactsEnabled(true);joints.push(joint);}}
 rebuildJoints();
 let accumulator=0,elapsed=0;
 function sync(){for(const o of current.objects.filter(o=>!o.pending)){const body=bodies.get(o.id),p=body.translation(),q=body.rotation();o.position=[p.x/M,p.y/M,p.z/M];o.quaternion=[q.x,q.y,q.z,q.w];o.simulationPose=true;o.supportId=null;o.parentId=null;}}
 function contactRelations(){for(const o of current.objects.filter(o=>!o.pending)){const body=bodies.get(o.id);if(body.isFixed())continue;for(let i=0;i<body.numColliders();i++)world.contactPairsWith(body.collider(i),other=>{const id=owners.get(other.handle);if(!id||id===o.id)return;let supported=false;world.contactPair(body.collider(i),other,(m,flipped)=>{if(m.numSolverContacts()>0&&m.normal().y*(flipped?-1:1)<-.5)supported=true;});if(supported)o.supportId=id;});}}

 return {
  get current(){return current;},
  update(next){const previous=current;const signature=o=>JSON.stringify([o.type,o.state,o.size,o.composition,o.density,o.friction,!!o.installation,o.innerDiameter]);const changed=new Set();for(const old of previous.objects){const o=next.objects.find(n=>n.id===old.id);const body=bodies.get(old.id);if(!o||o.pending||signature(o)!==signature(old)){if(body){for(let i=0;i<body.numColliders();i++)owners.delete(body.collider(i).handle);world.removeRigidBody(body);bodies.delete(old.id);}changed.add(old.id);}}
   // Removed bodies also remove their attached joints. Recreate only relationship constraints.
   joints.length=0;world.impulseJoints.forEach(j=>joints.push(j));current=structuredClone(next);
   for(const o of current.objects.filter(o=>!o.pending)){let body=bodies.get(o.id);if(!body){addBody(o);continue;}const p=body.translation(),q=body.rotation(),r=rotationOf(o);if(o.position.some((v,i)=>Math.abs(v-[p.x,p.y,p.z][i]/M)>.001)||Math.abs(q.x*r.x+q.y*r.y+q.z*r.z+q.w*r.w)<.999999){body.setTranslation({x:o.position[0]*M,y:o.position[1]*M,z:o.position[2]*M},true);body.setRotation(r,true);body.setLinvel({x:0,y:0,z:0},true);body.setAngvel({x:0,y:0,z:0},true);changed.add(o.id);}}
   if(changed.size)for(const body of bodies.values())if(!body.isFixed())body.wakeUp();rebuildJoints();return current;
  },

  step(dt){accumulator+=Math.min(dt,.08);let steps=0;while(accumulator>=1/60&&steps<5){world.step();accumulator-=1/60;elapsed+=1/60;steps++;}sync();return steps;},
  snapshot(){sync();contactRelations();return structuredClone(current);},
  inspectActivity(){return [...bodies.values()].some(b=>!b.isFixed()&&!b.isSleeping());},
  inspect(){return {engine:'Rapier',joints:joints.length,jointContactsEnabled:joints.every(j=>j.contactsEnabled()),elapsed,bodies:bodies.size,colliders:world.colliders.len(),sleeping:[...bodies].filter(([,b])=>b.isSleeping()).map(([id])=>id),poses:[...bodies].map(([id,b])=>({id,colliders:b.numColliders(),position:b.translation(),rotation:b.rotation(),velocity:b.linvel(),angularVelocity:b.angvel()}))};},
  dispose(){world.free();bodies.clear();},
 };
}
