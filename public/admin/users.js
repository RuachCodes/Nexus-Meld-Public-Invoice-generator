views.users={cols:['Customer','Balance','Plan','Last seen','Access'],row:(r,user)=>['<b>'+esc(r.display)+'</b><br>'+user,money(r.balance),esc(r.plan||'—'),date(r.seen),r.blocked?'<span class="tag red">Suspended</span>':'<span class="tag">Active</span>']};
function userCards(rows){
 return '<div class="customers">'+rows.map(r=>{
 const action=(op,label)=>'<button data-user="'+esc(r.owner_id)+'" data-action="'+op+'">'+label+'</button>';
 return '<article><div class="row spread"><div class="row"><b class="avatar">'+esc((r.display||r.email).slice(0,1).toUpperCase())+'</b><div><b>'+esc(r.display||'Customer')+'</b><p>'+esc(r.email)+'</p></div></div><span class="tag '+(r.blocked?'red':'')+'">'+(r.blocked?'Suspended':'Active')+'</span></div><div class="row spread line"><h2>'+money(r.balance)+'</h2><b>'+esc(r.plan||'No active plan')+'</b></div><small>Last seen · '+date(r.seen)+'</small><div class="row tools">'+action('credit','+ Add')+action('debit','− Deduct')+action('grant','Grant plan')+(r.plan?action('expire','Revoke'):'')+action('message','Message')+action('support','Preview')+action('','Manage')+'</div></article>';
 }).join('')+'</div>'+(!rows.length?'<p>No customers found.</p>':'');
}
