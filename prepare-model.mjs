import {createHash} from 'node:crypto';
import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises';

const runtime = 'node_modules/@huggingface/transformers/dist/';
for (const file of ['transformers.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm']) {
  await copyFile(runtime + file, 'public/' + file);
}
const model = 'Xenova/all-MiniLM-L6-v2';
const name = 'onnx/model_quantized.onnx';
const path = 'public/models/' + model + '/' + name;
const checksum = 'afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1';
const valid = data => createHash('sha256').update(data).digest('hex') === checksum;
const current = await readFile(path).catch(() => null);
if (!current || !valid(current)) {
  const response = await fetch('https://huggingface.co/' + model + '/resolve/main/' + name);
  if (!response.ok) throw new Error('Model download failed: ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!valid(bytes)) throw new Error('Unexpected model checksum');
  await mkdir('public/models/' + model + '/onnx', {recursive:true});
  await writeFile(path, bytes);
}
