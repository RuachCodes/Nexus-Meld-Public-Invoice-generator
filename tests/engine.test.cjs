'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../public/engine.js');
const base={currency:'NGN',items:[{description:'Service',qty:2.5,rate:1200},{description:'Product',qty:2,rate:1000}],discountType:'percent',discount:10,tax:7.5,paid:1000};
test('rounds line items and totals, applies discount before tax, retains amount paid',()=>{let t=E.calculate(base);assert.equal(t.subtotal,5000);assert.equal(t.discount,500);assert.equal(t.tax,337.5);assert.equal(t.total,4837.5);assert.equal(t.balance,3837.5);});
test('fixed discounts, overpayment, invalid amounts and non-two-decimal currencies',()=>{let t=E.calculate({...base,discountType:'fixed',discount:10000,tax:10,paid:150});assert.equal(t.total,0);assert.equal(t.credit,150);assert.equal(t.balance,0);assert.equal(E.calculate({currency:'JPY',items:[{qty:1,rate:19.6}]}).total,20);assert.equal(E.calculate({currency:'KWD',items:[{qty:1,rate:1.2345}]}).total,1.235);assert.equal(E.calculate({currency:'USD',items:[{qty:-2,rate:4},{qty:1,rate:Infinity}]}).total,0);assert.ok(E.money(1200,'NGN').includes('NGN'));});
test('palette detects colored artwork despite white background or transparency; contrast adjustment',()=>{const arr=new Uint8ClampedArray([...Array(80).fill([255,255,255,255]).flat(),...Array(15).fill([240,30,55,255]).flat(),...Array(100).fill([0,255,0,0]).flat()]);assert.equal(E.extractPalette(arr)[0],'#f01e37');assert.ok(E.contrast(E.accessibleAccent('#ffffaa','#ffffff'),'#ffffff')>=4.5);assert.ok(E.contrast(E.accessibleAccent('#111111','#15171c'),'#15171c')>=4.5);});
test('PDF byte offsets and number of A4 pages are accurate',()=>{const bytes=E.pdfBytes([{width:100,height:200,bytes:Uint8Array.from([255,216,255,217])},{width:100,height:200,bytes:Uint8Array.from([255,216,255,217])}]);const s=Buffer.from(bytes).toString('latin1');assert.match(s,/\/Count 2/);assert.match(s,/\/MediaBox \[0 0 595.28 841.89\]/);const xref=Number(s.match(/startxref\n(\d+)/)[1]);assert.equal(s.slice(xref,xref+4),'xref');const entries=s.slice(xref).split('\n').slice(3,11);for(let i=0;i<entries.length;i++)assert.equal(s.slice(Number(entries[i].slice(0,10)),Number(entries[i].slice(0,10))+String(i+1).length+6),(i+1)+' 0 obj');});
test('simple UI retains essential invoice features and hides optional fields',()=>{
 const fs=require('node:fs'),html=fs.readFileSync('public/index.html','utf8'),app=fs.readFileSync('public/app.js','utf8');
 for(const copy of ['Nexus Meld Public Invoice Generator','https://wa.me/2349052726558','id="logo-input"','id="site-theme"','id="pdf"','id="png"','id="business"','id="client"','id="currency"','id="items"','<summary>Invoice number & dates</summary>','<summary>Discount, tax or amount paid</summary>','<summary>Payment instructions & notes</summary>'])assert.ok(html.includes(copy),copy);
 for(const copy of ['Brand & appearance','Invoice accent','id="document-theme"','id="style-select"','id="palette"','id="accent"','preview-style'])assert.ok(!html.includes(copy),copy);
 assert.match(app,/data\.accent=palette\[0\]/);assert.match(app,/data\.documentTheme=theme/);assert.match(app,/style:'neumorphism'/);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const m of app.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),'missing UI element '+m[1]);
 assert.equal((html.match(/<script[^>]+src=/g)||[]).length,2);
});
test('editor initializes and switches both invoice and website themes without removed appearance controls',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),html=fs.readFileSync('public/index.html','utf8');
 const nodes=new Map(),fields=[],frames=[],rendered=[],storage=new Map();
 function node(tag='DIV'){
  return {tagName:tag.toUpperCase(),dataset:{},style:{},children:[],classList:{add(){},remove(){}},addEventListener(k,fn){this['on'+k]=fn;},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;},querySelectorAll(){return [];},focus(){},scrollIntoView(){},value:'',checkValidity(){return true;}};
 }
 for(const m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)){
  const n=node(m[1]);nodes.set(m[2],n);const dataField=m[0].match(/data-field="([^"]+)"/),type=m[0].match(/type="([^"]+)"/);if(type)n.type=type[1];if(dataField){n.dataset.field=dataField[1];fields.push(n);}
 }
 const doc={getElementById:id=>nodes.get(id)||null,querySelectorAll:()=>fields,querySelector:()=>node('label'),documentElement:{dataset:{theme:'light'}},createElement:node};
 const ctx={window:{InvoiceEngine:{...E,buildPages(d){rendered.push(JSON.parse(JSON.stringify(d)));return [node('canvas')];}}},document:doc,localStorage:{setItem(k,v){storage.set(k,v);},getItem(k){return storage.get(k)||null;}},Option:function(){},requestAnimationFrame(fn){frames.push(fn);return frames.length;},cancelAnimationFrame(){},setTimeout(){},clearTimeout(){},console:{error(e){throw e;}}};
 vm.runInNewContext(fs.readFileSync('public/app.js','utf8'),ctx);
 frames.shift()();assert.equal(rendered.at(-1).documentTheme,'light');assert.equal(rendered.at(-1).style,'neumorphism');
 nodes.get('site-theme').onclick();frames.shift()();assert.equal(doc.documentElement.dataset.theme,'dark');assert.equal(rendered.at(-1).documentTheme,'dark');
 nodes.get('business').value='Example';nodes.get('business').oninput();frames.shift()();assert.equal(rendered.at(-1).business,'Example');
 nodes.get('remove-logo').onclick();frames.shift()();assert.equal(rendered.at(-1).accent,'#e71d3c');
});
test('website logo and favicon are embedded valid PNGs, independent of external asset paths',()=>{
 const fs=require('node:fs'),html=fs.readFileSync('public/index.html','utf8');
 const matches=[...html.matchAll(/(?:src|href)="data:image\/png;base64,([A-Za-z0-9+/=]+)"/g)];
 assert.equal(matches.length,3);
 for(const m of matches){const png=Buffer.from(m[1],'base64');assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.ok(png.readUInt32BE(16)>=64);assert.ok(png.readUInt32BE(20)>=64);}
 assert.equal(matches[1][1],matches[2][1]);
 assert.ok(!html.includes('./assets/brand.png'));
});
