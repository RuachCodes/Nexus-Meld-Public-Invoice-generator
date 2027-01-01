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
  return read(name+'.html').replace('%%studio%%',()=>read('studio.js')).replaceAll('%%logo%%',logo)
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
function identity(id,email,name){
  const owner=createHash('sha256').update(id).digest('hex');
  const info={owner,email:String(email||'').trim().toLowerCase(),name:String(name||'').slice(0,80)};
  return mac(id)+'~'+Buffer.from(JSON.stringify(info)).toString('base64url')+'.'+(now()+lifetime);
}
function workspace(action,session,access=null){
  const content=action==='invoice'?editor(session):shell(action==='photo'?'photo':'hub',session);
  const name=session.name||session.email?.split('@')[0]||'there';
  const nav=read('navigation.html').replace('%%logout%%',()=>signOut(session))
    .replace('%%page%%',action).replace('%%name%%',()=>JSON.stringify(name).replaceAll('<','\\u003c'));
  const extra=access?.ok?`<script>(()=>{const endpoint='/api/invoice?action=membership';
    window.nmExport=async save=>{
     try{
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service:'${action}',request:crypto.randomUUID()})});
      if(r.status===401){location.replace('/');return false}
      if(!r.ok)throw Error();
      const result=await r.json();
      if(!result.ok){
       if(confirm((result.reason==='limit'?'Monthly export limit reached.':'Choose a plan to continue.')+' Open plans?'))location.assign('/?action=plans');
       return false;
      }
     }catch{alert('Could not verify your allowance. Check your dashboard before trying again.');return false}
     save();return true;
    };
    const end=performance.now()+${Math.max(0,access.expires-Date.now())};
    function stop(){if(performance.now()>=end||Date.now()>=${access.expires}){document.body.inert=true;location.replace('/?action=plans')}}
    setInterval(stop,500);addEventListener('focus',stop);document.addEventListener('visibilitychange',stop);
    document.addEventListener('click',stop,true);})();</script>`:'';
  const support=session.support?`<div style="position:fixed;bottom:78px;left:50%;transform:translateX(-50%);width:max-content;max-width:96%;z-index:100000;background:#25172b;color:white;border-radius:12px;padding:10px;font:600 13px system-ui">Support preview · Read only <button id="exitView">Exit preview</button></div><script>
   document.getElementById('exitView').onclick=async()=>{await fetch('/api/invoice?action=admin',{method:'POST',headers:{'Content-Type':'application/json','X-NM-Admin':'${session.csrf}'},body:JSON.stringify({op:'exit',request:crypto.randomUUID()})});location.replace('/MisterNexusAdminL')};
   const protect=()=>{for(const el of document.querySelectorAll('#generate button,#buy,#open,#pdf,#png,#save')){if(!el.disabled)el.disabled=true}};
   protect();new MutationObserver(protect).observe(document.body,{childList:true,subtree:true});
   window.nmExport=async()=>{alert('Downloads are disabled in support preview.');return false};
   </script>`:'';
  return content.replace('</script></html>','</script></body></html>').replace('<div class="nav-actions">','<div class="nav-actions"><button class="nm-menu" aria-label="Menu">☰</button>').replace(/<div class="actions"><a href="\/" style="color:inherit">All tools<\/a>.*?<\/div>/,'<div class="actions"><button class="nm-menu" aria-label="Menu">☰</button></div>').replace('</body>',()=>extra+nav+support+'</body>');
}
function getSession(token='') {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [uid, expiry, sig] = parts;
  const expected = Buffer.from(mac(uid+'.'+expiry));
  if (Buffer.byteLength(sig)!==expected.length || !timingSafeEqual(Buffer.from(sig),expected)) return null;
  return Number(expiry)>now() ? {...(uid.includes('~')?JSON.parse(Buffer.from(uid.split('~')[1],'base64url')):{}),uid:uid.split('~')[0],expiry:Number(expiry)} : null;
}
function login(message,action,key,next) {
  const register=action==='register',reset=action==='reset';
  const label=register?'Create account':reset?'Send reset link':'Sign in';
  const icons={
    firstName:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
    username:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-5 8.66"/>',
    email:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
    lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
    eye:'<path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/>'
  };
  const icon=id=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
  function field(id,title,placeholder,attributes){
    const secret=id==='password'||id==='confirm';
    return `<label for="${id}">${title}</label><div class="field">${icon(secret?'lock':id)}
    <input id="${id}" name="${id}" type="${secret?'password':id==='email'?'email':'text'}" required placeholder="${placeholder}" ${attributes}>
    ${secret?`<button type="button" class="eye" aria-label="Show ${title.toLowerCase()}" aria-controls="${id}" aria-pressed="false">${icon('eye')}</button>`:''}</div>`;
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${label} | NexusMeld Tool</title><link rel="icon" href="${logo}">
  <style>
  *{box-sizing:border-box}body{margin:0;font:15px/1.45 system-ui,sans-serif;color:white;min-height:100svh;display:flex;padding:clamp(12px,3vw,34px);background:#100f19;color-scheme:dark}
  body:before{content:"";position:fixed;inset:0;background:radial-gradient(ellipse 48% 65% at 13% 6%,#9c1334,transparent 85%),radial-gradient(ellipse 52% 56% at 96% 92%,#821437,transparent 80%),linear-gradient(135deg,#271322,#10121f 55%,#210f1d);z-index:-2}
  body:after{content:"";position:fixed;z-index:-1;inset:0;background:radial-gradient(circle at calc(50% - 216px) 26%,#ff4965,#e41548 96px,transparent 97px),radial-gradient(circle at calc(50% + 230px) 76%,#fc3157,#891634 127px,transparent 128px);opacity:.68}
  main{margin:auto;width:min(100%,460px);min-width:0;background:linear-gradient(132deg,#ffffff14,#ffffff03),#161522b5;border:1px solid #ffffff3d;border-radius:28px;box-shadow:0 26px 75px #06031280,inset 0 1px #ffffff18;backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);padding:clamp(20px,5vw,35px)}
  header,.brand,.field,.google,aside,.row,.remember,.eye{display:flex;align-items:center}
  header,.row{justify-content:space-between;gap:8px;flex-wrap:wrap}.brand{gap:9px;font-size:17px;font-weight:760;letter-spacing:-.65px}
  img{width:39px;border-radius:11px}a{color:white;font-weight:650;text-decoration:none}a:hover{text-decoration:underline}
  header a:last-child{font-size:13px;font-weight:500;color:#f5e8ee}h1{margin:25px 0 5px;font-size:32px;letter-spacing:-1.35px;line-height:1.15}
  p,nav,aside{margin:0;color:#e2dce6;font-size:14px}button,input{font:inherit;color:inherit}button{cursor:pointer;border:none}
  .google{border-radius:14px;justify-content:center;gap:12px;background:#111119dd;border:1px solid #ffffff3d;min-height:49px;margin-top:22px;font-weight:600}
  .google:hover{background:#111119;text-decoration:none}.google svg{background:white;border-radius:50%;padding:5px}
  aside{gap:16px;font-size:13px;margin:18px 0}aside:before,aside:after{content:'';flex:1;height:1px;background:#ffffff35}
  form>label{display:block;font-weight:550;margin:14px 0 6px;font-size:14px}
  .field{background:#ffffff11;border:1px solid #ffffff29;border-radius:13px;padding-left:14px;color:#ded5df;gap:11px}
  .field:focus-within{border-color:#ff7992;box-shadow:0 0 0 3px #ff587125}
  .field input{min-width:0;width:0;flex:1;height:47px;color:white;font-size:16px;border:0;background:none;padding:0 9px 0 0;outline:none}
  .field input::placeholder{color:#c0b9c9;font-size:14px}
  .eye{background:none;color:inherit;justify-content:center;width:44px;height:44px;border-radius:12px}.eye:hover{background:#ffffff14}.eye[aria-pressed=false] .slash{display:none}
  .row{font-size:13px;margin-top:16px}.remember{gap:7px;cursor:pointer}.remember input{margin:0;width:16px;height:16px;accent-color:#ea1a40}
  .submit{display:block;width:100%;background:linear-gradient(110deg,#e41842,#ca0c33);box-shadow:0 9px 28px #ee123132;border-radius:13px;font-weight:700;height:50px;margin-top:21px}.submit:hover{filter:brightness(1.12)}button:disabled{opacity:.65}
  nav{text-align:center;margin-top:22px}nav a,.forgot{color:#ffb2c0}small{display:block;color:#ded6e2;margin-top:6px;font-size:12px}
  #notice:not(:empty),noscript{display:block;margin-top:16px;background:#530f27;color:#ffe8ed;border:1px solid #ff96aa66;border-radius:12px;padding:12px;font-size:14px}
  #notice.ok:not(:empty){background:#163735;color:#cefff0;border-color:#8cf6dc50}
  :focus-visible{outline:2px solid #ff96a9;outline-offset:3px}
  @media(max-width:390px){main{padding:18px}.brand{font-size:15px;gap:6px}img{width:32px}header a:last-child{font-size:12px}.row{font-size:12px}h1{font-size:28px}}
  </style></head><body><main>
  <header><a href="/" class="brand"><img src="${logo}" alt="">NexusMeld Tool</a><a href="/">← Back to home</a></header>
  <h1>${reset?'Reset password':label}</h1>
  <p>${register?'Create your NexusMeld Tool account.':reset?'Enter your email and we’ll send you a reset link.':'Welcome back. Enter your details to continue.'}</p>
  ${reset?'':`<a class="google" href="/api/invoice?action=start&amp;next=${next}">
  <svg width="29" height="29" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88Z"/><path fill="#ea4335" d="M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"/></svg>Continue with Google</a><aside>or</aside>`}
  ${key?'':'<small role="status">Email access is awaiting setup. Google sign-in is available.</small>'}
  <noscript>Enable JavaScript to use email sign-in.</noscript>
  <form id="account" method="post" action="/api/invoice?action=email">
  ${register?field('firstName','First name','Your first name','autocomplete="given-name" maxlength="50"')+
    field('username','Username','e.g. ada_works','autocomplete="nickname" autocapitalize="none" spellcheck="false" minlength="3" maxlength="24" aria-describedby="handleHelp"')+
    '<small id="handleHelp">3–24 letters, numbers or underscores</small>':''}
  ${field('email','Email','you@example.com','autocomplete="username" maxlength="254"')}
  ${reset?'':field('password','Password',register?'At least 12 characters':'Enter your password',register?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')}
  ${register?field('confirm','Confirm password','Repeat your password','autocomplete="new-password"'):reset?'':`<div class="row"><label class="remember"><input type="checkbox" id="remember" name="remember">Remember me</label><a class="forgot" href="/?action=reset&amp;next=${next}">Forgot password?</a></div>`}
  <button type="submit" class="submit" disabled>${label}</button></form>
  <div id="notice" role="status" aria-live="polite">${message}</div>
  <nav>${register||reset?'Already have an account? <a href="/?action=login&amp;next='+next+'">Sign in</a>':'Don’t have an account? <a href="/?action=register&amp;next='+next+'">Create account</a>'}</nav>
  </main><script>
  const form=document.getElementById('account'), notice=document.getElementById('notice');
  const register=${register},reset=${reset};
  for(const eye of form.querySelectorAll?.('.eye')||[]){
    eye.onclick=()=>{
      const input=document.getElementById(eye.getAttribute('aria-controls'));
      const reveal=input.type==='password';
      input.type=reveal?'text':'password';
      eye.setAttribute('aria-pressed',String(reveal));
      eye.setAttribute('aria-label',(reveal?'Hide ':'Show ')+(input.id==='confirm'?'confirm password':'password'));
    };
  }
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
    const button=form.querySelector('.submit');
    if(!${Boolean(key)})return show('Email access is awaiting setup. You can still continue with Google on the sign-in page.');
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
        const response=await fetch('/api/invoice?action=email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form.elements.remember?.checked?{idToken,remember:true}:{idToken})});
        if(response.status===204){
          try{localStorage.setItem('nexus-session-change',String(Date.now()))}catch{}
          location.replace('/?action=dashboard');return;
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
  form.querySelector('.submit').disabled=false;
  </script></body></html>`;
}
function editor({uid,expiry}) {
  const scripts = [read('engine.js'),read('app.js').replace("'nexus-meld-public-invoice-v1'", "'nexus-meld-public-invoice-v1:"+uid+"'")];
  return template.replaceAll('Nexus Meld Public Invoice Generator','NexusMeld Tool | Invoice Generator').replace('Nexus Meld <b>Public</b>','NexusMeld <b>Tool</b>').replace('Nexus Meld logo','NexusMeld Tool logo').replace('./styles.css','/styles.css')
    .replace(/<script defer[^\n]+/, '')
    .replace('No account needed · Your data stays on your device',
      '<a href="/?action=dashboard" class="btn ghost small">Dashboard</a>')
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
  let session=secret?.length>=32?getSession(cookies[sessionKey]):null;
  const admin=require('../lib/admin'),route='/MisterNexusAdminL',adminKey='__Host-nm-admin',token=cookies[adminKey];
  const adminCookie=(v,age)=>cookie(adminKey,v,age).replace('SameSite=Lax','SameSite=Strict');
  const viewKey='__Host-nm-support';
  const endView=adminCookie('',0).replace(adminKey,viewKey);
  const csrfAdmin=()=>mac('admin:'+token);
  if(action==='admin'||new URL(req.url,origin).pathname===route){
   if(!client_id||!client_secret||!secret||secret.length<32||!process.env.ADMIN_GOOGLE_EMAIL?.trim())return page(503,'Admin access is not configured.');
   try{
    if(req.method==='GET'){
     const a=await admin.session(token);
     res.setHeader('X-Robots-Tag','noindex, nofollow');
     return page(200,read('admin.html').replace('%%logo%%',logo).replace('%%auth%%',()=>JSON.stringify(a?{actor:a.actor,csrf:csrfAdmin(),live:a.live,remaining:Math.max(0,+new Date(a.expires)-Date.now())}:null).replaceAll('<','\\u003c')));
    }
    res.setHeader('Content-Type','application/json');
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'||!token||req.headers['x-nm-admin']!==csrfAdmin())return page(403,'{}');
    const result=await admin.run(token,req.body||{});
    if(result.expired)return page(401,'{}');
    if(result.ok){
     if(req.body.op==='support')res.setHeader('Set-Cookie',adminCookie('1',1800).replace(adminKey,viewKey));
     if(req.body.op==='exit')res.setHeader('Set-Cookie',endView);
     if(req.body.op==='logout')res.setHeader('Set-Cookie',[endView,adminCookie('',0)]);
    }
    return page(200,JSON.stringify(result));
   }catch(e){return page(503,req.method==='GET'?'Admin temporarily unavailable.':JSON.stringify({error:e.safe||'Unable to complete this action. Refresh and check activity.'}))}
  }
  if(cookies[viewKey]&& !['admin-start','start','email'].includes(action)&&!query.has('code')){
   try{session=await admin.view(token)}catch{return page(503,'Support session unavailable.')}
   if(!session||action==='logout'){
    res.setHeader('Set-Cookie',endView);
    return redirect(route);
   }
   session.csrf=csrfAdmin();
   if(req.method!=='GET'&&!(action==='funding'&&!req.body?.type||action==='membership'&&!req.body?.buy&&!req.body?.service))return page(403,'{}');
  }else if(session?.owner && action!=='logout' && (process.env.DATABASE_URL||process.env.NEXUSMELD_DB_DATABASE_URL)&&!query.has('code')&&action!=='admin-start'){
   try{if(await admin.register(session))return page(403,'Account suspended. <form method="post" action="/api/invoice?action=logout"><button>Sign out</button></form>')}
   catch{return page(503,'Account check unavailable. Please try again.')}
  }
  if(req.method==='POST' && action==='logout'){
    const from=req.headers.origin;
    const validToken=session && req.body?.csrf===mac('logout:'+session.uid+':'+session.expiry);
    if(from!==origin && !((!from||from==='null')&&validToken)) return page(403,'Reopen the website and try signing out again.');
    res.setHeader('Set-Cookie',[cookie(sessionKey,'',0),cookie(flowKey,'',0)]);
    return change();
  }
  if(req.method==='GET'&&!action&&!query.has('code')&&!query.has('error')&&!query.has('retry'))return session?redirect('/?action=dashboard'):page(200,shell('home',session));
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
      const payload=identity('firebase:'+project+':'+user.localId,user.email,user.displayName);
      const signed=cookie(sessionKey,payload+'.'+mac(payload),lifetime);
      res.setHeader('Set-Cookie',[cookie(flowKey,'',0),req.body.remember===true?signed:signed.split('; Max-Age=')[0]]);
      return page(204,'');
    }catch(e){return page(e instanceof SyntaxError?401:503,'')}
  }
  if(action==='membership'){
    res.setHeader('Content-Type','application/json');
    if(!session?.owner)return page(401,'{}');
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return page(403,'{}');
    const {service,buy,request}=req.body||{};
    try{
     const membership=require('../lib/funding').membership;
     if(service){
      if(!['invoice','photo','id'].includes(service))return page(400,'{}');
      const result=await membership(session,{service,exportFile:true,ticket:request});
      return page(200,JSON.stringify(result));
     }
     if(buy&&!Number.isSafeInteger(req.body.quoted))return page(400,'{}');
     return page(200,JSON.stringify(await membership(session,{buy,request,quoted:req.body?.quoted})));
    }catch{return page(503,'{}')}
  }
  if(action==='funding'){
    res.setHeader('Content-Type','application/json');
    if(!session?.owner){res.setHeader('Set-Cookie',cookie(sessionKey,'',0));return page(401,'{}')}
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return page(403,'{}');
    try{return page(200,JSON.stringify(await require('../lib/funding').wallet(session,req.body)))}
    catch{return page(503,'{}')}
  }
  if(req.method!=='GET') return page(405,'Method not allowed');
  if(action==='start'||action==='admin-start'){
    const state=random(), verifier=random();
    res.setHeader('Set-Cookie',cookie(flowKey,state+'.'+verifier+'.'+(action==='admin-start'?'admin':next),600));
    const params=new URLSearchParams({client_id,redirect_uri:callback,response_type:'code',
      scope:'openid email profile',state,prompt:'select_account',code_challenge_method:'S256',
      code_challenge:createHash('sha256').update(verifier).digest('base64url')});
    return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+params);
  }
  if(query.has('error') || query.has('code')){
    const [state,code_verifier,destination]=(cookies[flowKey]||'').split('.');
    const clear=cookie(flowKey,'',0);
    res.setHeader('Set-Cookie',clear);
    if(!state || !code_verifier || state!==query.get('state') || !query.get('code') || query.has('error'))
      return redirect(destination==='admin'?route+'?denied=1':'/?retry=1');
    try{
      const token=await google('https://oauth2.googleapis.com/token',{method:'POST',
        body:new URLSearchParams({client_id,client_secret,redirect_uri:callback,grant_type:'authorization_code',
          code:query.get('code'),code_verifier})});
      if(!token.access_token) throw Error();
      const profile=await google('https://openidconnect.googleapis.com/v1/userinfo',
        {headers:{Authorization:'Bearer '+token.access_token}});
      if(!profile.sub || !profile.email || profile.email_verified!==true) throw Error();
      if(destination==='admin'){
        const value=await admin.login(profile);
        if(!value)return redirect(route+'?denied=1');
        res.setHeader('Set-Cookie',[clear,endView,adminCookie(value,1800)]);
        return change(route);
      }
      const payload=identity('google:'+profile.sub,profile.email,profile.name);
      res.setHeader('Set-Cookie',[clear,cookie(sessionKey,payload+'.'+mac(payload),lifetime)]);
      return change('/?action=dashboard');
    }catch{return redirect(destination==='admin'?route+'?denied=1':'/?retry=1')}
  }
  if(session && ['invoice','photo','id'].includes(action)){
    let access={reason:'offline'};
    try{
      access=await require('../lib/funding').membership(session,{service:action});
    }catch{}
    if(access.ok)return page(200,workspace(action,session,access));
    return page(200,workspace('gate',session).replace('%%gate%%',()=>JSON.stringify({service:action,...access})));
  }
  if(session)return page(200,workspace(['wallet','usdt','plans'].includes(action)?action:'dashboard',session));
  return page(200,login(query.has('retry')?'Sign-in was interrupted. Please try again.':'',action,enabled?key:'',next));
};
