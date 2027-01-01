function overview(d){
 const s=d.stats;
 const cards=[['Available wallet balances',money(s.balance)],['Customers',s.users],['Active plans',s.active],['Plan revenue',money(s.sales)]];
 const values=Array.from({length:30},(_,i)=>{const day=new Date(Date.now()+3600000-(29-i)*86400000).toISOString().slice(0,10);return [day,Number(d.chart.find(x=>x.day===day)?.amount||0)]});
 const max=Math.max(1,...values.map(v=>v[1]));
 return '<div class="grid">'+cards.map(([k,v])=>'<div class="card"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div><section class="stack"><div class="row spread"><div><h2>Wallet deposits</h2><p>Last 30 days · net credits</p></div><h2>'+money(values.reduce((n,v)=>n+v[1],0))+'</h2></div><div class="bars">'+values.map(([k,v])=>'<div class="bar" title="'+k+' · '+money(v)+'" style="height:'+Math.max(2,100*v/max)+'%;opacity:'+(v?1:.2)+'"></div>').join('')+'</div><div class="row spread"><small>'+values[0][0]+'</small><small>Today</small></div><div class="row spread line"><span>All deposits · '+money(s.funded)+'</span><span>'+s.downloads+' exports</span><span>'+s.blocked+' suspended</span></div><div class="row">'+['bank','usdt'].map(k=>'<span class="tag">'+labels[k]+' · '+(!d.ready[k]?'Unconfigured':d.settings[k]?'Enabled':'Paused')+'</span>').join('')+'</div></section>';
}
