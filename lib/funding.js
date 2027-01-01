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
CREATE INDEX IF NOT EXISTS nm_owner ON nm_credit(owner_id,seq DESC)`;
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
 const [totals]=await q(`SELECT coalesce(sum(kobo-fee_shortfall),0) balance, count(*) count,
 coalesce(sum(micros),0) funded,coalesce(sum(kobo+fee-fee_shortfall) filter(where micros>0),0) credited,
 coalesce(sum(kobo) filter(where micros=0),0) bank FROM nm_credit WHERE owner_id=$1`,owner);
 const rows=await q('SELECT created,micros,kobo-fee_shortfall AS kobo,fee FROM nm_credit WHERE owner_id=$1'+(usdt?' AND micros>0':'')+' ORDER BY seq DESC LIMIT 51 OFFSET $2',owner,offset);
 return {rate,...totals,rows:rows.slice(0,50),more:rows.length>50,remaining:BigInt(totals.funded)>0n?'0':String(fee),
 bankReady:configured('bank'),usdtReady:configured('usdt'),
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
