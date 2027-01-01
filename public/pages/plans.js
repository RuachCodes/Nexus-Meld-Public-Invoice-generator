 if(page==='plans'){
  document.title='Choose Plan | NexusMeld Tool';
  el('intro').innerHTML='<a class="back" href="/?action=dashboard">← Dashboard</a><h1>Choose a plan</h1><p>Pay from your wallet for the full plan term. Each tool has its own allowance. Edit ID is coming soon.</p>';
  call({}).then(({m,tiers,balance,sales})=>{
   if(m)status(m);
   const box=el('stats');
   box.innerHTML='<div class="box row"><strong>Wallet balance</strong><b>'+money(balance)+'</b></div><div class="stats">'+tiers.map((t,i)=>'<section class="plan"><h2>'+t.name+'</h2><strong style="font-size:25px">$'+t.usd+'</strong><p>per '+((t.months||1)===1?'month':t.months+' months')+'</p><p>'+(t.limit?t.limit+' exports per tool':'Unlimited exports')+'</p><button class="primary" data-tier="'+i+'">Select '+t.name+'</button></section>').join('')+'</div><section id="pay" style="margin-top:15px" hidden></section>';
   const request=crypto.randomUUID();
   function choose(i){
    const t=tiers[i],need=Math.max(0,t.cost-Number(balance)),pay=el('pay');
    sessionStorage.setItem('nm-selection',String(i));
    pay.hidden=false;
    pay.innerHTML='<h2>'+t.name+' · '+(t.months||1)+' month(s)</h2><div class="row"><b>Plan price</b><strong>$'+t.usd+' / '+money(t.cost)+'</strong></div>'+
     '<div class="box row">Wallet balance <strong>'+money(balance)+'</strong></div>'+
     (!sales?'<p>Plan purchases are temporarily paused.</p>':m?.active?'<p>Your current plan is active until '+date(m.expires)+'. You can buy again after it expires.</p>':need?
     '<p>Top up at least <b>'+money(need)+' (about $'+(Math.ceil(need*Math.round(Number(t.usd)*100)/t.cost)/100).toFixed(2)+')</b> after any fees. Return here after funding to pay.</p><a class="tile" href="/?action=wallet">Fund Wallet</a>':
     '<p>After payment you’ll have '+money(Number(balance)-t.cost)+' left. No automatic renewal.</p><button class="primary" id="buy">Pay '+money(t.cost)+' from wallet</button>')+'<p id="receipt" role="status"></p>';
    pay.scrollIntoView({block:'nearest'});
    if(el('buy'))el('buy').onclick=async()=>{
     if(!confirm('Pay '+money(t.cost)+' for '+(t.months||1)+' month(s) of '+t.name+'?'))return;
     box.querySelectorAll('button').forEach(b=>b.disabled=true);
     try{
      const d=await call({buy:t.name,request,quoted:t.cost,months:t.months||1,quota:t.limit});
      if(!d.ok)return location.reload();
      sessionStorage.removeItem('nm-selection');location.replace('/?action=dashboard');
     }catch{el('receipt').textContent='Could not confirm payment. Refresh and check your plan before retrying.'}
    };
   }
   box.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.tier)));
   const last=sessionStorage.getItem('nm-selection');if(!m?.active&&last!==null&&tiers[Number(last)])choose(Number(last));
  }).catch(()=>el('message').textContent='Could not load your plan. Refresh to try again.');
  return;
 }

