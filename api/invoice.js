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
  const content=action==='invoice'?editor(session):action==='photo'?shell('photo',session):
    shell('hub',session).replace('%%content%%',()=>read('pages/'+action+'.js').replace('%%draftKey%%',session.support?'preview':mac('draft:'+session.owner))+(['dashboard','wallet','usdt'].includes(action)?read('pages/funding.js'):''));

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
   document.getElementById('exitView').onclick=async()=>{await fetch('/api/invoice?action=admin',{method:'POST',headers:{'Content-Type':'application/json','X-NM-Admin':'${session.csrf}'},body:JSON.stringify({op:'exit',request:crypto.randomUUID()})});location.replace('${session.entry}')};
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
const login=(message,action,key,next)=>require('../lib/auth')(message,action,key,next,logo);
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
  const page=(status,body)=>{
   if(status===200&&typeof body==='string'&&body.startsWith('<!doctype html>')&&!body.includes('id="app" hidden>')&&!body.includes('data-admin-login')&&body.includes('</style>')){
    const script='<script type="module" src="/api/invoice?action=appearance"></script>';
    body=body.replace('</style>',()=>'</style>'+script);
   }
   res.statusCode=status;res.end(body)
  };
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
  if(action==='appearance'&&req.method==='GET'){
   res.setHeader('Content-Type','application/javascript');return page(200,read('pages/appearance.js'));
  }
  if(action==='presentation'&&req.method==='GET'){
   res.setHeader('Content-Type','application/json');
   try{return page(200,JSON.stringify(await admin.presentation(cookies[viewKey]?null:session?.owner)))}
   catch{return page(503,'{}')}
  }
  let entry=route;
  if((action==='admin'&&req.method==='GET')||action==='admin-start'||action==='admin-password'||query.has('code')&&cookies[flowKey]?.endsWith('.admin')||cookies[viewKey]||new URL(req.url,origin).pathname===route){
   try{entry='/'+await admin.route()}catch{if(process.env.ADMIN_GOOGLE_EMAIL)return page(503,'Admin temporarily unavailable.')}
  }
  if(action==='admin-start'&&(query.get('entry')||route)!==entry)return page(404,'Page not found');
  if(action==='admin-password'){
   if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'||req.body?.entry!==entry)return page(403,'');
   const {FIREBASE_API_KEY:key,ADMIN_FIREBASE_UID:uid}=process.env;
   if(!key||!uid?.trim())return page(503,'');
   try{
    const {email,password}=req.body;
    if(typeof email!=='string'||typeof password!=='string'||password.length>1024||email.trim().toLowerCase()!==process.env.ADMIN_GOOGLE_EMAIL.trim().toLowerCase())return page(401,'');
    const request=(method,data)=>google('https://identitytoolkit.googleapis.com/v1/accounts:'+method+'?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result=await request('signInWithPassword',{email,password,returnSecureToken:true});
    if(result.localId!==uid.trim()||!result.idToken)return page(401,'');
    const user=(await request('lookup',{idToken:result.idToken})).users?.[0];
    if(!user||user.localId!==uid.trim()||user.disabled||user.emailVerified!==true)return page(401,'');
    const value=await admin.login({email:user.email,email_verified:true});
    if(!value)return page(401,'');
    res.setHeader('Set-Cookie',[endView,adminCookie(value,28800)]);
    return page(204,'');
   }catch{return page(401,'')}
  }
  if(action==='admin'||new URL(req.url,origin).pathname===route){
   if(!client_id||!client_secret||!secret||secret.length<32||!process.env.ADMIN_GOOGLE_EMAIL?.trim())return page(503,'Admin access is not configured.');
   try{
    if(req.method==='GET'){
     const requested=query.has('entry')?'/'+query.get('entry'):route;
     if(requested!==entry)return page(404,'Page not found');
     const a=await admin.session(token);
     res.setHeader('X-Robots-Tag','noindex, nofollow');
     if(!a)return page(200,read('admin/login.html').replace('%%logo%%',logo).replaceAll('%%entry%%',entry));
     const modules=['overview','users','payments','plans','exports','activity','settings','messages','earnings','design','access','customer','templates'].map(n=>read('admin/'+n+'.js')).join('\n');
     return page(200,read('admin.html').replace('%%modules%%',()=>modules).replace('%%css%%',()=>read('admin/theme.css')).replaceAll('%%entry%%',entry).replace('%%logo%%',logo).replace('%%auth%%',()=>JSON.stringify(a?{actor:a.actor,csrf:csrfAdmin(),live:a.live,remaining:Math.max(0,+new Date(a.expires)-Date.now())}:null).replaceAll('<','\\u003c')));
    }
    res.setHeader('Content-Type','application/json');
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'||!token||req.headers['x-nm-admin']!==csrfAdmin())return page(403,'{}');
    const result=await admin.run(token,req.body||{});
    if(result.expired)return page(401,'{}');
    if(result.ok){
     if(req.body.op==='support')res.setHeader('Set-Cookie',adminCookie('1',28800).replace(adminKey,viewKey));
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
    return redirect(entry);
   }
   session.csrf=csrfAdmin();session.entry=entry;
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
  if(action==='artwork'){
   res.setHeader('Content-Type','application/json');
   if(req.method!=='GET'||!session?.owner||session.support)return page(403,'{}');
   try{
    const f=require('../lib/funding');
    if(!(await f.membership(session,{service:'id'})).ok)return page(403,'{}');
    const result=await f.ops.transaction(q=>require('../lib/templates').get(q,query.get('id')));
    return page(result?200:404,JSON.stringify(result||{}));
   }catch{return page(503,'{}')}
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
     return page(200,JSON.stringify(await membership(session,{buy,request,quoted:req.body?.quoted,quota:req.body?.quota,months:req.body?.months})));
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
      return redirect(destination==='admin'?entry+'?denied=1':'/?retry=1');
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
        if(!value)return redirect(entry+'?denied=1');
        res.setHeader('Set-Cookie',[clear,endView,adminCookie(value,28800)]);
        return change(entry);
      }
      const payload=identity('google:'+profile.sub,profile.email,profile.name);
      res.setHeader('Set-Cookie',[clear,cookie(sessionKey,payload+'.'+mac(payload),lifetime)]);
      return change('/?action=dashboard');
    }catch{return redirect(destination==='admin'?entry+'?denied=1':'/?retry=1')}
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
