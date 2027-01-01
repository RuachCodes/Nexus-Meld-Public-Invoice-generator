if(page==='id'){
 document.title='Edit ID | NexusMeld Tool';
 const root=el('intro');
 root.innerHTML=`<style>
 #badge{--edge:#95869940;--hot:var(--accentNM);padding-bottom:80px}
 #badge section{min-width:0}
 #badge .strip button,#badge .go{width:auto} #badge .strip{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
 #badge button,#badge select,#badge input{padding:9px 11px;min-width:0;max-width:100%;font-size:13px;border-radius:11px;margin:0;border:1px solid var(--edge);background:var(--fill);color:inherit;font-weight:600}
 #badge select option{background:var(--bg)}
 #badge button:hover,#badge [aria-pressed=true]{border-color:var(--hot);color:var(--hot)}
 #badge .go{background:linear-gradient(125deg,#ed2049,#a30939);color:white;border:0;box-shadow:0 6px 18px #cb0b352b;padding:12px 18px}
 #badge #dropId{margin-top:22px;display:grid;text-align:center;justify-items:center;padding:48px 14px;gap:10px;background:linear-gradient(145deg,#fa0c3810,transparent 50%),var(--glassNM);outline:1px dashed #af677452;outline-offset:-10px}
 #dropId h2{font-size:22px;letter-spacing:-.8px;margin:0}
 #dropId svg{width:112px;margin:10px 0;filter:drop-shadow(0 10px 10px #7f093331)}
 #badge .desk{display:grid;grid-template-columns:minmax(0,1fr) 292px;gap:14px;margin-top:12px;align-items:start}
 #badge .sheet{padding:12px}
 #badge #board{overflow:auto;max-height:55vh;border-radius:12px;margin:12px 0;padding:9px;background:radial-gradient(#95859955 1px,transparent 1px) 0 0/13px 13px,#8675860d}
 #badge canvas{width:100%;display:block;touch-action:none;cursor:crosshair;box-shadow:0 4px 14px #211c311a}
 #badge .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 #badge label{display:grid;min-width:0;gap:3px;font-size:12px}
 #badge label>*{width:100%}
 #badge input[type=color]{height:39px;padding:4px}
 #badge input[type=range]{padding:0;accent-color:var(--hot)}
 #badge #inspector{display:grid;gap:10px;margin-top:10px}
 #badge #tray{max-height:72vh;overflow:auto;padding:15px}
 #badge #layersId{max-height:160px;overflow:auto;display:grid;gap:4px;margin:9px 0}
 #badge #layersId button{text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #badge #report{color:var(--hot);margin-top:8px}
 #badge h2{margin-bottom:3px}
 @media(max-width:760px){#badge .desk{grid-template-columns:100%}#badge #board{max-height:39vh}#badge #tray{max-height:54vh}#badge .strip{gap:5px}#badge button{padding:8px}}
 </style>
 <div id="badge"><div class="strip"><h1 style="margin-right:auto">Edit <em>ID</em></h1><button id="changeId" hidden>New image</button></div>
 <p>For team badges, event passes and artwork you have permission to edit.</p>
 <input hidden type="file" id="sourceId" accept="image/png,image/jpeg,image/webp">
 <input hidden type="file" id="swapId" accept="image/png,image/jpeg,image/webp">
 <input hidden type="file" id="fontId" accept=".ttf,.otf,.woff,.woff2">
 <section id="dropId"><svg viewBox="0 0 120 86" fill="none"><rect x="6" y="19" width="96" height="60" rx="11" transform="rotate(-10 6 19)" fill="#941335"/><rect x="15" y="14" width="98" height="64" rx="11" fill="#ee2149" stroke="#ffffffaa"/><circle cx="40" cy="38" r="9" fill="#fff"/><path d="M25 61q15-26 30 0" fill="white"/><path d="M65 34h34M65 44h24M65 54h16" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>
 <h2>Start with a picture</h2><p>Drop a design here to detect editable text automatically.</p>
 <button class="go" id="pickId">↑ Upload image</button><small>PNG, JPG or WebP · Processed on this device</small></section>
 <div id="report" role="status"></div>
 <div id="workId" hidden class="desk"><section class="sheet">
 <div class="strip"><button id="selectId">Move</button><button id="textId">＋ Text</button><button id="fixId">Mark text</button><button id="replaceId">Replace photo</button><button id="coverId">Cover</button></div>
 <p id="hintId" style="margin:9px 0"></p>
 <div id="board"><canvas id="designId" aria-label="Editable design"></canvas></div>
 <div class="strip"><button id="undoId">↶ Undo</button><button id="redoId">↷ Redo</button><button id="compareId">Original</button><select aria-label="Zoom" id="zoomId"><option value="100">Fit</option><option>150</option><option>200</option><option>300</option></select><button id="scanId">Rescan</button></div>
 <hr style="border:0;border-top:1px solid var(--edge);margin:14px 0">
 <div class="strip"><select id="formatId" aria-label="File type"><option>PNG</option><option>JPEG</option></select><button class="go" id="saveId">Download</button><small id="sizeId"></small></div><small>Each export uses one Edit ID allowance.</small>
 </section>
 <section id="tray"><h2>Layers</h2><small>Choose a line or select it on the picture.</small><div id="layersId"></div><div id="inspector"></div></section></div></div>`;
 const $=id=>root.querySelector('#'+id), canvas=$('designId'), ctx=canvas.getContext('2d'), report=s=>$('report').textContent=s;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), fonts=['Arial','Georgia','Times New Roman','Verdana','Trebuchet MS','Courier New','system-ui','serif','monospace'];
 let base,layers=[],index=-1,undo=[],redo=[],mode='select',gesture,original=false,loading=false,serial=0,pending,scanning=false;
 const active=()=>layers[index],snapshot=()=>({layers:layers.map(l=>({...l})),index});
 function remember(){
  undo.push(snapshot());redo=[];
  const images=new Set();let area=0;
  for(let i=undo.length-1;i>=0;i--){
   for(const {img} of undo[i].layers)if(img&&!images.has(img)){images.add(img);area+=img.width*img.height}
   if(undo.length-i>35||area>32000000){undo.splice(0,Math.min(i+1,undo.length-1));break}
  }
 }
 function historyId(from,to){if(!from.length)return;to.push(snapshot());({layers,index}=from.pop());setMode('select');panel()}
 function setMode(m){
  original=false;mode=m;gesture=null;
  for(const k of ['select','fix','replace','cover'])$(k+'Id').setAttribute('aria-pressed',k===m);
  $('hintId').textContent={select:'Tap a box to edit. Drag to move or pull its corner to resize.',fix:'Drag a box around missed text. Type the replacement below.',replace:'Draw a box over the picture to replace, then choose a new photo.',cover:'Draw a box to cover a detail. You can adjust the colour.'}[m];
  draw();
 }
 function font(l){return (l.italic?'italic ':'')+(l.bold?'700 ':'400 ')+l.size+'px '+l.family}
 function paint(c,l){
  const {x,y,w,h}=l;
  c.save();c.translate(x+w/2,y+h/2);c.rotate(l.angle*Math.PI/180);c.translate(-w/2,-h/2);c.globalAlpha=l.opacity/100;
  if(l.kind==='Text'){
   c.font=font(l);c.fillStyle=l.color;c.textAlign=l.align;
   const t=c.measureText(l.text), left=l.align==='left'?0:l.align==='right'?w:w/2;
   const baseline=(h+t.actualBoundingBoxAscent-t.actualBoundingBoxDescent)/2;
   if(l.shadow){c.shadowColor='#0009';c.shadowBlur=l.size/9;c.shadowOffsetY=l.size/16}
   if(l.fit)c.fillText(l.text,left,baseline,w);else c.fillText(l.text,left,baseline);
  }else{
   c.beginPath();if(l.circle)c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);else c.rect(0,0,w,h);c.clip();
   c.fillStyle=l.bg;c.fillRect(0,0,w,h);
   if(l.img){
    const s=Math.max(w/l.img.width,h/l.img.height)*l.zoom/100,W=l.img.width*s,H=l.img.height*s;
    c.filter='brightness('+l.light+'%) contrast('+l.contrast+'%) grayscale('+l.gray+'%)';
    if(l.flip){c.translate(w,0);c.scale(-1,1)}
    c.drawImage(l.img,(w-W)*l.panX/100,(h-H)*l.panY/100,W,H);
   }
  }
  c.restore();
 }
 function draw(clean=false){
  if(!base)return;
  const c=ctx;
  c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(base,0,0);
  $('compareId').textContent=original?'Back to edit':'Original';
  if(original&&!clean)return;
  for(const l of layers)if(l.source&&l.changed){
   const {x,y,w,h}=l.source;if(l.blend&&y>0&&y+h<base.height){
    const strip=surface(w,2),sc=strip.getContext('2d');
    sc.drawImage(base,x,y-1,w,1,0,0,w,1);sc.drawImage(base,x,y+h,w,1,0,1,w,1);
    c.clearRect(x,y,w,h);c.drawImage(strip,x,y,w,h);
   }else{c.fillStyle=l.bg;c.fillRect(x,y,w,h)}
  }
  for(const l of layers)if(!l.source||l.changed)paint(c,l);
  if(clean)return;
  const unit=canvas.width/(canvas.clientWidth||500);
  function outline(l,on){
   c.save();c.lineWidth=unit*(on?2:1);c.strokeStyle=on?'#ff315e':'#2489edbb';
   if(!on)c.setLineDash([4*unit,3*unit]);c.strokeRect(l.x,l.y,l.w,l.h);
   if(on){c.fillStyle='#ff315e';c.fillRect(l.x+l.w-5*unit,l.y+l.h-5*unit,10*unit,10*unit)}
   c.restore();
  }
  layers.forEach((l,i)=>{if(i!==index&&l.source&&!l.changed)outline(l,false)});
  if(active())outline(active(),true);
  if(gesture?.box)outline(gesture.box,true);
 }
 function layer(kind,box){
  return {kind,...box,text:'New text',color:'#201929',bg:'#ffffff',angle:0,opacity:100,size:Math.round(box.h*.8),family:fonts[0],align:'left',fit:true,panX:50,panY:50,zoom:100,light:100,contrast:100,gray:0};
 }
 function add(l){remember();index=layers.push(l)-1;setMode('select');panel()}
 function panel(){
  const list=$('layersId'),box=$('inspector'),l=active();list.replaceChildren();box.replaceChildren();
  function button(where,title,fn){const b=document.createElement('button');b.textContent=title;b.onclick=fn;where.append(b);return b}
  const caption=(v,i)=>(i+1)+'   '+(v.kind==='Text'?v.text||'Removed text':v.kind);
  layers.forEach((v,i)=>button(list,caption(v,i),()=>{index=i;setMode('select');panel()}).setAttribute('aria-pressed',index===i));
  draw();
  if(!l){box.textContent='Use Mark text to replace missed lines, or add a new text layer.';return}
  const pair=()=>{const d=document.createElement('div');d.className='pair';box.append(d);return d};
  function field(where,k,title,type,min,max){
   const label=document.createElement('label'),input=document.createElement(Array.isArray(type)?'select':'input');
   label.textContent=title;label.append(input);where.append(label);
   if(Array.isArray(type))for(const v of type)input.add(new Option(v,v));
   else input.type=type;
   if(min!==undefined){input.min=min;input.max=max}
   input.value=l[k];input.id='field-'+k;
   let saved=false;
   input.oninput=()=>{
    if(type==='number'&&input.value==='')return;
    if(!saved){remember();saved=true}
    l[k]=min!==undefined?clamp(+input.value,min,max):input.value;
    l.changed=true;original=false;draw();
    list.children[index].textContent=caption(l,index);
   };
   input.onchange=()=>{saved=false;input.value=l[k]};
  }
  function toggle(d,k,label){button(d,label,()=>{remember();l[k]=!l[k];l.changed=true;original=false;panel()}).setAttribute('aria-pressed',!!l[k])}
  if(l.kind==='Text'){
   field(box,'text','Text','text');
   if(l.source){const note=document.createElement('small');note.textContent='Estimated font · Check the spelling before changing this line.';box.append(note)}
   field(box,'family','Typeface',fonts);
   let d=pair();field(d,'size','Size','number',1,2000);field(d,'color','Ink','color');
   d=pair();toggle(d,'bold','Bold');toggle(d,'italic','Italic');
   d=pair();toggle(d,'fit','Fit width');toggle(d,'shadow','Shadow');
   field(box,'align','Alignment',['left','center','right']);
   button(box,'Import font',()=>$('fontId').click());
   if(l.source)button(box,'Erase line',()=>{remember();l.text='';l.changed=true;original=false;panel()});
  }
  if(l.source)toggle(box,'blend','Blend background edges');
  if(l.kind!=='Text'||l.source)field(box,'bg','Cover colour','color');
  if(l.img){
   button(box,'Choose another photo',()=>{pending={target:l};$('swapId').click()});
   const d=pair();toggle(d,'circle','Ellipse');toggle(d,'flip','Mirror');
   for(const [k,t,m,n] of [['zoom','Crop zoom',100,400],['panX','Horizontal crop',0,100],['panY','Vertical crop',0,100],['light','Brightness',20,200],['contrast','Contrast',20,200],['gray','Grayscale',0,100]])field(box,k,t,'range',m,n);
  }
  let d=pair();field(d,'x','X','number',-canvas.width,canvas.width);field(d,'y','Y','number',-canvas.height,canvas.height);
  d=pair();field(d,'w','Width','number',1,canvas.width*2);field(d,'h','Height','number',1,canvas.height*2);
  d=pair();field(d,'angle','Rotation °','number',-360,360);field(d,'opacity','Opacity %','number',0,100);
  d=pair();
  for(const delta of [-1,1])button(d,delta<0?'Lower':'Raise',()=>{const j=index+delta;if(!layers[j])return;remember();layers.splice(index,1);layers.splice(j,0,l);index=j;panel()});
  button(box,l.source?'Restore original line':'Delete layer',()=>{remember();original=false;if(l.source)layers[index]={...l.initial,initial:l.initial};else{layers.splice(index,1);index--}panel()});
 }
 const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const hex=rgb=>'#'+rgb.slice(0,3).map(n=>n.toString(16).padStart(2,'0')).join('');
 // Estimate surrounding colour from the perimeter, then compare rendered glyphs to the foreground.
 function matched(box,text){
  const l=layer('Text',box), C=surface(clamp(box.w,12,240),clamp(box.h,8,48)),g=C.getContext('2d',{willReadFrequently:true}),W=C.width,H=C.height;
  g.fillStyle='white';g.fillRect(0,0,W,H);g.drawImage(base,box.x,box.y,box.w,box.h,0,0,W,H);
  const pixels=g.getImageData(0,0,W,H).data,edge=[];
  for(let i=0;i<W*H;i++)if(i<W||i>=W*(H-1)||i%W===0||i%W===W-1)edge.push(i*4);
  const bg=[0,1,2].map(j=>edge.map(i=>pixels[i+j]).sort((a,b)=>a-b)[edge.length>>1]);
  const diff=[],mask=[];
  for(let i=0;i<pixels.length;i+=4)diff.push(Math.hypot(pixels[i]-bg[0],pixels[i+1]-bg[1],pixels[i+2]-bg[2]));
  const rank=diff.map((_,i)=>i).sort((a,b)=>diff[b]-diff[a]),ink=rank[Math.floor(rank.length*.025)];
  for(const d of diff)mask.push(Math.min(1,d/Math.max(10,diff[ink])));
  l.color=hex([...pixels.slice(ink*4,ink*4+3)]);l.bg=hex(bg);l.text=text;l.source=box;
  if(text){
   let best=Infinity;
   for(const family of fonts)for(const bold of [false,true]){
    g.font=(bold?'700 ':'400 ')+'80px '+family;
    const m=g.measureText(text),height=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
    const ratio=m.width/height,expected=box.w/box.h;
    g.clearRect(0,0,W,H);g.save();g.scale(W*.98/Math.max(1,m.width),H*.84/height);
    g.fillText(text,m.width*.01,m.actualBoundingBoxAscent+height*.09);g.restore();
    const sample=g.getImageData(0,0,W,H).data;
    let score=Math.abs(Math.log(Math.max(.01,ratio/expected)))*mask.length*.19;
    for(let i=0;i<mask.length;i++)score+=Math.abs(sample[i*4+3]/255-mask[i]);
    if(score<best){best=score;l.family=family;l.bold=bold;l.size=Math.max(1,Math.round(box.h*.84*80/height))}
   }
  }
  l.initial={...l};return l;
 }
 async function scan(){
  if(scanning||!base)return;
  scanning=true;const job=serial;let worker,timer,expired=false;
  const notify=s=>{if(!expired&&job===serial)report(s)};
  async function run(){
   if(!window.Tesseract)await new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src='/tesseract.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s)
   });
   worker=await Tesseract.createWorker('eng',1,{workerPath:'/worker.min.js',workerBlobURL:false,corePath:'/ocr-core.js',langPath:location.origin,logger:m=>{if(m.status==='recognizing text')notify('Reading text · '+Math.round(m.progress*100)+'%')}});
   if(expired){worker.terminate();return}
   await worker.setParameters({tessedit_pageseg_mode:'11'});
   const scale=Math.min(2,2200/Math.max(base.width,base.height)),tmp=surface(Math.round(base.width*scale),Math.round(base.height*scale)),c=tmp.getContext('2d');
   c.fillStyle='white';c.fillRect(0,0,tmp.width,tmp.height);c.drawImage(base,0,0,tmp.width,tmp.height);
   const {data}=await worker.recognize(tmp,{}, {blocks:true,text:true});
   if(expired||job!==serial)return;
   const result=[];
   for(const block of data.blocks||[])for(const p of block.paragraphs||[])for(const line of p.lines||[]){
    const text=line.text.trim();if(!text)continue;if(result.length>=120)continue;
    const {x0,y0,x1,y1}=line.bbox,pad=Math.max(1,Math.round((y1-y0)/scale*.085));
    const x=Math.max(0,Math.floor(x0/scale)-pad),y=Math.max(0,Math.floor(y0/scale)-pad);
    const w=Math.min(base.width,Math.ceil(x1/scale)+pad)-x,h=Math.min(base.height,Math.ceil(y1/scale)+pad)-y;
    if(w>1&&h>1)result.push(matched({x,y,w,h},text));
   }
   if(result.length){layers=result;index=0;undo=[];redo=[];original=false;panel()}
   notify(result.length?(result.length===120?'First 120':result.length)+' text line'+(result.length===1?'':'s')+' found · Review the boxes. Mark any missed text manually.':'No text detected. Draw a box with Mark text to continue.');
  }
  notify('Preparing English text detection…');$('workId').inert=true;$('changeId').disabled=true;
  try{await Promise.race([run(),new Promise((_,reject)=>timer=setTimeout(reject,70000))])}
  catch{notify('Text scan unavailable. Use Mark text or try Rescan.')}
  finally{expired=true;clearTimeout(timer);worker?.terminate();scanning=false;$('workId').inert=false;$('changeId').disabled=false}
 }
 async function imageFile(file,limit=12000000){
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error();
  const img=await createImageBitmap(file);
  const scale=Math.min(1,4096/Math.max(img.width,img.height),Math.sqrt(limit/(img.width*img.height)));
  const out=surface(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)));
  out.getContext('2d').drawImage(img,0,0,out.width,out.height);img.close();return out;
 }
 async function openImage(file){
  if(!file||scanning||loading||base&&!confirm('Replace this design and discard its edits?'))return;
  loading=true;
  try{
   const picture=await imageFile(file);
   base=picture;serial++;layers=[];index=-1;undo=[];redo=[];
   canvas.width=base.width;canvas.height=base.height;
   $('sizeId').textContent=base.width+' × '+base.height+' px';
   $('dropId').hidden=true;$('changeId').hidden=false;$('workId').hidden=false;
   $('zoomId').value='100';canvas.style.width='100%';setMode('select');panel();
   await scan();
  }catch{report('Choose a valid JPG, PNG or WebP up to 20 MB.')}
  finally{loading=false}
 }
 $('dropId').ondragover=e=>e.preventDefault();
 $('dropId').ondrop=e=>{e.preventDefault();openImage(e.dataTransfer.files[0])};
 $('pickId').onclick=$('changeId').onclick=()=>$('sourceId').click();
 $('sourceId').onchange=e=>{openImage(e.target.files[0]);e.target.value=''};
 $('swapId').onchange=async e=>{
  const file=e.target.files[0],target=pending,job=serial;e.target.value='';
  if(!file||!target)return;
  try{
   const img=await imageFile(file,4000000);if(job!==serial||scanning)return;
   if(target.target){if(!layers.includes(target.target))return;remember();target.target.img=img;panel()}
   else add({...layer('Image',target.box),img});
  }catch{report('Unable to open that photo. Try a JPG, PNG or WebP up to 20 MB.')}
 };
 $('fontId').onchange=async e=>{
  const l=active(),file=e.target.files[0];e.target.value='';if(!file||!l)return;
  try{
   if(file.size>10000000)throw Error();
   const family='Imported'+fonts.length;
   const face=await new FontFace(family,await file.arrayBuffer()).load();
   if(!layers.includes(l))return;
   document.fonts.add(face);fonts.push(family);remember();l.family=family;l.changed=true;original=false;panel()
  }catch{report('Could not load this font. Try a TTF or OTF under 10 MB.')}
 };
 for(const m of ['select','replace','fix','cover'])$(m+'Id').onclick=()=>setMode(m);
 $('textId').onclick=()=>{add(layer('Text',{x:Math.round(base.width*.25),y:Math.round(base.height*.4),w:Math.round(base.width*.5),h:Math.round(base.height*.1)}));$('field-text').select()};
 $('undoId').onclick=()=>historyId(undo,redo);$('redoId').onclick=()=>historyId(redo,undo);
 $('compareId').onclick=()=>{original=!original;draw()};
 $('zoomId').onchange=e=>{canvas.style.width=e.target.value+'%';draw()};
 $('scanId').onclick=()=>{if(!layers.length||confirm('Rescan the original? A successful scan replaces all edits.'))scan()};
 function point(e){
  const r=canvas.getBoundingClientRect();
  return {x:clamp(Math.round((e.clientX-r.left)*canvas.width/r.width),0,canvas.width),y:clamp(Math.round((e.clientY-r.top)*canvas.height/r.height),0,canvas.height)};
 }
 canvas.onpointerdown=e=>{
  if(original||gesture||!e.isPrimary)return;
  const {x,y}=point(e);canvas.setPointerCapture(e.pointerId);
  if(mode!=='select'){gesture={x,y,box:{x,y,w:0,h:0}};return}
  const prev=active(),hit=12*canvas.width/canvas.clientWidth;
  const resize=prev&&Math.abs(prev.x+prev.w-x)<hit&&Math.abs(prev.y+prev.h-y)<hit;
  if(!resize)index=layers.findLastIndex(l=>x>=l.x&&y>=l.y&&x<=l.x+l.w&&y<=l.y+l.h);
  panel();if(active())gesture={x,y,start:{...active()},resize};
 };
 canvas.onpointermove=e=>{
  const g=gesture;if(!g||!e.isPrimary)return;
  const {x,y}=point(e),dx=x-g.x,dy=y-g.y;
  if(g.box)g.box={x:Math.min(x,g.x),y:Math.min(y,g.y),w:Math.abs(dx),h:Math.abs(dy)};
  else{
   if(!g.saved){if(Math.hypot(dx,dy)<3*canvas.width/canvas.clientWidth)return;remember();g.saved=true}
   const l=active(),s=g.start;l.changed=true;
   if(g.resize){l.w=Math.max(3,s.w+dx);l.h=Math.max(3,s.h+dy);l.size=clamp(Math.round(s.size*l.h/s.h),1,2000)}
   else{l.x=s.x+dx;l.y=s.y+dy}
  }
  draw();
 };
 canvas.onpointercancel=()=>{gesture=null;panel()};
 canvas.onpointerup=e=>{
  if(!gesture||!e.isPrimary)return;
  const {box}=gesture;gesture=null;
  if(!box){panel();return}
  if(box.w<4||box.h<4){draw();return}
  if(mode==='replace'){pending={box};setMode('select');$('swapId').click()}
  else if(mode==='fix'){const l=matched(box,'');add(l);$('field-text').focus()}
  else add(layer('Cover',box));
 };
 $('saveId').onclick=async()=>{
  if(loading||scanning)return;
  const jpeg=$('formatId').value==='JPEG';loading=true;$('saveId').disabled=true;
  try{
   draw(true);
   if(jpeg){ctx.save();ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
   const result=new Promise(resolve=>canvas.toBlob(resolve,jpeg?'image/jpeg':'image/png',.96));
   draw();const blob=await result;if(!blob)throw Error();
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='NexusMeld-design.'+(jpeg?'jpg':'png');
   try{if(await window.nmExport(()=>a.click()))report('Download started · '+a.download)}
   finally{setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
  }catch{report('Could not export this image. Check your allowance before retrying.')}
  finally{draw();loading=false;$('saveId').disabled=false}
 };
 return;
}
