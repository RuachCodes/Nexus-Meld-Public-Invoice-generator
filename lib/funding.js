'use strict';
const {Pool}=require('pg');
const crypto=require('node:crypto');
const env=process.env;
let pool,ready;
const rate=1300, fee=100000n;
function check(ok){if(!ok)throw Error('Unavailable')}
const schema=`
CREATE TABLE IF NOT EXISTS nm_wallet(
 owner_id text PRIMARY KEY, email text UNIQUE NOT NULL,
 account text UNIQUE, beneficiary text, address text UNIQUE,
 remaining_fee bigint NOT NULL DEFAULT 100000);
CREATE TABLE IF NOT EXISTS nm_credit(
 seq bigserial PRIMARY KEY, reference text UNIQUE NOT NULL,
 owner_id text NOT NULL REFERENCES nm_wallet(owner_id),
 created timestamptz DEFAULT now(), micros bigint NOT NULL,
 kobo bigint NOT NULL CHECK(kobo>=0), fee bigint NOT NULL);
-- Earlier rows already store net credits. Preserve those amounts.
ALTER TABLE nm_credit ADD COLUMN IF NOT EXISTS fee_shortfall bigint NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS nm_owner ON nm_credit(owner_id,seq DESC);
CREATE TABLE IF NOT EXISTS nm_subscription(
 id bigserial PRIMARY KEY,owner_id text NOT NULL REFERENCES nm_wallet(owner_id),
 tier text NOT NULL, cost bigint NOT NULL CONSTRAINT nm_nonnegative_cost CHECK(cost>=0), quota int NOT NULL,
 started timestamptz NOT NULL, expires timestamptz NOT NULL,
 photo int NOT NULL DEFAULT 0,invoice int NOT NULL DEFAULT 0,
 id_uses int NOT NULL DEFAULT 0,request_id uuid NOT NULL, UNIQUE(owner_id,request_id));
CREATE INDEX IF NOT EXISTS nm_sub_owner ON nm_subscription(owner_id,id DESC);
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_constraint WHERE conrelid='nm_subscription'::regclass AND conname='nm_subscription_cost_check') THEN
  ALTER TABLE nm_subscription DROP CONSTRAINT IF EXISTS nm_subscription_cost_check;
  IF NOT EXISTS(SELECT FROM pg_constraint WHERE conrelid='nm_subscription'::regclass AND conname='nm_nonnegative_cost') THEN
   ALTER TABLE nm_subscription ADD CONSTRAINT nm_nonnegative_cost CHECK(cost>=0);
  END IF;
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS nm_service_use(
 subscription bigint NOT NULL REFERENCES nm_subscription(id),service text NOT NULL,
 ticket uuid NOT NULL, created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(subscription,service,ticket));
CREATE TABLE IF NOT EXISTS nm_people(owner_id text PRIMARY KEY,email text NOT NULL,display text DEFAULT '',seen timestamptz,blocked boolean NOT NULL DEFAULT false);
INSERT INTO nm_people(owner_id,email) SELECT owner_id,email FROM nm_wallet ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS nm_operator(token text PRIMARY KEY,actor text NOT NULL,expires timestamptz NOT NULL,target text,until_at timestamptz);
CREATE TABLE IF NOT EXISTS nm_history(seq bigserial PRIMARY KEY,at timestamptz DEFAULT now(),actor text NOT NULL,op text NOT NULL,owner_id text,reason text,details jsonb,request uuid UNIQUE);
CREATE TABLE IF NOT EXISTS nm_adjustment(seq bigint PRIMARY KEY REFERENCES nm_history(seq),owner_id text NOT NULL REFERENCES nm_wallet(owner_id),delta bigint NOT NULL);
CREATE INDEX IF NOT EXISTS nm_adj_owner ON nm_adjustment(owner_id);
CREATE TABLE IF NOT EXISTS nm_message(id bigserial PRIMARY KEY,owner_id text REFERENCES nm_people(owner_id),body text NOT NULL,seconds int NOT NULL,created timestamptz DEFAULT now(),ends timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS nm_message_target ON nm_message(owner_id,ends);
CREATE TABLE IF NOT EXISTS nm_config(id int PRIMARY KEY,data jsonb NOT NULL);
INSERT INTO nm_config VALUES(1,'{}') ON CONFLICT DO NOTHING`;
async function transaction(fn){
 const connectionString=env.DATABASE_URL?.trim() || env.NEXUSMELD_DB_DATABASE_URL?.trim();
 check(connectionString);
 pool ||= new Pool({connectionString,max:3,connectionTimeoutMillis:6000,idleTimeoutMillis:5000}).on('error',()=>{});
 ready ||= pool.query(schema).catch(e=>{ready=null;throw e});
 await ready;
 const db=await pool.connect();
 try{
  await db.query('BEGIN');
  const result=await fn(async(sql,...args)=>(await db.query(sql,args)).rows);
  await db.query('COMMIT');
  return result;
 }catch(e){await db.query('ROLLBACK').catch(()=>{});throw e}
 finally{db.release()}
}
function configured(type){
 return !!(env.FUNDING_KEY && env.FUNDING_URL && env.FUNDING_SIGNATURE_HEADER &&
 env.FUNDING_ENABLED?.split(',').includes(type));
}
function validAddress(s){
 if(!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(s))return false;
 let n=0n;
 for(const c of s)n=n*58n+BigInt('123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(c));
 const bytes=Buffer.from(n.toString(16).padStart(50,'0'),'hex');
 const hash=b=>crypto.createHash('sha256').update(b).digest();
 return bytes[0]===65 && hash(hash(bytes.subarray(0,21))).subarray(0,4).equals(bytes.subarray(21));
}
function* nodes(obj,depth=0){
 if(!obj||typeof obj!=='object'||depth>10)return;
 yield obj;
 for(const child of Object.values(obj))yield* nodes(child,depth+1);
}
function safeName(name){
 if(typeof name!=='string'||!/^[-\p{L}\p{M}\d .&'(),/]{1,100}$/u.test(name))return false;
 const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 const prefix=env.FUNDING_SIGNATURE_HEADER?.split('-')[0];
 return prefix && !clean(name).includes(clean(prefix)) && !name.includes(env.FUNDING_KEY) && !/https?:|www\.|\.com/i.test(name);
}
async function create(type,email,body){
 check(configured(type));
 const bank=type==='bank', username=body.name?.trim();
 check(typeof username==='string' && /^[\p{L}\p{M} '’-]{2,80}$/u.test(username));
 const payload={email,username};
 if(bank){
  check(/^(?:0|234)[789]\d{9}$/.test(body.phone));
  Object.assign(payload,{phone_number:body.phone,bank:'paga'});
 }
 const url=new URL(env.FUNDING_URL.replace(/\/+$/,'')+'/create/'+(bank?'account':'wallet')+'/');
 check(url.protocol==='https:');
 const res=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
 headers:{'private-Key':env.FUNDING_KEY,Accept:'application/json','Content-Type':'application/json'},
 body:JSON.stringify(payload)});
 check(res.ok);
 const data=await res.json();
 check(data.success!==false && !data.error && !/fail|error/i.test(data.status));
 for(const x of nodes(data)){
  if(bank){
   const account=String(x.account_number??x.accountNumber??x.account_no??x.accountNo??'').trim();
   const name=x.account_name??x.accountName;
   if(/paga/i.test(x.bank_name??x.bankName??x.bank) && /^\d{10}$/.test(account)&&safeName(name))return [account,name];
  }else{
   const address=String(x.wallet_address??x.walletAddress??x.usdt_address??x.usdtAddress??x.address??'').trim();
   if(validAddress(address))return [address];
  }
 }
 throw Error('Unavailable');
}
exports.wallet=async({owner,email},body={})=>{
 check(owner && email && email.includes('@'));
 return transaction(async q=>{
 const type=body.type;
 const settings=await config(q);
 if(type)check(settings[type]===true);
 if(type){
  check(['bank','usdt'].includes(type) && configured(type));
  await q('INSERT INTO nm_wallet(owner_id,email) VALUES($1,$2) ON CONFLICT(owner_id) DO NOTHING',owner,email);
 }
 const [w={}]=await q('SELECT * FROM nm_wallet WHERE owner_id=$1'+(type?' FOR UPDATE':''),owner);
 if(type && !(type==='bank'?w.account:w.address)){
  check(w.email===email);
  const values=await create(type,email,body);
  if(type==='bank'){
   await q('UPDATE nm_wallet SET account=$2,beneficiary=$3 WHERE owner_id=$1',owner,...values);
   [w.account,w.beneficiary]=values;
  }else{
   await q('UPDATE nm_wallet SET address=$2 WHERE owner_id=$1',owner,...values);
   [w.address]=values;
  }
 }
 const usdt=body.filter==='usdt', offset=Number(body.offset||0);
 check(Number.isSafeInteger(offset)&&offset>=0);
 const [totals]=await q(`SELECT coalesce(sum(kobo-fee_shortfall),0)+(SELECT coalesce(sum(delta),0) FROM nm_adjustment WHERE owner_id=$1)-(SELECT coalesce(sum(cost),0) FROM nm_subscription WHERE owner_id=$1) balance, count(*) count,
 coalesce(sum(micros),0) funded,coalesce(sum(kobo+fee-fee_shortfall) filter(where micros>0),0) credited,
 coalesce(sum(kobo) filter(where micros=0),0) bank FROM nm_credit WHERE owner_id=$1`,owner);
 const rows=await q('SELECT created,micros,kobo-fee_shortfall AS kobo,fee FROM nm_credit WHERE owner_id=$1'+(usdt?' AND micros>0':'')+' ORDER BY seq DESC LIMIT 51 OFFSET $2',owner,offset);
 return {membership:await current(q,owner),...totals,rows:rows.slice(0,50),more:rows.length>50,remaining:BigInt(totals.funded)>0n?'0':String(fee),
 notice:settings.notice,bankReady:settings.bank&&configured('bank'),usdtReady:settings.usdt&&configured('usdt'),
 account:configured("bank") && w.account && safeName(w.beneficiary)?w.account:null,beneficiary:configured("bank") && safeName(w.beneficiary)?w.beneficiary:null,address:configured("usdt")?w.address:null};
 });
};
function units(value,places){
 const s=String(value);
 check(/^\d{1,10}(\.\d{1,12})?$/.test(s));
 const [whole,part='']=s.split('.');
 check(!/[1-9]/.test(part.slice(places)));
 const n=BigInt(whole+part.padEnd(places,'0').slice(0,places));
 check(n>0n);return n;
}
exports.receive=async(raw,headers,destination)=>{
 const key=env.FUNDING_WEBHOOK_SECRET||env.FUNDING_KEY, sign=headers[env.FUNDING_SIGNATURE_HEADER?.toLowerCase()];
 if(!key||typeof sign!=='string'||!/^([a-f0-9]{64})$/i.test(sign)||
 !crypto.timingSafeEqual(Buffer.from(sign,'hex'),crypto.createHmac('sha256',key).update(raw).digest()))return 403;
 const {event,data:d}=JSON.parse(raw);
 if(event!=='payment_received')return 200;
 const currency=String(d.currency??'NGN').trim().toUpperCase(), usdt=currency==='USDT';
 if(destination!==null && destination!==undefined && destination!==currency)return 422;
 check(usdt||currency==='NGN' && /^\d{10}$/.test(d.customer.account_number));
 check(!d.status||/^(success|successful|paid|completed|confirmed)$/i.test(d.status));
 const id=String(d.transaction_id??'').trim();
 check(id && id.length<=200 && (typeof d.transaction_id==='string'||Number.isSafeInteger(d.transaction_id)));
 const value=units(d.amount,usdt?6:2);
 return transaction(async q=>{
  const [w]=usdt?await q('SELECT * FROM nm_wallet WHERE email=$1 AND address IS NOT NULL FOR UPDATE',d.customer.email.trim().toLowerCase()):
  await q('SELECT * FROM nm_wallet WHERE account=$1 FOR UPDATE',String(d.customer.account_number));
  check(w);
  if(usdt && d.wallet_address)check(d.wallet_address===w.address);
  const gross=usdt?(value*BigInt(rate)+5000n)/10000n:value;
  // The wallet row lock serializes the first-deposit decision.
  const first=usdt && !(await q('SELECT 1 FROM nm_credit WHERE owner_id=$1 AND micros>0 LIMIT 1',w.owner_id)).length;
  const charged=first?fee:0n;
  const shortfall=charged>gross?charged-gross:0n;
  const inserted=await q(`INSERT INTO nm_credit(reference,owner_id,micros,kobo,fee,fee_shortfall)
   VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(reference) DO NOTHING RETURNING seq`,
   currency+':'+id,w.owner_id,String(usdt?value:0n),String(gross-charged+shortfall),String(charged),String(shortfall));
  if(inserted.length && charged)await q('UPDATE nm_wallet SET remaining_fee=0 WHERE owner_id=$1',w.owner_id);
  return 200;
 });
};

// Prices in cents. Both wallet credits and plan charges are recorded in kobo.
const tiers=[['Rookie',1099,5],['Advanced',1798,10],['Premium',2897,15],['Platinum',5599,0]]
 .map(([name,cents,limit])=>({name,usd:(cents/100).toFixed(2),cost:cents*rate,limit}));
const columns=new Map([['photo','photo'],['invoice','invoice'],['id','id_uses']]);
async function current(q,owner){
 const [row]=await q(`SELECT id,tier,quota,expires,photo,invoice,id_uses,expires>clock_timestamp() active,
 (expires AT TIME ZONE 'Africa/Lagos')::date-(clock_timestamp() AT TIME ZONE 'Africa/Lagos')::date days
 FROM nm_subscription WHERE owner_id=$1 ORDER BY id DESC LIMIT 1`,owner);
 return row||null;
}
const uuid=v=>typeof v==='string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
exports.membership=async({owner},body={})=>{
 check(owner);
 return transaction(async q=>{
  if(body.buy||body.exportFile)await q('SELECT owner_id FROM nm_wallet WHERE owner_id=$1 FOR UPDATE',owner);
  const settings=await config(q,!!body.buy);
  const tiers=settings.tiers;
  const m=await current(q,owner);
  const col=columns.get(body.service);
  if(col){
   if(!settings[body.service])return {reason:"paused"};
   if(!m?.active)return {reason:'plan'};
   if(body.exportFile && uuid(body.ticket)){
    const [use]=await q('SELECT 1 FROM nm_service_use WHERE subscription=$1 AND service=$2 AND ticket=$3',m.id,col,body.ticket);
    if(use)return {expires:new Date(m.expires).getTime(),ok:true};
   }
   // Edit ID is still a placeholder. It must never consume an allowance.
   if(col==='id_uses')return {expires:new Date(m.expires).getTime(),ok:true};
   if(m.quota && m[col]>=m.quota)return {reason:'limit',expires:m.expires};
   if(!body.exportFile)return {ok:true,expires:new Date(m.expires).getTime()};
   check(uuid(body.ticket));
   const rows=await q('UPDATE nm_subscription SET '+col+'='+col+'+1 WHERE id=$1 AND expires>clock_timestamp() AND (quota=0 OR '+col+'<quota) RETURNING id',m.id);
   check(rows.length);
   await q('INSERT INTO nm_service_use(subscription,service,ticket) VALUES($1,$2,$3)',m.id,col,body.ticket);
   return {ok:true};
  }
  const [{balance}]=await q(`SELECT (SELECT coalesce(sum(kobo-fee_shortfall),0) FROM nm_credit WHERE owner_id=$1)+(SELECT coalesce(sum(delta),0) FROM nm_adjustment WHERE owner_id=$1)-
  (SELECT coalesce(sum(cost),0) FROM nm_subscription WHERE owner_id=$1) balance`,owner);
  if(!body.buy)return {tiers,m,balance,sales:settings.sales};
  check(settings.sales);
  const t=tiers.find(x=>x.name===body.buy);
  check(t&&uuid(body.request));
  if(body.quoted!==undefined&&(body.quoted!==t.cost||body.quota!==t.limit||body.months!==(t.months||1)))return {reason:"price"};
  const [prior]=await q('SELECT tier FROM nm_subscription WHERE owner_id=$1 AND request_id=$2',owner,body.request);
  if(prior)return {ok:prior.tier===t.name};
  if(m?.active)return {reason:'active'};
  if(BigInt(balance)<BigInt(t.cost))return {reason:'fund'};
  await q(`INSERT INTO nm_subscription(owner_id,tier,cost,quota,started,expires,request_id)
   VALUES($1,$2,$3,$4,statement_timestamp(),((statement_timestamp() AT TIME ZONE 'UTC')+($6::integer*interval '1 month')) AT TIME ZONE 'UTC',$5)`,
   owner,t.name,t.cost,t.limit,body.request,t.months||1);
  return {ok:true};
 });
};

async function config(q,lock=false){
 const [{data}]=await q('SELECT data FROM nm_config WHERE id=1'+(lock?' FOR SHARE':''));
 return {route:'MisterNexusAdminL',accent:'#cc123c',surface:'#f5f5fb',radius:20,glass:78,photo:true,invoice:true,id:true,bank:true,usdt:true,sales:true,notice:'',tiers,...data};
}
exports.ops={transaction,config,tiers,current,uuid,rate,configured};
