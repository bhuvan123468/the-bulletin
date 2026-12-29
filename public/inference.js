import {pipeline, env} from './transformers.min.js';

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = '/models/';
env.backends.onnx.wasm.wasmPaths = self.location.origin + '/';
env.backends.onnx.wasm.numThreads = 1;
let model, anchors;
const labels = ['Positive','Negative','Neutral'];
const examples = [
  'The project was a success. People celebrated the improvement and welcomed the good news.',
  'The setback was disappointing. Delays and losses caused concern and frustration.',
  'The announcement describes a schedule and explains how the process works.'
];
const dot = (a,b) => a.reduce((total,x,i)=>total+x*b[i],0);
const encode = async texts => (await model(texts,{pooling:'mean',normalize:true})).tolist();
async function analyze(text) {
  model ??= await pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{dtype:'q8',device:'wasm'});
  anchors ??= await encode(examples);
  const lines = text.trim().split(/(?<=[.!?])\s+/);
  const [article,...vectors] = await encode([text,...lines]);
  // Keep the lead, then select a relevant sentence that adds new information.
  const candidates = vectors.map((v,i)=>({i,score:dot(article,v)-0.42*dot(vectors[0],v)+Math.min(14,lines[i].split(/\s+/).length)*0.014}));
  const best = candidates.slice(1).sort((a,b)=>b.score-a.score)[0];
  const summary = best ? lines[0]+' '+lines[best.i] : lines[0];
  const scores = anchors.map(anchor=>dot(article,anchor));
  // Broad semantic similarity can confuse subject matter with tone.
  // Use explicit outcome words as extra evidence and abstain on close calls.
  const positives = text.match(/\b(won|victory|welcomed|celebrated|successful|savings|improved|praised|benefits|faster|success|gains|safer)\b/gi) || [];
  const negatives = text.match(/\b(frustration|losses|disappointing|disappointment|disrupted|cancelled|failure|bankruptcy|decline|delayed|injury|closed|outage)\b/gi) || [];
  const polarity = scores[0]-scores[1] + 0.12*(positives.length-negatives.length);
  const sentiment = Math.abs(polarity)<0.07 ? labels[2] : labels[polarity>0 ? 0 : 1];
  return {summary,sentiment};
}
let queue = Promise.resolve();
self.onmessage = ({data:{id,text}}) => {
  queue = queue.then(()=>analyze(text)).then(result=>self.postMessage({id,result}))
    .catch(error=>{console.error(String(error));self.postMessage({id,error:String(error)});});
};

