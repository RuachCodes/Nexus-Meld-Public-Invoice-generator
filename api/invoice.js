const { createHmac, createHash, randomBytes, timingSafeEqual } = require('node:crypto');
const { readFileSync } = require('node:fs');
const read = name => readFileSync(process.cwd() + '/public/' + name, 'utf8');
const template = read('index.html');
const logo = template.match(/<img src="(data:image\/png;base64,[^"]+)"/)[1];
const sessionKey = '__Host-nexus';
const flowKey = '__Host-nexus-flow';
const hosts=['nexus-public-invoice-generator.vercel.app','nexusmeld.vercel.app'];
if(/^[a-z0-9-]+[.]vercel[.]app$/.test(process.env.EXTRA_HOST||'')) hosts.push(process.env.EXTRA_HOST);
function signOut(session){
  return `<form style="display:inline" action="/api/invoice?action=logout" method="post"><input type="hidden" name="csrf" value="${mac('logout:'+session.uid+':'+session.expiry)}"><button class="btn ghost small">Sign out</button></form>`;
}
function shell(name,session){
  return read(name+'.html').replaceAll('%%logo%%',logo)
    .replaceAll('%%account%%',session?signOut(session):'<a class="btn" href="/?action=login">Sign in</a>')
    .replace('%%guard%%',session?`<script>
    const deadline=${session.expiry}000;
    setTimeout(()=>location.replace('/'),Math.max(0,deadline-Date.now()));
    addEventListener('storage',e=>{if(e.key==='nexus-session-change')location.replace('/')});
    addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()>=deadline)location.replace('/')});
    </script>`:'');
}
const lifetime = 8 * 3600;
const random = () => randomBytes(32).toString('base64url');
const now = () => Math.floor(Date.now()/1000);
const cookie = (name,value,age) =>
  name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age;
