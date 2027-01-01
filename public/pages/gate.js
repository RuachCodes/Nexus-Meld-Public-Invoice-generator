 if(page==='gate'){
  const a=JSON.parse(el('gate-data').textContent);
  const paused=a.reason==='paused',offline=paused||a.reason==='offline',limit=a.reason==='limit';
  const service={photo:'Edit Photos',id:'Edit ID',invoice:'Invoice Generator'}[a.service];
  document.title=service+' | NexusMeld Tool';
  el('intro').innerHTML='<dialog id="access"><small>'+service+'</small><h2>'+(paused?'Temporarily paused':offline?'Unable to check your plan':limit?'Monthly export limit reached':'Choose a plan to continue')+'</h2><p>'+
  (limit?'You can still use your other allowances. Renew after '+date(a.expires)+'.':paused?'This service is temporarily unavailable.':offline?'Please refresh to try again.':'Select a monthly plan to unlock your tools. Edit ID is coming soon.')+'</p>'+
  '<button class="primary" id="proceed">'+(offline?'Try again':'Choose Plan')+'</button><a class="back" style="margin:16px 0 0" href="/?action=dashboard">← Dashboard</a></dialog>';
  const dialog=el('access');dialog.oncancel=()=>location.replace('/?action=dashboard');dialog.showModal();
  el('proceed').onclick=()=>offline?location.reload():location.assign('/?action=plans');
  return;
 }

