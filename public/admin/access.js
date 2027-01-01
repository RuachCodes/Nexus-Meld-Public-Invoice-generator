function access(s){
 out.innerHTML='<section class="stack"><h2>Admin sign-in address</h2><p>Current link</p><a id="link" href="/'+esc(s.route)+'">'+esc(location.origin+'/'+s.route)+'</a><form id="route"><label>New path, without a slash<input required name="slug" pattern="[A-Za-z][A-Za-z0-9_\\-]{4,63}" maxlength="64" value="'+esc(s.route)+'"></label><small>Save the new address before confirming. If you lose the link, the database setting nm_config.data.route stores it.</small>'+reasonField+'<button class="primary">Change address</button></form></section>';
 $('route').onsubmit=e=>{
  e.preventDefault();const b=Object.fromEntries(new FormData(e.target));
  if(confirm('Change admin address to '+location.origin+'/'+b.slug+'?'))mutate('route',b,e.submitter)
 };
}
