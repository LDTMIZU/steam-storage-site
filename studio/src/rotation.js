import {Quaternion,Euler,MathUtils} from 'three';
export function rotationOf(o){return o.quaternion?new Quaternion(...o.quaternion).normalize():new Quaternion().setFromEuler(new Euler(0,MathUtils.degToRad(o.yaw||0),0));}
export function rotatedSize(o){const q=rotationOf(o),{x,y,z,w}=q,[a,b,c]=o.size;if(o.type==='cylinder'){const axis=[2*x*y-2*z*w,1-2*x*x-2*z*z,2*y*z+2*x*w];return axis.map(v=>b*Math.abs(v)+a*Math.sqrt(Math.max(0,1-v*v)));}return [Math.abs(1-2*y*y-2*z*z)*a+Math.abs(2*x*y-2*z*w)*b+Math.abs(2*x*z+2*y*w)*c,Math.abs(2*x*y+2*z*w)*a+Math.abs(1-2*x*x-2*z*z)*b+Math.abs(2*y*z-2*x*w)*c,Math.abs(2*x*z-2*y*w)*a+Math.abs(2*y*z+2*x*w)*b+Math.abs(1-2*x*x-2*y*y)*c];}
export function turnObject(o){const q=new Quaternion().setFromAxisAngle({x:0,y:1,z:0},Math.PI/2).multiply(rotationOf(o));return {...o,yaw:((o.yaw||0)+90)%360,quaternion:q.toArray()};}
// Everyday directions always refer to world axes, independent of the object's current pose.
export function flipObject(o,axis){if(o.connection||o.installation)return o;const direction={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}}[axis];return {...o,quaternion:new Quaternion().setFromAxisAngle(direction,Math.PI/2).multiply(rotationOf(o)).normalize().toArray(),yaw:axis==='y'?((o.yaw||0)+90)%360:o.yaw,simulationPose:false};}
export function resetPose(o){return o.connection||o.installation?o:{...o,quaternion:[0,0,0,1],yaw:0,simulationPose:false};}
export function layObject(o,horizontal){return {...o,quaternion:new Quaternion().setFromEuler(new Euler(0,MathUtils.degToRad(o.yaw||0),horizontal?Math.PI/2:0)).toArray()};}
