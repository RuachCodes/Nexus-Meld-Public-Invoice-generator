(()=>{
'use strict';
const art=$('art'),work=$('work'),tools=$('tools'),pi=Math.PI,deg=pi/180;
const note=t=>$('studioNote').textContent=t;
const clamp=(v,low,high)=>Math.min(high,Math.max(low,v));
const context=c=>c.getContext('2d');
const dims=(w,h,max=4096)=>{if(!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<1||Math.max(w,h)>max||w*h>16800000)throw Error('Choose smaller dimensions.');return make(w,h)};
const tabs=['Cutout','Backdrop','Layout','Crop','Adjust','Effects','3D','Text','Graphics','Draw','Curves','Layers','Canvas','Export','Quick tools'];
let doc,idx=0,tab='Cutout',tool='',undo=[],redo=[],startDoc,drag,points=[],cache=new WeakMap(),tick,selectedFont={},busy=false;
const pref={brush:32,hard:75,pen:10,glow:0,smooth:45,ink:'#df1841',tolerance:38,soft:20,amount:0,ratio:'Free',circle:false,cw:90,ch:90,cx:50,cy:50,bend:70,blur:22};
const get=()=>doc.layers[idx];
const layer=(image,title='Photo')=>({image,title,x:doc.w/2,y:doc.h/2,sx:100,sy:100,angle:0,flipX:1,flipY:1,alpha:100,blend:'source-over',locked:false,visible:true,
 bright:100,contrast:100,sat:100,hue:0,overlay:'#ea1740',tint:0,grain:0,vignette:0,edge:'#120b20',duo:0,low:'#241137',high:'#ffc875',emboss:0,
 shadow:0,shadowColor:'#15121e',inner:0,stroke:0,line:'#ffffff',depth:0,darken:70,rx:0,ry:0,reflection:0,corners:[[0,0],[1,0],[1,1],[0,1]]});
const snapshot=()=>({...doc,layers:doc.layers.map(l=>({...l,corners:l.corners.map(a=>a.slice())})),idx});
function remember(){undo.push(snapshot());if(undo.length>16)undo.shift();redo=[]}
function restore(d){doc=d;idx=d.idx;points=[];tool='';panel();paint()}
function edit(){if(get().locked){note('Unlock this layer in Layers first.');return false}remember();return true}
function add(l){remember();idx=doc.layers.push(l)-1;tool='';points=[];panel();paint()}
function replace(c){const l=get();l.image=c;delete l.graphic;delete l.original;delete l.texture;cache.delete(l)}
function cover(g,img,w,h){
 const s=Math.max(w/img.width,h/img.height);
 g.drawImage(img,(w-img.width*s)/2,(h-img.height*s)/2,img.width*s,img.height*s);
}
function grad(g,w,h,c1,c2,angle=45){
 const u=Math.cos(angle*deg),v=Math.sin(angle*deg),r=(Math.abs(w*u)+Math.abs(h*v))/2;
 const a=g.createLinearGradient(w/2-u*r,h/2-v*r,w/2+u*r,h/2+v*r);
 a.addColorStop(0,c1);a.addColorStop(1,c2);return a;
}
function solid(c,color){
 const b=copy(c),g=context(b);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,b.width,b.height);return b;
}
function effects(l){
 if(cache.has(l))return cache.get(l);
 const w=l.image.width,h=l.image.height,c=make(w,h),g=context(c);
 g.filter='brightness('+l.bright+'%) contrast('+l.contrast+'%) saturate('+l.sat+'%) hue-rotate('+l.hue+'deg)';
 g.drawImage(l.image,0,0);g.filter='none';
 if(l.emboss||l.duo||l.grain){
  const img=g.getImageData(0,0,w,h),d=img.data,old=l.emboss?d.slice():d;
  const rgb=s=>s.slice(1).match(/../g).map(t=>parseInt(t,16)),lo=rgb(l.low),hi=rgb(l.high);
  let seed=45;
  for(let i=0;i<d.length;i+=4){
   const a=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const n=(seed/4294967296-.5)*l.grain;
   for(let j=0;j<3;j++){
    const k=i+j,v=old[k],emb=128+v-old[Math.max(k-4*(w+1),j)];
    const t=v+(emb-v)*l.emboss/100;
    d[k]=t+(lo[j]+(hi[j]-lo[j])*a-t)*l.duo/100+n;
   }
  }g.putImageData(img,0,0);
 }
 g.globalCompositeOperation='source-atop';
 if(l.tint){g.globalAlpha=l.tint/100;g.fillStyle=l.overlay;g.fillRect(0,0,w,h);g.globalAlpha=1}
 if(l.vignette){
  g.save();g.scale(w,h);const v=g.createRadialGradient(.5,.5,.15,.5,.5,.7);v.addColorStop(0,'transparent');v.addColorStop(1,l.edge);g.globalAlpha=l.vignette/100;g.fillStyle=v;g.fillRect(0,0,1,1);g.restore();
 }
 if(l.inner){
  const a=make(w,h),b=context(a);b.fillStyle=l.shadowColor;b.fillRect(0,0,w,h);
  b.globalCompositeOperation='destination-out';b.filter='blur('+l.inner+'px)';b.drawImage(c,l.inner/2,l.inner/2);g.drawImage(a,0,0);
 }
 g.globalCompositeOperation='source-over';
 const result={c,pad:l.stroke};
 if(l.stroke){
  const r=l.stroke,b=make(w+2*r,h+2*r),p=context(b),sil=solid(c,l.line);
  for(let i=0;i<2*pi;i+=.16)p.drawImage(sil,r+r*Math.cos(i),r+r*Math.sin(i));
  p.drawImage(c,r,r);result.c=b;
 }
 if(l.depth){result.side=copy(result.c);const v=context(result.side);v.globalCompositeOperation='source-atop';v.globalAlpha=l.darken/100;v.fillStyle='black';v.fillRect(0,0,result.c.width,result.c.height)}
 cache.set(l,result);return result;
}
// Project each corner, then resample a projective quadrilateral by inverse mapping.
function corners(l){
 const w=l.image.width,h=l.image.height,ax=l.rx*deg,ay=l.ry*deg;
 return l.corners.map(([u,v])=>{
  const x=(u-.5)*w,y=(v-.5)*h,z=y*Math.sin(ax),s=1/(1+(z*Math.cos(ay)-x*Math.sin(ay))/(2*Math.max(w,h)));
  return [(x*Math.cos(ay)+z*Math.sin(ay))*s,y*Math.cos(ax)*s];
 });
}
function warp(l,fx){
 if(!l.rx&&!l.ry&&l.corners.every(([x,y],i)=>x===Number(i===1||i===2)&&y===Number(i>=2)))return {...fx,x:-fx.c.width/2,y:-fx.c.height/2};
 if(fx.warped)return fx.warped;
 const q=corners(l),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),[a,b,c,d]=q;
 const dx=b[0]-c[0],dy=b[1]-c[1],ex=d[0]-c[0],ey=d[1]-c[1],den=dx*ey-ex*dy;
 const j=a[0]-b[0]+c[0]-d[0],k=a[1]-b[1]+c[1]-d[1],u=(j*ey-k*ex)/den,v=(dx*k-dy*j)/den;
 const x=Math.floor(Math.min(...xs))-fx.pad,y=Math.floor(Math.min(...ys))-fx.pad;
 const w=Math.ceil(Math.max(...xs))-x+fx.pad,h=Math.ceil(Math.max(...ys))-y+fx.pad;
 if(!den||w*h>14000000||w<1||h<1)return {...fx,x:-fx.c.width/2,y:-fx.c.height/2};
 const out=make(w,h),p=context(out),data=p.createImageData(w,h),src=context(fx.c).getImageData(0,0,fx.c.width,fx.c.height).data;
 for(let r=0;r<h;r++){
  const Y=r+y+.5,D=b[1]*(1+u)-a[1]-Y*u,E=d[1]*(1+v)-a[1]-Y*v,F=Y-a[1];
  for(let t=0;t<w;t++){
   const X=t+x+.5,A=b[0]*(1+u)-a[0]-X*u,B=d[0]*(1+v)-a[0]-X*v,C=X-a[0],det=A*E-B*D;
   const ix=Math.floor((C*E-B*F)/det*l.image.width+fx.pad),iy=Math.floor((A*F-C*D)/det*l.image.height+fx.pad);
   if(ix>=0&&iy>=0&&ix<fx.c.width&&iy<fx.c.height){
    const from=(iy*fx.c.width+ix)*4,to=(r*w+t)*4;
    for(let z=0;z<4;z++)data.data[to+z]=src[from+z];
   }
  }
 }p.putImageData(data,0,0);
 const res={c:out,x,y};
 if(l.depth){res.side=copy(out);const g=context(res.side);g.globalCompositeOperation='source-atop';g.globalAlpha=l.darken/100;g.fillStyle='black';g.fillRect(0,0,w,h)}
 return fx.warped=res;
}
function transformLayer(g,l){g.translate(l.x,l.y);g.rotate(l.angle*deg);g.scale(l.sx*l.flipX/100,l.sy*l.flipY/100)}
function drawLayer(g,l){
 if(!l.visible)return;
 g.save();transformLayer(g,l);g.globalAlpha=l.alpha/100;g.globalCompositeOperation=l.blend;
 const {c,side,x,y}=warp(l,effects(l));
 if(l.shadow){g.save();g.shadowColor=l.shadowColor;g.shadowBlur=l.shadow;g.shadowOffsetY=l.shadow*.6;g.drawImage(c,x,y);g.restore()}
 if(l.depth&&side)for(let j=l.depth;j>0;j--)g.drawImage(side,x+j*.55,y+j);
 g.drawImage(c,x,y);
 if(l.reflection){
  const b=copy(c),p=context(b);p.globalCompositeOperation='destination-in';p.fillStyle=grad(p,c.width,c.height,'transparent','#000',90);p.fillRect(0,0,c.width,c.height);
  g.globalAlpha*=l.reflection/100;g.scale(1,-1);g.drawImage(b,x,-y-c.height*2-3);
 }
 g.restore();
}
function scene(canvas,ls=doc.layers,background=true){
 const g=context(canvas),{w,h,bg}=doc;g.save();g.scale(canvas.width/w,canvas.height/h);g.clearRect(0,0,w,h);
 if(background){
  if(bg==='Solid'||bg==='Gradient'){g.fillStyle=bg==='Solid'?doc.a:grad(g,w,h,doc.a,doc.b,doc.direction);g.fillRect(0,0,w,h)}
  if((bg==='Gallery'||bg==='Blur')&&doc.back){g.save();if(bg==='Blur'){g.filter='blur('+pref.blur+'px)';g.translate(-pref.blur*2,-pref.blur*2);cover(g,doc.back,w+pref.blur*4,h+pref.blur*4)}else cover(g,doc.back,w,h);g.restore()}
 }
 for(const l of ls)drawLayer(g,l);g.restore();return canvas;
}
function cropRect(){
 const {w,h}=doc;let width=w*pref.cw/100,height=h*pref.ch/100;
 const ratio=pref.circle?1:pref.ratio==='Free'?0:pref.ratio.split(':').map(Number).reduce((x,y)=>x/y);
 if(ratio){width=Math.min(width,h*ratio);height=width/ratio}
 width=Math.max(1,Math.round(width));height=Math.max(1,Math.round(height));
 return [Math.round(clamp(w*pref.cx/100-width/2,0,w-width)),Math.round(clamp(h*pref.cy/100-height/2,0,h-height)),width,height];
}
function path(g,pts,close=false,bend=pref.bend){
 if(!pts.length)return;
 const t=bend/600;
 g.beginPath();g.moveTo(...pts[0]);
 for(let j=0;j<pts.length-1+Number(close);j++){
  const a=pts[j],b=pts[(j+1)%pts.length],c=pts[j-1]||(close?pts.at(-1):a),d=pts[(j+2)%pts.length];
  const z=!close&&j+2===pts.length?b:d;
  g.bezierCurveTo(a[0]+(b[0]-c[0])*t,a[1]+(b[1]-c[1])*t,b[0]-(z[0]-a[0])*t,b[1]-(z[1]-a[1])*t,...b);
 }if(close)g.closePath();
}
function paint(){
 if(!doc)return;
 if(art.width!==doc.w||art.height!==doc.h){art.width=doc.w;art.height=doc.h}
 scene(art);
 const g=context(art),unit=doc.w/Math.max(100,art.getBoundingClientRect().width);
 g.save();g.lineWidth=1.5*unit;g.strokeStyle='#e51a48';g.fillStyle='white';
 if(doc.grid){g.save();g.strokeStyle='#7498c588';g.lineWidth=unit;
  g.beginPath();for(let x=0;x<doc.w;x+=doc.step){g.moveTo(x,0);g.lineTo(x,doc.h)}
  for(let y=0;y<doc.h;y+=doc.step){g.moveTo(0,y);g.lineTo(doc.w,y)}g.stroke();g.restore()}
 if(tab==='Crop'){
  const [x,y,w,h]=cropRect();g.beginPath();g.rect(0,0,doc.w,doc.h);
  if(pref.circle){g.moveTo(x+w,y+h/2);g.arc(x+w/2,y+h/2,w/2,0,2*pi)}else g.rect(x,y,w,h);
  g.fillStyle='#140f2777';g.fill('evenodd');g.stroke();note('Drag the crop · '+w+' × '+h+' px');
 }
 if(tab==='3D'||tab==='Layout'){
  const l=get();g.save();transformLayer(g,l);const q=corners(l);g.beginPath();for(const p of q)g.lineTo(...p);g.closePath();g.stroke();
  if(tab==='3D')for(const p of q){g.beginPath();g.arc(...p,7*unit*100/l.sx,0,2*pi);g.fill();g.stroke()}g.restore();
 }
 if(tab==='Curves'&&points.length){
  path(g,points);g.stroke();for(const p of points){g.beginPath();g.arc(...p,5*unit,0,2*pi);g.fill();g.stroke()}
 }
 g.restore();$('undo').disabled=!undo.length;$('redo').disabled=!redo.length;$('save').disabled=busy;
}
function schedule(){cancelAnimationFrame(tick);tick=requestAnimationFrame(paint)}
// Local background segmentation. Neither image pixels nor masks leave this page.
let net;
async function removeBackground(){
 if(!edit())return;
 const l=get(),source=l.original||l.image;
 busy=true;work.inert=true;tools.inert=true;note('Finding the subject… First use loads the cutout model.');
 try{
  if(!window.ort)await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='/ort.wasm.min.js';s.onload=ok;s.onerror=fail;document.head.append(s)});
  ort.env.wasm.wasmPaths=location.origin+'/';ort.env.wasm.numThreads=1;
  net ||=await ort.InferenceSession.create('/u2netp.onnx',{executionProviders:['wasm']});
  const size=320,n=size*size,c=make(size,size),g=context(c);g.drawImage(source,0,0,size,size);
  const data=g.getImageData(0,0,size,size),pixels=data.data,input=new Float32Array(3*n);
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)input[n*j+i]=(pixels[i*4+j]/255-[.485,.456,.406][j])/[.229,.224,.225][j];
  const scores=(await net.run({[net.inputNames[0]]:new ort.Tensor('float32',input,[1,3,size,size])}))[net.outputNames[0]].data;
  let min=Infinity,max=-Infinity;for(const v of scores){min=Math.min(min,v);max=Math.max(max,v)}
  if(max-min<.02)throw Error();
  for(let i=0;i<n;i++)pixels[i*4+3]=255*clamp(((scores[i]-min)/(max-min)-.07)/.86,0,1);
  g.putImageData(data,0,0);
  if(l!==get())return;
  const out=copy(source),p=context(out);p.globalCompositeOperation='destination-in';p.imageSmoothingQuality='high';p.drawImage(c,0,0,out.width,out.height);
  l.original=source;l.image=out;cache.delete(l);note('Cutout ready. Refine with Erase or Restore, then choose a backdrop.');
 }catch{note('Automatic cutout unavailable. Try Erase colour or the manual brush.')}
 finally{busy=false;work.inert=false;tools.inert=false;paint()}
}
function key(l){
 const c=copy(l.original),g=context(c),img=g.getImageData(0,0,c.width,c.height),d=img.data;
 const [r,b,z]=l.key;
 for(let i=0;i<d.length;i+=4){
  const distance=Math.sqrt((d[i]-r)**2+(d[i+1]-b)**2+(d[i+2]-z)**2);
  d[i+3]*=clamp((distance-pref.tolerance)/Math.max(1,pref.soft),0,1);
 }g.putImageData(img,0,0);l.image=c;cache.delete(l);schedule();
}
function graphic(l){
 const c=l.image=make(l.image.width,l.image.height),g=context(c),w=c.width,h=c.height;
 g.fillStyle=l.fill;
 if(l.graphic==='Text'){
  const size=l.fontSize,text=Array.from(l.words),a=l.arc*deg;
  g.font='700 '+size+'px "'+l.font+'"';g.textBaseline='middle';g.textAlign='center';
  const span=g.measureText(l.words).width;
  if(l.box){const width=Math.min(w,span+2*l.pad),height=Math.min(h,(a?h:size*1.2)+2*l.pad);g.fillStyle=l.boxColor;g.beginPath();g.roundRect((w-width)/2,(h-height)/2,width,height,l.radius);g.fill();g.fillStyle=l.fill}
  if(!a)g.fillText(l.words,w/2,h/2,Math.max(1,w-2*l.pad));
  else{
   const radius=Math.max(1,Math.min((Math.min(w,h)-size)/2,span/Math.abs(a)));
   text.forEach((t,i)=>{
    const angle=a*((i+.5)/text.length-.5);g.save();g.translate(w/2+Math.sin(angle)*radius*Math.sign(a),h/2+((1+Math.cos(a/2))/2-Math.cos(angle))*radius*Math.sign(a));
    g.rotate(angle);g.fillText(t,0,0);g.restore();
   });
  }
 }else if(l.graphic==='Curve'){
  path(g,l.points,l.closed,l.bend);g.strokeStyle=l.fill;g.lineWidth=l.weight;g.lineCap='round';if(l.closed)g.fill();else g.stroke();
 }else{
  g.save();g.scale(w/100,h/100);g.beginPath();
  const shapes={Arrow:[[0,35],[60,35],[60,10],[100,50],[60,90],[60,65],[0,65]],
   Banner:[[0,18],[100,18],[86,50],[100,82],[0,82],[14,50]],Triangle:[[50,0],[100,100],[0,100]],
   Star:Array.from({length:10},(_,i)=>[50+Math.sin(i*pi/5)*(i%2?22:50),50-Math.cos(i*pi/5)*(i%2?22:50)])};
  if(Object.hasOwn(shapes,l.graphic)){for(const p of shapes[l.graphic])g.lineTo(...p);g.closePath()}
  else if(l.graphic==='Circle')g.arc(50,50,50,0,2*pi);
  else if(l.graphic==='Bubble'){g.roundRect(1,6,98,69,13);g.moveTo(20,70);g.lineTo(14,96);g.lineTo(48,70)}
  else if(l.graphic==='Heart'){g.moveTo(50,95);g.bezierCurveTo(-60,20,40,-15,50,25);g.bezierCurveTo(60,-15,160,20,50,95)}
  else g.rect(0,0,100,100);
  g.restore();
  if(l.graphic==='Fade')g.fillStyle=grad(g,w,h,l.fill,l.fill+'00',l.direction);
  g.fill();
 }
 if(l.texture){g.globalCompositeOperation='source-in';cover(g,l.texture,w,h)}
 cache.delete(l);
}
function insert(kind,words){
 const size=Math.max(64,Math.round(Math.min(doc.w,doc.h)*.55)),text=kind==='Text';
 const l=layer(make(text?Math.max(64,doc.w):size,text?Math.max(64,doc.w):size),kind);
 Object.assign(l,{graphic:kind,fill:pref.ink,direction:90,words:words||'Your text',font:'Arial',fontSize:Math.max(10,Math.round(size*(words ? .8 : .22))),arc:0,box:false,boxColor:'#ffffff',pad:10,radius:12});
 graphic(l);add(l);
}
async function imageFile(f){
 if(!f||f.size>20971520||!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error();
 const im=await createImageBitmap(f),s=Math.min(1,2400/Math.max(im.width,im.height)),c=make(Math.max(1,Math.round(im.width*s)),Math.max(1,Math.round(im.height*s)));
 context(c).drawImage(im,0,0,c.width,c.height);im.close();return c;
}
function readData(f){return new Promise((resolve,reject)=>{const a=new FileReader();a.onload=()=>resolve(a.result);a.onerror=reject;a.readAsDataURL(f)})}
async function fontFile(data,id){
 if(typeof data!=='string'||!/^data:[^,]*;base64,/.test(data)||!/^Imported [0-9]+$/.test(id))throw Error();
 const bin=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0));
 const font=await new FontFace(id,bin.buffer).load();document.fonts.add(font);selectedFont[id]=data;
}
function download(blob,name){
 if(!blob)return note('Export failed. Try a smaller canvas.');
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='NexusMeld.'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let quality='Default',outW,outH;
async function save(project=false){
 if(busy)return;
 busy=true;$('save').disabled=true;
 try{
  let blob,ext='plp';
  if(project){
   const json=JSON.stringify({version:'NexusMeld/1',doc,fonts:selectedFont,blur:pref.blur},(k,v)=>v instanceof HTMLCanvasElement?v.toDataURL():v);
   blob=new Blob([json],{type:'application/octet-stream'});
  }else{
   const jpeg=$('format').value==='JPEG';ext=jpeg?'jpg':'png';
   const factor=quality==='Default'?1:({High:2048,'Very high':3072,Ultra:4096}[quality]/Math.max(doc.w,doc.h));
   const c=scene(quality==='Custom'?dims(outW,outH,8192):dims(Math.max(1,Math.round(doc.w*factor)),Math.max(1,Math.round(doc.h*factor))));
   if(jpeg){const g=context(c);g.globalCompositeOperation='destination-over';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}
   blob=await new Promise(resolve=>c.toBlob(resolve,jpeg?'image/jpeg':'image/png',.96));
  }
  if(!blob)throw Error();
  if(await window.nmExport(()=>download(blob,ext)))note('Your '+ext.toUpperCase()+' file is ready.');
 }catch{note('Cannot export. Use whole pixels, up to 16 megapixels.')}
 finally{busy=false;$('save').disabled=false}
}
async function loadProject(file){
 if(!file||file.size>100*1024*1024||busy)return;
 try{
  const {version,doc:d,fonts,blur}=JSON.parse(await file.text());
  if(version!=='NexusMeld/1'||!Array.isArray(d.layers)||!d.layers.length||d.layers.length>100)throw Error();
  if(doc&&!confirm('Replace your current project?'))return;
  dims(d.w,d.h);d.step=clamp(Number(d.step)||40,5,500);
  let total=0;
  async function decode(src){
   if(typeof src!=='string'||!src.startsWith('data:image/png;base64,'))throw Error();
   const img=new Image();img.src=src;await img.decode();total+=img.width*img.height;if(total>85000000)throw Error();
   const c=dims(img.width,img.height);context(c).drawImage(img,0,0);return c;
  }
  if(d.back)d.back=await decode(d.back);
  for(const l of d.layers){
   for(const k of ['image','original','texture'])if(l[k])l[k]=await decode(l[k]);
   if(!l.image||!Array.isArray(l.corners)||l.corners.length!==4)throw Error();
   l.depth=clamp(Number(l.depth)||0,0,60);l.stroke=clamp(Number(l.stroke)||0,0,80);
   for(const k of ['x','y','sx','sy','angle','rx','ry','alpha'])if(!Number.isFinite(l[k]))throw Error();
   if(!/^#[a-f0-9]{6}$/i.test(l.low)||!/^#[a-f0-9]{6}$/i.test(l.high))throw Error();
  }
  selectedFont={};for(const [name,data] of Object.entries(fonts||{}))await fontFile(data,name);
  pref.blur=clamp(Number(blur)||0,0,80);
  launch(d);note('Project opened. Select a layer to edit it.');
 }catch{say('Open a NexusMeld .plp project saved with this editor.')}
}
$('loadPLP').onchange=e=>{loadProject(e.target.files[0]);e.target.value=''};
function launch(d){
 doc=d;idx=d.layers.length-1;undo=[];redo=[];startDoc=snapshot();quality='Default';outW=d.w;outH=d.h;
 $('empty').hidden=true;$('restore').disabled=false;
 enter('Cutout');
}
window.launchStudio=c=>{
 selectedFont={};doc={w:c.width,h:c.height,grid:false,step:Math.max(10,Math.round(c.width/12)),bg:'Transparent',a:'#fcf1e5',b:'#df1841',direction:90,layers:[]};
 doc.layers.push(layer(c));launch(doc);
};
$('blank').onclick=()=>{window.launchStudio(make(1080,1080));enter('Canvas')};
const old={};for(const id of ['undo','redo','restore','save'])old[id]=$(id).onclick;
function enter(name){
 tab=name;tool='';points=[];drag=null;
 const quick=tab==='Quick tools';
 if(quick&&get().locked){tab='Layers';note('Unlock the layer first.');return panel()}
 $('quick').hidden=view.hidden=!quick;tools.hidden=work.hidden=art.hidden=quick;
 $('backStudio').hidden=false;$('zoom').value=100;art.style.cssText='';
 if(quick){
  for(const id in old)$(id).onclick=old[id];
  original=base=get().image;past=[];future=[];select('Face swap',true);note('Edit the selected layer. Apply changes before returning.');return;
 }
 $('undo').onclick=()=>{if(!busy&&undo.length){redo.push(snapshot());restore(undo.pop())}};
 $('redo').onclick=()=>{if(!busy&&redo.length){undo.push(snapshot());restore(redo.pop())}};
 $('restore').onclick=()=>{if(!busy&&confirm('Reset to the original project?')){remember();restore({...startDoc,layers:startDoc.layers.map(l=>({...l}))})}};
 $('save').onclick=()=>save();note('');panel();paint();
}
$('backStudio').onclick=()=>{if(dirty)return say('Apply or cancel the preview first.');if(base!==get().image){remember();replace(base)}enter('Layers')};
$('zoom').oninput=()=>{
 const c=art.hidden?view:art;c.style.cssText='';
 const w=c.getBoundingClientRect().width*val('zoom')/100;
 if(val('zoom')>100)c.style.cssText='width:'+w+'px;max-width:none;max-height:none;height:auto';
};
function node(tag,txt,parent=work,cls=''){
 const e=document.createElement(tag);e.textContent=txt;e.className=cls;parent.append(e);return e;
}
const row=()=>node('div','',work,'actions');
const info=t=>node('p',t);
function btn(t,cb,parent=work,cls=''){
 const b=node('button',t,parent,cls);
 b.onclick=()=>{if(!busy)try{cb()}catch{note('Unable to apply. Check the dimensions or unlock your layer.')}};return b;
}
function file(t,cb,accept='image/png,image/jpeg,image/webp'){
 const label=node('label',t,work,'file'),input=node('input','',label);input.type='file';input.accept=accept;
 input.onchange=async()=>{if(!input.files[0])return;try{await cb(input.files[0]);panel();paint()}catch{note('Unable to read that file. Choose a supported image or font.')}};
}
function control(obj,k,title,kind,min,max,cb,parent=work){
 const label=node('label',title,parent),slider=kind==='range',output=slider?node('output',obj[k],label):null;
 const e=node(Array.isArray(kind)?'select':'input','',label);e.dataset.key=k;
 if(Array.isArray(kind)){for(const option of kind)e.add(new Option(option,option))}
 else e.type=kind;
 if(kind==='checkbox')e.checked=obj[k];else e.value=obj[k];
 if(min!==undefined){e.min=min;e.max=max}
 if(kind==='text')e.maxLength=160;
 let started=false;
 e.oninput=()=>{
  if(e.type==='number'&&(!e.value||!e.validity.valid))return;
  if(!started&&obj!==pref){remember();started=true}
  obj[k]=e.type==='checkbox'?e.checked:slider||e.type==='number'?Number(e.value):e.value;
  if(output)output.value=obj[k];if(obj===get())cache.delete(obj);if(cb)cb();schedule();
 };
 e.onchange=()=>{started=false};
 return e;
}
function panel(){
 const l=get(),w=doc.w,h=doc.h;
 tools.replaceChildren();work.replaceChildren();
 for(const name of tabs)btn(name,()=>enter(name),tools,name===tab?'active':'');
 const active=tools.querySelector('.active');if(active)tools.scrollLeft=active.offsetLeft-tools.offsetLeft-10;
 if(l.locked&&!['Layers','Canvas','Export','Backdrop'].includes(tab)){info('This layer is locked.');btn('Unlock layer',()=>{remember();l.locked=false;panel()});return}
 const range=(k,t,a=0,b=100,o=l,cb)=>control(o,k,t,'range',a,b,cb);
 const colour=(k,t,o=l,cb)=>control(o,k,t,'color',undefined,undefined,cb);
 const check=(k,t,o=l,cb)=>control(o,k,t,'checkbox',undefined,undefined,cb);
 const pick=(k,t,a,o=l,cb)=>control(o,k,t,a,undefined,undefined,cb);
 const num=(k,t,a,b,o=l,cb)=>control(o,k,t,'number',a,b,cb);
 const set=(changes)=>{if(edit()){Object.assign(l,changes);cache.delete(l);panel();paint()}};
 const mode=(t,k,parent)=>btn(t,()=>{tool=k;panel();paint()},parent,tool===k?'active':'');
 const upload=()=>file('+ Add photo layer',async f=>{
  const img=await imageFile(f),a=layer(img);a.sx=a.sy=Math.max(1,Math.round(Math.min(w/img.width,h/img.height)*80));add(a);
 });
 const texture=()=>{file('Fill with photo',async f=>{const c=await imageFile(f);if(edit()){l.texture=c;graphic(l)}});if(l.texture)btn('Clear texture',()=>{if(edit()){delete l.texture;graphic(l);panel();paint()}})};
 const regenerate=()=>graphic(l);
 const pen=()=>{colour('ink','Colour',pref);mode('Sample colour','sample');range('pen','Width · px',1,140,pref)};
 switch(tab){
 case 'Cutout':{
  btn('Remove background',removeBackground,work,'primary');
  info('Find the main subject automatically, then refine the edges. Use PNG to keep transparency.');
  const r=row();mode('Erase','erase',r);mode('Restore','restore',r);mode('Erase colour','key',r);
  if(tool==='key'){
   info('Tap the colour you want removed across this layer.');
   const update=()=>{if(l.key&&l.original)key(l)};
   range('tolerance','Tolerance',0,280,pref,update);range('soft','Smooth edges',0,150,pref,update);
  }else{
   range('brush','Brush size · px',1,320,pref);range('hard','Hardness',0,100,pref);
  }
  btn('Choose a background →',()=>enter('Backdrop'));
  btn('Face swap & retouch',()=>enter('Quick tools'));break;
 }
 case 'Backdrop':{
  const r=row();
  for(const type of ['Transparent','Solid','Gradient','Blur'])btn(type,()=>{
   remember();doc.bg=type;if(type==='Blur')doc.back=l.original||l.image;panel();paint();
  },r,doc.bg===type?'active':'');
  if(doc.bg==='Solid'||doc.bg==='Gradient'){
   colour('a','Colour',doc);mode('Pick from image','sample');
   if(doc.bg==='Gradient'){colour('b','Second colour',doc);range('direction','Angle',0,360,doc)}
   const colors=row();for(const c of ['#ffffff','#ed2041','#151a30','#e6d2b6','#66b8de','#86b589']){const b=btn('',()=>{remember();doc.a=c;panel();paint()},colors);b.style.background=c;b.style.width='34px';b.style.height='34px';b.setAttribute('aria-label',c)}
  }
  if(doc.bg==='Blur'){info('A blurred copy sits behind the cutout. Remove the foreground background first.');range('blur','Blur strength',1,80,pref)}
  file('Use a gallery photo',async f=>{const c=await imageFile(f);remember();doc.bg='Gallery';doc.back=c});break;
 }
 case 'Layout':{
  info('Drag the selected layer or move it one pixel at a time.');
  const r=row();for(const [t,x,y] of [['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]])btn(t,()=>set({x:l.x+x,y:l.y+y}),r);
  btn('Centre',()=>set({x:w/2,y:h/2}),r);
  const r2=row();btn('Centre X',()=>set({x:w/2}),r2);btn('Centre Y',()=>set({y:h/2}),r2);
  range('sx','Width %',1,500);range('sy','Height %',1,500);
  range('angle','Rotation °',-180,180);num('angle','Exact angle °',-360,360,l,()=>{work.querySelector('[data-key=angle]').value=l.angle;work.querySelector('[data-key=angle]').previousSibling.value=l.angle});
  const r3=row();btn('Flip horizontal',()=>set({flipX:-l.flipX}),r3);btn('Flip vertical',()=>set({flipY:-l.flipY}),r3);
  check('grid',' Snap to grid',doc);range('step','Grid spacing',5,500,doc);break;
 }
 case 'Crop':{
  info('Drag on the canvas to position the crop. Applying crops the whole composition into one layer.');
  check('circle',' Circle crop',pref,panel);
  if(!pref.circle)pick('ratio','Aspect ratio',['Free','1:1','16:9','4:3','3:2','9:16','3:4','4:5'],pref,panel);
  range('cw','Width %',1,100,pref);
  if(!pref.circle&&pref.ratio==='Free')range('ch','Height %',1,100,pref);
  btn('Apply crop',()=>{
   if(doc.layers.some(v=>v.locked))return note('Unlock layers before cropping.');
   const [x,y,cw,ch]=cropRect(),c=make(cw,ch),g=context(c);
   if(pref.circle){g.beginPath();g.arc(cw/2,ch/2,cw/2,0,2*pi);g.clip()}
   g.drawImage(scene(make(w,h)),-x,-y);remember();doc.w=cw;doc.h=ch;doc.bg='Transparent';doc.back=null;doc.layers=[layer(c)];idx=0;enter('Layout');
  },work,'primary');break;
 }
 case 'Adjust':
  range('bright','Brightness',0,220);range('contrast','Contrast',0,240);range('sat','Saturation',0,260);range('hue','Hue °',-180,180);
  colour('overlay','Colour filter');mode('Sample filter colour','sample');range('tint','Filter strength');
  range('vignette','Vignette');colour('edge','Vignette colour');range('grain','Film grain');
  range('duo','Duotone');colour('low','Shadows');colour('high','Highlights');break;
 case 'Effects':
  range('alpha','Opacity');range('shadow','Drop shadow',0,90);colour('shadowColor','Shadow colour');range('inner','Inner shadow',0,70);
  range('stroke','Stroke width',0,64);colour('line','Outline');range('emboss','Emboss');range('reflection','Reflection');break;
 case '3D':
  info('Drag each corner separately to fit a screen or frame. Shrink the layer in Layout to leave room around it.');
  range('rx','Tilt X',-80,80);range('ry','Tilt Y',-80,80);
  range('depth','Extrusion depth',0,60);range('darken','Side darkening');range('reflection','Reflection');
  btn('Reset perspective',()=>set({rx:0,ry:0,corners:[[0,0],[1,0],[1,1],[0,1]]}));break;
 case 'Text':
  btn('+ Add text',()=>insert('Text'),work,'primary');
  if(l.graphic==='Text'){
   control(l,'words','Text','text',undefined,undefined,regenerate);
   pick('font','Typeface',['Arial','Georgia','Courier New','Impact','Trebuchet MS','Verdana','Times New Roman',...Object.keys(selectedFont)],l,regenerate);
   file('Import TTF or OTF',async f=>{if(f.size>10000000)throw Error();const id='Imported '+(Object.keys(selectedFont).length+1);await fontFile(await readData(f),id);remember();l.font=id;graphic(l)},'.ttf,.otf');
   range('fontSize','Font size',1,Math.max(100,l.image.width),l,regenerate);range('arc','Curve ° · 360 for circle',-360,360,l,regenerate);
   colour('fill','Text colour',l,regenerate);mode('Eyedropper','sample');check('box',' Text box',l,()=>{regenerate();panel()});
   if(l.box){colour('boxColor','Box colour',l,regenerate);range('pad','Padding',0,120,l,regenerate);range('radius','Radius',0,150,l,regenerate)}
   texture();
  }break;
 case 'Graphics':{
  const r=row();for(const t of ['Rectangle','Circle','Triangle','Arrow','Star','Bubble','Banner','Heart','Fade'])btn(t,()=>insert(t),r);
  node('h3','Stickers');const stickers=row();for(const t of ['⭐','🎉','🔥','😎','🌸','✨','💖','🎧','👍','🌈','👑','💎'])btn(t,()=>insert('Text',t),stickers);
  if(l.graphic){colour('fill','Fill',l,regenerate);mode('Eyedropper','sample');if(l.graphic==='Fade')range('direction','Fade angle',0,360,l,regenerate);texture()}break;
 }
 case 'Draw':
  if(!tool)tool='draw';
  info('Each stroke is added on a separate transparent layer. Merge strokes in Layers.');
  mode('Pen','draw');pen();range('smooth','Smoothing',0,95,pref);range('glow','Neon glow',0,60,pref);break;
 case 'Curves':{
  info('Tap to add points. Drag a point to move it. The curve can become a new layer or trim the selected layer.');
  mode('Place points','path');range('bend','Bézier curvature',0,150,pref);pen();
  const r=row();btn('Undo point',()=>{points.pop();paint()},r);btn('Clear',()=>{points=[];paint()},r);
  for(const action of ['Stroke curve','Fill curve','Keep inside','Keep outside'])btn(action,()=>{
   if(points.length<(action==='Stroke curve'?2:3))return note('Add more points on the preview.');
   if(action.includes('curve')){
    const v=layer(make(w,h),'Curve');Object.assign(v,{graphic:'Curve',points:points.map(a=>a.slice()),bend:pref.bend,closed:action==='Fill curve',fill:pref.ink,weight:pref.pen});graphic(v);add(v);
   }else if(edit()){
    const c=scene(make(w,h),[l],false),g=context(c);g.globalCompositeOperation=action==='Keep inside'?'destination-in':'destination-out';path(g,points,true);g.fill();doc.layers[idx]=layer(c,'Masked photo');points=[];panel();paint();
   }
  });break;
 }
 case 'Layers':{
  upload();
  doc.layers.forEach((v,i)=>{const j=doc.layers.length-i-1,s=doc.layers[j];btn((j+1)+' · '+(s.locked?'🔒 ':'')+(s.visible?'':'Hidden · ')+(s.words||s.title),()=>{idx=j;panel();paint()},work,'layer '+(j===idx?'active':''))});
  const r=row();btn(l.locked?'Unlock':'Lock',()=>{remember();l.locked=!l.locked;panel()},r);
  if(l.locked)break;
  btn(l.visible?'Hide':'Show',()=>set({visible:!l.visible}),r);
  btn('Duplicate',()=>add({...l,corners:l.corners.map(p=>p.slice())}),r);
  const r2=row();for(const [t,by] of [['Forward',1],['Back',-1]])btn(t,()=>{
   const other=doc.layers[idx+by];if(!other||other.locked)return;remember();doc.layers[idx]=other;idx+=by;doc.layers[idx]=l;panel();paint();
  },r2);
  btn('Merge down',()=>{
   if(!idx||doc.layers[idx-1].locked)return note('Select an unlocked layer above another unlocked layer.');
   remember();const c=scene(make(w,h),[doc.layers[idx-1],l],false);doc.layers.splice(--idx,2,layer(c,'Merged'));panel();paint();
  },r2);
  btn('Delete',()=>{if(doc.layers.length>1&&edit()){doc.layers.splice(idx,1);idx=Math.max(0,idx-1);panel();paint()}},r2);
  pick('blend','Blend',['source-over','multiply','screen','overlay','darken','lighten','difference','soft-light','color','luminosity']);
  range('alpha','Opacity');btn('Position & resize',()=>enter('Layout'));break;
 }
 case 'Canvas':{
  const W=num('w','Canvas width',1,4096,{w}),H=num('h','Canvas height',1,4096,{h});
  function size(x,y){
   dims(x,y);remember();for(const a of doc.layers){if(!a.locked){a.x+=(x-w)/2;a.y+=(y-h)/2}}doc.w=x;doc.h=y;panel();paint();
  }
  btn('Apply size',()=>size(+W.value,+H.value));
  for(const [t,x,y] of [['YouTube thumbnail',1280,720],['Facebook cover',820,312],['Square',1080,1080],['Story',1080,1920],['Portrait',1080,1350]])btn(t+' · '+x+' × '+y,()=>size(x,y));
  check('grid',' Snap to grid',doc);range('step','Grid spacing',5,500,doc);break;
 }
 case 'Export':{
  const o={quality,outW,outH};
  pick('quality','Resolution',['Default','High','Very high','Ultra','Custom'],o,()=>{quality=o.quality;panel()});
  if(quality==='Custom'){num('outW','Width',1,8192,o,()=>outW=o.outW);num('outH','Height',1,8192,o,()=>outH=o.outH)}
  info('Default · '+w+' × '+h+' px. High, Very high and Ultra use a longest edge of 2048, 3072 or 4096 pixels. PNG preserves transparency. JPEG fills it with white.');
  btn('Download image',()=>save(),work,'primary');btn('Save project · .plp',()=>save(true));
  info('Each download counts as one export. NexusMeld projects reopen here with editable layers. They use a NexusMeld-specific file format.');break;
 }
 }
}
function local(p,l){
 const dx=p.x-l.x,dy=p.y-l.y,a=l.angle*deg;
 return [(dx*Math.cos(a)+dy*Math.sin(a))*100/l.sx*l.flipX+l.image.width/2,(-dx*Math.sin(a)+dy*Math.cos(a))*100/l.sy*l.flipY+l.image.height/2];
}
function sample(p){
 const rgb=context(scene(make(doc.w,doc.h))).getImageData(p.x,p.y,1,1).data;
 const color='#'+Array.from(rgb.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('');
 const l=get();remember();
 if(tab==='Backdrop')doc.a=color;
 else if(tab==='Adjust'){l.overlay=color;cache.delete(l)}
 else if(['Text','Graphics'].includes(tab)&&l.graphic){l.fill=color;graphic(l)}
 else pref.ink=color;
 tool=tab==='Draw'?'draw':'';note('Sampled '+color);panel();paint();
}
function stamp(l,x,y){
 const c=l.image,g=context(c),r=pref.brush/2;
 g.save();g.globalCompositeOperation='destination-out';
 const fade=g.createRadialGradient(x,y,r*Math.min(.999,pref.hard/100),x,y,r);fade.addColorStop(0,'black');fade.addColorStop(1,'transparent');
 g.fillStyle=fade;g.fillRect(x-r,y-r,r*2,r*2);
 if(tool==='restore'){
  const b=make(Math.ceil(r*2)+2,Math.ceil(r*2)+2),p=context(b);
  p.translate(r-x,r-y);p.drawImage(l.original,0,0);p.globalCompositeOperation='destination-in';p.fillStyle=fade;p.fillRect(x-r,y-r,b.width,b.height);
  g.globalCompositeOperation='source-over';g.drawImage(b,x-r,y-r);
 }
 g.restore();cache.delete(l);
}
bind(art,(p,start)=>{
 if(busy||(!drag&&!start))return;
 let l=get();
 if(start){
  drag=null;
  if(tool==='sample')return sample(p);
  if(l.locked)return note('Unlock the layer first.');
  drag={p,x:l.x,y:l.y};
  if(tab==='Curves'){
   const r=doc.w/art.getBoundingClientRect().width*13;
   drag.which=points.findIndex(([x,y])=>Math.hypot(x-p.x,y-p.y)<r);
   if(drag.which<0)drag.which=points.push([p.x,p.y])-1;
  }else if(tab!=='Crop'){
   remember();
   if(tab==='3D'){
    const [x,y]=local(p,l),q=corners(l),ds=q.map(([u,v])=>Math.hypot(u+l.image.width/2-x,v+l.image.height/2-y));
    drag.which=ds.indexOf(Math.min(...ds));
   }
   if(tab==='Draw'){
    l=layer(make(doc.w,doc.h),'Drawing');idx=doc.layers.push(l)-1;
    const g=context(l.image);g.lineWidth=pref.pen;g.lineCap=g.lineJoin='round';g.shadowBlur=pref.glow;g.shadowColor=g.strokeStyle=pref.ink;
   }
   if(tab==='Cutout'&&tool){
    const [x,y]=local(p,l);l.original ||=l.image;
    if(tool==='key'){
     if(x>=0&&y>=0&&x<l.image.width&&y<l.image.height){l.key=Array.from(context(l.original).getImageData(x,y,1,1).data);key(l)}
     drag=null;return;
    }
    l.image=copy(l.image);delete l.key;
   }
  }
 }
 if(tab==='Crop'){pref.cx=p.x*100/doc.w;pref.cy=p.y*100/doc.h}
 else if(tab==='Curves')points[drag.which]=[p.x,p.y];
 else if(tab==='3D'){
  const [x,y]=local(p,l);
  const trial=l.corners.slice();trial[drag.which]=[clamp(x/l.image.width,-.5,1.5),clamp(y/l.image.height,-.5,1.5)];
  if(trial.every(([a,b],i)=>{const [c,d]=trial[(i+1)%4],[e,f]=trial[(i+2)%4];return (c-a)*(f-b)-(d-b)*(e-a)>.002})){l.corners=trial;cache.delete(l)}
 }else if(tab==='Cutout'&&tool){
  const [x,y]=local(p,l),[a,b]=local(drag.p,l),n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/Math.max(1,pref.brush/5)));
  for(let i=1;i<=n;i++)stamp(l,a+(x-a)*i/n,b+(y-b)*i/n);drag.p=p;
 }else if(tab==='Draw'){
  const g=context(l.image),s=pref.smooth/110,x=p.x*(1-s)+drag.p.x*s,y=p.y*(1-s)+drag.p.y*s;
  g.beginPath();g.moveTo(drag.p.x,drag.p.y);g.lineTo(x+.01,y);g.stroke();drag.p={x,y};cache.delete(l);
 }else if(!start){
  const snap=x=>doc.grid?Math.round(x/doc.step)*doc.step:x;
  l.x=snap(drag.x+p.x-drag.p.x);l.y=snap(drag.y+p.y-drag.p.y);
 }
 schedule();
});
art.onpointerup=art.onpointercancel=()=>{drag=null};
})();
