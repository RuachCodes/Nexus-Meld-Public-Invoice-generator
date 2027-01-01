module.exports=function login(message,action,key,next,logo) {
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
  ${(register?require('./pages/register'):reset?require('./pages/reset'):require('./pages/login'))(field,register,reset,next)}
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
