const sheet=document.createElement('style');
document.head.append(sheet);
let current,clock,busy=false;
const seen=new Set();
function dismiss(){
 if(!current)return;
 clearTimeout(clock);
 current.el.remove();current=null;
 refresh();
}
async function refresh(){
 if(busy||document.hidden)return;
 busy=true;
 try{
  const r=await fetch('/api/invoice?action=presentation',{cache:'no-store'});
  if(!r.ok)return;
  const {accent,surface,radius,glass,messages,custom,font,headline,subline,description}=await r.json();
  if(custom&&document.querySelector('.hero h1')){
   const title=document.querySelector('.hero h1');
   title.firstChild.textContent=headline||'Edit photos.';
   title.querySelector('b').textContent=subline||'Create invoices.';
   if(description)document.querySelector('.hero p').textContent=description;
  }
  const style=`body{font-family:${font||'system-ui'},sans-serif!important;--red:${accent}!important;--accentNM:${accent}!important}
  body:not(.dark):not(:has(#account)):not(:has(.topbar)){background-color:${surface}!important}
  body:not(.dark):not(:has(#account)) main section,body:not(.dark) .stage,body:not(.dark) main aside:not(#quick){background-color:rgba(255,255,255,${glass/100})!important}
  main section,main .stage,main .card,main .stat,main .box,main .tile,main .btn,.nm-plans,main button.primary,body:has(#account) main{border-radius:${radius}px!important}
  .nm-plans,button.primary,.submit,.btn:not(.ghost):not(.secondary),#nmbar a[aria-current]::after{background:${accent}!important;color:white!important}
  #nmbar a[aria-current],.brand b{color:${accent}!important}
  .hero{background:linear-gradient(125deg,${surface},${accent}18)!important}
  .hero h1 b{color:${accent}!important}
  `;
  const css=(custom?style:'')+`main .history{max-height:40dvh;overflow:auto}
  .nm-alert{position:fixed;right:16px;bottom:96px;width:min(340px,calc(100vw - 32px));max-height:36dvh;overflow:auto;z-index:2147483000;border:1px solid #ffffffac;background:#171323ef;backdrop-filter:blur(25px);color:white;font:14px/1.55 system-ui;box-shadow:0 16px 70px #180c3345;padding:18px;border-radius:20px;white-space:pre-wrap;overflow-wrap:anywhere}
  .nm-alert strong{display:block;margin:0 0 9px;border-left:4px solid ${accent};padding-left:9px}
  .nm-alert button{float:right;width:30px;min-height:30px;padding:0;background:#ffffff24;border:0;color:white;border-radius:50%;cursor:pointer}
  @media print{.nm-alert{display:none}}`;
  if(sheet.textContent!==css)sheet.textContent=css;
  if(current&&!messages.some(m=>m.id===current.id)){clearTimeout(clock);current.el.remove();current=null}
  if(current||document.querySelector('dialog[open]'))return;
  const m=messages.find(m=>{
   if(seen.has(m.id))return false;
   try{return !localStorage.getItem('nm-msg-'+m.id+'-'+m.ends)}catch{return true}
  });
  if(!m)return;
  seen.add(m.id);
  try{localStorage.setItem('nm-msg-'+m.id+'-'+m.ends,'1')}catch{}
  const el=document.createElement('div');el.className='nm-alert';el.setAttribute('role','status');
  const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','Dismiss');close.onclick=dismiss;
  const title=document.createElement('strong');title.textContent=m.personal?'Message for you':'Announcement';
  el.append(close,title,document.createTextNode(m.body));document.body.append(el);
  current={id:m.id,el};clock=setTimeout(dismiss,Math.max(1,Math.min(m.seconds*1000,Date.parse(m.ends)-Date.now())));
 }catch{}finally{busy=false}
}
refresh();
if(document.querySelector('#nmbar')){
 setInterval(refresh,45000);document.addEventListener('visibilitychange',refresh);
}
