const cache = new Map();
const pending = new Map();
let worker, counter = 0;

function start() {
  worker = new Worker('/inference.js',{type:'module'});
  worker.onmessage = ({data:{id,result,error}})=>{
    const request = pending.get(id);
    if (!request) return;
    if (error) request.reject(new Error(error));
    else request.resolve(result);
    pending.delete(id);
  };
  worker.onerror = ()=>{
    pending.forEach(request=>request.reject(new Error('Model unavailable')));
    pending.clear();
    worker.terminate();
    worker = null;
  };
}

export function analyze(text) {
  if (!cache.has(text)) {
    const task = new Promise((resolve,reject)=>{
      if (!worker) start();
      const id = ++counter;
      const timer = setTimeout(()=>{pending.delete(id);reject(new Error('Analysis timed out'));},90000);
      pending.set(id,{
        resolve: value=>{clearTimeout(timer);resolve(value);},
        reject: err=>{clearTimeout(timer);reject(err);}
      });
      worker.postMessage({id,text});
    }).catch(error=>{cache.delete(text);throw error;});
    cache.set(text,task);
  }
  return cache.get(text);
}
