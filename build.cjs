// Publish only the shared stylesheet and the local segmentation runtime.
const fs=require('node:fs');
const runtime='node_modules/onnxruntime-web/dist/';
const assets={'styles.css':'public/styles.css','u2netp.onnx':'node_modules/@rmbg/model-u2netp/u2netp.onnx','licenses.txt':'public/licenses.txt'};
for(const name of ['ort.wasm.min.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'])assets[name]=runtime+name;
fs.mkdirSync('dist',{recursive:true});
for(const [name,src] of Object.entries(assets))fs.copyFileSync(src,'dist/'+name);
if(fs.readdirSync('dist').some(k=>!Object.hasOwn(assets,k)))throw Error('Use a clean dist directory.');
