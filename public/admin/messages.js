function messageFields(){
 return '<label>Message<textarea required maxlength="500" rows="3" name="text"></textarea></label><div class="row"><label>On screen · seconds<input type="number" name="seconds" required min="1" max="3600" value="15"></label><label>Available · hours<input type="number" name="hours" required min="1" max="8760" value="24"></label></div>';
}
views.messages={cols:['Recipient','Message','Seconds','Available until','Status'],row:(r,user)=>[user,'<div style="white-space:pre-wrap;width:240px;overflow-wrap:anywhere">'+esc(r.body)+'</div>',r.seconds,date(r.ends),Date.parse(r.ends)>Date.now()?'<button data-withdraw="'+r.id+'">Withdraw</button>':'Ended']};
function messages(){
 out.insertAdjacentHTML('afterbegin','<section class="stack"><h2>Send a popup to everyone</h2><p>Shown once per browser on a signed-in page. For one customer, select Customers → Message.</p><form id="broadcast">'+messageFields()+reasonField+'<button class="primary">Publish announcement</button></form></section>');
 $('broadcast').onsubmit=e=>{
  e.preventDefault();if(confirm('Publish to all customers?'))mutate('message',{all:true,...Object.fromEntries(new FormData(e.target))},e.submitter)
 };
 out.querySelectorAll('[data-withdraw]').forEach(b=>b.onclick=()=>{
  const reason=prompt('Reason for withdrawing this message');if(reason)mutate('withdraw',{id:b.dataset.withdraw,reason},b)
 });
}
