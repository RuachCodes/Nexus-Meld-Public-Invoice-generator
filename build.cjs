// Publish shared assets and a public redirect only. Admin content stays server-side.
const fs=require('node:fs');
const runtime='node_modules/onnxruntime-web/dist/';
const assets={'styles.css':'public/styles.css','u2netp.onnx':'node_modules/@rmbg/model-u2netp/u2netp.onnx','licenses.txt':'public/licenses.txt'};
for(const name of ['ort.wasm.min.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'])assets[name]=runtime+name;
for(const file of ['worker.min.js','tesseract.min.js']){
 assets[file]='node_modules/tesseract.js/dist/'+file;
 assets[file+'.LICENSE.txt']=assets[file]+'.LICENSE.txt';
}
assets['ocr-core.js']='node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js';
assets['eng.traineddata.gz']='node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz';
assets['ocr-license.txt']='node_modules/tesseract.js-core/LICENSE';
fs.mkdirSync('dist',{recursive:true});
for(const [name,src] of Object.entries(assets))fs.copyFileSync(src,'dist/'+name);
const entry='MisterNexusAdminL';
const dir='dist/'+entry;
fs.mkdirSync(dir,{recursive:true});
if(fs.readdirSync(dir).some(k=>k!=='index.html'))throw Error('Unexpected file in admin entry.');
fs.writeFileSync(dir+'/index.html',`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NexusMeld · Admin sign in</title>
<script>location.replace('/api/invoice?action=admin'+(new URLSearchParams(location.search).get('denied')==='1'?'&denied=1':''))</script>
</head><body><a href="/api/invoice?action=admin">Continue to admin sign in</a></body></html>`);
if(fs.readdirSync('dist').some(k=>k!==entry&&!Object.hasOwn(assets,k)))throw Error('Use a clean dist directory.');
