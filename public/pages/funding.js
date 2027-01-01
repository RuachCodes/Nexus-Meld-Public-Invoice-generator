 if(el('refresh'))el('refresh').onclick=()=>load();
 const cash=n=>'₦'+(Number(n)/100).toLocaleString('en-NG',{minimumFractionDigits:2,maximumFractionDigits:2});
 const tokens=n=>(Number(n)/1e6).toFixed(6)+' USDT';
 const badge=k=>'<span class="badge '+(k==='usdt'?'coin':'')+'">'+icon(k)+'</span>';
 const tile=(k,t)=>'<a class="tile" href="/?action='+k+'">'+badge(k)+t+'</a>';
 const box=(label,val)=>'<div class="box"><small>'+label+'</small><strong>'+val+'</strong></div>';
 const msg=(s,ok=false)=>{el('message').className=ok?'box success':'notice';el('message').textContent=s};
 const history='<section><div class="row"><h2>'+(coin?'USDT Funding':'Successful Funding')+' History</h2></div><div class="history" tabindex="0" id="history"></div></section>';
 const actions='<section><h2>Quick Actions</h2>'+tile('wallet','Fund Wallet')+tile('photo','Edit Photos')+tile('invoice','Create Invoice')+tile('id','Edit ID · Coming soon')+'</section>';
 if(dash)el('side').innerHTML=actions;
 el('fund').innerHTML='<section>Loading wallet…</section>';
 function form(ready){
  const text=coin?'Generate My USDT Deposit Address':'Generate Virtual Account';
  if(!ready)return '<p>'+(coin?'USDT deposits':'Bank transfers')+' are currently unavailable.</p>';
  return '<form id="generate"><label>Full name<input name="full" autocomplete="name" required minlength="2" maxlength="80" placeholder="First and last name"></label>'+
   (coin?'':'<label>Mobile number<input name="mobile" type="tel" autocomplete="tel" required pattern="(0|234)[789][0-9]{9}" placeholder="08012345678"></label>')+
   '<button class="primary">'+text+'</button></form>';
 }
 function render(d){
  if(dash)status(d.membership);
   if(dash&&d.notice){let n=el('broadcast');if(!n){n=document.createElement('div');n.id='broadcast';n.className='notice';el('intro').append(n)}n.textContent=d.notice}
  if(!coin){
   el('stats').innerHTML='<div class="stats">'+[['wallet','Wallet Balance',cash(d.balance)],['bank','Bank Transfers',cash(d.bank)],['usdt','USDT Converted',cash(d.credited)],['invoice','Successful Deposits',d.count]].map(([k,t,v])=>'<div class="stat">'+badge(k)+'<small>'+t+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
   el('fund').innerHTML='<section><h2>Fund Wallet</h2>'+(d.account?box('Bank Name','Paga')+box('Account Number',d.account)+box('Account Name','<span id="holder"></span>')+'<button id="copy">Copy account number</button>':'<button class="tile" id="open">'+badge('bank')+'Generate Virtual Account</button><div id="fields" hidden style="margin-top:14px">'+form(d.bankReady)+'</div>')+tile('usdt','Fund with USDT')+'</section>';
   if(d.account)el('holder').textContent=d.beneficiary;
   else el('open').onclick=()=>{el('fields').hidden=!el('fields').hidden};
   if(!dash)el('side').innerHTML=history;
  }else{
   el('fund').innerHTML='<section><h2>Fund Wallet with USDT</h2>'+
   (d.address?'<div class="box"><small>Your USDT TRC20 (TRON) deposit address</small><code id="address"></code></div><button id="copy">Copy USDT TRC20 Address</button>':form(d.usdtReady))+
   '<p style="margin-top:15px"><b>Network · USDT TRC20 (TRON)</b><br>Only send USDT on TRON. Other networks may result in lost funds. Confirmed deposits are converted to naira.</p>'+
   (Number(d.remaining)?'<div class="notice">A one-time ₦1,000 fee applies to your first USDT deposit. If the converted amount is below ₦1,000, the difference comes from your main wallet and may make your balance negative.</div>':'')+'</section>';
   if(d.address)el('address').textContent=d.address;
   el('side').innerHTML='<section><h2>Your USDT Funding</h2>'+box('Total USDT Funded',tokens(d.funded))+box('Total Naira Converted (before fee)',cash(d.credited))+'<button id="reload">↻ Refresh</button></section>'+history;
   el('reload').onclick=()=>load();
  }
  if(el('copy'))el('copy').onclick=async e=>{
   const b=e.currentTarget;
   try{await navigator.clipboard.writeText(coin?d.address:d.account);b.textContent='Copied ✓'}catch{b.textContent='Select and copy the value above'}
  };
  const f=el('generate');
  if(f){
   f.elements.full.value=name.split(' (@')[0].includes(' ')?name.split(' (@')[0]:'';
   f.onsubmit=e=>{e.preventDefault();load({type:coin?'usdt':'bank',name:f.elements.full.value,phone:f.elements.mobile?.value})};
  }
  if(!dash)append(d,0);
 }
 function append(d,offset){
  el('more')?.remove();
  const area=el('history');
  if(!d.rows.length&&!offset)area.innerHTML='<p>No successful '+(coin?'USDT ':'')+'deposits yet.</p>';
  d.rows.forEach((r,i)=>{
   area.insertAdjacentHTML('beforeend','<article><div class="row"><b>'+(offset+i+1)+'. '+(Number(r.micros)?tokens(r.micros):'Bank transfer')+'</b><strong>'+(Number(r.kobo)<0?'−':'+')+cash(Math.abs(Number(r.kobo)))+'</strong></div><small>'+new Date(r.created).toLocaleString('en-NG',{timeZone:'Africa/Lagos'})+' WAT'+(Number(r.fee)?' · Fee '+cash(r.fee):'')+'</small></article>');
  });
  if(d.more){area.insertAdjacentHTML('beforeend','<button id="more">Load more</button>');el('more').onclick=()=>load({offset:offset+d.rows.length})}
 }
 let busy=false;
 async function load(options={}){
  if(busy)return;
  busy=true;msg('');
  const btn=document.querySelector('#generate button');
  if(btn)btn.disabled=true;
  try{
   const r=await fetch('/api/invoice?action=funding',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...options,filter:page})});
   if(r.status===401){location.replace('/?action=login');return}
   if(!r.ok)throw Error();
   const d=await r.json();
   if(options.offset)append(d,options.offset);else render(d);
   if(options.type){msg(coin?'Your USDT wallet has been created successfully.':'Your virtual account is ready.',true);scrollTo(0,0)}
  }catch{
   if(!el('stats').textContent&&!el('fund').querySelector('button,input'))el('fund').innerHTML='<section><h2>Fund Wallet</h2>'+(coin?'<p>USDT deposits are currently unavailable.</p>':'<button class="tile" disabled>'+badge('bank')+'Generate Virtual Account</button>'+tile('usdt','Fund with USDT'))+'<button id="retry" style="margin-top:12px">Try again</button></section>';
   if(el('retry'))el('retry').onclick=()=>load();
   msg(options.type?'Could not confirm creation. Refresh before trying again.':'Wallet unavailable. Please try again later.');
  }finally{busy=false;if(btn)btn.disabled=false}
 }
 if(dash){const update=()=>{if(!document.hidden)call({}).then(d=>status(d.m)).catch(()=>{})};document.addEventListener('visibilitychange',update);setInterval(update,60000)}
 load();
