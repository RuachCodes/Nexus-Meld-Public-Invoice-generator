const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/invoice.js');
async function call(url='/',cookie='',method='GET',origin='https://nexus-public-invoice-generator.vercel.app'){
  const res={setHeader(k,v){this[k]=v},end(body){this.body=body}};
  await handler({url,method,headers:{cookie,origin}},res);
  return res;
}
test('login, callback, account isolation, logout and expiry',async t=>{
  delete process.env.SESSION_SECRET;
  assert.equal((await call()).statusCode,503);
  Object.assign(process.env,{GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test',SESSION_SECRET:'a'.repeat(40)});
  const guest=await call();
  assert.match(guest.body,/Continue with Google/);
  assert.doesNotMatch(guest.body,/InvoiceEngine|id="business"/);
  let sub='user1';
  t.mock.method(global,'fetch',async url=>({ok:true,json:async()=>url.endsWith('/token')?{access_token:'mock'}:{sub,email_verified:true}}));
  const start=await call('/api/invoice?action=start');
  const flow=start['Set-Cookie'].split(';')[0];
  const state=new URL(start.Location).searchParams.get('state');
  assert.equal((await call('/api/invoice?code=x&state=no',flow)).Location,'/?retry=1');
  assert.equal((await call('/api/invoice?error=denied',flow)).Location,'/?retry=1');
  assert.equal(fetch.mock.callCount(),0);
  async function signin(){
    const response=await call('/api/invoice?code=x&state='+state,flow);
    assert.match(response['Set-Cookie'][1],/HttpOnly; Secure/);
    return response['Set-Cookie'][1].split(';')[0];
  }
  const session=await signin();
  const editor=await call('/',session);
  assert.match(editor.body,/id="business"/);
  assert.match(editor.body,/Sign out/);
  assert.doesNotMatch(editor.body,/No account needed|<script defer/);
  assert.match(editor['Cache-Control'],/no-store/);
  for(const [,js] of editor.body.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(js);
  sub='user2';
  const key=html=>html.match(/DRAFT_KEY='([^']+)'/)[1];
  assert.notEqual(key(editor.body),key((await call('/',await signin())).body));
  assert.equal((await call('/',session+'x')).body,guest.body);
  const logout='/api/invoice?action=logout';
  assert.equal((await call(logout,session,'POST','https://other.example')).statusCode,403);
  assert.match((await call(logout,session,'POST'))['Set-Cookie'][0],/Max-Age=0/);
  const future=Date.now()+9*3600000;
  t.mock.method(Date,'now',()=>future);
  assert.equal((await call('/',session)).body,guest.body);
});