function mac(value) {
  return createHmac('sha256', process.env.SESSION_SECRET).update(value).digest('base64url');
}
function getSession(token='') {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [uid, expiry, sig] = parts;
  const expected = Buffer.from(mac(uid+'.'+expiry));
  if (Buffer.byteLength(sig)!==expected.length || !timingSafeEqual(Buffer.from(sig),expected)) return null;
  return Number(expiry)>now() ? {uid,expiry:Number(expiry)} : null;
}
function login(message,action,key,next) {
  const register=action==='register', reset=action==='reset';
  const heading=register?'Create your account':reset?'Reset your password':'Welcome back';
  const label=register?'Create account':reset?'Send reset link':'Sign in';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${label} | NexusMeld Tool</title><link rel="icon" href="${logo}">
  <style>
  *{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui;color:#22222b;background:#f6f5f7;display:grid;place-items:center;min-height:100svh;padding:16px}
  main{background:white;width:min(100%,444px);padding:clamp(20px,5vw,36px);border:1px solid #e7e6ec;border-radius:22px;box-shadow:0 20px 60px #24233110}
  header{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:750}img{width:40px;border-radius:10px}
  h1{font-size:clamp(24px,6vw,30px);letter-spacing:-1px;margin:24px 0 5px;line-height:1.2}
  p,footer{margin:0;color:#626270}a{color:#b2102b;text-decoration:none;font-weight:650}a:hover{text-decoration:underline}
  label{display:block;font-size:14px;font-weight:600;margin:16px 0 6px}
  input,button,.google{width:100%;font:inherit;border:1px solid #d3d2db;border-radius:10px;padding:12px;background:white;color:inherit}
  input{font-size:16px}button,.google{cursor:pointer;display:block;text-align:center;font-weight:650}
  button{background:#c81532;color:white;border:none;margin:18px 0 0}button:hover{background:#a60f29}button:disabled{opacity:.6}
  :focus-visible{outline:3px solid #be1638;outline-offset:2px}
  .forgot{display:block;text-align:right;margin-top:8px;font-size:14px}
  aside{display:flex;align-items:center;gap:12px;margin:16px 0;color:#646472;font-size:13px}
  aside:before,aside:after{content:'';flex:1;height:1px;background:#e2e1e6}
  nav{text-align:center;margin-top:18px;font-size:14px}
  footer{font-size:13px;margin-top:20px;border-top:1px solid #eee;padding-top:14px}
  #notice:not(:empty){padding:12px;background:#fff1f3;color:#931129;border-radius:10px;margin-top:16px;font-size:14px}
  #notice.ok{background:#eaf8f1;color:#175638}
  </style></head><body><main><a href="/" style="color:inherit"><header><img src="${logo}" alt="">NexusMeld Tool</header></a>
  <h1>${heading}</h1>
  <p>${register?'Use your email to start creating invoices.':reset?'Enter your email to request a password reset.':'Sign in to create your invoice.'}</p>
  <div id="notice" role="status" aria-live="polite">${message}</div>
  ${key?`<form id="account" method="post" action="/api/invoice?action=email">
  ${register?`<label for="firstName">First name</label>
  <input id="firstName" name="firstName" autocomplete="given-name" required maxlength="50" placeholder="Your first name">
  <label for="username">Username</label>
  <input id="username" name="username" autocomplete="nickname" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="24" aria-describedby="handleHelp" placeholder="e.g. ada_works">
  <small id="handleHelp">Use 3–24 letters, numbers or underscores. Sign in with your email.</small>`:''}
  <label for="email">Email address</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="username" placeholder="you@example.com">
  ${reset?'':`<label for="password">Password</label><input id="password" name="password" type="password" required autocomplete="${register?'new':'current'}-password" ${register?'minlength="12" placeholder="At least 12 characters"':''}>
  ${register?'<label for="confirm">Confirm password</label><input id="confirm" type="password" required autocomplete="new-password">':'<a class="forgot" href="/?action=reset&amp;next='+next+'">Forgot password?</a>'}`}
  <button type="submit">${label}</button></form>
  <nav>${register||reset?'Already have an account? <a href="/?action=login&amp;next='+next+'">Sign in</a>':'New here? <a href="/?action=register&amp;next='+next+'">Create account</a>'}</nav>
  <aside>or</aside>`:'<br>'}
  <a class="google" href="/api/invoice?action=start&next=${next}">Continue with Google</a>
  <footer>Drafts stay in this browser. Use the same sign-in method to find them again.</footer>
  </main>${key?`<script>
  const form=document.getElementById('account'), notice=document.getElementById('notice');
  const register=${register},reset=${reset};
  function show(text,ok=false){notice.className=ok?'ok':'';notice.textContent=text}
  async function request(endpoint,data){
    const res=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+endpoint+'?key=${key}',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
    const result=await res.json();
    if(!res.ok) throw Error(result.error?.message||'FAILED');
    return result;
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    const button=form.querySelector('button');
    if(button.disabled)return;
    const email=form.elements.email.value.trim(),password=form.elements.password?.value;
    const credentials={email,password,returnSecureToken:true};
    if(register){
      const firstName=form.elements.firstName.value.trim().normalize('NFC');
      const username=form.elements.username.value.trim();
      if(firstName.length>50||!/^\\p{L}[\\p{L}\\p{M} .'’‑-]*$/u.test(firstName))
        return show('Enter your first name using letters, spaces, periods, apostrophes or hyphens.');
      if(!/^[a-zA-Z0-9_]{3,24}$/.test(username))
        return show('Choose a username with 3–24 letters, numbers or underscores.');
      credentials.displayName=firstName+' (@'+username+')';
    }
    if(register && password!==document.getElementById('confirm').value)return show('The passwords do not match.');
    button.disabled=true;
    show('Please wait…',true);
    let verifying=false;
    try{
      if(reset){
        try{await request('sendOobCode',{requestType:'PASSWORD_RESET',email})}
        catch(e){if(e.message!=='EMAIL_NOT_FOUND')throw e}
        return show('If an account exists, check your inbox and spam folder for a reset link.',true);
      }
      const {idToken}=await request(register?'signUp':'signInWithPassword',credentials);
      if(!idToken)throw Error();
      form.elements.password.value='';
      if(register)document.getElementById('confirm').value='';
      if(!register){
        const response=await fetch('/api/invoice?action=email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
        if(response.status===204){
          try{localStorage.setItem('nexus-session-change',String(Date.now()))}catch{}
          location.replace('/?action=${next}');return;
        }
        if(response.status!==403)throw Error();
      }
      verifying=true;
      await request('sendOobCode',{requestType:'VERIFY_EMAIL',idToken});
      show('Check your inbox or spam folder. Verify your email, then return here and sign in.',true);
      if(register)form.hidden=true;
    }catch(e){
      const code=e.message;
      if(verifying)show('Your email still needs verification. Wait a few minutes and sign in again to request another link.');
      else if(code.includes('TOO_MANY'))show('Too many attempts. Please try again later.');
      else if(code.includes('PASSWORD_DOES_NOT_MEET')||code.includes('WEAK_PASSWORD'))show('Choose a stronger password with at least 12 characters, mixed case, numbers and symbols.');
      else if(code==='EMAIL_EXISTS')show('Could not create this account. Try signing in or resetting your password.');
      else if(['INVALID_LOGIN_CREDENTIALS','INVALID_PASSWORD','EMAIL_NOT_FOUND','USER_DISABLED'].includes(code))show('Could not sign in. Check your email and password.');
      else show('Unable to complete your request. Check your connection and try again later.');
    }finally{button.disabled=false}
  };
  </script>`:''}</body></html>`;
}
function editor({uid,expiry}) {
  const scripts = [read('engine.js'),read('app.js').replace("'nexus-meld-public-invoice-v1'", "'nexus-meld-public-invoice-v1:"+uid+"'")];
  return template.replaceAll('Nexus Meld Public Invoice Generator','NexusMeld Tool | Invoice Generator').replace('Nexus Meld <b>Public</b>','NexusMeld <b>Tool</b>').replace('Nexus Meld logo','NexusMeld Tool logo').replace('./styles.css','/styles.css')
    .replace(/<script defer[^\n]+/, '')
    .replace('No account needed · Your data stays on your device',
      '<a href="/" class="btn ghost small">All tools</a> '+signOut({uid,expiry}))
    .replace('</body>',()=>`<script>
    const deadline = ${expiry}000;
    setTimeout(()=>location.replace('/'), Math.max(0,deadline-Date.now()));
    window.addEventListener('pageshow',e=>{if(e.persisted) location.reload()});
    window.addEventListener('storage',e=>{if(e.key==='nexus-session-change') location.replace('/')});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden && Date.now()>=deadline)location.replace('/')});
    </script>`+scripts.map(s=>'<script>'+s+'</script>').join('\n')+'</body>');
}
async function google(url, options) {
  const response = await fetch(url,{...options,signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw Error('Google sign-in failed');
  return response.json();
}
module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const page=(status,body)=>{res.statusCode=status;res.end(body)};
  const redirect=url=>{res.setHeader('Location',url);page(303,'')};
  const change=(dest="/")=>page(200,`<!doctype html><title>NexusMeld Tool</title><script>
    try{localStorage.setItem('nexus-session-change',String(Date.now()))}catch{}
    location.replace('${dest}')</script><a href="${dest}">Continue</a>`);
  const {GOOGLE_CLIENT_ID:client_id, GOOGLE_CLIENT_SECRET:client_secret,SESSION_SECRET:secret}=process.env;
  const host=(req.headers.host||hosts[0]).toLowerCase();
  if(!hosts.includes(host))return page(421,'Please open NexusMeld Tool on its production domain.');
  const origin='https://'+host, callback=origin+'/api/invoice';
  const query=new URL(req.url,origin).searchParams;
  const cookies=Object.fromEntries((req.headers.cookie||'').split(/; */).map(c=>c.split('=')));
  const action=query.get('action');
  const next=['invoice','photo'].includes(action)?action:query.get('next')==='photo'?'photo':'invoice';
  const session=secret?.length>=32?getSession(cookies[sessionKey]):null;
  if(req.method==='POST' && action==='logout'){
    const from=req.headers.origin;
    const validToken=session && req.body?.csrf===mac('logout:'+session.uid+':'+session.expiry);
    if(from!==origin && !((!from||from==='null')&&validToken)) return page(403,'Reopen the website and try signing out again.');
    res.setHeader('Set-Cookie',[cookie(sessionKey,'',0),cookie(flowKey,'',0)]);
    return change();
  }
  if(req.method==='GET'&&!action&&!query.has('code')&&!query.has('error')&&!query.has('retry'))return page(200,shell('home',session));
  if (!client_id || !client_secret || !secret || secret.length<32) return page(503,'Sign-in is awaiting configuration.');
  const key=process.env.FIREBASE_API_KEY||'', project=process.env.FIREBASE_PROJECT_ID||'';
  const enabled=/^[A-Za-z0-9_-]{10,100}$/.test(key)&&/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project);
  if(req.method==='POST' && action==='email'){
    if(!enabled)return page(503,'');
    if(req.headers.origin!==origin)return page(400,'');
    if(req.headers['content-type']?.split(';')[0]!=='application/json')return page(415,'');
    try{
      const token=req.body?.idToken;
      if(typeof token!=='string'||token.length>10000||token.split('.').length!==3)return page(401,'');
      // Pre-filter untrusted claims. Only Firebase's authenticated lookup authorizes a session.
      const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());
      if(claims.aud!==project||claims.iss!=='https://securetoken.google.com/'+project||
        claims.firebase?.sign_in_provider!=='password'||!(claims.exp>now())||
        !(claims.auth_time>=now()-300 && claims.auth_time<=now()+60))return page(401,'');
      const result=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+key,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),
        signal:AbortSignal.timeout(8000)});
      if(!result.ok)return page(result.status===400?401:503,'');
      const user=(await result.json()).users?.[0];
      if(!user?.localId||user.localId!==claims.sub||user.disabled||!user.email||user.email!==claims.email)
        return page(401,'');
      if(user.emailVerified!==true||claims.email_verified!==true)return page(403,'');
      const payload=mac('firebase:'+project+':'+user.localId)+'.'+(now()+lifetime);
      res.setHeader('Set-Cookie',[cookie(flowKey,'',0),cookie(sessionKey,payload+'.'+mac(payload),lifetime)]);
      return page(204,'');
    }catch(e){return page(e instanceof SyntaxError?401:503,'')}
  }
  if(req.method!=='GET') return page(405,'Method not allowed');
  if(action==='start'){
    const state=random(), verifier=random();
    res.setHeader('Set-Cookie',cookie(flowKey,state+'.'+verifier+'.'+next,600));
    const params=new URLSearchParams({client_id,redirect_uri:callback,response_type:'code',
      scope:'openid email',state,prompt:'select_account',code_challenge_method:'S256',
      code_challenge:createHash('sha256').update(verifier).digest('base64url')});
    return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+params);
  }
  if(query.has('error') || query.has('code')){
    const [state,code_verifier,destination]=(cookies[flowKey]||'').split('.');
    const clear=cookie(flowKey,'',0);
    res.setHeader('Set-Cookie',clear);
    if(!state || !code_verifier || state!==query.get('state') || !query.get('code') || query.has('error'))
      return redirect('/?retry=1');
    try{
      const token=await google('https://oauth2.googleapis.com/token',{method:'POST',
        body:new URLSearchParams({client_id,client_secret,redirect_uri:callback,grant_type:'authorization_code',
          code:query.get('code'),code_verifier})});
      if(!token.access_token) throw Error();
      const profile=await google('https://openidconnect.googleapis.com/v1/userinfo',
        {headers:{Authorization:'Bearer '+token.access_token}});
      if(!profile.sub || profile.email_verified!==true) throw Error();
      const payload=mac('google:'+profile.sub)+'.'+(now()+lifetime);
      res.setHeader('Set-Cookie',[clear,cookie(sessionKey,payload+'.'+mac(payload),lifetime)]);
      return change(destination==='photo'?'/?action=photo':'/?action=invoice');
    }catch{return redirect('/?retry=1')}
  }
  if(session)return page(200,next==='photo'?shell('photo',session):editor(session));
  return page(200,login(query.has('retry')?'Sign-in was interrupted. Please try again.':'',enabled?action:null,enabled?key:null,next));
};
