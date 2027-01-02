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
 #badge .desk{display:block;margin:8px auto;max-width:830px}
 #badge .sheet{padding:10px;background:linear-gradient(150deg,#ffffff12,#ff124406),var(--glassNM)}
 #badge .rail{display:flex;overflow:auto;align-items:center;gap:6px;scrollbar-width:thin;padding:5px 1px;overscroll-behavior-x:contain}
 #badge .rail>*{white-space:nowrap;flex:none;width:auto;padding:9px;font-size:12px}
 #badge .rail .go{margin-left:auto;padding:10px}
 #badge #board{max-height:43dvh;min-height:110px;margin:5px 0;overscroll-behavior-x:contain}
 #badge #categories{border-top:1px solid var(--edge);margin-top:6px}
 #badge #categories button{border:none;background:transparent;color:var(--mute);display:grid;place-items:center;gap:3px;min-width:56px;padding:6px}
 #badge #categories button[aria-pressed=true]{color:var(--hot);background:#dc174314}
 #badge #categories svg{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
 #badge #toolsId button{border-radius:22px;padding:8px 13px}
 #badge #tray,#badge #moreId{max-height:30dvh;padding:4px;overflow:auto}
 #badge #inspector{grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));margin:0;align-items:end}
 #badge #inspector label:first-child{grid-column:1/-1}
 #badge #inspector .pair label:first-child{grid-column:auto}
 #badge #field-text{scroll-margin-bottom:85px;font-size:16px;border-color:var(--hot)}
 #badge #layersId{display:flex;overflow:auto}
 #badge #layersId button{flex:none;max-width:180px}
 #badge dialog{color:inherit;background:var(--glassNM);backdrop-filter:blur(32px);width:min(92%,420px);max-height:80dvh;overflow:auto;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:0 22px 70px #22041930}
 #badge dialog::backdrop{background:#140b1d69;backdrop-filter:blur(7px)}
 #badge dialog p,#badge dialog .pair{margin:12px 0}
 #badge dialog h2{font-size:21px;letter-spacing:-.7px}
 #badge #scanning{text-align:center}
 #badge #fontNotice{border:1px solid var(--edge);background:#ed20490a;padding:10px;border-radius:14px;margin:6px 0;overflow-wrap:anywhere}
 #badge #fontNotice p{font-size:13px;margin:6px 0}
 #badge #fontNotice button{font-size:12px;padding:8px}
 #badge #board{position:relative}
 #badge #inlineWord{position:absolute;z-index:2;box-sizing:border-box;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:2px;outline:2px solid var(--hot);box-shadow:0 0 0 3px #ffffff99;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:var(--hot);appearance:none;transform-origin:center;scroll-margin-block:88px}
 #badge #inlineWord::selection{background:#ed204944;color:transparent}
 #badge #inlineWord[hidden],#badge #scanning [hidden]{display:none!important}
 #badge #scanning .go{min-width:135px;margin-top:10px}
 #badge progress{width:100%;accent-color:var(--hot)}
 #badge .scanner{margin:0 auto 12px;display:grid;place-items:center;font-size:32px;width:70px;height:70px;border-radius:20px;color:white;background:linear-gradient(135deg,#ff375c,#980327);position:relative}
 #badge .scanner:after{content:"";position:absolute;width:110%;height:2px;background:white;box-shadow:0 0 8px #ff4264;animation:sweep 1.35s alternate infinite ease-in-out}
 @keyframes sweep{from{top:15%}to{top:85%}}
 #badge #popBody .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:50vh;overflow:auto}
 #badge #popBody .grid button{font-size:24px;padding:6px;color:var(--hot)}
 #badge #closePop{margin-top:14px;width:100%}
 #badge #gallery img{display:block;width:125px;height:75px;object-fit:contain;border-radius:8px;margin-bottom:6px}
 #badge #gallery button{max-width:150px;overflow:hidden;text-overflow:ellipsis}
 #badge #report{font-size:12px}
 #badge #hintId{font-size:12px}
 #badge #moreId label{margin:8px 0}
 #badge #moreId input{max-width:100%}
 #badge #workId.full{position:fixed;inset:0;z-index:10001;margin:0;overflow:auto;max-width:none;background:var(--bg)}
 #badge #workId.full #board{max-height:52dvh}
 </style>
 <div id="badge"><div class="strip"><h1 style="margin-right:auto">Edit <em>ID</em></h1><button id="changeId" hidden>New image</button></div>
 <p>For team badges, event passes and artwork you have permission to edit.</p>
 <input hidden type="file" id="sourceId" accept="image/png,image/jpeg,image/webp">
 <input hidden type="file" id="swapId" accept="image/png,image/jpeg,image/webp">
 <input hidden type="file" id="fontId" accept=".ttf,.otf,.woff,.woff2">
 <section id="dropId"><svg viewBox="0 0 120 86" fill="none"><rect x="6" y="19" width="96" height="60" rx="11" transform="rotate(-10 6 19)" fill="#941335"/><rect x="15" y="14" width="98" height="64" rx="11" fill="#ee2149" stroke="#ffffffaa"/><circle cx="40" cy="38" r="9" fill="#fff"/><path d="M25 61q15-26 30 0" fill="white"/><path d="M65 34h34M65 44h24M65 54h16" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>
 <h2>Start with a picture</h2><p>Drop a design here to detect editable text automatically.</p>
 <button class="go" id="pickId">↑ Upload image</button><small>PNG, JPG or WebP · Processed on this device</small><button id="capture">Use camera</button></section>
 <div class="strip" style="margin-top:10px"><button id="guide">? Guide</button><button id="draft">Open project</button><button id="resume">Recover draft</button></div>
 <input type="file" id="project" hidden accept=".nexus"><input type="file" id="camera" hidden accept="image/*" capture="environment">
 <div id="gallery"></div><div id="report" role="status"></div>
 <div id="workId" hidden class="desk"><section class="sheet">
 <div class="rail"><button id="undoId" aria-label="Undo">↶</button><button id="redoId" aria-label="Redo">↷</button><button id="compareId">Original</button><select aria-label="Zoom" id="zoomId"><option value="100">Fit</option><option value="150">150%</option><option value="200">200%</option><option value="300">300%</option></select><button id="expand">⛶</button><button class="go" id="exportMenu">Export ↑</button></div>
 <div id="board"><input id="inlineWord" hidden aria-label="Edit text on photo" type="text" enterkeyhint="done" spellcheck="false" autocomplete="off" autocapitalize="off"><canvas id="designId" aria-label="Editable design"></canvas></div>
 <div id="fontNotice" hidden role="status"><b id="draftWord"></b><p id="reasonWord"></p><div class="strip"><button class="go" id="loadType">Import font</button><button id="allowFont"></button><button id="undoDraft">Cancel</button></div></div>
 <p id="hintId"></p>
 <div class="rail" id="categories"></div><div class="rail" id="toolsId"></div>
 <div id="tray"><div id="inspector"></div><div id="layersId"></div></div>
 <div id="moreId" hidden></div>
 <div hidden><button id="selectId">Move</button><button id="textId">＋ Text</button><button id="fixId">Mark text</button><button id="replaceId">Replace photo</button><button id="coverId">Cover</button><button id="scanId">Rescan</button></div>
 </section></div>
 <dialog id="pop"><div id="popBody"></div><button id="closePop">Close</button></dialog>
 <dialog id="scanning"><div class="scanner">✦</div><h2>Scanning ID with Nexus AI</h2><progress id="progressId" max="100"></progress><p id="stepId"></p><button id="manual">Skip scan</button><button hidden class="go" id="beginEdit">Edit</button></dialog>
 <dialog id="download"><h2>Export your artwork</h2><p id="sizeId"></p><div class="pair"><label>Format<select id="formatId"><option>PNG</option><option>JPEG</option></select></label><label>Dimensions<select id="quality"><option>Default</option><option>Low</option><option>Medium</option><option>High</option><option>Very high</option><option>Ultra</option><option>Custom</option></select></label></div>
 <div class="pair"><label>Width<input type="number" id="ew"></label><label>Height<input type="number" id="eh"></label></div><p>One Edit ID use per image export. JPEG uses a white background.</p><div class="strip"><button class="go" id="saveId">Download</button><button id="shareId">Share</button><button id="cancelId">Close</button></div></dialog>
 </div>`;
 const $=id=>root.querySelector('#'+id), canvas=$('designId'), ctx=canvas.getContext('2d'), report=s=>$('report').textContent=s;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), fonts=['Arial','Georgia','Times New Roman','Verdana','Trebuchet MS','Courier New','system-ui','serif','monospace'];
 let base,layers=[],index=-1,undo=[],redo=[],mode='select',gesture,original=false,loading=false,serial=0,pending,scanning=false;
 const defaults=()=>({grid:false,snap:false,rows:4,brightness:100,contrast:100,saturation:100,hue:0,vignette:0,noise:0,stripes:0,back:'#ffffff',fill:'Original',rotation:0});
 let fx=defaults(),category='Edit',hold,abortScan,customFonts={},draftTimer;
 const active=()=>layers[index],snapshot=()=>({base,fx:{...fx},layers:layers.map(l=>({...l})),index});
 function remember(){
  undo.push(snapshot());redo=[];
  const images=new Set();let area=0;
  for(let i=undo.length-1;i>=0;i--){
   for(const {img} of undo[i].layers)if(img&&!images.has(img)){images.add(img);area+=img.width*img.height}
   if(undo.length-i>35||area>32000000){undo.splice(0,Math.min(i+1,undo.length-1));break}
  }
 }
 function historyId(from,to){if(!from.length)return;to.push(snapshot());({base,fx,layers,index}=from.pop());canvas.width=base.width;canvas.height=base.height;setMode('select');panel()}
 function setMode(m){
  clearTimeout(hold);original=false;mode=m;gesture=null;canvas.style.touchAction=m==='select'||m==='pan'?'pan-x pan-y':'none';
  for(const k of ['select','fix','replace','cover'])$(k+'Id').setAttribute('aria-pressed',k===m);
  $('hintId').textContent={select:'Tap a word to type or choose Clean text.',clean:'Tap a word to remove it or draw tightly around missed text.',pan:'Swipe the picture to scroll.',move:'Drag a layer or resize with the corner.',box:'Draw a rectangle around any text or photo.',pen:'Draw on the picture.',curve:'Drag to draw a curve. Adjust its bend below.',crop:'Drag the area to keep. Cropping flattens visible edits.',fix:'Drag a box around missed text. Type the replacement below.',replace:'Draw a box over the picture to replace, then choose a new photo.',cover:'Draw a box to cover a detail. You can adjust the colour.'}[m];
  draw();
 }
 function font(l){return (l.italic?'italic ':'')+(l.bold?'700 ':'400 ')+l.size+'px '+l.family}
 function paint(c,l){
  const {x,y,w,h}=l;
  c.save();c.translate(x+w/2,y+h/2);c.rotate(l.angle*Math.PI/180);c.translate(-w/2,-h/2);c.globalAlpha=l.opacity/100;
  if(l.mask){c.beginPath();c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);c.clip()}
  if(l.vector){paintVector(c,l);c.restore();return}
  if(l.kind==='Text'){
   if(l.box){c.fillStyle=l.bg;c.fillRect(-l.pad,-l.pad,w+2*l.pad,h+2*l.pad)}
   c.letterSpacing=(l.spacing||0)+'px';
   c.font=font(l);c.fillStyle=l.texture?texture(c,l):l.color;c.textAlign=l.align;
   const t=c.measureText(l.text), left=l.align==='left'?0:l.align==='right'?w:w/2;
   const baseline=l.row&&l.baseline!=null&&l.size===l.initial?.size?l.baseline:(h+t.actualBoundingBoxAscent-t.actualBoundingBoxDescent)/2;
   if(l.shadow){c.shadowColor='#0009';c.shadowBlur=l.size/9;c.shadowOffsetY=l.size/16}
   if(sourceType(c,l)){c.restore();return}
   if(l.curve)arcText(c,l);
   else if(l.fit)c.fillText(l.text,left,baseline,w);else c.fillText(l.text,left,baseline);
  }else{
   c.beginPath();if(l.circle)c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);else c.rect(0,0,w,h);c.clip();
   if(!l.clear){c.fillStyle=l.bg;c.fillRect(0,0,w,h)}
   if(l.img){
    const crop=l.crop||{x:0,y:0,w:l.img.width,h:l.img.height};
    const s=Math.max(w/crop.w,h/crop.h)*l.zoom/100,W=crop.w*s,H=crop.h*s;
    c.filter='brightness('+l.light+'%) contrast('+l.contrast+'%) grayscale('+l.gray+'%)';
    if(l.flip){c.translate(w,0);c.scale(-1,1)}
    if(l.vertical){c.translate(0,h);c.scale(1,-1)}
    c.drawImage(l.img,crop.x,crop.y,crop.w,crop.h,(w-W)*l.panX/100,(h-H)*l.panY/100,W,H);
   }
  }
  c.restore();
 }
 function draw(clean=false){
  if(!base)return;
  const c=ctx;
  c.clearRect(0,0,canvas.width,canvas.height);if(original&&!clean||fx.fill==='Original')c.drawImage(base,0,0);
  else if(fx.fill==='Colour'){c.fillStyle=fx.back;c.fillRect(0,0,canvas.width,canvas.height)}
  $('compareId').textContent=original?'Back to edit':'Original';
  if(original&&!clean)return;
  for(const l of layers)if(l.anchor&&!l.hide&&fx.fill==='Original'){
   const {x,y,w,h}=l.anchor;
   if(l.x===x&&l.y===y&&l.w===w&&l.h===h&&!l.angle&&!l.mask&&!l.circle&&l.opacity===100)continue;
   if(y>0||y+h<base.height){
    const behind=surface(w,2),g=behind.getContext('2d');
    g.drawImage(base,x,y>0?y-1:y+h,w,1,0,0,w,1);
    g.drawImage(base,x,y+h<base.height?y+h:y-1,w,1,0,1,w,1);
    c.drawImage(behind,x,y,w,h)
   }else{c.fillStyle=l.bg;c.fillRect(x,y,w,h)}
  }
  for(const l of layers)if(l.source&&(l.changed||l.hide)&&fx.fill==='Original'){
   const {x,y,w,h}=l.source;
   if(l.repairMode==='Ink only'&&w*h<=2000000){
    const {cut,patch}=repair(l);
    c.save();c.globalCompositeOperation='destination-out';c.drawImage(cut,x,y);c.restore();c.drawImage(patch,x,y);continue
   }
   if((l.repairMode==='Edge blend'||l.repairMode==='Ink only'||!l.repairMode&&l.blend)&&y>0&&y+h<base.height){
    const strip=surface(w,2),sc=strip.getContext('2d');
    sc.drawImage(base,x,y-1,w,1,0,0,w,1);sc.drawImage(base,x,y+h,w,1,0,1,w,1);
    c.clearRect(x,y,w,h);c.drawImage(strip,x,y,w,h);
   }else{c.fillStyle=l.bg;c.fillRect(x,y,w,h)}
  }
  for(const l of layers)if(!l.hide&&(!l.source||l.changed||fx.fill!=='Original'))paint(c,l);
  effects(c);
  if(clean)return;
  const unit=canvas.width/(canvas.clientWidth||500);
  if(fx.grid){
   c.save();c.strokeStyle='#787390aa';c.lineWidth=unit;
   for(let j=1;j<fx.rows;j++){c.beginPath();const xx=canvas.width*j/fx.rows,yy=canvas.height*j/fx.rows;c.moveTo(xx,0);c.lineTo(xx,canvas.height);c.moveTo(0,yy);c.lineTo(canvas.width,yy);c.stroke()}c.restore()
  }
  if(gesture?.points)strokePath(c,gesture.points,brush,brushWidth,mode==='curve',-canvas.height*.12);
  function outline(l,on){
   c.save();c.lineWidth=unit*(on?2:1);c.strokeStyle=on?'#ff315e':'#2489edbb';
   if(!on)c.setLineDash([4*unit,3*unit]);c.strokeRect(l.x,l.y,l.w,l.h);
   if(on){c.fillStyle='#ff315e';c.fillRect(l.x+l.w-5*unit,l.y+l.h-5*unit,10*unit,10*unit)}
   c.restore();
  }
  layers.forEach((l,i)=>{if(i!==index&&!l.hide&&(l.source&&!l.changed||mode==="move"))outline(l,false)});
  if(active()&&!active().hide)outline(active(),true);
  if(gesture?.box)outline(gesture.box,true);
 }
 function layer(kind,box){
  return {kind,...box,spacing:0,pad:4,curve:0,weight:5,bend:0,text:'New text',color:'#201929',bg:'#ffffff',angle:0,opacity:100,size:Math.round(box.h*.8),family:fonts[0],align:'left',fit:false,panX:50,panY:50,zoom:100,light:100,contrast:100,gray:0};
 }
 function add(l){category="Edit";remember();index=layers.push(l)-1;setMode('select');panel()}
 function panel(){
  toolbar();notice();scheduleDraft();
  const list=$('layersId'),box=$('inspector'),l=active();list.replaceChildren();box.replaceChildren();
  function button(where,title,fn){const b=document.createElement('button');b.textContent=title;b.onclick=fn;where.append(b);return b}
  const caption=(v,i)=>(v.lock?'🔒 ':'')+(v.hide?'◌ ':'')+(i+1)+'   '+(v.kind==='Text'?v.text||'Removed text':v.kind);
  layers.forEach((v,i)=>button(list,caption(v,i),()=>{index=i;category='Edit';setMode('select');panel();focusText()}).setAttribute('aria-pressed',index===i));
  draw();
  if(l?.lock){button(box,'Unlock layer',()=>{remember();l.lock=false;panel()});return}
  if(!l){box.textContent='Use Mark text to replace missed lines, or add a new text layer.';return}
  const pair=()=>{const d=document.createElement('div');d.className='pair';box.append(d);return d};
  function field(where,k,title,type,min,max){
   const label=document.createElement('label'),input=document.createElement(Array.isArray(type)?'select':'input');
   label.textContent=title;label.append(input);where.append(label);
   if(Array.isArray(type))for(const v of type)input.add(new Option(v,v));
   else input.type=type;
   if(min!==undefined){input.min=min;input.max=max}
   input.value=k==='text'?l.draft??l.text:l[k];input.id='field-'+k;if(k==='text'){input.autocapitalize='off';input.autocomplete='off';input.spellcheck=false}
   let saved=false,startText,startChanged;
   input.oninput=()=>{
    if(type==='number'&&input.value==='')return;
    if(!saved){remember();saved=true;startText=l.text;startChanged=l.changed}
    if(k==='text'){
     checkText(l,input.value);notice();
     if(l.draft!==undefined){
      l.text=startText;l.changed=startChanged;list.children[index].textContent=caption(l,index);
      draw();return
     }
    }else{
     l[k]=min!==undefined?clamp(+input.value,min,max):input.value;
     if(k==='family'){l.fontChosen=true;approveText(l,true);notice()}
    }
    l.changed=!(k==='text'&&l.initial&&l.text===l.initial.text&&!l.texture&&
      ['x','y','w','h','size','color','family','bold','italic','spacing','angle','opacity','curve','align','shadow','box','mask'].every(p=>l[p]===l.initial[p]));
    original=false;draw();
    list.children[index].textContent=caption(l,index);
   };
   input.onchange=()=>{saved=false;input.value=k==='text'?l.draft??l.text:l[k]};
  }
  function toggle(d,k,label){button(d,label,()=>{remember();l[k]=!l[k];l.changed=true;original=false;panel()}).setAttribute('aria-pressed',!!l[k])}
  if(l.kind==='Text'){
   field(box,'text',l.row?'Selected word':'Text','text');
   if(l.row){
    const actions=pair();
    button(actions,'Move word',()=>{setMode('move');toolbar();board.scrollIntoView({block:'center'})});
    button(actions,'Clean text',()=>cleanWord(l))
   }
   
   field(box,'family',preserved(l)?'Estimated typeface · original lettering active':'Typeface',fonts);
   let d=pair();field(d,'size','Size','number',1,2000);field(d,'color','Ink','color');
   d=pair();toggle(d,'bold','Bold');toggle(d,'italic','Italic');
   d=pair();toggle(d,'fit','Fit width');toggle(d,'shadow','Shadow');
   field(box,'align','Alignment',['left','center','right']);
   d=pair();field(d,'spacing','Spacing','number',-20,100);field(d,'curve','Curve °','number',-330,330);
   d=pair();toggle(d,'box','Background');field(d,'pad','Padding','number',0,500);
   if(!l.source)field(box,'bg','Background colour','color');
   d=pair();button(d,'Texture',()=>{pending={texture:l};$('swapId').click()});button(d,'Clear texture',()=>{remember();l.texture=null;panel()});
   button(box,'Import font',()=>$('fontId').click());
   if(l.source&&!l.row)button(box,'Erase selection',()=>{remember();l.text='';l.changed=true;original=false;panel()});
  }
  if(l.vector){field(box,'color','Colour','color');field(box,'weight','Stroke','range',1,100);if(l.vector==='curve')field(box,'bend','Bend','range',-1500,1500)}
  toggle(box,'mask','Oval mask');
  if(l.source){
   field(box,'repairMode','Background repair',['Ink only','Edge blend','Solid']);
   field(box,'sensitivity','Ink sensitivity','range',5,100);
  }
  if(!l.vector&&(l.kind!=='Text'||l.source))field(box,'bg','Cover colour','color');
  if(l.img){
   button(box,'Crop photo',()=>cropStudio(l));button(box,'Choose another photo',()=>{pending={target:l};$('swapId').click()});
   const d=pair();toggle(d,'circle','Ellipse');toggle(d,'flip','Mirror');toggle(box,'vertical','Flip vertically');
   for(const [k,t,m,n] of [['zoom','Crop zoom',100,400],['panX','Horizontal crop',0,100],['panY','Vertical crop',0,100],['light','Brightness',20,200],['contrast','Contrast',20,200],['gray','Grayscale',0,100]])field(box,k,t,'range',m,n);
  }
  let d=pair();field(d,'x','X','number',-canvas.width,canvas.width);field(d,'y','Y','number',-canvas.height,canvas.height);
  d=pair();field(d,'w','Width','number',1,canvas.width*2);field(d,'h','Height','number',1,canvas.height*2);
  d=pair();field(d,'angle','Rotation °','number',-360,360);field(d,'opacity','Opacity %','number',0,100);
  d=pair();
  for(const delta of [-1,1])button(d,delta<0?'Lower':'Raise',()=>{const j=index+delta;if(!layers[j])return;remember();layers.splice(index,1);layers.splice(j,0,l);index=j;panel()});
  button(box,l.source?'Restore original text':'Delete layer',()=>{remember();original=false;if(l.source)layers[index]={...l.initial,initial:l.initial};else{layers.splice(index,1);index--}panel()});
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
  l.color=hex([...pixels.slice(ink*4,ink*4+3)]);l.bg=hex(bg);l.text=text;l.source=box;l.sensitivity=96;l.repairMode='Ink only';
  if(text){
   let best=Infinity;
   for(const family of fonts)for(const bold of [false,true])for(const italic of [false,true]){
    g.font=(italic?'italic ':'')+(bold?'700 ':'400 ')+'80px '+family;
    const m=g.measureText(text),height=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
    const ratio=m.width/height,expected=box.w/box.h;
    g.clearRect(0,0,W,H);g.save();g.scale(W*.98/Math.max(1,m.width),H*.84/height);
    g.fillText(text,m.width*.01,m.actualBoundingBoxAscent+height*.09);g.restore();
    const sample=g.getImageData(0,0,W,H).data;
    let score=Math.abs(Math.log(Math.max(.01,ratio/expected)))*mask.length*.19;
    for(let i=0;i<mask.length;i++)score+=Math.abs(sample[i*4+3]/255-mask[i]);
    if(score<best){best=score;l.family=family;l.bold=bold;l.italic=italic;l.size=Math.max(1,Math.round(box.h*.84*80/height))}
   }
  }
  l.initial={...l};return l;
 }
 // Source pixels are immutable. Cache only the small repair and ink cutout.
 // Use intact repeated rows or columns when a background has a reliable pattern.
 // Reject a prediction if too few pixels away from the ink support it.
 function backdrop(data,w,h,fg,bg){
  const n=w*h;
  if(w<3||h<3||n>800000)return null;
  const output=new Uint8ClampedArray(data.length);
  let best=.42;
  for(const horizontal of [true,false]){
   const length=horizontal?w:h,lines=horizontal?h:w;
   const offset=(u,v)=>4*(horizontal?v*w+u:u*w+v);
   const candidates=[0];
   for(let period=1;period<=Math.min(64,length/3);period++){
    let score=0,count=0;
    for(const v of [0,lines-1])for(let u=period;u<length;u+=Math.max(1,Math.floor(length/120))){
     const i=offset(u,v),j=offset(u-period,v);
     score+=Math.abs(data[i]-data[j])+Math.abs(data[i+1]-data[j+1])+Math.abs(data[i+2]-data[j+2])+Math.abs(data[i+3]-data[j+3]);count++
    }
    if(score/count<1){if(period>1)candidates.push(period);break}
   }
   for(const p of candidates){
    const predicted=new Uint8ClampedArray(data.length);
    let ok=0;
    for(let v=0;v<lines;v++){
     if(p){
      // Median per repeating position, so isolated text does not seed the patch.
      const groups=Array.from({length:p},()=>[]);
      for(let u=0;u<length;u++)groups[u%p].push(offset(u,v));
      for(const group of groups){
       group.sort((i,j)=>data[i]+data[i+1]+data[i+2]-data[j]-data[j+1]-data[j+2]);
       const k=group[fg[0]+fg[1]+fg[2]<bg[0]+bg[1]+bg[2]?Math.floor(group.length*.8):Math.floor(group.length*.2)];
       for(const i of group)for(let t=0;t<4;t++)predicted[i+t]=data[k+t]
      }
     }else{
      const start=offset(0,v),end=offset(length-1,v);
      for(let u=0;u<length;u++){
       const i=offset(u,v),f=u/(length-1);
       for(let t=0;t<4;t++)predicted[i+t]=data[start+t]*(1-f)+data[end+t]*f
      }
     }
    }
    for(let i=0;i<data.length;i+=4){
     let d=0;for(let t=0;t<4;t++)d+=Math.abs(predicted[i+t]-data[i+t]);
     ok+=d===0?1:d<=3?0.85:d<=8?0.45:0
    }
    if(ok/n>best){best=ok/n;output.set(predicted)}
   }
  }
  return best>.42?output:null
 }
 const repairs=new WeakMap();
 function repair(l){
  const src=l.source,threshold=l.sensitivity??94;
  let cached=repairs.get(src);
  if(cached?.threshold===threshold&&cached.base===base)return cached;
  const {x,y,w,h}=src,n=w*h,ink=surface(w,h),patch=surface(w,h);
  const g=ink.getContext('2d'),r=patch.getContext('2d');
  const data=base.getContext('2d').getImageData(x,y,w,h).data;
  const cut=surface(w,h),cg=cut.getContext("2d"),erase=cg.createImageData(w,h);
  const a=g.createImageData(w,h),b=r.createImageData(w,h),mask=new Uint8Array(n);
  const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
  const fg=rgb(l.initial?.color||l.color),bg=rgb(l.initial?.bg||l.bg);
  const contrast=Math.max(1,Math.hypot(...bg.map((v,k)=>v-fg[k])));
  // Reference each stroke against nearby edges to follow a changing background.
  const dist=(i,j)=>Math.hypot(data[i]-data[j],data[i+1]-data[j+1],data[i+2]-data[j+2],data[i+3]-data[j+3]);
  const flat=[0,4*(w-1),4*(n-w),4*(n-1)].every(i=>dist(i,0)===0);
  const predicted=backdrop(data,w,h,fg,bg);
  const margin=flat&&threshold>=96?0:Math.max(1,contrast*(100-threshold)/100);
  for(let p=0;p<n;p++){
   const i=4*p,x=p%w,y=Math.floor(p/w),top=4*x,bottom=4*(n-w+x);
   const t=y/Math.max(1,h-1);
   let error=0;
   for(let k=0;k<4;k++){
    const expected=flat?data[k]:data[top+k]*(1-t)+data[bottom+k]*t;
    error+=(data[i+k]-expected)**2
   }
   if(predicted){
    let delta=0,dot=0,norm=0;
    for(let k=0;k<3;k++){
     const a=data[i+k]-predicted[i+k],b=fg[k]-predicted[i+k];
     delta+=a*a;dot+=a*b;norm+=b*b
    }
    const opacity=Math.abs(data[i+3]-predicted[i+3]);
    const limit=threshold>=96?0:margin;
    if(opacity>limit||delta>limit*limit&&dot>0&&dot*dot>=.65*norm*delta)mask[p]=1
   }else if(error>margin*margin)mask[p]=1
  }
  // Interpolate across each stroke from intact neighbours in both axes.
  const left=new Int32Array(n),right=new Int32Array(n),up=new Int32Array(n);
  for(let j=0;j<h;j++){
   let u=-1,v=-1;
   for(let k=0;k<w;k++){
    const p=j*w+k,q=j*w+w-k-1;
    left[p]=u;right[q]=v;if(!mask[p])u=p;if(!mask[q])v=q
   }
  }
  for(let k=0;k<w;k++){
   let u=-1,d=-1;
   for(let j=0;j<h;j++){const p=j*w+k;up[p]=u;if(!mask[p])u=p}
   for(let j=h-1;j>=0;j--){
    const p=j*w+k,i=4*p;
    if(!mask[p]){d=p;continue}
    erase.data[i+3]=255;
    let total=0;const sum=[0,0,0,0];
    for(const q of [left[p],right[p],up[p],d])if(q>=0){
     const distance=q===left[p]||q===right[p]?Math.abs(q-p):Math.abs(q-p)/w;
     const weight=1/(distance*distance);
     total+=weight;for(let t=0;t<4;t++)sum[t]+=weight*data[4*q+t]
    }
    for(let t=0;t<4;t++)b.data[i+t]=predicted?predicted[i+t]:total?sum[t]/total:(bg[t]??255);
    if(!b.data[i+3]){a.data.set(data.subarray(i,i+4),i);continue}
    const alpha=clamp(Math.hypot(...fg.map((_,t)=>data[i+t]-b.data[i+t]))/contrast,.01,1);
    for(let t=0;t<3;t++)a.data[i+t]=b.data[i+t]+(data[i+t]-b.data[i+t])/alpha;
    a.data[i+3]=alpha*data[i+3]
   }
  }
  g.putImageData(a,0,0);r.putImageData(b,0,0);
  cg.putImageData(erase,0,0);cached={ink,patch,cut,threshold,base};repairs.set(src,cached);return cached
 }
 function sampleLetters(l,text){
  if(!l.row||!l.source||!l.letters?.length)return null;
  const bank=new Map(),v=l.initial;
  for(const item of [l,...layers]){
   if(item.row!==l.row||!item.source||item.source.w*item.source.h>2000000||!item.letters||!item.initial)continue;
   if(['family','bold','italic','size'].some(k=>item.initial[k]!==v[k]))continue;
   if(item!==l&&item.initial.color!==v.color)continue;
   for(const s of item.letters)if(!bank.has(s.char))bank.set(s.char,{s,item})
  }
  const glyphs=Array.from(text,(ch,i)=>{
   const found=l.letters[i]?.char===ch?{s:l.letters[i],item:l}:bank.get(ch);
   if(ch===' ')return {width:Math.round(l.size*.28)};
   return found?{...found,width:found.s.w}:null
  });
  return glyphs.every(Boolean)?glyphs:null
 }
 function preserved(l){
  return l.source&&l.initial?.text&&!l.fontChosen&&!l.texture&&!l.shadow&&!l.curve&&!l.spacing&&l.align==='left'&&
   ['family','bold','italic','size'].every(k=>l[k]===l.initial[k])
 }
 function letterInk(item,l){
  const sample=repair(item);
  if(l.color===item.initial.color)return sample.ink;
  if(sample.tint!==l.color){
   const copy=surface(sample.ink.width,sample.ink.height),g=copy.getContext('2d');
   g.drawImage(sample.ink,0,0);g.globalCompositeOperation='source-in';g.fillStyle=l.color;
   g.fillRect(0,0,copy.width,copy.height);sample.coloured=copy;sample.tint=l.color
  }
  return sample.coloured
 }
 function sourceType(c,l){
  if(!preserved(l)||l.source.w*l.source.h>2000000||!l.text)return false;
  if(l.text===l.initial.text){if(l===owner)visibleWidth=l.w;c.drawImage(letterInk(l,l),0,0,l.w,l.h);return true}
  const glyphs=sampleLetters(l,l.text);
  if(!glyphs)return false;
  const total=glyphs.reduce((n,t)=>n+t.width,0);
  if(l===owner)visibleWidth=l.fit?Math.min(l.w,total):total;
  c.save();c.scale(l.fit?Math.min(1,l.w/Math.max(1,total)):1,1);
  let x=0;
  for(const {s,item,width} of glyphs){
   if(s)c.drawImage(letterInk(item,l),s.x,0,s.w,item.source.h,x,l.baseline-item.baseline,s.w,item.source.h);
   x+=width
  }
  c.restore();return true
 }
 function checkText(l,value){
  delete l.draft;
  if(value&&preserved(l)&&value!==l.initial.text){
   const glyphs=sampleLetters(l,value);
   if(!glyphs){l.draft=value;l.reason='The photo lacks matching letters. Import the original font or approve one estimated font for the whole word.';return}
   if(!l.fit&&glyphs.reduce((n,g)=>n+g.width,0)>l.w){
    l.draft=value;l.reason='This word needs more space. Shorten it or choose Fit width.';return
   }
  }
  if(l.row&&value&&!l.fit&&!preserved(l)&&value!==l.initial?.text){
   const m=surface(1,1).getContext('2d');m.font=font(l);
   if(m.measureText(value).width>l.w){l.draft=value;l.reason='This word needs more space. Shorten it or choose Fit width.';return}
  }
  l.text=value
 }
 function notice(){
  const l=active(),box=$('fontNotice');box.hidden=l?.draft===undefined;
  if(box.hidden)return;
  $('draftWord').textContent=l.draft;$('reasonWord').textContent=l.reason;
  $('allowFont').textContent=l.reason.startsWith('This word')?'Fit width':'Use estimated font';
 }
 function approveText(l,custom=false){
  if(l.draft!==undefined){
   if(!custom&&l.reason.startsWith('This word'))l.fit=true;
   else {
    l.fontChosen=true;
    const m=surface(1,1).getContext('2d');m.font=font(l);
    if(!l.fit&&m.measureText(l.draft).width>l.w){
     l.reason='This word needs more space. Shorten it or choose Fit width.';return
    }
   }
   l.text=l.draft;delete l.draft;l.changed=true;
  }
 }
 $('allowFont').onclick=()=>{remember();approveText(active());panel()};
 $('undoDraft').onclick=()=>{const l=active();delete l.draft;panel()};
 $('loadType').onclick=()=>$('fontId').click();
 function cleanWord(l){
  if(!l||l.lock||l.kind!=='Text')return report('Tap an unlocked word or draw around lettering.');
  remember();delete l.draft;l.text='';l.changed=true;l.box=false;l.repairMode='Ink only';
  original=false;category='Edit';setMode('select');panel();report('Text cleaned. Use Original to compare or Undo to restore.')
 }
 function scanWords(line,scale,row,result){
  const boxFor=(b,pad)=>{
   const x=Math.max(0,Math.floor(b.x0/scale)-pad),y=Math.max(0,Math.floor(b.y0/scale)-pad);
   const w=Math.min(base.width,Math.ceil(b.x1/scale)+pad)-x,h=Math.min(base.height,Math.ceil(b.y1/scale)+pad)-y;
   return {x,y,w,h}
  };
  const full=boxFor(line.bbox,Math.max(1,Math.round((line.bbox.y1-line.bbox.y0)/scale*.085)));
  if(full.w<2||full.h<2)return;
  const style=matched(full,line.text.trim());
  for(const word of line.words?.length?line.words:[line]){
   const text=word.text.trim(),box=boxFor(word.bbox,2);
   if(!text||box.w<2||box.h<2)continue;
   const l=matched(box,'');
   l.text=text;l.fit=false;l.row=row;
   for(const k of ['bold','family','italic','size'])l[k]=style[k];
   l.baseline=Math.round((line.baseline?.y0??word.bbox.y1)/scale)-box.y;
   const symbols=word.symbols||[];
   l.letters=symbols.map((s,i)=>{
    const start=i?Math.round((symbols[i-1].bbox.x1+s.bbox.x0)/(2*scale))-box.x:0;
    const end=i+1<symbols.length?Math.round((s.bbox.x1+symbols[i+1].bbox.x0)/(2*scale))-box.x:box.w;
    return {char:s.text,x:start,w:end-start}
   }).filter(s=>s.w>0);
   delete l.initial;l.initial={...l};result.push(l)
  }
 }
 function cropStudio(l){
  if(l?.lock)return report('Unlock the photo to crop.');
  const image=l?.img||base;
  const W=image.width,H=image.height;
  const pane=popup(l?'Crop photo':'Crop canvas',l?'Drag inside the frame to pan. Drag a corner or draw a new frame.':'Draw a frame or adjust the corners. Applying flattens the design. Undo restores the layers.');
  const preview=surface(720,Math.min(801,Math.max(1,Math.round(720*H/W))));
  if(preview.height>800){preview.width=Math.max(1,Math.round(800*W/H));preview.height=800}
  preview.style.cssText='display:block;width:100%;max-height:38dvh;touch-action:none;cursor:crosshair;margin:auto';
  preview.style.width='min(100%,'+(38*W/H)+'dvh)';
  const g=preview.getContext('2d'),sx=preview.width/W,sy=preview.height/H;
  const thumb=surface(preview.width,preview.height);
  if(!l)draw(true);thumb.getContext('2d').drawImage(l?image:canvas,0,0,thumb.width,thumb.height);if(!l)draw();
  const choices=document.createElement('div');choices.className='rail';pane.append(choices,preview);
  const fields=document.createElement('div');fields.className='pair';pane.append(fields);
  let rect={...(l?.crop||{x:0,y:0,w:W,h:H})},ratio=0,oval=!!l?.circle,drag;
  const inputs={};
  function redraw(){
   const x=rect.x*sx,y=rect.y*sy,w=rect.w*sx,h=rect.h*sy;
   for(const k in inputs)inputs[k].value=rect[k];
   g.drawImage(thumb,0,0);g.fillStyle='#14071a99';g.beginPath();g.rect(0,0,preview.width,preview.height);
   if(oval){g.moveTo(x+w,y+h/2);g.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2)}else g.rect(x,y,w,h);
   g.fill('evenodd');g.strokeStyle='white';g.lineWidth=3;g.strokeRect(x,y,w,h);
   g.fillStyle='#ff2154';for(const a of [x,x+w])for(const b of [y,y+h])g.fillRect(a-10,b-10,20,20)
  }
  function fit(x,y,w,h){
   w=clamp(Math.round(w),1,W);h=clamp(Math.round(h),1,H);
   rect={x:clamp(Math.round(x),0,W-w),y:clamp(Math.round(y),0,H-h),w,h};redraw()
  }
  for(const name of ['Free','1:1','3:4','4:3','2:3','3:2','9:16','16:9','Circle','Oval','Reset']){
   make(choices,name,()=>{
    for(const b of choices.children)b.setAttribute('aria-pressed',b.textContent===name);
    const [a,b]=name.split(':').map(Number);ratio=name==='Circle'?1:a/b||0;oval=['Circle','Oval'].includes(name);
    if(ratio){const w=Math.min(W,H*ratio),h=w/ratio;fit((W-w)/2,(H-h)/2,w,h)}
    else if(name==='Reset')fit(0,0,W,H);else redraw()
   })
  }
  for(const [k,name] of Object.entries({x:'Left',y:'Top',w:'Width',h:'Height'})){
   const label=document.createElement('label'),input=inputs[k]=document.createElement('input');
   label.textContent=name;input.type='number';input.min=['x','y'].includes(k)?0:1;
   label.append(input);fields.append(label);
   input.onchange=()=>{
    const v={...rect,[k]:+input.value};
    if(ratio){if(k==='h')v.w=v.h*ratio;v.w=Math.min(W,H*ratio,v.w);v.h=v.w/ratio}
    fit(v.x,v.y,v.w,v.h)
   }
  }
  function pos(e){const r=preview.getBoundingClientRect();return [clamp((e.clientX-r.left)*W/r.width,0,W),clamp((e.clientY-r.top)*H/r.height,0,H)]}
  preview.onpointerdown=e=>{
   preview.setPointerCapture(e.pointerId);
   const [a,b]=pos(e),{x,y,w,h}=rect,m=18*W/preview.clientWidth;
   const corner=Math.min(Math.abs(a-x),Math.abs(a-x-w))<m&&Math.min(Math.abs(b-y),Math.abs(b-y-h))<m;
   drag={a,b,rect,pan:!corner&&a>x&&b>y&&a<x+w&&b<y+h};
   if(corner){drag.a=a<x+w/2?x+w:x;drag.b=b<y+h/2?y+h:y}
  };
  preview.onpointermove=e=>{
   if(!drag)return;
   const [u,v]=pos(e),{a,b,rect:r}=drag;
   if(drag.pan)return fit(r.x+u-a,r.y+v-b,r.w,r.h);
   let w=Math.abs(u-a),h=Math.abs(v-b);
   if(ratio){w=Math.min(w,h*ratio);h=w/ratio}
   fit(u<a?a-w:a,v<b?b-h:b,w,h)
  };
  preview.onpointerup=preview.onpointercancel=()=>drag=null;
  function apply(keep){
   remember();original=false;
   if(l){
    l.crop={...rect};l.circle=oval;l.panX=l.panY=50;l.zoom=100;
    if(!keep){const scale=Math.min(l.w/rect.w,l.h/rect.h);l.w=Math.max(1,Math.round(rect.w*scale));l.h=Math.max(1,Math.round(rect.h*scale))}
   }else{
    draw(true);const {x,y,w,h}=rect,next=surface(w,h),c=next.getContext('2d');
    if(oval){c.beginPath();c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);c.clip()}
    c.drawImage(canvas,-x,-y);base=next;canvas.width=w;canvas.height=h;layers=[];index=-1;fx=defaults()
   }
   pop.close();category='Edit';setMode('select');panel()
  }
  make(pane,'Apply crop',()=>apply(false)).className='go';
  if(l)make(pane,'Fill existing frame',()=>apply(true));
  redraw()
 }
 async function scan(){
  if(scanning||!base)return;
  scanning=true;showScan();const job=serial;let worker,timer,expired=false,complete=false,count=0;
  const notify=s=>{if(!expired&&job===serial){report(s);$('stepId').textContent=s;const percent=s.match(/(\d+)%/);if(percent)$('progressId').value=+percent[1]}};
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
    const text=line.text.trim();if(!text)continue;if(result.length%12===0){await new Promise(r=>setTimeout(r,0));if(expired)return}
    scanWords(line,scale,result.length+1,result);
   }
   if(result.length){layers=result;index=0;undo=[];redo=[];original=false;panel()}
   complete=true;count=result.length;
   notify(result.length?result.length+' word'+(result.length===1?'':'s')+' found · Review the boxes. Mark any missed text manually.':'No text detected. Draw a box with Mark text to continue.');
  }
  notify('Preparing English text detection…');$('workId').inert=true;$('changeId').disabled=true;
  try{await Promise.race([run(),new Promise((_,reject)=>{abortScan=reject;timer=setTimeout(reject,120000)})])}
  catch{notify('Text scan unavailable. Use Mark text or try Rescan.')}
  finally{
   abortScan=null;expired=true;clearTimeout(timer);worker?.terminate();
   const dialog=$('scanning'),edit=$('beginEdit');
   $('manual').hidden=true;edit.hidden=false;
   dialog.querySelector('h2').textContent=complete?'Scan complete':'Continue manually';
   dialog.querySelector('.scanner').hidden=true;$('progressId').hidden=true;
   $('stepId').textContent=count?count+' word'+(count===1?'':'s')+' found. Tap Edit, then tap a word on the photo to type.':'Use Box to mark text or a photo by hand.';
   await new Promise(resolve=>{edit.onclick=resolve;dialog.oncancel=e=>{e.preventDefault();resolve()};edit.focus({preventScroll:true})});
   edit.onclick=null;dialog.close();scanning=false;$('workId').inert=false;$('changeId').disabled=false;
   category='Edit';index=-1;setMode('select');panel();$('toolsId').scrollLeft=0;
   board.scrollIntoView({block:'center'});
  }
 }
 async function imageFile(file,limit=12000000,maxBytes=20*1024*1024){
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>maxBytes)throw Error();
  const img=await createImageBitmap(file);
  const scale=Math.min(1,4096/Math.max(img.width,img.height),Math.sqrt(limit/(img.width*img.height)));
  const out=surface(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)));
  out.getContext('2d').drawImage(img,0,0,out.width,out.height);img.close();return out;
 }
 async function openImage(file){
  if(!file||scanning||loading||base&&!confirm('Replace this design and discard its edits?'))return;
  loading=true;showScan();
  try{
   const picture=await imageFile(file);
   base=picture;fx=defaults();category='Edit';$('gallery').hidden=true;serial++;layers=[];index=-1;undo=[];redo=[];
   canvas.width=base.width;canvas.height=base.height;
   $('sizeId').textContent=base.width+' × '+base.height+' px';
   $('dropId').hidden=true;$('changeId').hidden=false;$('workId').hidden=false;
   $('zoomId').value='100';canvas.style.width='100%';setMode('select');panel();
   await scan();
  }catch{report('Choose a valid JPG, PNG or WebP up to 20 MB.')}
  finally{loading=false;$('scanning').close()}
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
   if(target.texture&&layers.includes(target.texture)){remember();target.texture.texture=img;target.texture.changed=true;panel()}
   else if(target.import){const s=Math.min(base.width/img.width,base.height/img.height)*.55;add({...layer('Image',{x:0,y:0,w:Math.round(s*img.width),h:Math.round(s*img.height)}),img,clear:true})}
   else if(target.target){if(!layers.includes(target.target))return;remember();Object.assign(target.target,{img,crop:null,zoom:100,panX:50,panY:50});panel()}
   else add({...layer('Image',target.box),anchor:{...target.box},img});
  }catch{report('Unable to open that photo. Try a JPG, PNG or WebP up to 20 MB.')}
 };
 $('fontId').onchange=async e=>{
  const l=active(),file=e.target.files[0];e.target.value='';if(!file||!l)return;
  try{
   if(file.size>10000000)throw Error();
   const family='Imported'+fonts.length;
   const face=await new FontFace(family,await file.arrayBuffer()).load();
   if(!layers.includes(l))return;
   document.fonts.add(face);fonts.push(family);customFonts[family]=file;remember();l.family=family;l.fontChosen=true;approveText(l,true);l.changed=true;original=false;panel()
  }catch{report('Could not load this font. Try a TTF or OTF under 10 MB.')}
 };
 for(const m of ['select','replace','fix','cover'])$(m+'Id').onclick=()=>setMode(m);
 $('textId').onclick=()=>{add(layer('Text',{x:Math.round(base.width*.25),y:Math.round(base.height*.4),w:Math.round(base.width*.5),h:Math.round(base.height*.1)}));focusText()};
 $('undoId').onclick=()=>historyId(undo,redo);$('redoId').onclick=()=>historyId(redo,undo);
 $('compareId').onclick=()=>{original=!original;draw()};
 $('zoomId').onchange=e=>{canvas.style.width=e.target.value+'%';draw()};
 $('scanId').onclick=()=>{if(!layers.length||confirm('Rescan the original? A successful scan replaces all edits.'))scan()};
 function point(e){
  const r=canvas.getBoundingClientRect();
  return {x:clamp(Math.round((e.clientX-r.left)*canvas.width/r.width),0,canvas.width),y:clamp(Math.round((e.clientY-r.top)*canvas.height/r.height),0,canvas.height)};
 }
  const board=$('board'),pop=$('pop'),body=$('popBody');
 let brush='#d51542',brushWidth=6,noiseTile;
 const make=(target,title,fn)=>{const b=document.createElement('button');b.textContent=title;b.onclick=fn;target.append(b);return b};
 function popup(title,description=''){
  body.replaceChildren();
  const h=document.createElement('h2');h.textContent=title;body.append(h);
  if(description){const p=document.createElement('p');p.textContent=description;body.append(p)}
  if(!pop.open)pop.showModal();
  return body
 }
 $('closePop').onclick=()=>pop.close();
 function guide(i=0){
  const steps=[['Start with a design','Upload your own badge or choose a template. Nexus AI looks for English text on your device.'],['Tap to rewrite','After scanning, choose Edit. Tap a word and type directly on the photo. Press Done or tap outside to finish. Check the estimated typeface, colour and size. Use Import font if you have the original.'],['Select any area','Hold the picture or choose Box and drag. Pick Text or Photo. Swipe to scroll, or use Move to drag layers.'],['Make it yours','Swipe the tools below the picture. Save a project to keep layers or export a PNG or JPEG. Each download uses one allowance.']];
  popup((i+1)+' / 4   ·   '+steps[i][0],steps[i][1]);
  make(body,i===3?'Start editing':'Next →',()=>i===3?pop.close():guide(i+1)).className='go';
  $('closePop').textContent='Skip tutorial';
  pop.onclose=()=>{try{localStorage.setItem('nm-id-guide2','1')}catch{}$('closePop').textContent='Close';pop.onclose=null}
 }
 $('guide').onclick=()=>guide();
 try{if(!localStorage.getItem('nm-id-guide2'))guide()}catch{guide()}
 function showScan(){
  if($('scanning').open)return;
  $('scanning').querySelector('h2').textContent='Scanning ID with Nexus AI';
  $('scanning').querySelector('.scanner').hidden=false;$('progressId').hidden=false;
  $('beginEdit').hidden=true;$('manual').hidden=false;
  $('scanning').oncancel=e=>{e.preventDefault();abortScan?.()};
  $('progressId').removeAttribute('value');$('stepId').textContent='Preparing your picture…';$('scanning').showModal()
 }
 $('manual').onclick=()=>abortScan?.();
 $('camera').onchange=e=>{openImage(e.target.files[0]);e.target.value=''};
 $('capture').onclick=()=>$('camera').click();
 async function gallery(){
  const g=$('gallery');
  try{
   const url='/api/invoice?action=artwork',r=await fetch(url);
   if(!r.ok)return;
   const {items}=await r.json();if(!items.length)return;
   g.innerHTML='<h2 style="margin-top:18px">Choose a template</h2><div class="rail"></div>';
   for(const item of items){
    const b=make(g.lastChild,item.title,async()=>{
     b.disabled=true;
     try{
      const res=await fetch(url+'&id='+encodeURIComponent(item.id));if(!res.ok)throw Error();
      const {image}=await res.json();if(!/^data:image\/(png|jpeg);base64,/.test(image))throw Error();
      await openImage(await (await fetch(image)).blob())
     }catch{report('Template unavailable. Refresh to see available designs.')}
     finally{b.disabled=false}
    });
    const pic=new Image();pic.alt='';pic.src=item.preview;b.prepend(pic)
   }
  }catch{g.textContent='Unable to load templates. You can still upload a design.'}
 }
 gallery();
 // A real input handles keyboard, selection and composition. The canvas
 // remains the visible text renderer so preview and export share the same glyphs.
 const inline=$('inlineWord'),measure=surface(1,1).getContext('2d');
 let owner=null,visibleWidth=null;
 function placeWord(){
  const l=owner;if(!l)return;
  const scale=canvas.getBoundingClientRect().width/canvas.width;
  if(!scale)return;
  const px=Math.max(1,l.size*scale),size=Math.max(16,px),sy=px/size;
  measure.font=(l.italic?'italic ':'')+(l.bold?'700 ':'400 ')+size+'px '+l.family;
  measure.letterSpacing=(l.spacing||0)*scale/sy+'px';
  const width=measure.measureText(inline.value).width*sy;
  const frame=l.w*scale, actual=visibleWidth!==null?visibleWidth*scale:(l.fit?Math.min(frame,width):width);
  const sx=sy*(width&&actual?actual/width:1);
  const w=Math.max(5,actual),h=Math.max(12,l.h*scale);
  const offset=(frame-w)*(l.align==='right'?1:l.align==='center'?0.5:0);
  const cx=canvas.offsetLeft+l.x*scale+offset+w/2,cy=canvas.offsetTop+(l.y+l.h/2)*scale;
  Object.assign(inline.style,{font:measure.font,letterSpacing:measure.letterSpacing||'0px',
   width:(w/sx+2)+'px',height:h/sy+'px',lineHeight:h/sy+'px',
   left:cx+'px',top:cy+'px',transform:'translate(-50%,-50%) rotate('+l.angle+'deg) scale('+sx+','+sy+')'});
 }
 new ResizeObserver(placeWord).observe(canvas);
 inline.onblur=()=>{owner=null;inline.hidden=true;inline.value=''};
 inline.onkeydown=e=>{
  if(!e.isComposing&&e.key==='Enter'){e.preventDefault();inline.blur()}
 };
 inline.oninput=()=>{
  const field=$('field-text');
  if(owner!==active()||!field)return;
  visibleWidth=null;field.value=inline.value;field.dispatchEvent(new Event('input',{bubbles:true}));placeWord()
 };
 function focusText(){
  const l=active();if(!l||l.kind!=='Text'||l.lock||l.hide)return;
  owner=l;visibleWidth=l.source&&!l.changed?l.w:null;draw();inline.value=l.draft??l.text;inline.hidden=false;placeWord();
  inline.focus({preventScroll:true});inline.select();
  inline.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function choose(box,hit=-1){
  popup('What’s in this area?','Choose how to edit the selection.');
  const row=document.createElement('div');row.className='pair';body.append(row);
  make(row,'Aa   Text',()=>{
   pop.close();category='Edit';
   if(hit>=0&&layers[hit].kind==='Text'){index=hit;setMode('select');panel()}
   else {const l=matched(box,'');add(l)}
   focusText()
  }).className='go';
  make(row,'▧   Photo',()=>{pop.close();pending=hit>=0&&layers[hit].img?{target:layers[hit]}:{box};$('swapId').click()});
  make(body,'Move or crop this photo',()=>{
   pop.close();category='Edit';
   if(hit>=0&&layers[hit].img){index=hit;panel()}
   else{
    const img=surface(box.w,box.h);
    img.getContext('2d').drawImage(base,-box.x,-box.y);
    add({...layer('Image',box),anchor:{...box},img})
   }
   setMode('move');toolbar();board.scrollIntoView({block:'center'})
  });
  make(body,'Draw a different box',()=>{pop.close();setMode('box')}).style.marginTop='10px'
 }
 const inside=(l,x,y)=>{
  const a=l.angle*Math.PI/180,dx=x-l.x-l.w/2,dy=y-l.y-l.h/2;
  return !l.hide&&!l.lock&&Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<=l.w/2&&Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<=l.h/2
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(original||gesture||!e.isPrimary||mode==='pan')return;
  if(owner)inline.blur();
  const {x,y}=point(e),hit=layers.findLastIndex(l=>inside(l,x,y));
  canvas.setPointerCapture(e.pointerId);
  if(mode==='clean'){gesture={x,y,hit,box:{x,y,w:0,h:0}};return}
  if(mode==='select'){
   gesture={x,y,hit};
   hold=setTimeout(()=>{
    if(!gesture)return;gesture=null;
    const l=layers[hit],w=Math.round(canvas.width*.32),h=Math.round(canvas.height*.22);
    choose(l?{x:l.x,y:l.y,w:l.w,h:l.h}:{x:clamp(x-w/2,0,canvas.width-w),y:clamp(y-h/2,0,canvas.height-h),w,h},hit)
   },520);return
  }
  if(mode==='pen'||mode==='curve'){gesture={x,y,points:[{x,y}]};return}
  if(mode!=='move'){gesture={x,y,box:{x,y,w:0,h:0}};return}
  const prev=active(),r=12*canvas.width/canvas.clientWidth;
  const resize=prev&&!prev.lock&&!prev.hide&&Math.abs(prev.x+prev.w-x)<r&&Math.abs(prev.y+prev.h-y)<r;
  if(!resize)index=hit;
  panel();if(active())gesture={x,y,start:{...active()},resize}
 };
 canvas.onpointermove=e=>{
  const g=gesture;if(!g||!e.isPrimary)return;
  const {x,y}=point(e),dx=x-g.x,dy=y-g.y;
  if(mode==='select'){if(Math.hypot(dx,dy)>7*canvas.width/canvas.clientWidth){clearTimeout(hold);gesture=null}return}
  if(g.points){g.points.push({x,y})}
  else if(g.box)g.box={x:Math.min(x,g.x),y:Math.min(y,g.y),w:Math.abs(dx),h:Math.abs(dy)};
  else{
   if(!g.saved){remember();g.saved=true}
   const l=active(),s=g.start;l.changed=true;
   const snap=(v,n)=>fx.snap?Math.round(v/n*fx.rows)*n/fx.rows:v;
   if(g.resize){l.w=Math.max(3,snap(s.w+dx,canvas.width));l.h=Math.max(3,snap(s.h+dy,canvas.height));l.size=clamp(Math.round(s.size*l.h/s.h),1,2000)}
   else{l.x=snap(s.x+dx,canvas.width);l.y=snap(s.y+dy,canvas.height)}
  }
  draw()
 };
 canvas.onpointercancel=()=>{clearTimeout(hold);gesture=null;draw()};
 canvas.onpointerup=e=>{
  clearTimeout(hold);if(!gesture||!e.isPrimary)return;
  const {box,points,hit}=gesture;gesture=null;
  if(mode==='select'){index=hit;category='Edit';panel();if(hit>=0){e.preventDefault();focusText()}return}
  if(mode==='clean'){
   if(box.w<5||box.h<5){
    if(hit>=0)index=hit;
    return cleanWord(layers[hit])
   }
   if(box.w*box.h>2000000){draw();return report('Select a smaller area around the text.')}
   const l=matched(box,'');l.changed=true;l.text='';add(l);report('Selection cleaned. Use Undo to restore.');return
  }
  if(points){if(points.length>1)addPath(points);return}
  if(!box){panel();return}
  if(box.w<4||box.h<4){draw();return}
  const m=mode;setMode('select');
  if(m==='box')choose(box);
  else if(m==='replace'){pending={box};$('swapId').click()}
  else if(m==='fix'){category='Edit';add(matched(box,''));focusText()}
  else if(m==='crop'){
   if(!confirm('Keep this area and flatten the layers? Undo restores the design.'))return;
   const next=surface(box.w,box.h);draw(true);next.getContext('2d').drawImage(canvas,-box.x,-box.y);
   remember();base=next;canvas.width=box.w;canvas.height=box.h;fx=defaults();layers=[];index=-1;panel()
  }else add(layer('Cover',box))
 };
 function texture(c,l){
  const p=c.createPattern(l.texture,'repeat');p.setTransform(new DOMMatrix().scale(l.w/l.texture.width,l.h/l.texture.height));return p
 }
 function arcText(c,l){
  const arr=Array.from(l.text);if(!arr.length)return;
  const rad=l.curve*Math.PI/180,r=Math.max(l.size/2,Math.min(l.w,c.measureText(l.text).width)/Math.abs(rad));
  c.save();c.textAlign='center';c.translate(l.w/2,l.h/2+l.size*.32);
  arr.forEach((ch,i)=>{const a=rad*((i+.5)/arr.length-.5);c.save();c.translate(Math.sin(a)*r*Math.sign(rad),(1-Math.cos(a))*r*Math.sign(rad));c.rotate(a);c.fillText(ch,0,0);c.restore()});c.restore()
 }
 function strokePath(c,pts,color,width,curve,bend){
  c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  const a=pts[0],z=pts.at(-1);c.moveTo(a.x,a.y);
  if(curve)c.quadraticCurveTo((a.x+z.x)/2,(a.y+z.y)/2+bend,z.x,z.y);
  else for(const pt of pts)c.lineTo(pt.x,pt.y);
  c.stroke();c.restore()
 }
 function addPath(points){
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(4,Math.max(...xs)-x),h=Math.max(4,Math.max(...ys)-y);
  const l=layer('Drawing',{x,y,w,h});l.points=points.map(p=>({x:(p.x-x)/w,y:(p.y-y)/h}));l.vector=mode;l.bend=Math.round(-canvas.height*.12);l.weight=brushWidth;l.color=brush;category='Edit';add(l)
 }
 const pathsId={'■':'M0 0H100V100H0Z','●':'M50 0A50 50 0 1 1 49.99 0Z','◠':'M0 100A50 100 0 0 1 100 100Z','➜':'M0 40H65V18L100 50 65 82V60H0Z','▲':'M50 0L100 100H0Z','◣':'M0 0L100 100H0Z','★':'M50 0L62 36H100L69 59 81 96 50 74 19 96 31 59 0 36H38Z','♥':'M50 98Q-25 38 11 10Q32 -5 50 20Q68 -5 89 10Q125 38 50 98Z','ϟ':'M43 0H87L57 40H90L26 100 40 55H10Z','◆':'M50 0L100 50 50 100 0 50Z','⬟':'M50 0L100 38 80 100 20 100 0 38Z','⬢':'M25 0H75L100 50 75 100H25L0 50Z','▰':'M0 5H100V75H40L10 100 16 75H0Z','☁':'M50 0C-5 0 -13 52 19 69L4 99 42 80C115 87 125 0 50 0Z','↔':'M0 50L25 15V40H75V15L100 50 75 85V60H25V85Z','↓':'M40 0H60V70H85L50 100 15 70H40Z','⯃':'M30 0H70L100 30V70L70 100H30L0 70V30Z','✕':'M15 0L50 35 85 0 100 15 65 50 100 85 85 100 50 65 15 100 0 85 35 50 0 15Z','⬥':'M0 16H72L100 50 72 84H0Z','◒':'M50 0H100V50A50 50 0 1 1 50 0Z'};
 function paintVector(c,l){
  if(l.points)return strokePath(c,l.points.map(p=>({x:p.x*l.w,y:p.y*l.h})),l.color,l.weight,l.vector==='curve',l.bend);
  c.scale(l.w/100,l.h/100);c.fillStyle=l.color;c.fill(new Path2D(pathsId[l.vector]))
 }
 function effects(c){
  const w=canvas.width,h=canvas.height;c.save();
  if(fx.brightness!==100||fx.contrast!==100||fx.saturation!==100||fx.hue!==0){
   c.filter='brightness('+fx.brightness+'%) contrast('+fx.contrast+'%) saturate('+fx.saturation+'%) hue-rotate('+fx.hue+'deg)';
   c.globalCompositeOperation='copy';c.drawImage(canvas,0,0);c.filter='none'
  }
  c.globalCompositeOperation='source-atop';
  if(fx.vignette){const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);g.addColorStop(.25,'transparent');g.addColorStop(1,'black');c.globalAlpha=fx.vignette/100;c.fillStyle=g;c.fillRect(0,0,w,h)}
  if(fx.noise){
   if(!noiseTile){noiseTile=surface(160,160);const g=noiseTile.getContext('2d'),d=g.createImageData(160,160);
    for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*256;d.data[i+3]=255}g.putImageData(d,0,0)}
   c.globalAlpha=fx.noise/200;c.fillStyle=c.createPattern(noiseTile,'repeat');c.fillRect(0,0,w,h)
  }
  if(fx.stripes){c.globalAlpha=fx.stripes/100;c.lineWidth=3;c.strokeStyle='#000';c.beginPath();for(let x=-h;x<w;x+=12){c.moveTo(x,0);c.lineTo(x+h,h)}c.stroke()}
  c.restore()
 }
 const iconsId={Edit:'M4 20l4-1L21 6l-4-4L4 15zM14 5l4 4',Text:'M4 7V4h16v3M12 4v16M8 20h8',Add:'M4 12h16M12 4v16',Layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',Canvas:'M3 6h18v13H3zM4 17l5-6 4 4 3-3 5 5',Effects:'M4 20L18 6M12 6l6 6M6 2v6M3 5h6M19 15v6M16 18h6',File:'M5 2h10l5 5v15H5zM14 2v6h6M9 13h7M9 17h5'};
 function adjust(name,min,max,value,apply,type='range'){
  $('tray').hidden=true;const more=$('moreId');more.hidden=false;more.replaceChildren();
  const label=document.createElement('label'),input=document.createElement('input'),cap=document.createElement('b');
  input.type=type;input.min=min;input.max=max;input.value=value;cap.textContent=name+' · '+value;
  label.append(cap,input);more.append(label);let started=false;
  input.oninput=()=>{if(!started){remember();started=true}cap.textContent=name+' · '+input.value;original=false;apply(type==='color'?input.value:Number(input.value));draw();scheduleDraft()};
  input.onchange=()=>started=false;make(more,'Done',()=>panel())
 }
 function change(fn,mark=true){
  const l=active();if(!l)return report('Select a layer first.');
  if(l.lock&&mark)return report('Unlock the layer first.');
  remember();original=false;fn(l);if(mark)l.changed=true;panel()
 }
 function palette(title,values,apply){
  const d=document.createElement('div');d.className='grid';popup(title).append(d);
  for(const v of values)make(d,v,()=>{pop.close();apply(v)})
 }
 function shape(v){
  const w=Math.round(Math.min(base.width,base.height)*.3);category='Edit';
  add({...layer('Shape',{x:Math.round((base.width-w)/2),y:Math.round((base.height-w)/2),w,h:w}),color:brush,vector:v});setMode('move')
 }
 function addText(text){
  category='Edit';$('textId').click();
  if(text){active().text=text;panel()}
 }
 function toolbar(){
  const cats=$('categories'),tools=$('toolsId'),l=active();
  if(!cats.children.length)for(const [key,path] of Object.entries(iconsId)){
   const b=make(cats,key,()=>{category=key;tools.scrollLeft=0;panel()});b.dataset.name=key;
   b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>')
  }
  for(const b of cats.children)b.setAttribute('aria-pressed',category===b.dataset.name);
  const scroll=tools.scrollLeft;tools.replaceChildren();$('tray').hidden=!['Text','Edit','Layers'].includes(category);$('moreId').hidden=true;
  $('layersId').style.order=category==='Layers'?'-1':'1';
  $('layersId').style.display=category==='Layers'?'grid':'none';
  $('inspector').style.display=category==='Layers'?'none':'grid';
  const tool=(t,f)=>make(tools,t,f),pick=(t,m)=>tool(t,()=>{setMode(m);toolbar();board.scrollIntoView({block:'center'})}).setAttribute('aria-pressed',mode===m);
  const field=(title,key)=>tool(title,()=>{const input=$('field-'+key);if(!input)return report('Select an unlocked text layer first.');input.scrollIntoView({block:'nearest'});input.focus();if(input.type==='color')input.click()});
  const fxTool=(key,min,max)=>tool(key[0].toUpperCase()+key.slice(1),()=>adjust(key,min,max,fx[key],v=>fx[key]=v));
  if(category==='Edit'){
   pick('Tap','select');pick('Clean text','clean');pick('▢ Box','box');pick('✥ Move','move');
   if(l?.img){tool('Crop photo',()=>cropStudio(l));tool('Swap photo',()=>{if(!l.lock){pending={target:l};$('swapId').click()}})}
   pick('Replace photo','replace');tool('Crop canvas',()=>cropStudio());pick('Mark text','fix');pick('Cover','cover');pick('Pan','pan');
   tool('Rescan',()=>$('scanId').click());tool('＋ Text',()=>addText())
  }
  if(category==='Text'){
   tool('＋ Text',()=>addText());tool('Edit',focusText);field('Colour','color');field('Font','family');field('Size','size');field('Curve','curve');field('Spacing','spacing');field('Padding','pad');field('Alignment','align');
   tool('Styles',()=>{if(l?.kind!=='Text')return report('Select text first.');popup('Text styles');for(const [title,family,bold,italic] of [['Headline','Arial',true,false],['Editorial','Georgia',false,true],['Typewriter','Courier New',false,false],['Simple','system-ui',false,false]])make(body,title,()=>{pop.close();change(v=>Object.assign(v,{family,bold,italic}))}).style.fontFamily=family});
   tool('Case',()=>l?.kind==='Text'&&change(v=>v.text=v.text===v.text.toUpperCase()?v.text.toLowerCase():v.text.toUpperCase()))
  }
  if(category==='Add'){
   tool('Text',()=>addText());tool('Shapes',()=>palette('Shapes',Object.keys(pathsId),shape));tool('Stickers',()=>palette('Stickers',Array.from('⭐🎉🏆💡💎🎨🎤⚽🔥🌈🌟💜🌻🚀🌍📷'),addText));
   tool('Import',()=>{pending={import:true};$('swapId').click()});pick('Draw','pen');pick('Bézier','curve');tool('Arrow',()=>shape('➜'));
   tool('Ink',()=>adjust('Brush colour',0,0,brush,v=>brush=v,'color'));tool('Brush size',()=>adjust('Brush size',1,90,brushWidth,v=>brushWidth=v));
   tool('Date',()=>addText(new Date().toLocaleDateString('en-GB')));tool('Quote',()=>addText('Make today count.'))
  }
  if(category==='Layers'){
   tool('Edit',()=>{category='Edit';panel();focusText()});tool(l?.lock?'Unlock':'Lock',()=>change(v=>v.lock=!v.lock,false));
   tool(l?.hide?'Show':'Hide',()=>change(v=>v.hide=!v.hide,false));
   tool('Copy',()=>{if(!l||l.lock)return;const v={...l,x:l.x+12,y:l.y+12,source:null,anchor:null,initial:null,hide:false};add(v)});
   for(const front of [true,false])tool(front?'To front':'To back',()=>change(v=>{if(v.lock)return;layers.splice(index,1);if(front)index=layers.push(v)-1;else{layers.unshift(v);index=0}},false));
   tool('Centre',()=>change(v=>{v.x=Math.round((canvas.width-v.w)/2);v.y=Math.round((canvas.height-v.h)/2)}));
   for(const [title,x,y] of [['←',-1,0],['↑',0,-1],['→',1,0],['↓',0,1]])tool(title,()=>change(v=>{v.x+=x;v.y+=y}));
   tool('Delete',()=>change(v=>{if(v.source){v.hide=true}else{layers.splice(index,1);index--}}))
  }
  if(category==='Canvas'){
   for(const key of ['grid','snap'])tool(key==='grid'?'Grid':'Snap',()=>{remember();fx[key]=!fx[key];panel()}).setAttribute('aria-pressed',fx[key]);
   fxTool('rows',2,16);tool('Crop',()=>cropStudio());pick('Quick crop','crop');
   tool('Image size',()=>openExport(true));tool('Colour',()=>adjust('Background',0,0,fx.back,v=>{fx.fill='Colour';fx.back=v},'color'));
   for(const fill of ['Transparent','Original'])tool(fill,()=>{original=false;remember();fx.fill=fill;panel()});
   tool('Gallery',()=>$('sourceId').click());tool('Camera',()=>$('camera').click())
  }
  if(category==='Effects'){
   for(const [k,a,b] of [['brightness',0,200],['contrast',0,200],['saturation',0,250],['hue',-180,180],['vignette',0,100],['noise',0,100],['stripes',0,100]])fxTool(k,a,b);
   tool('Rotate 90°',()=>{
    if(!confirm('Rotate and flatten the artwork? You can undo or rescan.'))return;
    draw(true);const n=surface(canvas.height,canvas.width),g=n.getContext('2d');g.translate(n.width,0);g.rotate(Math.PI/2);g.drawImage(canvas,0,0);
    remember();base=n;canvas.width=n.width;canvas.height=n.height;fx=defaults();index=-1;layers=[];original=false;panel()
   });tool('Reset effects',()=>{remember();for(const k of ['brightness','contrast','saturation','hue','noise','vignette','stripes'])fx[k]=defaults()[k];panel()})
  }
  if(category==='File'){
   tool('Save project · 1 export',saveProject);tool('Open project',()=>$('project').click());tool('Autosave',autoToggle);tool('Recover',recover);
   tool('Image / Share',()=>openExport());tool('Tutorial',()=>guide());tool('Exit',()=>{if(confirm('Exit this editor? Save any edits first.'))location.assign('/?action=dashboard')})
  }
  tools.scrollLeft=scroll
 }
 $('expand').onclick=()=>$('workId').classList.toggle('full');
 $('changeId').onclick=()=>{popup('New design','Save your work first. Opening another picture will clear these edits.');make(body,'Choose picture',()=>{pop.close();$('sourceId').click()});make(body,'Templates',()=>{if(confirm('Close this design and return to templates?'))location.reload()})};
 function openExport(custom=false){
  const review=layers.findIndex(l=>!l.hide&&l.draft!==undefined);
  if(review>=0){index=review;category='Edit';setMode('select');panel();$('fontNotice').scrollIntoView({block:'center'});return}
  $('quality').value=custom?'Custom':'Default';$('quality').onchange();$('sizeId').textContent=canvas.width+' × '+canvas.height+' px';$('download').showModal()
 }
 $('exportMenu').onclick=()=>openExport();
 $('cancelId').onclick=()=>$('download').close();
 $('quality').onchange=()=>{
  const edge=[0,640,1024,1920,2560,3840,0][$('quality').selectedIndex],s=edge?edge/Math.max(canvas.width,canvas.height):1;
  $('ew').value=Math.max(1,Math.round(canvas.width*s));$('eh').value=Math.max(1,Math.round(canvas.height*s))
 };
 $('ew').oninput=$('eh').oninput=()=>$('quality').value='Custom';
 async function exportId(share){
  const w=+$('ew').value,h=+$('eh').value;
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||Math.max(w,h)>6000||w*h>16000000)return alert('Choose dimensions up to 6,000 px per side and 16 megapixels total.');
  if(loading||scanning)return;
  const jpeg=$('formatId').value==='JPEG';loading=true;$('saveId').disabled=$('shareId').disabled=true;
  try{
   const out=surface(w,h),g=out.getContext('2d');if(jpeg){g.fillStyle='white';g.fillRect(0,0,w,h)}
   draw(true);g.imageSmoothingQuality='high';g.drawImage(canvas,0,0,w,h);draw();
   const blob=await new Promise(resolve=>out.toBlob(resolve,jpeg?'image/jpeg':'image/png',.96));if(!blob)throw Error();
   const file=new File([blob],'NexusMeld-design.'+(jpeg?'jpg':'png'),{type:blob.type});
   if(share&&!navigator.canShare?.({files:[file]}))return alert('File sharing is unavailable here. Use Download.');
   if(await window.nmExport(()=>{
    $('download').close();
    if(!share)downloadFile(file,file.name);
    else navigator.share({files:[file]}).catch(()=>{popup('Share cancelled','Your export is ready. You can download it without using another allowance.');make(body,'Download',()=>downloadFile(file,file.name))})
   }))report('Export ready · '+file.name)
  }catch{report('Could not export. Check your allowance before retrying.')}
  finally{draw();loading=false;$('saveId').disabled=$('shareId').disabled=false}
 }
 function downloadFile(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 $('saveId').onclick=()=>exportId(false);$('shareId').onclick=()=>exportId(true);
 const draftKey='nm.edit.%%draftKey%%';
 let auto=false;
 try{auto=localStorage.getItem(draftKey)==='yes'}catch{}
 const dataUrl=file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
 async function pack(){
  const project={format:'NexusMeld-2',base:base.toDataURL(),fx,layers:layers.map(l=>({...l,img:l.img?.toDataURL(),texture:l.texture?.toDataURL()})),fonts:{}};
  for(const [family,file] of Object.entries(customFonts))if(project.layers.some(l=>l.family===family))project.fonts[family]=await dataUrl(file);
  const blob=new Blob([JSON.stringify(project)],{type:'application/json'});if(blob.size>64000000)throw Error();return blob
 }
 async function saveProject(){
  if(draftKey.endsWith('.preview'))return report('Project files are disabled in support preview.');
  if(loading||scanning)return;
  loading=true;
  try{
   const file=await pack();
   if(await window.nmExport(()=>downloadFile(file,'NexusMeld.nexus')))report('Project downloaded.')
  }catch{report('Could not save the project. Check its size and your export allowance.')}
  finally{loading=false}
 }
 function storeProject(action,data){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('NexusMeld-Editor',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('drafts');
   req.onerror=reject;req.onsuccess=()=>{
    const db=req.result,t=db.transaction('drafts','readwrite'),s=t.objectStore('drafts');
    const op=action==='put'?s.put(data,draftKey):s[action](draftKey);
    t.oncomplete=()=>{db.close();resolve(op.result)};t.onabort=reject
   }
  })
 }
 function scheduleDraft(){
  clearTimeout(draftTimer);if(!auto||!base||scanning)return;
  draftTimer=setTimeout(async()=>{try{const blob=await pack();if(auto)await storeProject('put',blob)}catch{report('Autosave failed. Save a project file instead.')}},1200)
 }
 function autoToggle(){
  if(draftKey.endsWith('.preview'))return;
  if(!confirm(auto?'Turn off autosave and clear the local draft?':'Save a recovery copy on this browser? Use only on a private device.'))return;
  auto=!auto;try{localStorage.setItem(draftKey,auto?'yes':'no')}catch{}
  if(!auto)storeProject('delete').catch(()=>report('Could not remove local draft.'));else scheduleDraft();
  report(auto?'Autosave enabled on this browser.':'Autosave off.')
 }
 async function unpack(file){
  if(!file||loading||scanning||base&&!confirm('Replace the current design?'))return;
  loading=true;
  try{
   if(file.size>64000000)throw Error();
   const p=JSON.parse(await file.text());
   if(p.format!=='NexusMeld-2'||!Array.isArray(p.layers)||p.layers.length>3000)throw Error();
   async function decode(src){
    if(!src.startsWith('data:image/png;base64,'))throw Error();
    return imageFile(new Blob([Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/png'}),12000000,48000000)
   }
   const picture=await decode(p.base);
   for(const l of p.layers){
    if(![l.x,l.y,l.w,l.h,l.size,l.angle].every(n=>Number.isFinite(n)&&Math.abs(n)<50000)||typeof l.text!=='string'||l.text.length>10000)throw Error();
    if(l.source&&(![l.source.x,l.source.y,l.source.w,l.source.h].every(Number.isFinite)||l.source.w>4096||l.source.h>4096))throw Error();
    if(l.points&&(!Array.isArray(l.points)||l.points.length>200000||!l.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))))throw Error();
    if(typeof l.family!=='string'||typeof l.kind!=='string'||l.w<=0||l.h<=0)throw Error();
    if(l.img)l.img=await decode(l.img);if(l.texture)l.texture=await decode(l.texture);
    if(l.draft!==undefined&&(typeof l.draft!=='string'||typeof l.reason!=='string'))throw Error();
    if(l.source){
     if(![l.source.x,l.source.y,l.source.w,l.source.h].every(Number.isInteger)||l.source.w<1||l.source.h<1||l.source.x<0||l.source.y<0||l.source.x+l.source.w>picture.width||l.source.y+l.source.h>picture.height)throw Error();
     const orig=l.initial||l;
     l.initial={...layer('Text',l.source),...l.source,source:l.source,text:String(orig.text||''),size:+orig.size||l.size,family:String(orig.family),color:String(orig.color),bg:String(orig.bg),bold:!!orig.bold,italic:!!orig.italic,row:l.row,letters:l.letters,baseline:l.baseline,fit:!!orig.fit,sensitivity:96,repairMode:l.repairMode||'Ink only'};
    }
    if(l.letters&&(!Array.isArray(l.letters)||l.letters.some(s=>!s||typeof s.char!=='string'||!Number.isFinite(s.x)||!Number.isFinite(s.w))))throw Error();
    if(l.anchor&&(![l.anchor.x,l.anchor.y,l.anchor.w,l.anchor.h].every(Number.isInteger)||l.anchor.w<1||l.anchor.w>4096||l.anchor.h<1||l.anchor.h>4096))throw Error();
   }
   for(const [family,src] of Object.entries(p.fonts||{})){
    if(!/^Imported[0-9]+$/.test(family)||!src.startsWith('data:'))throw Error();
    const f=new Blob([Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0))]);
    const face=await new FontFace(family,await f.arrayBuffer()).load();document.fonts.add(face);if(!fonts.includes(family))fonts.push(family);customFonts[family]=f
   }
   base=picture;layers=p.layers;fx={...defaults(),...p.fx};fx.rows=clamp(Math.round(+fx.rows)||4,2,16);
   serial++;undo=[];redo=[];index=layers.length-1;category='Edit';canvas.width=base.width;canvas.height=base.height;
   $('dropId').hidden=$('gallery').hidden=true;$('changeId').hidden=$('workId').hidden=false;setMode('select');panel();report('Project opened.')
  }catch{report('Unable to open this project. Choose a valid NexusMeld .nexus file.')}
  finally{loading=false}
 }
 async function recover(){
  try{const file=await storeProject('get');if(!file)return report('No saved draft in this browser.');await unpack(file)}
  catch{report('Draft storage is unavailable.')}
 }
 $('resume').onclick=recover;$('draft').onclick=()=>$('project').click();
 $('project').onchange=e=>{unpack(e.target.files[0]);e.target.value=''};
 $('inspector').addEventListener('input',scheduleDraft);

 return;
}
