import {pipeline,env,RawImage} from '@huggingface/transformers';
const MODEL='onnx-community/mobilenet_v2_1.0_224',REVISION='c5903ea5f5bb219f02c85a778af0fedf14f502d8';
let classifier=null,backend='',fallback='',coldMs=0,files=[],request=0;
const nativeFetch=self.fetch.bind(self);
self.fetch=async(input,init)=>{
 const url=typeof input==='string'?input:input.url;
 if(!/^https:\/\/(huggingface\.co|hf-mirror\.com)\//.test(url))throw Error('Only public model files may be downloaded');
 if(init?.method&&init.method!=='GET')throw Error('Photo upload is forbidden');
 const cache=await caches.open('storage-local-vision-v1'),cached=await cache.match(url);
 const bundled=Object.keys(BUNDLED_MODEL_FILES).find(file=>url.endsWith('/'+file));
 if(cached){files.push({file:bundled||url,bytes:Number(cached.headers.get('x-local-bytes'))||0,cached:true,bundled:!!bundled});return cached;}
 if(bundled){const bytes=Uint8Array.from(atob(BUNDLED_MODEL_FILES[bundled]),c=>c.charCodeAt(0));files.push({file:bundled,bytes:bytes.length,bundled:true,cached:!!cached});const result=new Response(bytes,{headers:{'Content-Type':bundled.endsWith('.json')?'application/json':'application/octet-stream','Content-Length':String(bytes.length),'x-local-bytes':String(bytes.length)}});if(!cached)await cache.put(url,result.clone());return result;}
 const response=await nativeFetch(input,init);if(!response.ok)return response;
 const bytes=await response.arrayBuffer(),headers=new Headers(response.headers);headers.set('x-local-bytes',String(bytes.byteLength));const saved=new Response(bytes,{status:response.status,headers});await cache.put(url,saved.clone());files.push({url,bytes:bytes.byteLength,cached:false});return saved;
};
self.onmessage=async({data})=>{request=data.id;const started=performance.now(),wasCold=!classifier;try{
 if(!classifier){const cold=performance.now();files=[];env.allowLocalModels=false;env.useBrowserCache=false;env.remoteHost=data.downloadHost;env.backends.onnx.logLevel='error';env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
  const wasm=Uint8Array.from(atob(RUNTIME_WASM_B64),c=>c.charCodeAt(0));env.backends.onnx.wasm.wasmBinary=wasm;
  const factory=URL.createObjectURL(new Blob([RUNTIME_FACTORY_SOURCE],{type:'text/javascript'}));env.backends.onnx.wasm.wasmPaths={mjs:factory};
  const options={revision:REVISION,dtype:'q8',progress_callback:p=>self.postMessage({id:request,type:'progress',phase:p.status==='progress'?'download':'initialize',file:p.file,loaded:p.loaded,total:p.total})};
  self.postMessage({id:request,type:'progress',phase:'initialize'});
  let adapter=null;try{if(!data.forceWasm)adapter=await navigator.gpu?.requestAdapter();}catch{}
  if(adapter){try{classifier=await pipeline('image-classification',MODEL,{...options,device:'webgpu'});backend='webgpu';}catch(e){fallback=String(e.message).slice(0,200);}}
  if(!classifier){classifier=await pipeline('image-classification',MODEL,{...options,device:'wasm'});backend='wasm';}coldMs=performance.now()-cold;
 }
 self.postMessage({id:request,type:'progress',phase:'infer'});const inference=performance.now();const rawImage=new RawImage(new Uint8ClampedArray(data.pixels),data.width,data.height,4);const processed=await classifier.processor(rawImage);const values=processed.pixel_values.data;let min=Infinity,max=-Infinity,sum=0;for(const v of values){min=Math.min(min,v);max=Math.max(max,v);sum+=v;}const inputStats={shape:processed.pixel_values.dims,min,max,mean:sum/values.length};const results=await classifier(rawImage,{top_k:5});const inferenceMs=performance.now()-inference;
 self.postMessage({id:request,type:'result',results,metrics:{model:MODEL,revision:REVISION,dtype:'q8',backend,fallback,inputStats,coldMs:wasCold?coldMs:0,inferenceMs,totalMs:performance.now()-started,files:wasCold?files:[],worker:true}});
 }catch(e){self.postMessage({id:request,type:'error',error:String(e.message||e),metrics:{model:MODEL,revision:REVISION,backend,fallback,coldMs,files,totalMs:performance.now()-started}});}};
