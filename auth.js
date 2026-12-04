/* Nexus Awakening — protótipo local de contas. Não usar para dados privados em produção. */
(() => {
 const KEY='nexusAwakening.accounts.v1',SESSION='nexusAwakening.session.v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}};
 const current=()=>{try{return JSON.parse(localStorage.getItem(SESSION)||'null')}catch{return null}};
 const save=v=>localStorage.setItem(SESSION,JSON.stringify(v));
 const norm=s=>String(s||'').trim().toLowerCase();
 async function hash(p,s){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(s),iterations:180000,hash:'SHA-256'},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 window.NexusAuth={current,logout(){localStorage.removeItem(SESSION);location.href='index.html'},async register(name,email,password){name=String(name||'').trim();email=norm(email);password=String(password||'');if(name.length<2)throw Error('Digite um nome com pelo menos 2 caracteres.');if(email.length<3)throw Error('Digite um identificador válido.');if(password.length<6)throw Error('A senha precisa ter pelo menos 6 caracteres.');const a=read();if(a.some(x=>x.email===email))throw Error('Identificador já cadastrado neste navegador.');const salt=crypto.randomUUID(),digest=await hash(password,salt),u={id:crypto.randomUUID(),name,email,salt,digest};a.push(u);localStorage.setItem(KEY,JSON.stringify(a));save({id:u.id,name,email});return u},async login(email,password){email=norm(email);const u=read().find(x=>x.email===email);if(!u||await hash(String(password||''),u.salt)!==u.digest)throw Error('Identificador ou senha incorretos.');save({id:u.id,name:u.name,email});return u}};
 function initNexusUI(){
  const user=current();
  document.body.classList.toggle('guest-mode',!user);
  const greeting=document.getElementById('welcomeGreeting');
  if(greeting){
   greeting.replaceChildren();
    if(user){greeting.append(document.createTextNode('Olá, '));const name=document.createElement('span');name.className='welcome-name';name.style.setProperty('color','#E2C7FF','important');name.style.setProperty('font-weight','700');name.style.setProperty('text-shadow','0 0 18px #d7b5ff99');name.textContent=user.name;greeting.append(name);}
   greeting.hidden=!user;
   greeting.style.display=user?'block':'none';
  }
  document.querySelectorAll('[data-nexus-guest]').forEach(el=>{el.hidden=!!user;el.style.display=user?'none':''});
  document.querySelectorAll('[data-nexus-logout]').forEach(el=>{
   el.hidden=!user;
   el.style.display=user?'inline-flex':'none';
   if(!el.dataset.logoutBound){el.dataset.logoutBound='1';el.addEventListener('click',()=>NexusAuth.logout())}
  });
  document.querySelectorAll('[data-nexus-user]').forEach(el=>{
   el.textContent=user?'Olá, '+user.name:'';
   el.hidden=!user;
   el.style.display=user?'inline-flex':'none';
  });
  if(document.body.hasAttribute('data-nexus-protected')&&!user){
   const target=location.pathname.split('/').pop()||'index.html';
   if(!location.pathname.endsWith('/login.html')) location.replace('login.html?next='+encodeURIComponent(target));
  }
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initNexusUI,{once:true});
 else initNexusUI();

})();