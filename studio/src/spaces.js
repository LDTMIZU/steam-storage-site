export const spaceTypes=[
 {kind:'wardrobe',baseKind:'cabinet',name:['带挂杆衣柜','Wardrobe'],width:100,height:180,depth:55},
 {kind:'cubby',baseKind:'cabinet',name:['多格收纳柜','Cubby cabinet'],width:100,height:120,depth:40},
 {kind:'openRack',baseKind:'cabinet',name:['多层置物架','Open shelving'],width:90,height:150,depth:40},
 {kind:'underSink',baseKind:'cabinet',name:['水槽下方空间','Under-sink space'],width:80,height:70,depth:50},
 {kind:'underBed',baseKind:'cabinet',name:['床底空间','Under-bed space'],width:140,height:22,depth:95},
 {kind:'behindDoor',baseKind:'wall',name:['门后空间','Behind-door space'],width:75,height:180,depth:18},
 {kind:'narrowGap',baseKind:'cabinet',name:['窄缝空间','Narrow gap'],width:20,height:100,depth:60},
 {kind:'suitcase',baseKind:'customContainer',name:['行李箱','Suitcase'],width:55,height:22,depth:75},
  {kind:'cabinet',name:['开放式柜体','Open cabinet'],width:80,height:120,depth:40},
  {kind:'drawer',name:['抽屉','Drawer'],width:80,height:20,depth:52},
  {kind:'desktop',name:['桌面','Desktop'],width:120,height:74,depth:60,clearance:90},
  {kind:'wall',name:['垂直墙面','Vertical wall'],width:100,height:120,depth:25},
  {kind:'closedCabinet',name:['带门柜体','Cabinet with doors'],width:90,height:120,depth:45,doorAngle:105},
  {kind:'customContainer',name:['自定义容器','Custom container'],width:60,height:25,depth:45},
];
export const spaceKind=c=>c.kind||'cabinet';
export const spaceName=c=>(spaceTypes.find(s=>s.kind===(c.preset||spaceKind(c)))||spaceTypes[0]).name;
export const hasShelves=c=>['cabinet','closedCabinet'].includes(spaceKind(c));
export function spaceInterior(c){const t=c.thickness,k=spaceKind(c);if(k==='desktop')return {min:[-c.width/2,c.height,-c.depth/2],max:[c.width/2,c.height+(c.clearance||90),c.depth/2]};if(k==='wall')return {min:[-c.width/2,0,0],max:[c.width/2,c.height,c.depth]};return {min:[-c.width/2+t,t,-c.depth/2+t],max:[c.width/2-t,c.height-(['cabinet','closedCabinet'].includes(k)?t:0),c.depth/2-(['drawer','customContainer','closedCabinet'].includes(k)?t:0)]};}
// Structural boxes shared by rendering and fixed physics colliders. Units: cm.
export function spaceParts(c){
  const {width:w,height:h,depth:d,thickness:t}=c,k=spaceKind(c),parts=[];
  const add=(size,position,material='ivory')=>parts.push({size,position,material});
  if(k==='desktop'){
    add([w,t,d],[0,h-t/2,0],'wood');const leg=Math.min(5,w/10,d/8);
    for(const x of [-w/2+leg,w/2-leg])for(const z of [-d/2+leg,d/2-leg])add([leg,h-t,leg],[x,(h-t)/2,z]);
  }else if(k==='wall')add([w,h,t],[0,h/2,-t/2],'wood');
  else{
    add([w,t,d],[0,t/2,0]);for(const x of [-w/2+t/2,w/2-t/2])add([t,h-t,d],[x,(h+t)/2,0]);
    add([w-2*t,h-t,t],[0,(h+t)/2,-d/2+t/2],'wood');
    if(['cabinet','closedCabinet'].includes(k))add([w-2*t,t,d],[0,h-t/2,0]);
    else add([w-2*t,h-t,t],[0,(h+t)/2,d/2-t/2]);
  }
  if(c.preset==='cubby'){add([t,h-2*t,d-2*t],[0,h/2,0]);parts.at(-1).obstacle=true;}
  if(c.preset==='underSink'){add([9,h*.7,9],[0,h*.65,0],'wood');parts.at(-1).obstacle=true;add([w*.5,9,9],[w*.2,h*.3,0],'wood');parts.at(-1).obstacle=true;}
  if(k==='closedCabinet'){const panel=(w-2*t)/2,angle=(c.doorAngle??105)*Math.PI/180;for(const side of [-1,1]){const theta=side*angle,offset=-side*panel/2;parts.push({size:[panel,h-2*t,t],position:[side*(w/2-t)+Math.cos(theta)*offset,h/2,d/2-t/2-Math.sin(theta)*offset],rotation:[0,theta,0],material:'wood'});}}
  return parts;
}
export function spaceViewBounds(c){const k=spaceKind(c);return k==='desktop'?{height:c.height+(c.clearance||90)*.65,depth:c.depth}:k==='wall'?{height:c.height,depth:Math.max(c.depth,35)}:{height:c.height,depth:c.depth};}
