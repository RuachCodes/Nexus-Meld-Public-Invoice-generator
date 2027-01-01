const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/invoice.js');
async function call(url='/?action=invoice',cookie='',method='GET',origin='https://nexus-public-invoice-generator.vercel.app'){
  const res={setHeader(k,v){this[k]=v},end(body){this.body=body}};
  await handler({url,method,headers:{cookie,origin}},res);
  return res;
}
test('login, callback, account isolation, logout and expiry',async t=>{
 t.mock.method(require('../lib/funding'),'membership',async()=>({ok:true,expires:Date.now()+60000}));
  delete process.env.SESSION_SECRET;
  assert.equal((await call()).statusCode,503);
  Object.assign(process.env,{GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test',SESSION_SECRET:'a'.repeat(40)});
  const guest=await call();
  assert.match(guest.body,/Continue with Google/);
  assert.doesNotMatch(guest.body,/InvoiceEngine|id="business"/);
  let sub='user1';
  t.mock.method(global,'fetch',async url=>({ok:true,json:async()=>url.endsWith('/token')?{access_token:'mock'}:{sub,email:sub+'@example.com',email_verified:true}}));
  const start=await call('/api/invoice?action=start');
  const flow=start['Set-Cookie'].split(';')[0];
  const state=new URL(start.Location).searchParams.get('state');
  assert.equal((await call('/api/invoice?code=x&state=no',flow)).Location,'/?retry=1');
  assert.equal((await call('/api/invoice?error=denied',flow)).Location,'/?retry=1');
  assert.equal(fetch.mock.callCount(),0);
  async function signin(){
    const response=await call('/api/invoice?code=x&state='+state,flow);
    assert.ok(response.body.includes('/?action=dashboard'));
    assert.match(response['Set-Cookie'][1],/HttpOnly; Secure/);
    return response['Set-Cookie'][1].split(';')[0];
  }
  const session=await signin();
  const editor=await call('/?action=invoice',session);
  assert.match(editor.body,/id="business"/);
  assert.match(editor.body,/Sign out/);
  assert.doesNotMatch(editor.body,/No account needed|<script defer/);
  assert.match(editor['Cache-Control'],/no-store/);
  for(const [,js] of editor.body.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(js);
  sub='user2';
  const key=html=>html.match(/DRAFT_KEY='([^']+)'/)[1];
  assert.notEqual(key(editor.body),key((await call('/?action=invoice',await signin())).body));
  assert.equal((await call('/?action=invoice',session+'x')).body,guest.body);
  const logout='/api/invoice?action=logout';
  assert.equal((await call(logout,session,'POST','https://other.example')).statusCode,403);
  assert.match((await call(logout,session,'POST'))['Set-Cookie'][0],/Max-Age=0/);
  const future=Date.now()+9*3600000;
  t.mock.method(Date,'now',()=>future);
  assert.equal((await call('/?action=invoice',session)).body,guest.body);
});
test('public home, private tools and domain support',async t=>{
 t.mock.method(require('../lib/funding'),'membership',async()=>({ok:true,expires:Date.now()+60000}));
 const sessionSecret='a'.repeat(40);
 Object.assign(process.env,{GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test',SESSION_SECRET:sessionSecret});
 async function visit(url,host='nexusmeld.vercel.app',origin,body,cookie=''){
  const res={setHeader(k,v){this[k]=v},end(data){this.body=data}};
  await handler({url,method:origin?'POST':'GET',headers:{host,origin,cookie},body},res);
  return res;
 }
 const home=await visit('/');
 assert.match(home.body,/ID card generator/);
 assert.doesNotMatch(home.body,/function swap|id="business"/);
 assert.match((await visit('/?action=photo')).body,/Continue with Google/);
 assert.equal((await visit('/','other.vercel.app')).statusCode,421);
 const start=await visit('/api/invoice?action=start&next=photo');
 assert.equal(new URL(start.Location).searchParams.get('redirect_uri'),'https://nexusmeld.vercel.app/api/invoice');
 const id='test.'+(Math.floor(Date.now()/1000)+600);
 const cookie='__Host-nexus='+id+'.'+require('node:crypto').createHmac('sha256',sessionSecret).update(id).digest('base64url');
 const access=require('../lib/funding').membership.mock;
 access.mockImplementationOnce(async()=>({reason:'plan'}));
 const locked=await visit('/?action=photo',undefined,undefined,null,cookie);
 assert.match(locked.body,/Choose a plan to continue/);
 assert.doesNotMatch(locked.body,/function swap/);
 const photo=await visit('/?action=photo',undefined,undefined,null,cookie);
 assert.match(photo.body,/function swap/);
 assert.equal(photo['Referrer-Policy'],'same-origin');
 const csrf=photo.body.match(/name="csrf" value="([^"]+)"/)[1];
 const url='/api/invoice?action=logout';
 assert.equal((await visit(url,undefined,'null',{},cookie)).statusCode,403);
 assert.equal((await visit(url,undefined,'null',{csrf},cookie)).statusCode,200);
 assert.equal((await visit(url,undefined,'https://other.example',{csrf},cookie)).statusCode,403);
 assert.match((await visit(url,undefined,'https://nexusmeld.vercel.app',{},cookie))['Set-Cookie'][0],/Max-Age=0/);
});
