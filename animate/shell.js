// Вход и загрузка. Само приложение лежит зашифрованным: ключ сервер отдаёт только сотруднику AdsLAB после входа.
(()=>{
if(top!==self){document.documentElement.hidden=true;return}
const SUPA='https://bdzsubafvmimobjfrfhu.supabase.co',KEY='sb_publishable_ERg-iv0vT1t0N6MFOwwFGA_2TsRTflY',SK='adslab:cr:session',$=i=>document.getElementById(i),E=c=>Object.assign(new Error(c),{code:c});
const S={get(){try{return JSON.parse(localStorage.getItem(SK))}catch{return null}},set(v){try{localStorage.setItem(SK,JSON.stringify(v))}catch{}},del(){try{localStorage.removeItem(SK)}catch{}}};let mem=null;
const post=(u,b,t)=>fetch(SUPA+u,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(b)}).catch(()=>{throw E('network')});
const keep=d=>{mem={email:d.user?.email||S.get()?.email||'',access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at||Math.floor(Date.now()/1000)+(d.expires_in||3600)};S.set(mem)};
let ref=null;const token=async()=>{const s=S.get()||mem;if(!s?.access_token)throw E('auth');if(s.expires_at-60>Date.now()/1000)return s.access_token;
 return ref||=(async()=>{const r=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh_token}),d=await r.json().catch(()=>({}));if(r.ok&&d.access_token){keep(d);return d.access_token}const n=S.get();if(n?.access_token&&n.access_token!==s.access_token)return n.access_token;if(r.status>=500||r.status===429)throw E('network');S.del();throw E('auth')})().finally(()=>ref=null)};
const MSG={auth:'',forbidden:'У этой почты нет доступа. Попроси Жусупа добавить тебя.',network:'Нет связи с сервером. Проверь интернет и обнови страницу.',broken:'Приложение не открылось. Обнови страницу.'};
function login(code){$('wait').hidden=true;$('login').hidden=false;$('msg').textContent=MSG[code]??MSG.broken;$('mail').value=S.get()?.email||'';$('other').hidden=code!=='forbidden'}
$('other').onclick=()=>{S.del();mem=null;location.reload()};
$('login').onsubmit=async e=>{e.preventDefault();const b=$('go');b.disabled=true;$('msg').textContent='';try{const r=await post('/auth/v1/token?grant_type=password',{email:$('mail').value.trim(),password:$('pass').value}),d=await r.json().catch(()=>({}));if(!r.ok||!d.access_token){$('msg').textContent=r.status===429?'Слишком много попыток. Подожди минуту.':r.status===400?'Неверная почта или пароль.':'Не получилось войти. Попробуй ещё раз.';return}$('pass').value='';keep(d);$('login').hidden=true;$('wait').hidden=false;await start()}catch(x){login(x.code)}finally{b.disabled=false}};
const js=(src,add)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(E('broken'));document.body.append(s)}),url=(d,t)=>URL.createObjectURL(new Blob([d],{type:t}));
async function start(){const t=await token(),r=await fetch(SUPA+'/rest/v1/app_keys?select=key&app=eq.animate',{cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+t}}).catch(()=>{throw E('network')});if(r.status===401){S.del();throw E('auth')}if(!r.ok)throw E('network');const k=(await r.json())[0]?.key;if(!k)throw E('forbidden');
 const f=await fetch(document.body.dataset.app).catch(()=>{throw E('network')});if(!f.ok)throw E('network');const b=new Uint8Array(await f.arrayBuffer()),ck=await crypto.subtle.importKey('raw',Uint8Array.from(k.match(/../g),h=>parseInt(h,16)),'AES-GCM',false,['decrypt']);
 const z=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},ck,b.subarray(12)).catch(()=>{throw E('broken')}),A=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
 window.FILES=Object.fromEntries(Object.entries(A.files).map(([n,[t,d]])=>[n,url(Uint8Array.from(atob(d),c=>c.charCodeAt(0)),t)]));
 const send=async(blob,add)=>{const u=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));const q=await post('/functions/v1/animate-ai',{image:btoa(s),...add},await token()),d=await q.json().catch(()=>({}));if(!d.ok)throw E(d.error||'server');return d};
 const bill=d=>{window.MOTION_USD=d.usd;return d};
 const sample=Object.assign(()=>{},{why:'',limits:async()=>{const q=await post('/functions/v1/animate-ai',{mode:'status'},await token()),d=await q.json().catch(()=>({}));sample.why=d.ok?d.why:d.error||'server';return d.ok&&d.ready?{images:{maxCount:1}}:{}},json:async(_,o)=>bill(await send([].concat(o.images)[0])),story:async(a,b)=>bill(await send(b,{mode:'story',...a})).story});
 const downloads={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'}}};
 window.claude={use:async n=>n==='sample'?sample:n==='downloads'?downloads:null};
 const st=document.createElement('style');st.textContent=A.css;document.head.append(st);const m=document.createElement('div');m.innerHTML=A.html;$('gate').remove();document.body.append(...m.childNodes);
 for(const c of A.js)await js(url(c,'text/javascript'));
 window.AdsAccess?.({app:'motion',url:SUPA,key:KEY,token,session:()=>S.get()||mem,forget:()=>{S.del();mem=null},place:b=>document.querySelector("header")?.append(b)})?.catch(console.error)}
(async()=>{if(!S.get()?.access_token)return login('auth');try{await start()}catch(e){console.error(e);if($('gate'))login(e.code)}})();
})();
