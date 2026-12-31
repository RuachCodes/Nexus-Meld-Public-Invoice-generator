const { createHmac, createHash, randomBytes, timingSafeEqual } = require('node:crypto');
const { readFileSync } = require('node:fs');
const read = name => readFileSync(process.cwd() + '/public/' + name, 'utf8');
const template = read('index.html');
const logo = template.match(/<img src="(data:image\/png;base64,[^"]+)"/)[1];
const sessionKey = '__Host-nexus';
const flowKey = '__Host-nexus-flow';
const origin = 'https://nexus-public-invoice-generator.vercel.app';
const callback = origin + '/api/invoice';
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
function login(message) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Sign in | Nexus Meld Invoice Generator</title><link rel="icon" href="${logo}">
  <style>
  *{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui;color:#22222b;background:#f5f4f7;display:grid;place-items:center;min-height:100svh;padding:20px}
  main{background:white;width:min(100%,430px);padding:clamp(24px,6vw,44px);border:1px solid #e7e6ec;border-radius:24px;box-shadow:0 20px 60px #24233110}
  header{display:flex;align-items:center;gap:12px;font-weight:750}img{width:48px;border-radius:12px}small{display:block;font-weight:500;color:#666673}
  h1{font-size:32px;letter-spacing:-1.3px;margin:38px 0 8px;line-height:1.15}span{color:#d61634}p{margin:0;color:#646472}
  a{display:block;text-align:center;background:#ce1532;color:white;text-decoration:none;border-radius:12px;padding:15px;font-weight:700;margin:28px 0 18px}a:hover{background:#b2122b}
  footer{font-size:13px;color:#646472}strong{display:block;color:#ad112b;margin-top:15px}
  </style></head><body><main><header><img src="${logo}" alt=""><div>Nexus Meld <span>Public</span><small>Invoice Generator</small></div></header>
  <h1>Sign in to create<br>your <span>invoice.</span></h1>
  <p>Use your Google account to get started.</p>
  ${message ? '<strong role="alert">'+message+'</strong>' : ''}
  <a href="/api/invoice?action=start">Continue with Google</a>
  <footer>Saved drafts stay in this browser. Use a trusted device and sign out when you’re done.</footer>
  </main></body></html>`;
}
function editor({uid,expiry}) {
  const scripts = [read('engine.js'),read('app.js').replace("'nexus-meld-public-invoice-v1'", "'nexus-meld-public-invoice-v1:"+uid+"'")];
  return template.replace('./styles.css','/styles.css')
    .replace(/<script defer[^\n]+/, '')
    .replace('No account needed · Your data stays on your device',
      'Invoices stay on this device <form style="display:inline" action="/api/invoice?action=logout" method="post"><button class="btn ghost small">Sign out</button></form>')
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
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const page=(status,body)=>{res.statusCode=status;res.end(body)};
  const redirect=url=>{res.setHeader('Location',url);page(303,'')};
  const change=()=>page(200,`<!doctype html><title>Nexus Meld</title><script>
    try{localStorage.setItem('nexus-session-change',String(Date.now()))}catch{}
    location.replace('/')</script><a href="/">Continue</a>`);
  const {GOOGLE_CLIENT_ID:client_id, GOOGLE_CLIENT_SECRET:client_secret,SESSION_SECRET:secret}=process.env;
  if (!client_id || !client_secret || !secret || secret.length<32) return page(503,'Sign-in is awaiting configuration.');
  const query=new URL(req.url,origin).searchParams;
  const cookies=Object.fromEntries((req.headers.cookie||'').split(/; */).map(c=>c.split('=')));
  const action=query.get('action');
  if(req.method==='POST' && action==='logout'){
    if(req.headers.origin!==origin) return page(403,'Invalid origin');
    res.setHeader('Set-Cookie',[cookie(sessionKey,'',0),cookie(flowKey,'',0)]);
    return change();
  }
  if(req.method!=='GET') return page(405,'Method not allowed');
  if(action==='start'){
    const state=random(), verifier=random();
    res.setHeader('Set-Cookie',cookie(flowKey,state+'.'+verifier,600));
    const params=new URLSearchParams({client_id,redirect_uri:callback,response_type:'code',
      scope:'openid email',state,prompt:'select_account',code_challenge_method:'S256',
      code_challenge:createHash('sha256').update(verifier).digest('base64url')});
    return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+params);
  }
  if(query.has('error') || query.has('code')){
    const [state,code_verifier]=(cookies[flowKey]||'').split('.');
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
      return change();
    }catch{return redirect('/?retry=1')}
  }
  const session=getSession(cookies[sessionKey]);
  return page(200,session ? editor(session) : login(query.has('retry')?'Sign-in was interrupted. Please try again.':''));
};
