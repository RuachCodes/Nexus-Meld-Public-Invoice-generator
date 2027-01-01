(() => {
'use strict';
const E=window.InvoiceEngine,$=id=>document.getElementById(id),fields=[...document.querySelectorAll('[data-field]')];
const DRAFT_KEY='nexus-meld-public-invoice-v1',THEME_KEY='nexus-meld-public-theme-v1',MAX_LOGO_BYTES=10*1024*1024;
let data,logoImage=null,logoData='',palette=[],frame=0,toastTimer=0,loadingLogo=0,exporting=false;
const safeTheme=t=>t==='dark'?'dark':'light';
function localDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function defaultData(){const today=new Date(),due=new Date(today);due.setDate(due.getDate()+14);return {invoiceNo:'INV-'+localDate(today).replace(/-/g,'')+'-'+String(Math.floor(1000+Math.random()*9000)),issued:localDate(today),due:localDate(due),currency:'NGN',project:'',business:'',businessEmail:'',businessPhone:'',businessAddress:'',taxId:'',client:'',clientEmail:'',clientPhone:'',clientAddress:'',discountType:'percent',discount:0,tax:0,paid:0,payment:'',notes:'',accent:'#e71d3c',documentTheme:safeTheme(document.documentElement.dataset.theme),style:'neumorphism',items:[{description:'',qty:1,rate:0}]};}
function toast(message){$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4200);}
function setWebsiteTheme(t){const theme=safeTheme(t);document.documentElement.dataset.theme=theme;if(data){data.documentTheme=theme;schedule();}$('theme-icon').textContent=theme==='dark'?'☀':'☾';$('theme-label').textContent=theme==='dark'?'Light':'Dark';$('site-theme').setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' website and invoice theme');try{localStorage.setItem(THEME_KEY,theme);}catch{}}
function setLogoUI(){const has=!!logoData;$('logo-thumb').hidden=!has;$('upload-icon').hidden=has;$('remove-logo').hidden=!has;$('upload-label').textContent=has?'Business logo added':'Business logo (optional)';if(has)$('logo-thumb').src=logoData;else $('logo-thumb').removeAttribute('src');}
function makeInput(kind,value,i,name,attrs={}){
 const wrap=document.createElement('div');wrap.className='field';const label=document.createElement('label');const input=document.createElement(kind==='textarea'?'textarea':'input');input.id='item-'+i+'-'+name;label.htmlFor=input.id;label.textContent=name==='description'?'Description':name==='qty'?'Quantity':'Unit price';input.value=value;input.dataset.item=String(i);input.dataset.prop=name;
 if(kind==='textarea'){input.rows=2;input.maxLength=240;input.placeholder='Product or service description';}else{input.type='number';input.min='0';input.max=name==='qty'?'10000':'10000000';input.step=name==='qty'?'0.001':String(1/10**E.digits(data.currency));}
 Object.assign(input,attrs);wrap.append(label,input);return wrap;
}
function renderItems(){
 const root=$('items');root.replaceChildren();
 data.items.forEach((item,i)=>{const card=document.createElement('div');card.className='line-item';const top=document.createElement('div');top.className='line-head';const label=document.createElement('span');label.textContent='Item '+(i+1);const rm=document.createElement('button');rm.type='button';rm.className='remove-item';rm.textContent='Remove';rm.disabled=data.items.length===1;rm.onclick=()=>{data.items.splice(i,1);renderItems();schedule();};top.append(label,rm);const row=document.createElement('div');row.className='fields two';row.append(makeInput('number',item.qty,i,'qty'),makeInput('number',item.rate,i,'rate'));const total=document.createElement('p');total.className='line-item-total';total.id='item-total-'+i;card.append(top,makeInput('textarea',item.description,i,'description'),row,total);root.append(card);});$('add-item').disabled=data.items.length>=E.MAX_ITEMS;
}
function sync(){for(const f of fields)f.value=data[f.dataset.field];renderItems();setLogoUI();schedule();}
function schedule(){if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=0;refresh();});}
function refresh(){
 try{const result=E.calculate(data);$('balance').textContent=E.money(result.balance,result.c);for(const [i,item] of result.items.entries()){const el=$('item-total-'+i);if(el)el.textContent=E.money(item.amount,result.c);}
 $('discount').max=data.discountType==='percent'?'100':'100000000';$('paid').max='100000000';$('paid').step=String(1/10**E.digits(result.c));$('discount').step=data.discountType==='percent'?'0.01':$('paid').step;
 const pages=E.buildPages(data,logoImage,1.25);for(const [i,p] of pages.entries()){p.setAttribute('role','img');p.setAttribute('aria-label','Invoice preview page '+(i+1)+' of '+pages.length);}
 $('preview-pages').replaceChildren(...pages);$('page-count').textContent='A4 · '+pages.length+(pages.length===1?' page':' pages');$('status').textContent='';
 }catch(e){console.error(e);$('status').textContent='Preview could not be rendered. Try a shorter invoice or reload the page.';}
}
async function decodeImage(src){const img=new Image();img.src=src;await img.decode();return img;}
async function uploadLogo(file){
 if(!file)return;
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>MAX_LOGO_BYTES){toast('Choose a PNG, JPG or WebP file under 10 MB.');return;}
 const ticket=++loadingLogo;const url=URL.createObjectURL(file);
 try{
  const img=await decodeImage(url);if(ticket!==loadingLogo)return;
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40000000)throw Error('Image dimensions are too large.');
  const cv=document.createElement('canvas'),ratio=Math.min(1,800/Math.max(img.naturalWidth,img.naturalHeight));cv.width=Math.max(1,Math.round(img.naturalWidth*ratio));cv.height=Math.max(1,Math.round(img.naturalHeight*ratio));cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
  const nextData=cv.toDataURL('image/png');const nextLogo=await decodeImage(nextData);if(ticket!==loadingLogo)return;
  const sample=document.createElement('canvas');sample.width=sample.height=64;const ctx=sample.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);
  palette=E.extractPalette(ctx.getImageData(0,0,64,64).data);logoData=nextData;logoImage=nextLogo;data.accent=palette[0];setLogoUI();schedule();toast('Logo uploaded and colors detected.');
 }catch(e){toast('Could not load this logo. Try another image.');}finally{URL.revokeObjectURL(url);$('logo-input').value='';}
}
function clearLogo(){loadingLogo++;logoImage=null;logoData='';palette=[];data.accent='#e71d3c';$('logo-input').value='';setLogoUI();schedule();}
function validatedDraft(raw){const d=defaultData();if(!raw||typeof raw!=='object')throw Error('Invalid draft');
 for(const f of fields){const k=f.dataset.field,val=raw[k];if(typeof d[k]==='number')d[k]=E.number(val,k==='tax'?100:1e8);else if(typeof val==='string')d[k]=val.slice(0,f.maxLength>0?f.maxLength:120);}
 if(!E.CURRENCIES[d.currency])d.currency='NGN';if(!['fixed','percent'].includes(d.discountType))d.discountType='percent';if(!/^#[a-f0-9]{6}$/i.test(d.accent))d.accent='#e71d3c';
 d.documentTheme=safeTheme(document.documentElement.dataset.theme);d.style='neumorphism';
 if(Array.isArray(raw.items)&&raw.items.length)d.items=raw.items.slice(0,E.MAX_ITEMS).map(i=>({description:String(i?.description||'').slice(0,240),qty:E.number(i?.qty,10000),rate:E.number(i?.rate,1e7)}));
 return d;
}
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify({data,logoData,palette}));toast('Draft saved on this device.');}catch{toast('Could not save this draft. Your browser storage may be full.');}}
async function loadDraft(){
 try{const value=localStorage.getItem(DRAFT_KEY);if(!value){toast('No local draft found.');return;}if(!confirm('Restore the saved draft and replace the current invoice?'))return;
 const raw=JSON.parse(value),next=validatedDraft(raw.data);let source='',img=null;loadingLogo++;
 if(typeof raw.logoData==='string'&&/^data:image\/png;base64,/.test(raw.logoData)&&raw.logoData.length<5000000){source=raw.logoData;img=await decodeImage(source);}
 data=next;logoData=source;logoImage=img;palette=source&&Array.isArray(raw.palette)?raw.palette.filter(x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x)).slice(0,5):[];data.accent=palette[0]||'#e71d3c';sync();toast('Draft restored.');}catch{toast('Could not restore the draft.');}
}
function clearDraft(){if(!confirm('Delete the saved invoice draft from this browser?'))return;try{localStorage.removeItem(DRAFT_KEY);toast('Saved draft deleted.');}catch{toast('Could not delete saved draft.');}}
function focusField(id){const field=$(id);for(let parent=field.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;field.focus();field.scrollIntoView({block:'center',behavior:'smooth'});}
function validateExport(){
 const required=['business','client','invoiceNo','issued','due'];
 for(const key of required){if(!String(data[key]||'').trim()||!$(key).checkValidity()){toast('Complete '+$(key).previousElementSibling.textContent.toLowerCase()+' before downloading.');focusField(key);return false;}}
 if(data.due<data.issued){toast('Due date cannot be before the issue date.');focusField('due');return false;}
 for(let i=0;i<data.items.length;i++){const item=data.items[i];if(!item.description.trim()||!Number.isFinite(Number(item.qty))||Number(item.qty)<=0||Number(item.qty)>10000||Number(item.rate)<0||Number(item.rate)>1e7||!Number.isFinite(Number(item.rate))||item.rate===''){toast('Enter a description, positive quantity and valid unit price for item '+(i+1)+'.');focusField('item-'+i+'-description');return false;}}
 for(const id of ['discount','tax','paid']){const field=$(id);if(field.value!==''&&!field.checkValidity()){toast('Enter a valid '+field.previousElementSibling.textContent.toLowerCase()+'.');focusField(id);return false;}}
 return true;
}
function canvasBlob(cv,type='image/png',quality){return new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('Image export failed')),type,quality));}
function download(blob,name){const uri=URL.createObjectURL(blob),a=document.createElement('a');a.href=uri;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),30000);}
async function exportFile(kind){
 if(exporting||!validateExport())return;exporting=true;$('pdf').disabled=$('png').disabled=true;$('status').textContent='Preparing '+kind.toUpperCase()+'…';
 const snapshot=JSON.parse(JSON.stringify(data)),image=logoImage,name=(snapshot.invoiceNo||'invoice').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,70)||'invoice';
 try{await new Promise(r=>setTimeout(r,30));const pages=E.buildPages(snapshot,image,2.5);
  if(kind==='pdf'){const imgs=[];for(const page of pages){const blob=await canvasBlob(page,'image/jpeg',.96);imgs.push({width:page.width,height:page.height,bytes:new Uint8Array(await blob.arrayBuffer())});}
   const pdf=E.pdfBytes(imgs);const blob=new Blob([pdf],{type:'application/pdf'});if(!await window.nmExport(()=>download(blob,name+'.pdf'))){$('status').textContent='Export paused.';return}
  }else{let cv=pages[0];if(pages.length>1){const scale=Math.min(1,Math.sqrt(24000000/(pages[0].width*pages[0].height*pages.length)),16000/(pages[0].height*pages.length));cv=document.createElement('canvas');cv.width=Math.max(1,Math.floor(pages[0].width*scale));const h=Math.max(1,Math.floor(pages[0].height*scale));cv.height=h*pages.length;const ctx=cv.getContext('2d');for(const [i,p] of pages.entries())ctx.drawImage(p,0,i*h,cv.width,h);}
   const blob=await canvasBlob(cv);if(!await window.nmExport(()=>download(blob,name+'.png'))){$('status').textContent='Export paused.';return}}
  $('status').textContent=kind.toUpperCase()+' download ready.';toast('Your invoice has been exported.');
 }catch(e){console.error(e);$('status').textContent='Export failed. Try a shorter invoice or a different format.';toast('Unable to export. Please try again.');}finally{exporting=false;$('pdf').disabled=$('png').disabled=false;}
}
for(const [code,label] of Object.entries(E.CURRENCIES))$('currency').append(new Option(code+' — '+label,code));
for(const f of fields)f.addEventListener('input',()=>{const k=f.dataset.field;data[k]=f.type==='number'?(f.value===''?0:Number(f.value)):f.value;if(k==='currency'){for(const input of $('items').querySelectorAll('[data-prop=rate]'))input.step=String(1/10**E.digits(data.currency));}schedule();});
$('items').addEventListener('input',e=>{const f=e.target,i=Number(f.dataset.item);if(!data.items[i])return;const k=f.dataset.prop;data.items[i][k]=f.type==='number'?(f.value===''?'':Number(f.value)):f.value;schedule();});
$('add-item').onclick=()=>{if(data.items.length>=E.MAX_ITEMS)return;data.items.push({description:'',qty:1,rate:0});renderItems();schedule();$('item-'+(data.items.length-1)+'-description').focus();};
$('logo-input').onchange=e=>uploadLogo(e.target.files[0]);$('remove-logo').onclick=clearLogo;
$('upload-zone').addEventListener('dragover',e=>{e.preventDefault();$('upload-zone').classList.add('dragging');});$('upload-zone').addEventListener('dragleave',()=> $('upload-zone').classList.remove('dragging'));$('upload-zone').addEventListener('drop',e=>{e.preventDefault();$('upload-zone').classList.remove('dragging');uploadLogo(e.dataTransfer.files[0]);});
document.querySelector('.upload-trigger').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('logo-input').click();}});
$('save-draft').onclick=saveDraft;$('load-draft').onclick=loadDraft;$('delete-draft').onclick=clearDraft;
$('reset').onclick=()=>{if(!confirm('Start a new invoice? Unsaved details will be cleared.'))return;data=defaultData();clearLogo();sync();toast('New invoice created.');};
$('png').onclick=()=>exportFile('png');$('pdf').onclick=()=>exportFile('pdf');$('site-theme').onclick=()=>setWebsiteTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
let storedTheme='light';try{storedTheme=localStorage.getItem(THEME_KEY)||'light';}catch{}setWebsiteTheme(storedTheme);
$('year').textContent=new Date().getFullYear();data=defaultData();sync();
})();
