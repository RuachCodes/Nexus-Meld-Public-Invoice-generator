async function detail(owner,initial){
 try{
 const {person:p,plan:m,recent}=await api('detail',{owner});
 const actions={credit:'Add balance',debit:'Deduct balance',message:'Send private message',grant:'Grant subscription',support:'Open support preview',...(p.blocked?{unblock:'Restore access'}:{block:'Suspend customer'}),...(m?.active?{reset:'Reset export counters',expire:'Revoke subscription'}:{})};
 box.innerHTML='<div class="stack"><div class="row spread"><h2>'+esc(p.display||'Customer')+'</h2><button id="close">Close</button></div><p>'+esc(p.email)+'</p><small>Account ID · '+esc(owner)+'</small><div class="row spread line"><b>'+money(p.balance)+'</b><span class="tag">'+esc(p.plan||'No active plan')+'</span></div><small>Bank account · '+esc(p.account||'—')+' '+esc(p.beneficiary)+'<br>USDT · '+esc(p.address||'—')+'</small>'+
 (m?.active?'<p>Expires '+date(m.expires)+' WAT<br>Photo exports used · '+m.photo+' &nbsp; Invoices · '+m.invoice+'</p>':'')+
 '<form id="change"><label>Action<select id="op">'+Object.entries(actions).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label id="cash">Amount in naira<input id="amount" inputmode="decimal" type="number" min=".01" step=".01" max="999999999.99"></label><div id="grant" class="stack"><label>Plan<select id="tier">'+data.settings.tiers.map(t=>'<option>'+esc(t.name)+'</option>').join('')+'</select></label><div class="row"><label>Months<input id="months" type="number" min="1" max="120" required></label><label>Exports per tool<input id="limit" type="number" min="0" max="100000" required></label></div><small>0 = unlimited. A grant costs the user nothing and replaces any active plan immediately without a refund.</small><div class="row"><button id="three" type="button">3 months</button><button id="unlimited" type="button">Unlimited exports</button></div></div><div id="direct">'+messageFields()+'</div><p id="hint"></p><label>Reason<input required id="reason" minlength="4" maxlength="240" placeholder="Explain this action"></label><button class="primary" id="apply">Continue</button><p role="alert" id="error"></p></form><h2>Recent changes</h2>'+recent.map(r=>'<div class="line"><b>'+esc(r.op)+'</b> · '+date(r.at)+'<p>'+esc(r.reason)+'</p></div>').join('')+'</div>';
 $('close').onclick=()=>box.close();
 $('tier').onchange=()=>{const t=data.settings.tiers[$('tier').selectedIndex];$('months').value=t.months||1;$('limit').value=t.limit};
 $('tier').onchange();$('three').onclick=()=>$('months').value=3;$('unlimited').onclick=()=>$('limit').value=0;
 if(initial)$('op').value=initial;
 $('op').onchange=()=>{
 const op=$('op').value,monetary=['debit','credit'].includes(op);
 $('cash').hidden=!monetary;$('amount').required=monetary;$('amount').disabled=!monetary;$('grant').hidden=op!=='grant';
 $('direct').hidden=op!=='message';
 for(const k of ['direct','grant'])for(const input of $(k).querySelectorAll('input,textarea,select'))input.disabled=$(k).hidden;
 $('hint').textContent=op==='support'?'Read-only view for the remainder of your admin session (up to 8 hours). This affects customer pages in this browser.':op==='expire'?'This immediately ends access. No refund is issued.':'';
 $('apply').textContent=actions[op];
 };
 $('op').onchange();
 $('change').onsubmit=e=>{
 e.preventDefault();const op=$('op').value,amount=$('amount').value,tier=$('tier').value;
 const note=['credit','debit'].includes(op)?' '+money(Math.round(Number(amount)*100)):op==='grant'?' · '+tier+' for '+$('months').value+' months, '+(Number($('limit').value)||'unlimited')+' exports per tool'+(m?.active?' (replaces current plan)':''):'';
 if(confirm(actions[op]+note+' for '+p.email+'?'))mutate(op,{owner,amount,tier,months:$('months').value,limit:$('limit').value,replace:String(m?.id),...Object.fromEntries(new FormData(e.target)),reason:$('reason').value},$('apply'));
 };
 box.showModal();
 }catch(e){notify(e.message)}
}
