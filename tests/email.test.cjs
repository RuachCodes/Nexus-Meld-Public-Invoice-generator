const test=require('node:test'),assert=require('node:assert/strict');
const handler=require('../api/invoice');
const origin='https://nexus-public-invoice-generator.vercel.app';
Object.assign(process.env,{GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test',SESSION_SECRET:'x'.repeat(40),FIREBASE_API_KEY:'example-key',FIREBASE_PROJECT_ID:'example-project'});
const claims={aud:'example-project',iss:'https://securetoken.google.com/example-project',sub:'abc',email:'abc@example.com',email_verified:true,exp:Date.now()/1000+300,auth_time:Math.floor(Date.now()/1000),firebase:{sign_in_provider:'password'}};
async function call(body,headers={},url='/api/invoice?action=email'){
 const res={setHeader(k,v){this[k]=v},end(body){this.body=body}};
 await handler({method:body?'POST':'GET',url,body,headers:{origin,'content-type':'application/json',...headers}},res);
 return res;
}
const token=(changes={})=>({idToken:'mock.'+Buffer.from(JSON.stringify({...claims,...changes})).toString('base64url')+'.mock'});
test('guest pages render and hide the editor',async()=>{
 for(const page of ['login','register','reset']){
  const r=await call(null,{},'/?action='+page);
  assert.match(r.body,/id="account"/);
  for(const name of ['firstName','username'])assert.equal(r.body.includes('id="'+name+'"'),page==='register');
  assert.doesNotMatch(r.body,/id="business"/);
  new Function(r.body.match(/<script>([\s\S]*?)<\/script>/)[1]);
 }
});
test('reject missing credentials, cross-origin and foreign tokens before lookup',async()=>{
 assert.equal((await call({})).statusCode,401);
 assert.equal((await call(token(),{origin:'https://elsewhere.test'})).statusCode,400);
 for(const change of [{aud:'foreign'},{exp:1},{auth_time:1},{firebase:{sign_in_provider:'anonymous'}}])
  assert.equal((await call(token(change))).statusCode,401);
});
test('invalid, unverified, mismatched or disabled user cannot sign in',async t=>{
 let user={localId:'abc',email:claims.email};
 let ok=false;
 t.mock.method(global,'fetch',async()=>({ok,status:400,json:async()=>({users:[user]})}));
 assert.equal((await call(token())).statusCode,401);
 ok=true;
 assert.equal((await call(token())).statusCode,403);
 user.emailVerified=true;
 assert.equal((await call(token({email_verified:false}))).statusCode,403);
 user.disabled=true;
 assert.equal((await call(token())).statusCode,401);
 user.disabled=false;
 assert.equal((await call(token({sub:'other'}))).statusCode,401);
});
test('verified user receives signed session, distinct drafts and logout',async t=>{
  t.mock.method(require('../lib/funding'),'membership',async()=>({ok:true,expires:Date.now()+60000}));
 let id='abc';
 t.mock.method(global,'fetch',async()=>({ok:true,json:async()=>({users:[{emailVerified:true,localId:id,email:claims.email}]})}));
 async function signIn(){
  const res=await call(token({sub:id}));
  assert.equal(res.statusCode,204);
  assert.match(res['Set-Cookie'][1],/HttpOnly; Secure/);
  const cookie=res['Set-Cookie'][1].split(';')[0];
  const editor=await call(null,{cookie},'/?action=invoice');
  assert.match(editor.body,/id="business"/);
  assert.match((await call({},{cookie},'/api/invoice?action=logout'))['Set-Cookie'][0],/Max-Age=0/);
  return editor.body.match(/DRAFT_KEY='([^']+)'/)[1];
 }
 const a=await signIn(); id='second'; assert.notEqual(a,await signIn());
});
test('form actions, mismatch, verification, reset and session exchange in a simulated DOM',async()=>{
 const vm=require('node:vm');
 const requests=[],payloads=[];
 async function setup(action){
  const html=(await call(null,{},'/?action='+action)).body;
  const button={},notice={},confirm={value:'different'},form={elements:{firstName:{value:'  Adé  '},username:{value:'ada_works'},email:{value:claims.email},password:{value:'test-password-only'}},querySelector:()=>button};
  const context={document:{getElementById:id=>({account:form,notice,confirm})[id]},AbortSignal,
    location:{replace:path=>requests.push(path)},fetch:async(url,opts)=>{
      const body=JSON.parse(opts.body);
      if(url.startsWith('/')){
        assert.deepEqual(body,{idToken:'test-token'});
        requests.push(url);
        return {status:204};
      }
      payloads.push(body);
      requests.push(body.requestType||url.split(':').pop().split('?')[0]);
      return {ok:true,json:async()=>({idToken:'test-token'})};
    }};
  vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
  return {fields:form.elements,submit:()=>form.onsubmit({preventDefault(){}}),notice,confirm};
 }
 const registration=await setup('register');
 registration.fields.firstName.value='  ';
 await registration.submit();
 assert.match(registration.notice.textContent,/first name/);
 registration.fields.firstName.value='  Adé  ';
 registration.fields.username.value='bad@name';
 await registration.submit();
 assert.match(registration.notice.textContent,/username/);
 registration.fields.username.value='ada_works';
 await registration.submit();
 assert.match(registration.notice.textContent,/do not match/);
 registration.confirm.value='test-password-only';
 await registration.submit();
 assert.match(registration.notice.textContent,/Verify your email/);
 await (await setup('reset')).submit();
 await (await setup('login')).submit();
 assert.equal(payloads[0].displayName,'Adé (@ada_works)');
 for(const body of payloads.slice(1))assert.equal(body.displayName,undefined);
 assert.deepEqual(requests,['signUp','VERIFY_EMAIL','PASSWORD_RESET','signInWithPassword','/api/invoice?action=email','/?action=dashboard']);
});
