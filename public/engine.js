/* Browser-only invoice calculations, brand palette, page renderer and PDF writer. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.InvoiceEngine=api;})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const W=794,H=1123,M=44,RIGHT=W-M,MAX_ITEMS=50;
const CURRENCIES={NGN:'Nigerian naira',USD:'US dollar',GBP:'British pound',EUR:'Euro',CAD:'Canadian dollar',AUD:'Australian dollar',GHS:'Ghanaian cedi',KES:'Kenyan shilling',ZAR:'South African rand',INR:'Indian rupee',JPY:'Japanese yen',CNY:'Chinese yuan',AED:'UAE dirham',SAR:'Saudi riyal',SGD:'Singapore dollar',CHF:'Swiss franc',NZD:'New Zealand dollar',XOF:'West African CFA franc',XAF:'Central African CFA franc',UGX:'Ugandan shilling',TZS:'Tanzanian shilling',EGP:'Egyptian pound',BRL:'Brazilian real',MXN:'Mexican peso',PKR:'Pakistani rupee',KWD:'Kuwaiti dinar',BHD:'Bahraini dinar',QAR:'Qatari riyal',RWF:'Rwandan franc',ZMW:'Zambian kwacha'};
const number=(n,max=1e8)=>Math.min(max,Math.max(0,Number.isFinite(Number(n))?Number(n):0));
const digits=c=>new Intl.NumberFormat('en',{style:'currency',currency:c}).resolvedOptions().maximumFractionDigits;
const money=(n,c)=>new Intl.NumberFormat('en',{style:'currency',currency:c,currencyDisplay:'code'}).format(n).replace(/\u00a0/g,' ');
function calculate(d){
 const c=CURRENCIES[d.currency]?d.currency:'NGN',factor=10**digits(c),round=n=>Math.round((n+Number.EPSILON)*factor)/factor;
 const items=(d.items||[]).slice(0,MAX_ITEMS).map(i=>({...i,qty:number(i.qty,10000),rate:number(i.rate,1e7),amount:round(number(i.qty,10000)*number(i.rate,1e7))}));
 const subtotal=round(items.reduce((s,i)=>s+i.amount,0)),discount=round(Math.min(subtotal,d.discountType==='fixed'?number(d.discount,1e8):subtotal*number(d.discount,100)/100));
 const taxable=round(subtotal-discount),tax=round(taxable*number(d.tax,100)/100),total=round(taxable+tax),paid=round(number(d.paid,1e8)),balance=round(Math.max(0,total-paid)),credit=round(Math.max(0,paid-total));
 return {c,items,subtotal,discount,tax,total,paid,balance,credit};
}
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const rgb=h=>/^#[a-f\d]{6}$/i.test(h||'')?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):[231,29,60];
const mix=(a,b,t)=>hex(...rgb(a).map((v,i)=>v*(1-t)+rgb(b)[i]*t));
function luminance(h){return rgb(h).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function inkOn(color){return contrast('#ffffff',color)>=contrast('#111111',color)?'#ffffff':'#111111';}
function accessibleAccent(color,bg){let result=color;for(let i=0;i<20&&contrast(result,bg)<4.5;i++)result=mix(result,luminance(bg)>.4?'#000000':'#ffffff',.12);return result;}
/* Quantize opaque logo pixels, favor chromatic groups, and avoid white/black backgrounds if a usable hue exists. */
function extractPalette(data){
 const buckets=new Map();for(let i=0;i<data.length;i+=4){const [r,g,b,a]=data.subarray(i,i+4);if(a<160)continue;const hi=Math.max(r,g,b),lo=Math.min(r,g,b),sat=hi===0?0:(hi-lo)/hi;const key=[r,g,b].map(v=>Math.floor(v/32)).join(',');const v=buckets.get(key)||{n:0,r:0,g:0,b:0,sat:0};v.n++;v.r+=r;v.g+=g;v.b+=b;v.sat+=sat;buckets.set(key,v);}
 const entries=[...buckets.values()].map(v=>({h:hex(v.r/v.n,v.g/v.n,v.b/v.n),n:v.n,s:v.sat/v.n}));const colorful=entries.filter(v=>v.s>.22&&luminance(v.h)>.015&&luminance(v.h)<.93);
 const source=(colorful.length?colorful:entries).sort((a,b)=>b.n*(.5+b.s)-a.n*(.5+a.s));const chosen=[];for(const v of source){if(chosen.every(h=>Math.hypot(...rgb(h).map((x,i)=>x-rgb(v.h)[i]))>50))chosen.push(v.h);if(chosen.length===5)break;}return chosen.length?chosen:['#e71d3c'];
}
function compact(s){return String(s||'').replace(/\s+/g,' ').trim();}
function dateFormat(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return '—';const d=new Date(s+'T00:00:00');return Number.isNaN(+d)?'—':d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});}
function font(c,size,bold=false){c.font=(bold?'700 ':'400 ')+size+'px Arial, sans-serif';}
function lines(c,value,width,size=14,bold=false){
 font(c,size,bold);const result=[];for(const p of String(value||'').split(/\r?\n/)){if(!p){result.push('');continue;}let current='';for(const word of p.split(/\s+/)){let part=word;if(c.measureText(part).width>width){if(current){result.push(current);current='';}let piece='';for(const ch of part){if(piece&&c.measureText(piece+ch).width>width){result.push(piece);piece=ch;}else piece+=ch;}current=piece;continue;}const next=current?current+' '+part:part;if(current&&c.measureText(next).width>width){result.push(current);current=part;}else current=next;}result.push(current);}
 return result;
}
function text(c,s,x,y,size,color,bold=false,align='left'){font(c,size,bold);c.fillStyle=color;c.textAlign=align;c.textBaseline='top';c.fillText(String(s),x,y);}
function wrap(c,s,x,y,width,size,color,bold=false,leading=size*1.4){const l=lines(c,s,width,size,bold);for(let i=0;i<l.length;i++)text(c,l[i],x,y+i*leading,size,color,bold);return y+l.length*leading;}
function fit(c,s,x,y,width,size,color,bold=false,align='left'){while(size>9){font(c,size,bold);if(c.measureText(String(s)).width<=width)break;size--;}text(c,s,x,y,size,color,bold,align);}
function rect(c,x,y,w,h,r=0){c.beginPath();c.roundRect(x,y,w,h,r);}
function fillRect(c,x,y,w,h,r,color){rect(c,x,y,w,h,r);c.fillStyle=color;c.fill();}
function border(c,x,y,w,h,r,color){rect(c,x,y,w,h,r);c.strokeStyle=color;c.lineWidth=1;c.stroke();}
function line(c,x1,y1,x2,y2,color){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=1;c.stroke();}
function theme(d){const dark=d.documentTheme==='dark',base=dark?'#15171c':'#f7f8fa',accent=hex(...rgb(d.accent));return{dark,base,ink:dark?'#f6f7fa':'#22252d',muted:dark?'#aeb5c2':'#596170',edge:dark?'#3a3e49':'#d9dfe8',card:dark?'#20242c':'#ffffff',accent,accentInk:accessibleAccent(accent,base),accentOn:inkOn(accent),style:['neumorphism','glassmorphism','skeuomorphism'].includes(d.style)?d.style:'neumorphism'};}
function panel(c,x,y,w,h,t,highlight=false){
 c.save();const bg=highlight?mix(t.card,t.accent,t.dark?.18:.09):t.card;
 if(t.style==='neumorphism'){
  c.shadowColor=t.dark?'#090a0d':'#c8cfdb';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=5;fillRect(c,x,y,w,h,13,bg);c.shadowColor=t.dark?'#333846':'#ffffff';c.shadowOffsetX=-3;c.shadowOffsetY=-3;c.shadowBlur=7;fillRect(c,x,y,w,h,13,bg);
 }else if(t.style==='glassmorphism'){
  const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,mix(bg,t.accent,.13));g.addColorStop(.85,bg);c.shadowColor=t.dark?'#00000066':'#72819935';c.shadowBlur=14;c.shadowOffsetY=3;fillRect(c,x,y,w,h,13,g);c.shadowColor='transparent';border(c,x,y,w,h,13,mix(t.edge,t.accent,.25));border(c,x+2,y+2,w-4,h-4,11,t.dark?'#ffffff10':'#ffffffbb');
 }else{
  c.shadowColor=t.dark?'#00000080':'#9aa3b0';c.shadowBlur=5;c.shadowOffsetY=4;fillRect(c,x,y,w,h,8,bg);c.shadowColor='transparent';border(c,x,y,w,h,8,t.edge);line(c,x+8,y+2,x+w-8,y+2,t.dark?'#ffffff20':'#ffffff');line(c,x+8,y+h-2,x+w-8,y+h-2,t.edge);
 }
 c.restore();
}
function imageFit(c,img,x,y,w,h){if(!img||!img.naturalWidth)return;const k=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
function buildPages(d,logo,scale=2,createCanvas=()=>document.createElement('canvas')){
 const t=theme(d),a=calculate(d),pages=[];let c,y=0,page=0;
 const maxY=H-62;
 function newPage(first=false){
  const cv=createCanvas();cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);const ctx=cv.getContext('2d');ctx.scale(cv.width/W,cv.height/H);c=ctx;pages.push(cv);page++;
  c.fillStyle=t.base;c.fillRect(0,0,W,H);c.fillStyle=t.accent;c.fillRect(0,0,W,9);
  if(t.style==='glassmorphism'){const g=c.createRadialGradient(W,0,0,W,0,400);g.addColorStop(0,mix(t.base,t.accent,.24));g.addColorStop(1,t.base);c.fillStyle=g;c.fillRect(0,9,W,400);}
  if(first){
   let nameX=M;if(logo?.naturalWidth){panel(c,M,40,78,78,t);imageFit(c,logo,M+5,45,68,68);nameX=M+92;}
   const name=compact(d.business)||'Your business';let nameBottom=wrap(c,name,nameX,53,330-nameX+M,22,t.ink,true,26);
   text(c,'INVOICE',RIGHT,38,45,t.ink,true,'right');fit(c,d.invoiceNo||'—',RIGHT,94,240,14,t.muted,true,'right');
   const tag=a.credit>0?'OVERPAID':a.total>0&&a.balance===0?'PAID':a.paid>0?'PARTIALLY PAID':'PAYMENT DUE';font(c,11,true);const tw=c.measureText(tag).width+24;fillRect(c,RIGHT-tw,116,tw,25,12,t.accent);text(c,tag,RIGHT-tw/2,123,11,t.accentOn,true,'center');
   y=Math.max(158,nameBottom+20);
   const gap=14,half=(RIGHT-M-gap)/2;
   const bDetails=[d.businessEmail,d.businessPhone,d.businessAddress,d.taxId?'Tax / registration: '+d.taxId:''].map(compact).filter(Boolean).join('\n');
   const clientDetails=[d.clientEmail,d.clientPhone,d.clientAddress].map(compact).filter(Boolean).join('\n');
   const leftLines=lines(c,bDetails,half-32,13),rightLines=lines(c,clientDetails,half-32,13);
   const leftName=lines(c,name,half-32,17,true),rightName=lines(c,d.client||'Client name',half-32,17,true);
   const height=Math.max(102,49+Math.max(leftLines.length*18+leftName.length*22,rightLines.length*18+rightName.length*22));
   function party(x,label,n,detail){panel(c,x,y,half,height,t);text(c,label,x+16,y+15,11,t.accentInk,true);const bottom=wrap(c,n,x+16,y+35,half-32,17,t.ink,true,22);wrap(c,detail,x+16,bottom+4,half-32,13,t.muted,false,18);}
   party(M,'FROM',name,bDetails);party(M+half+gap,'BILL TO',d.client||'Client name',clientDetails);y+=height+18;
   panel(c,M,y,RIGHT-M,64,t);for(const [i,label,value] of [[0,'ISSUED',dateFormat(d.issued)],[1,'DUE DATE',dateFormat(d.due)],[2,'CURRENCY',a.c]]){const x=M+15+i*(RIGHT-M)/3;text(c,label,x,y+11,11,t.accentInk,true);text(c,value,x,y+31,14,t.ink,true);}y+=82;
   if(d.project){y=wrap(c,'Project: '+d.project,M,y,RIGHT-M,14,t.ink,true,20)+12;}
  }else{
   fit(c,d.business||'Your business',M,35,370,24,t.ink,true);text(c,'INVOICE · CONTINUED',RIGHT,40,14,t.accentInk,true,'right');fit(c,d.invoiceNo||'—',RIGHT,61,250,13,t.muted,false,'right');line(c,M,88,RIGHT,88,t.edge);y=110;
  }
 }
 function ensure(h){if(y+h>maxY)newPage();}
 function tableHeader(){ensure(37);fillRect(c,M,y,RIGHT-M,36,8,t.accent);text(c,'DESCRIPTION',M+12,y+12,11,t.accentOn,true);text(c,'QTY',M+417,y+12,11,t.accentOn,true,'right');text(c,'UNIT PRICE',M+550,y+12,11,t.accentOn,true,'right');text(c,'AMOUNT',RIGHT-12,y+12,11,t.accentOn,true,'right');y+=36;}
 newPage(true);
 if(y+80>maxY)newPage();tableHeader();
 for(const [index,item] of a.items.entries()){
  const desc=compact(item.description)||'Item '+(index+1);let l=lines(c,desc,374,14);const rh=Math.max(45,l.length*19+21);
  if(y+rh>maxY){newPage();tableHeader();}
  if(index%2===0)fillRect(c,M,y,RIGHT-M,rh,0,mix(t.base,t.card,.65));
  for(const [i,s] of l.entries())text(c,s,M+12,y+11+i*19,14,t.ink);
  fit(c,item.qty,M+417,y+12,54,13,t.ink,false,'right');
  fit(c,money(item.rate,a.c),M+550,y+12,120,13,t.ink,false,'right');
  fit(c,money(item.amount,a.c),RIGHT-12,y+12,133,13,t.ink,true,'right');
  line(c,M,y+rh,RIGHT,y+rh,t.edge);y+=rh;
 }
 y+=20;
 const totals=[];
 if(a.discount>0||a.tax>0){totals.push(['Subtotal',a.subtotal]);if(a.discount>0)totals.push(['Discount',-a.discount]);if(a.tax>0)totals.push(['Tax ('+number(d.tax,100)+'%)',a.tax]);}
 totals.push(['Total',a.total]);if(a.paid>0)totals.push(['Amount paid',a.paid]);
 if(a.credit>0)totals.push(['Overpayment',a.credit]);
 const totalH=totals.length*27+70;
 ensure(totalH+15);const tx=RIGHT-345;
 panel(c,tx,y,345,totalH,t);
 for(const [i,[label,value]] of totals.entries()){const bold=label==='Total'||label==='Overpayment';text(c,label,tx+17,y+13+i*27,13,bold?t.ink:t.muted,bold);fit(c,label==='Discount'&&value===0?money(0,a.c):money(value,a.c),RIGHT-17,y+13+i*27,205,14,t.ink,bold,'right');}
 const by=y+totals.length*27+12;panel(c,tx+10,by,325,48,t,true);text(c,'BALANCE DUE',tx+23,by+17,11,t.accentInk,true);fit(c,money(a.balance,a.c),RIGHT-23,by+10,212,24,t.accentInk,true,'right');
 y+=totalH+20;
 for(const [label,value] of [['PAYMENT INSTRUCTIONS',d.payment],['NOTES / TERMS',d.notes]]){
  if(!String(value||'').trim())continue;
  const l=lines(c,String(value).trim().replace(/\n{3,}/g,'\n\n'),RIGHT-M-34,13);
  let pos=0;while(pos<l.length){if(maxY-y<78)newPage();const count=Math.min(l.length-pos,Math.floor((maxY-y-42)/18));const height=42+count*18;panel(c,M,y,RIGHT-M,height,t);text(c,label+(pos?' · CONTINUED':''),M+16,y+12,11,t.accentInk,true);for(let j=0;j<count;j++)text(c,l[pos+j],M+16,y+29+j*18,13,t.ink);pos+=count;y+=height+15;if(pos<l.length)newPage();}
 }
 for(const [i,p] of pages.entries()){const fc=p.getContext('2d');line(fc,M,H-48,RIGHT,H-48,t.edge);fit(fc,d.business||'Invoice',M,H-34,360,11,t.muted);text(fc,(i+1)+' / '+pages.length,RIGHT,H-34,11,t.muted,false,'right');}
 return pages;
}
/* Minimal standards-compliant multi-page A4 PDF embedding high-resolution JPEGs. */
function pdfBytes(images){
 const enc=new TextEncoder(),parts=[],offsets=[0];let len=0;
 const push=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length;};
 const obj=(id,x)=>{offsets[id]=len;push(id+' 0 obj\n');for(const v of x)push(v);push('\nendobj\n');};
 push('%PDF-1.4\n');push(new Uint8Array([37,226,227,207,211,10]));
 obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,['<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
 for(const [i,img] of images.entries()){const id=3+i*3,command='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';obj(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>']);obj(id+1,['<< /Type /XObject /Subtype /Image /Width '+img.width+' /Height '+img.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.bytes.length+' >>\nstream\n',img.bytes,'\nendstream']);obj(id+2,['<< /Length '+enc.encode(command).length+' >>\nstream\n',command,'endstream']);}
 const xref=len;push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 const bytes=new Uint8Array(len);let cursor=0;for(const p of parts){bytes.set(p,cursor);cursor+=p.length;}return bytes;
}
return {CURRENCIES,MAX_ITEMS,W,H,calculate,money,number,digits,extractPalette,contrast,inkOn,accessibleAccent,buildPages,pdfBytes,dateFormat};
});
