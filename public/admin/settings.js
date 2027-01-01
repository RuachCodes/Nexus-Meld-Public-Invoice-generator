const labels={sales:'Plan sales',photo:'Edit Photos',invoice:'Invoices',id:'Edit ID',bank:'Virtual accounts',usdt:'USDT addresses'};
function editPlans(s){
 function plan(t,i){
  return '<div class="planrow row line"><label>Name<input data-k="name" required maxlength="30" value="'+esc(t.name)+'" '+(i<4?'readonly':'')+'></label><label>USD price<input required data-k="usd" type="number" min=".01" max="9999.99" step=".01" value="'+esc(t.usd)+'"></label><label>Months<input required data-k="months" type="number" min="1" max="120" value="'+(t.months||1)+'"></label><label>Exports / tool<input required data-k="limit" type="number" min="0" max="100000" value="'+t.limit+'"></label>'+(i>=4?'<button type="button" class="remove">Remove</button>':'')+'</div>'
 }
 out.innerHTML='<form id="settings"><section class="stack"><h2>Service availability</h2><p>Funding switches control new account and address generation. Existing deposits still settle.</p><div class="grid">'+Object.entries(labels).map(([k,v])=>'<label class="line"><input type="checkbox" name="'+k+'" '+(s[k]?'checked':'')+'> '+v+'</label>').join('')+'</div></section><section class="stack"><div class="row spread"><h2>Plans & pricing</h2><button type="button" id="addplan">+ Add plan</button></div><p>Price covers the full term. Zero exports means unlimited. Changes apply to future purchases.</p><div id="tiers">'+s.tiers.map(plan).join('')+'</div></section><section class="stack"><label>Dashboard announcement<textarea name="notice" rows="3" maxlength="500">'+esc(s.notice)+'</textarea></label>'+reasonField+'<button class="primary">Save changes</button></section></form>';
 $('addplan').onclick=()=>{
  if($('tiers').children.length>=24)return notify('You can publish up to 24 plans.');
  $('tiers').insertAdjacentHTML('beforeend',plan({name:'',usd:'',months:3,limit:0},4));
  $('tiers').lastChild.querySelector('input').focus()
 };
 $('tiers').onclick=e=>{if(e.target.matches('.remove'))e.target.closest('.planrow').remove()};
 $('settings').onsubmit=e=>{
  e.preventDefault();
  const f=new FormData(e.target),settings={notice:f.get('notice'),tiers:[...document.querySelectorAll('.planrow')].map(row=>Object.fromEntries([...row.querySelectorAll('[data-k]')].map(i=>[i.dataset.k,i.value])))};
  for(const k in labels)settings[k]=f.has(k);
  if(confirm('Apply these settings to NexusMeld?'))mutate('settings',{settings,reason:f.get('reason')},e.submitter);
 };
}
