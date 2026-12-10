// Shared visible geometry and collision pieces: holes remain genuinely open in both systems.
function rawParts(o){
 const [w,h,d]=o.size,parts=[],box=(size,position,accent=false)=>parts.push({shape:'box',size,position,accent});
 if(o.type==='hook'){
  box([w,h*.42,d*.12],[0,h*.29,-d*.44]);box([w*.16,h*.5,d*.14],[0,-h*.05,-d*.39]);
  for(let i=0;i<=28;i++){const a=Math.PI+i/28*Math.PI;box([w*.17,h*.085,d*.1],[0,-h*.2+Math.sin(a)*h*.25,Math.cos(a)*d*.36]);}
  box([w*.17,h*.22,d*.1],[0,-h*.09,d*.36]);
 }else if(o.type==='scissors'){
  for(const side of [-1,1]){for(let i=0;i<32;i++){const a=i/32*Math.PI*2;box([w*.085,h,d*.043],[side*w*.245+Math.cos(a)*w*.205,0,d*.27+Math.sin(a)*d*.18]);}box([w*.13,h*.48,d*.62],[side*w*.10,0,-d*.19],true);}
  box([w*.15,h*.75,d*.07],[0,0,d*.10],true);
 }else if(o.type==='headphones'){
  for(let i=0;i<=36;i++){const a=i/36*Math.PI;box([w*.07,h*.07,d*.25],[Math.cos(a)*w*.405,h*.01+Math.sin(a)*h*.455,0]);}
  for(const side of [-1,1]){box([w*.19,h*.43,d],[side*w*.405,-h*.275,0]);box([w*.07,h*.34,d*.82],[side*w*.32,-h*.275,0],true);}
 }
 return parts;
}
function fit(o){const parts=rawParts(o),min=[0,1,2].map(i=>Math.min(...parts.map(p=>p.position[i]-p.size[i]/2))),max=[0,1,2].map(i=>Math.max(...parts.map(p=>p.position[i]+p.size[i]/2)));return {scale:o.size.map((v,i)=>v/(max[i]-min[i])),centre:min.map((v,i)=>(v+max[i])/2)};}
export function attachmentPoint(o,point){if(!hasAttachmentParts(o))return point;const f=fit(o);return point.map((v,i)=>(v-f.centre[i])*f.scale[i]);}
export function attachmentParts(o){const f=fit(o);return rawParts(o).map(p=>({...p,size:p.size.map((v,i)=>v*f.scale[i]),position:p.position.map((v,i)=>(v-f.centre[i])*f.scale[i])}));}
export const hasAttachmentParts=o=>['hook','scissors','headphones'].includes(o.type);
export function attachmentSite(o){const [w,h,d]=o.size;
 if(o.type==='scissors')return {id:'handle-hole',position:attachmentPoint(o,[-w*.245,0,d*.27]),aperture:Math.min(w*.32*fit(o).scale[0],d*.27*fit(o).scale[2]),normal:[0,1,0]};
 if(o.type==='headphones')return {id:'headband',position:attachmentPoint(o,[0,h*.43,0]),aperture:w*.55*fit(o).scale[0],normal:[0,0,1]};
 if(['ring','tape'].includes(o.type))return {id:'centre-hole',position:[0,0,0],aperture:o.innerDiameter||w*.5,normal:[0,0,1]};
 return null;
}
