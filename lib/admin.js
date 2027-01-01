'use strict';
const {createHash,randomBytes}=require('node:crypto');
const {transaction,config,tiers,current,uuid,rate,configured}=require('./funding').ops;
const hash=v=>createHash('sha256').update(v).digest('hex');
const email=()=>process.env.ADMIN_GOOGLE_EMAIL?.trim().toLowerCase();
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const switches=['sales','bank','usdt','photo','invoice','id'];
function check(ok,msg='Check your inputs and try again.'){
 if(!ok)throw Object.assign(Error(msg),{safe:msg});
}
const balance=`coalesce((select sum(kobo-fee_shortfall) from nm_credit c where c.owner_id=p.owner_id),0)
 +coalesce((select sum(delta) from nm_adjustment a where a.owner_id=p.owner_id),0)
 -coalesce((select sum(cost) from nm_subscription s where s.owner_id=p.owner_id),0)`;
const people=`SELECT p.*, ${balance} balance,w.account,w.address,w.beneficiary,
 (select tier from nm_subscription s where s.owner_id=p.owner_id and expires>now() order by id desc limit 1) plan
 FROM nm_people p left join nm_wallet w using(owner_id)`;
exports.register=async s=>transaction(async q=>{
 const [p]=await q(`INSERT INTO nm_people(owner_id,email,display,seen) VALUES($1,$2,$3,now())
 ON CONFLICT(owner_id) DO UPDATE SET seen=now(),email=excluded.email,display=excluded.display
 WHERE nm_people.seen is null or nm_people.seen<now()-interval '5 minutes' or nm_people.email<>excluded.email
 RETURNING blocked`,s.owner,s.email,s.name||'');
 return (p||(await q('select blocked from nm_people where owner_id=$1',s.owner))[0]).blocked;
});
exports.login=async profile=>{
 const actor=email();
 if(!actor||profile.email.toLowerCase()!==actor||profile.email_verified!==true)return null;
 const token=randomBytes(32).toString('hex');
 await transaction(async q=>{
  await q('delete from nm_operator where expires<=now()');
  await q("insert into nm_operator(token,actor,expires) values($1,$2,now()+interval '8 hours')",hash(token),actor);
  await q("insert into nm_history(actor,op) values($1,'Sign in')",actor);
 });
 return token;
};
async function auth(q,token,lock=false){
 if(!token||!email())return;
 return (await q('select actor,target,until_at,expires,until_at>now() live from nm_operator where token=$1 and actor=$2 and expires>clock_timestamp()'+(lock?' for update':''),hash(token),email()))[0];
}
exports.session=async token=>token&&transaction(q=>auth(q,token));
exports.view=async token=>transaction(async q=>{
 const a=await auth(q,token);
 if(!a?.live)return;
 const [p]=await q('select * from nm_people where owner_id=$1',a.target);
 if(p)return {owner:p.owner_id,email:p.email,name:p.display||p.email,uid:'support-'+hash(token+p.owner_id),expiry:Math.floor(Math.min(+new Date(a.until_at),+new Date(a.expires))/1000),support:true};
});
async function dashboard(q,b){
 const size=20,offset=Number.isSafeInteger(b.offset)&&b.offset>=0?b.offset:0;
 const needle='%'+clean(b.search,100)+'%';
 const [stats]=await q(`SELECT count(*) users,count(*) filter(where blocked) blocked,
 coalesce(sum(${balance}),0) balance,(select count(distinct owner_id) from nm_subscription where expires>now()) active,
 (select coalesce(sum(kobo-fee_shortfall),0) from nm_credit) funded,
 (select coalesce(sum(cost),0) from nm_subscription) sales,
 (select count(*) from nm_service_use) downloads from nm_people p`);
 const settings=await config(q);
 const earnings=b.tab==='earnings'?await q(`select tier,count(*) purchases,sum(cost) total,
 sum(cost) filter(where (started at time zone 'Africa/Lagos')::date=(now() at time zone 'Africa/Lagos')::date) today,
 sum(cost) filter(where date_trunc('month',started at time zone 'Africa/Lagos')=date_trunc('month',now() at time zone 'Africa/Lagos')) month_total,
 sum(cost) filter(where started>=now()-interval '7 days') week from nm_subscription where cost>0 group by tier order by total desc`):[];
 const queries={
 messages:"select m.*,p.email from nm_message m left join nm_people p using(owner_id) where concat_ws(' ',p.email,m.body) ilike $1 order by m.id desc",
 users:people+" where concat_ws(' ',p.email,p.display,p.owner_id,w.account,w.address) ilike $1 order by p.seen desc nulls last,p.owner_id",
 payments:"select p.email,c.* from nm_credit c join nm_people p using(owner_id) where concat_ws(' ',p.email,c.reference) ilike $1 order by c.seq desc",
 plans:"select p.email,s.* from nm_subscription s join nm_people p using(owner_id) where concat_ws(' ',p.email,s.tier) ilike $1 order by s.id desc",
 activity:"select p.email,h.* from nm_history h left join nm_people p using(owner_id) where concat_ws(' ',p.email,h.actor,h.reason,h.op) ilike $1 order by h.seq desc",
 exports:"select p.email,s.owner_id,u.service,u.created from nm_service_use u join nm_subscription s on s.id=u.subscription join nm_people p on p.owner_id=s.owner_id where concat_ws(' ',p.email,u.service) ilike $1 order by u.created desc,u.ticket"
 };
 const sql=Object.hasOwn(queries,b.tab)?queries[b.tab]:queries.activity;
 const rows=await q(sql+' limit 21 offset $2',needle,offset);
 const chart=await q(`select (created at time zone 'Africa/Lagos')::date::text as "day",sum(kobo-fee_shortfall) amount from nm_credit where created>now()-interval '30 days' group by 1 order by 1`);
 return {stats,earnings,settings,rows:rows.slice(0,size),more:rows.length>size,chart,ready:{bank:configured('bank'),usdt:configured('usdt')}};
}
function parseSettings(b){
 const data={notice:clean(b.notice,500)};
 for(const key of switches){check(typeof b[key]==='boolean');data[key]=b[key]}
 check(Array.isArray(b.tiers)&&b.tiers.length>=4&&b.tiers.length<=24);
 const names=new Set();
 data.tiers=b.tiers.map((row,i)=>{
  const name=tiers[i]?.name||clean(row.name,30),months=Number(row.months??1);
  check(/^[a-zA-Z][a-zA-Z0-9 -]{1,29}$/.test(name)&&!names.has(name.toLowerCase()),'Choose unique plan names using letters, numbers, spaces or hyphens.');
  names.add(name.toLowerCase());
  check(Number.isInteger(months)&&months>=1&&months<=120);
  const t=b.tiers[i],limit=Number(t.limit);
  check(/^\d{1,4}(\.\d{1,2})?$/.test(t.usd)&&Number(t.usd)>0&&Number.isInteger(limit)&&limit>=0&&limit<=100000);
  return {name,months,limit,usd:Number(t.usd).toFixed(2),cost:Math.round(Number(t.usd)*100)*rate};
 });
 return data;
}
exports.run=(token,b)=>transaction(async q=>{
 const a=await auth(q,token,true);
 if(!a)return {expired:true};
 const {op,owner,request}=b;
 if(op==='artList')return require('./templates').list(q);
 if(op==='list')return dashboard(q,b);
 if(op==='detail'){
  const [person]=await q(people+' where p.owner_id=$1',owner);
  check(person);
  return {person,plan:await current(q,owner),recent:await q('select op,at,reason,details from nm_history where owner_id=$1 order by seq desc limit 8',owner)};
 }
 check(uuid(request));
 if((await q('select 1 from nm_history where request=$1',request)).length)return {duplicate:true};
 const reason=clean(b.reason,240);
 const log=async(details={},target=owner)=>(await q('insert into nm_history(actor,op,owner_id,reason,details,request) values($1,$2,$3,$4,$5,$6) returning seq',a.actor,op,target||null,reason,JSON.stringify(details),request))[0].seq;
 if(op==='logout'||op==='exit'){
  await log({},a.target||null);
  await q(op==='logout'?'delete from nm_operator where token=$1':'update nm_operator set target=null,until_at=null where token=$1',hash(token));
  return {ok:true};
 }
 check(reason.length>=4,'Enter a reason with at least four characters.');
 if(op==='artPublish'||op==='artRemove')return require('./templates').update(q,b,log,check);
 if(op==='settings'){
  const data=parseSettings(b.settings);
  const old=await config(q,true);
  Object.assign(data,{route:old.route,accent:old.accent,surface:old.surface,radius:old.radius,glass:old.glass,custom:old.custom,font:old.font,headline:old.headline,subline:old.subline,description:old.description});
  await q('update nm_config set data=$1 where id=1',JSON.stringify(data));
  await log({old,data},null);return {ok:true};
 }
 if(op==='design'||op==='route'){
  const old=await config(q,true),data={...old};
  if(op==='route'){
   check(typeof b.slug==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{4,63}$/.test(b.slug)&&!['admin','index','login','register','dashboard','wallet','plans'].includes(b.slug.toLowerCase()),'Use a unique path of 5–64 letters, digits, underscores or hyphens, starting with a letter.');
   data.route=b.slug;
  }else{
   data.custom=true;
   data.font=['system-ui','Arial','Georgia','Trebuchet MS','Verdana'].includes(b.font)?b.font:'system-ui';
   data.headline=clean(b.headline,60);data.subline=clean(b.subline,60);data.description=clean(b.description,250);
   for(const k of ['accent','surface']){check(/^#[0-9a-f]{6}$/i.test(b[k]));data[k]=b[k]}
   for(const [k,min,max] of [['radius',0,36],['glass',40,100]]){const v=Number(b[k]);check(Number.isInteger(v)&&v>=min&&v<=max);data[k]=v}
  }
  await q('update nm_config set data=$1 where id=1',JSON.stringify(data));
  await log({old,data},null);return {ok:true,route:data.route};
 }
 if(op==='message'){
  const text=clean(b.text,500),seconds=Number(b.seconds),hours=Number(b.hours);
  check(text&&Number.isInteger(seconds)&&seconds>=1&&seconds<=3600&&Number.isInteger(hours)&&hours>=1&&hours<=8760);
  check(owner||b.all===true,'Choose a recipient.');
  const [sent]=await q("insert into nm_message(owner_id,body,seconds,ends) values($1,$2,$3,now()+$4::integer*interval '1 hour') returning id",owner||null,text,seconds,hours);
  await log({id:sent.id,seconds,hours});return {ok:true};
 }
 if(op==='withdraw'){
  const [row]=await q('update nm_message set ends=now() where id=$1 and ends>now() returning owner_id',b.id);
  check(row);await log({id:b.id},row.owner_id);return {ok:true};
 }
 const [p]=await q('select * from nm_people where owner_id=$1 for update',owner);
 check(p);
 if(op==='support'){
  await q("update nm_operator set target=$1,until_at=expires where token=$2",owner,hash(token));
  await log();return {ok:true};
 }
 if(['block','unblock'].includes(op)){
  await q('update nm_people set blocked=$1 where owner_id=$2',op==='block',owner);
  await log();return {ok:true};
 }
 check(['credit','debit','grant','expire','reset'].includes(op));
 const conflict='This email is linked to another wallet. Check the sign-in method.';
 await q('insert into nm_wallet(owner_id,email) values($1,$2) on conflict do nothing',owner,p.email);
 const [w]=await q('select * from nm_wallet where owner_id=$1 for update',owner);
 check(w,conflict);
 if(op==='credit'||op==='debit'){
  check(typeof b.amount==='string'&&/^\d{1,9}(\.\d{1,2})?$/.test(b.amount)&&Number(b.amount)>0);
  const delta=BigInt(Math.round(Number(b.amount)*100))*(op==='credit'?1n:-1n);
  const [row]=await q(people+' where p.owner_id=$1',owner);
  const after=BigInt(row.balance)+delta;
  check(after>=0n,'Insufficient wallet balance.');
  const seq=await log({before:String(row.balance),delta:String(delta),after:String(after)});
  await q('insert into nm_adjustment values($1,$2,$3)',seq,owner,String(delta));
 }else{
  const m=await current(q,owner);
  if(op==='grant'){
   const t=(await config(q)).tiers.find(t=>t.name===b.tier);check(t);
   const months=Number(b.months??t.months??1),limit=Number(b.limit??t.limit);
   check(Number.isInteger(months)&&months>=1&&months<=120&&Number.isInteger(limit)&&limit>=0&&limit<=100000);
   if(m?.active){
    check(String(m.id)===b.replace,'Active subscription changed. Open the customer again.');
    await q('update nm_subscription set expires=clock_timestamp() where id=$1',m.id);
   }
   await q("insert into nm_subscription(owner_id,tier,cost,quota,started,expires,request_id) values($1,$2,0,$3,now(),now()+$5::integer*interval '1 month',$4)",owner,t.name,limit,request,months);
   await log({tier:t.name,months,limit,prior:m});
  }else{
   check(m?.active,'No active subscription.');
   await q(op==='expire'?'update nm_subscription set expires=clock_timestamp() where id=$1':'update nm_subscription set photo=0,invoice=0,id_uses=0 where id=$1',m.id);
   await log({prior:m});
  }
 }
 return {ok:true};
});

exports.route=()=>transaction(async q=>(await config(q)).route);
exports.presentation=owner=>transaction(async q=>{
 const {accent,surface,radius,glass,custom,font,headline,subline,description}=await config(q);
 const messages=owner?await q('select id,body,seconds,ends,owner_id is not null personal from nm_message where (owner_id is null or owner_id=$1) and ends>now() order by personal desc,id desc limit 50',owner):[];
 return {accent,surface,radius,glass,custom,font,headline,subline,description,messages};
});
