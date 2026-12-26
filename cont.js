// Contul: intrare cu Google sau cu un cod primit pe email, „Știrile mele”, articole salvate, „Parlamentarii mei”. Datele stau în Supabase, tabelul „salvate”.
// Fără cont totul merge ca înainte; lista de la „Ce urmărești” rămâne pe dispozitiv.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const G=window.CONT_CFG??{},on=!!(G.pornit&&!window.claude&&G.url&&G.cheie&&G.operator&&G.contact),FEL=['subiect','articol','om','lege','tema'],URMF=['om','lege','tema'];
const de=(n,u,s)=>n==1?s:`${n}${n%100>19||(n&&n%100==0)?' de':''} ${u}`;
const mem={ia(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},pune(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const ses={ia(k){try{return sessionStorage.getItem(k)}catch{return null}},pune(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}};
const SES='cont-sesiune';
let A=null,u=null,M=new Map(),Q=new Map(),stare='',ultima=0,merge=null,P=null,catev=8,noi=null;
const ch=(f,i)=>f+'|'+i,rupe=c=>[c.slice(0,c.indexOf('|')),c.slice(c.indexOf('|')+1)];
const tine=()=>{if(u)mem.pune('cont-lista',{uid:u.id,l:[...M],q:[...Q]})};
const anunta=()=>{const n=$('ul-n');if(n)n.textContent=u?'Lista se păstrează în contul tău':'Lista rămâne doar în browserul acesta';dispatchEvent(new Event('cont'));butoane();pagina()};
const spune=t=>{stare=t;const o=$('cos');if(o)o.textContent=t};

/* ---------- Legătura cu Supabase ---------- */
let incarc=null;
const auth=()=>incarc??=new Promise((da,nu)=>{const s=document.createElement('script');s.src='cont-auth.js?v=63c03676';s.onload=()=>{
  A=new window.AuthClient({url:G.url+'/auth/v1',headers:{apikey:G.cheie},storageKey:SES,flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true});
  // SIGNED_OUT vine și când sesiunea expiră: lista de pe dispozitiv rămâne, se golește doar la „Ieși din cont”
  A.onAuthStateChange((e,s)=>{if(e=='SIGNED_OUT'&&u){u=null;anunta()}else if(e=='SIGNED_IN'&&s&&u?.id!=s.user.id)setTimeout(()=>intrat(s.user))});da(A)};s.onerror=()=>{incarc=null;s.remove();nu()};document.head.append(s)});
async function api(cale,o={}){const{data}=await A.getSession(),t=data.session?.access_token;if(!t)throw Error('fara sesiune');
  const r=await fetch(G.url+'/rest/v1/'+cale,{...o,headers:{apikey:G.cheie,Authorization:'Bearer '+t,'Content-Type':'application/json',...o.headers}});
  if(!r.ok)throw Object.assign(Error('raspuns '+r.status),{cod:(await r.json().catch(()=>({}))).code});return r.status==204||r.status==201?null:r.json()}
// Schimbările se pun la coadă și pleacă pe rând. Dacă rețeaua cade, coada așteaptă pe dispozitiv.
async function trimite(){if(merge)return merge;merge=(async()=>{while(Q.size&&u){
  const l=[...Q].slice(0,50),pun=l.filter(([,d])=>d),scot=l.filter(([,d])=>!d);
  if(pun.length)await api('salvate?on_conflict=user_id,fel,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(pun.map(([c,date])=>{const[fel,id]=rupe(c);return{fel,id,date,la:new Date().toISOString()}}))});
  for(const[c]of scot){const[f,i]=rupe(c);await api(`salvate?fel=eq.${f}&id=eq.${encodeURIComponent(i)}`,{method:'DELETE',headers:{Prefer:'return=minimal'}})}
  for(const[c,d]of l)if(Q.get(c)===d)Q.delete(c);tine()}})();
  try{await merge;spune('')}catch(e){if(/^(P0001|2[23])/.test(e.cod)){spune(e.cod=='P0001'?'Ai ajuns la 500 de lucruri salvate. Șterge câteva ca să poți adăuga altele.':'Una dintre schimbări nu a putut fi salvată.');Q=new Map([...Q].filter(([,d])=>!d));merge=null;tine();aduce().catch(()=>{});return}
    spune('Nu am putut salva în cont. Schimbările așteaptă pe dispozitiv și se trimit când revii.');throw e}finally{merge=null}}
const scurt=d=>{if(!Array.isArray(d.vazut))return d;d={...d,vazut:[...d.vazut]};while(new Blob([JSON.stringify(d)]).size>30000)d.vazut.splice(0,20);return d};
function pune(c,d){if(!u)return;d=scurt(d);M.set(c,d);Q.set(c,d);tine();trimite().catch(()=>{})}
function scoate(c){if(!u)return;M.delete(c);Q.set(c,null);tine();trimite().catch(()=>{})}
// Aduce lista din cont. La prima intrare de pe un dispozitiv se adaugă și ce era urmărit aici.
async function aduce(){if(!u)return;const om=u.id,v=mem.ia('cont-lista'),prima=!v;
  if(Q.size)await trimite();
  const r=await api('salvate?select=fel,id,date&order=la.desc&limit=500');if(u?.id!=om)return;
  const vechi=Q;M=new Map(r.filter(x=>FEL.includes(x.fel)).map(x=>[ch(x.fel,x.id),x.date]));for(const[c,d]of vechi)d?M.set(c,d):M.delete(c);
  if(prima)for(const i of URM.lista()){const c=ch(i.k,i.id),a=M.get(c),d=scurt({n:i.n,vazut:[...new Set([...(a?.vazut??[]),...i.vazut])]});if(!a||d.vazut.length>a.vazut?.length){M.set(c,d);Q.set(c,d)}}
  ultima=Date.now();spune('');tine();dinCont();anunta();if(Q.size)trimite().catch(()=>{})}
const dinCont=()=>URM.inlocuieste([...M].filter(([c])=>URMF.includes(rupe(c)[0])).map(([c,d])=>{const[k,id]=rupe(c);return{k,id,n:String(d.n??''),vazut:Array.isArray(d.vazut)?d.vazut:[]}}));
async function intrat(om){if(u?.id==om.id)return;u=om;const v=mem.ia('cont-lista');
  if(v&&v.uid==om.id){M=new Map(v.l);Q=new Map(v.q)}else{M=new Map();Q=new Map();if(v)mem.pune('cont-lista',{uid:om.id,l:[],q:[]})} // altcineva pe același dispozitiv: nu amestecăm listele
  anunta();
  try{await aduce();const d=ses.ia('cont-dupa');if(d){ses.pune('cont-dupa',null);if(d=='judet')judet(ses.ia('cont-judet'));else if(d=='anunturi')window.ANUNT?.du();else if(!M.has(d))pune(d,{});anunta()}}
  catch{spune('Contul nu răspunde acum. Restul site-ului merge.');anunta()}}
async function porneste(){const q=new URLSearchParams(location.search),venit=q.has('code')||q.has('error');
  try{await auth();const{data,error}=await A.getSession();
    if(venit){const h=ses.ia('cont-inapoi')??'#cont';ses.pune('cont-inapoi',null);history.replaceState(null,'',location.pathname+h);STAT.ruta()}
    if(data.session)await intrat(data.session.user);
    else if(venit){spune('Intrarea în cont nu a reușit. Încearcă din nou.');ses.pune('cont-dupa',null);cere('Intrarea în cont nu a reușit. Încearcă din nou.')}
    else if(error)spune('Contul nu răspunde acum. Restul site-ului merge.')}
  catch{spune('Contul nu răspunde acum. Restul site-ului merge.')}anunta()}

/* ---------- Fereastra de intrare ---------- */
const GG='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 32 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.7-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
function cere(t,dupa){if(!on)return;const o=$('cod');
  o.innerHTML=`<div class="cd1"><div class="inch0"><button class="inch" data-x>Închide</button></div><h2 id="codt">Intră în cont</h2><p>${esc(t||'Contul ține minte ce urmărești, pe orice dispozitiv.')}</p>
<ul><li>Știrile din subiectele alese de tine</li><li>Articole salvate, cu notițe</li><li>Voturile parlamentarilor din județul tău</li><li>Toate cifrele și listele complete</li></ul>
<label class="cd-a"><input type="checkbox" id="coda"><span>Am cel puțin 16 ani și sunt de acord ca lista mea să fie păstrată în cont. Lista poate sugera ce te interesează politic.</span></label>
<button class="cd-g" id="codg" aria-describedby="code">${GG}<span>Continuă cu Google</span></button>${G.email?'<p class="cd-s"><span>sau</span></p><form id="codm" novalidate></form>':''}<p class="rau1" id="code" role="alert"></p>
<p class="note">Aproape tot site-ul merge și fără cont. <a href="#confidentialitate" data-x>Ce păstrăm și cum ștergi</a></p></div>`;
  const acord=()=>{if($('coda').checked)return true;$('code').textContent='Bifează întâi acordul de mai sus.';$('coda').focus()};
  if(G.email)email(acord,dupa);
  $('codg').onclick=async()=>{const e=$('code'),b=$('codg');if(!acord())return;
    b.disabled=true;e.textContent='';ses.pune('cont-inapoi',location.hash||'#acasa');ses.pune('cont-dupa',dupa??null);
    try{await auth();const{error}=await A.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/index\.html$/,''),queryParams:{prompt:'select_account'}}});if(error)throw error}
    catch{b.disabled=false;e.textContent='Nu am putut deschide pagina Google. Încearcă din nou.'}};
  if(!o.open)o.showModal()}
// Intrarea cu email: adresa, apoi codul primit. Nu există parolă.
function email(acord,dupa){const f=$('codm'),e=$('code'),fara='Nu am putut trimite codul. Încearcă din nou.';let adresa='',gata=0;
  const pas1=()=>{f.innerHTML='<label for="codi">Adresa ta de email</label><input type="email" id="codi" autocomplete="email" inputmode="email" maxlength="254"><button class="da2">Trimite-mi un cod</button>';$('codi').value=adresa;f.onsubmit=async ev=>{ev.preventDefault();adresa=$('codi').value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(adresa)){e.textContent='Verifică adresa de email.';$('codi').focus();return}
    if(!acord())return;if(await trimiteCod(f.querySelector('.da2')))pas2()}};
  const trimiteCod=async b=>{b.disabled=true;e.textContent='';try{await auth();const{error}=await A.signInWithOtp({email:adresa,options:{shouldCreateUser:true}});if(error)throw error;gata=Date.now()+6e4;return true}
    catch(x){e.textContent=x?.status==429?'Ai cerut prea multe coduri. Mai așteaptă un minut și încearcă din nou.':fara}finally{b.disabled=false}};
  const pas2=()=>{f.innerHTML='<p id="codt2" role="status"></p><label for="codc">Codul din email</label><input id="codc" inputmode="numeric" autocomplete="one-time-code" maxlength="12"><button class="da2">Intră în cont</button><div class="cd-l"><button type="button" class="leg1" id="codr">Trimite alt cod</button><button type="button" class="leg1" id="cods">Schimbă adresa</button></div>';
    $('codt2').textContent=`Am trimis un cod la ${adresa}. Dacă nu îl vezi, caută și în spam.`;$('codc').focus();$('cods').onclick=()=>{e.textContent='';pas1();$('codi').focus()};
    $('codr').onclick=async ev=>{const s=Math.ceil((gata-Date.now())/1e3);if(s>0){e.textContent=`Poți cere alt cod peste ${de(s,'secunde','secundă')}.`;return}if(await trimiteCod(ev.target)){$('codt2').textContent=`Am trimis alt cod la ${adresa}. Cel vechi nu mai merge.`;$('codc').value='';$('codc').focus()}};
    f.onsubmit=async ev=>{ev.preventDefault();const token=$('codc').value.replace(/\D/g,''),b=f.querySelector('.da2');if(token.length<6){e.textContent='Scrie codul întreg din email.';$('codc').focus();return}
      b.disabled=true;e.textContent='';ses.pune('cont-dupa',dupa??null);
      try{const{error}=await A.verifyOtp({email:adresa,token,type:'email'});if(error)throw error;$('cod').close()}
      catch(x){ses.pune('cont-dupa',null);b.disabled=false;e.textContent=x?.status==429?'Prea multe încercări. Mai așteaptă câteva minute.':x?.status>=400&&x.status<500?'Codul e greșit sau a expirat. Verifică-l ori cere altul.':'Contul nu răspunde acum. Încearcă din nou.'}}};
  pas1()}
$('cod').onclick=e=>{if(e.target==$('cod')||e.target.closest('[data-x]'))$('cod').close()};

/* ---------- Salvarea articolelor ---------- */
const bs=id=>{const a=!!u&&M.has(ch('articol',id));return`aria-pressed="${a}">${a?'Salvat':'Salvează'}`};
window.SALVB=id=>on?`<button class="ur sv" data-sv="${esc(id)}" ${bs(id)}</button>`:'';
function butoane(){if(!on)return;document.querySelectorAll('[data-sv]').forEach(b=>{const a=!!u&&M.has(ch('articol',b.dataset.sv));b.hidden=false;b.setAttribute('aria-pressed',a);b.textContent=a?'Salvat':'Salvează'})}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-sv],[data-sb],[data-cere],[data-judet]');if(!b)return;const d=b.dataset;
  if(d.sv){const c=ch('articol',d.sv);if(!u)return cere('Ca să salvezi articolul și să îți pui o notiță lângă el, ai nevoie de cont.',c);
    if(M.has(c)){if(M.get(c).n&&!confirm('Articolul are o notiță. O ștergi și pe ea?'))return;scoate(c)}else pune(c,{});anunta()}
  else if(d.sb){const c=ch('subiect',d.sb);if(!u)return cere('Alege ce subiecte urmărești, iar „Știrile mele” ți le arată doar pe ele.',c);M.has(c)?scoate(c):pune(c,{});anunta();document.querySelector(`[data-v]:not([hidden]) [data-sb="${d.sb}"]`)?.focus()}
  else if(d.judet!=null){const j=$(d.judet)?.value;if(!j)return;if(!u){ses.pune('cont-judet',j);return cere(`Îi urmărești dintr-o apăsare pe toți parlamentarii din ${j} și vezi cum votează.`,'judet')}judet(j)}
  else cere(d.cere)});
async function judet(j){ses.pune('cont-judet',null);await datele();const l=P?.parlamentari.filter(p=>p.judet==j)??[];if(l.length)URM.adauga(l.map(p=>['om',p.id]));anunta()}

/* ---------- Știrile mele ---------- */
const subiecte=()=>[...M.keys()].filter(c=>c.startsWith('subiect|')).map(c=>c.slice(8));
const alege=()=>`<div class="fil csb">${(window.SUBN??[]).map(([k,t])=>`<button data-sb="${k}" aria-pressed="${!!u&&M.has(ch('subiect',k))}">${esc(t)}</button>`).join('')}</div>`;
const card=()=>{const o=document.createElement('section');o.className='cs-c';o.innerHTML=`<h3>Alege ce subiecte urmărești</h3><p>„Știrile mele” îți arată doar subiectele alese${u?'.':', pe orice dispozitiv. Ai nevoie de un cont gratuit.'}</p>${alege()}`;return o};

/* ---------- Pagina „Contul meu” ---------- */
let cer=null;const datele=()=>cer??=fetch('parlamentari.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{P=d;pagina()}).catch(()=>{setTimeout(()=>cer=null,5e3)});
const VG=[['P','Pentru'],['C','Împotrivă'],['A','S-au abținut'],['N','Prezenți, nu au votat'],['','Fără vot înregistrat']];
function voturile(){const D=window.VOT?.D;if(!D||!P)return'<p>Se încarcă voturile…</p>';
  const om=URM.lista().filter(i=>i.k=='om').map(i=>({i,p:P.parlamentari.find(p=>p.id==i.id)})).filter(x=>x.p);if(!om.length)return'';
  if(!noi){noi=new Set();for(const{i}of om){const v=new Set(i.vazut);for(const x of D.voturi)if(P.nominal[x.id]?.[i.id]&&!v.has(x.id))noi.add(x.id)}}
  const l=D.voturi.filter(v=>P.nominal[v.id]&&om.some(x=>(x.p.camera=='Senat')==(v.camera=='Senat'))).sort((a,b)=>noi.has(b.id)-noi.has(a.id)||b.data.localeCompare(a.data));
  return`<p class="${noi.size?'cv-n':'note'}">${noi.size?de(noi.size,'voturi noi de la ultima vizită','Un vot nou de la ultima vizită'):'Niciun vot nou de la ultima vizită'}</p>`+l.slice(0,catev).map(v=>{const g={};for(const{p}of om)if((p.camera=='Senat')==(v.camera=='Senat'))(g[P.nominal[v.id][p.id]??'']??=[]).push(p.nume);
    return`<article class="cv${noi.has(v.id)?' nou':''}"><p class="note">${v.camera=='Senat'?'Senat':'Camera Deputaților'}, ${VOT.zi(v.data)}${v.tip=='respingere'?'. Se vota respingerea legii':''}</p><h3><a href="#voturi" data-vot="${esc(v.id)}">${esc(VOT.ex(v)?.[0]??v.titlu)}</a></h3><dl>${VG.filter(([k])=>g[k]).map(([k,t])=>`<div><dt>${t}</dt><dd>${g[k].map(esc).join(', ')}</dd></div>`).join('')}</dl></article>`}).join('')+(l.length>catev?'<div class="ctl"><button id="cvm">Arată mai multe voturi</button></div>':'')}
function pagina(){const o=$('coo');if(!o||STAT.pagina!='cont')return;
  if(!on){o.innerHTML='<h1>Contul meu</h1><p class="big">Conturile nu sunt pornite aici. Tot restul site-ului merge fără cont.</p>';return}
  if(!u){o.innerHTML=`<h1>Contul meu</h1><p class="big">Contul e gratuit și ține minte ce urmărești, pe orice dispozitiv.</p><p class="rau1" id="cos" role="status">${esc(stare)}</p>
<div class="co-t"><div><h2>Știrile mele</h2><p>Doar subiectele alese de tine.</p></div><div><h2>Articole salvate</h2><p>Legi și pastile, cu notițele tale.</p></div><div><h2>Parlamentarii mei</h2><p>Cum au votat de la ultima vizită.</p></div></div>
<div class="ctl"><button class="da2" data-cere="">Intră în cont</button></div><p class="note">Fără cont ai în continuare toate știrile, legile, cererile și calculatoarele. Contul deschide în plus câteva cifre și liste mai lungi.</p>`;return}
  if(!P)datele();
  // Nu refacem pagina cât timp omul scrie o notiță
  if(document.activeElement?.matches?.('#coo textarea'))return;
  const sb=subiecte(),st=(window.STIRI??[]).filter(a=>sb.includes(SUBIECT.al(a))),ar=[...M].filter(([c])=>c.startsWith('articol|')),om=URM.lista().filter(i=>i.k=='om').length,sel=$('coj')?.value??'';
  o.innerHTML=`<h1>Contul meu</h1><p class="big">${esc(u.email??'')}</p><p class="rau1" id="cos" role="status">${esc(stare)}</p>
<section><h2>Știrile mele</h2>${alege()}<div id="cost"></div>${sb.length?st.length?'<p><a href="#stiri" id="cosm">Vezi toate știrile mele</a></p>':'<p class="note">Nicio știre azi la subiectele alese.</p>':'<p class="note">Apasă pe subiectele care te interesează.</p>'}</section>
${window.CONT_CFG?.anunturi?'<section id="coan"></section>':''}<section><h2>Parlamentarii mei</h2><p class="note">${om?`Urmărești ${de(om,'parlamentari','un parlamentar')}. <a href="#urmarite">Vezi lista și scoate din ea</a>`:'Alege județul și îi urmărești pe toți dintr-o apăsare.'}</p>
<div class="co-j"><label for="coj">Județul<select id="coj"><option value="">Alege județul</option>${[...new Set(P?.parlamentari.map(p=>p.judet)??[])].sort((a,b)=>a.localeCompare(b,'ro')).map(j=>`<option>${esc(j)}</option>`).join('')}</select></label><button data-judet="coj">Urmărește-i pe toți</button></div>${voturile()}</section>
<section><h2>Articole salvate</h2>${ar.length?ar.map(([c,d])=>{const id=rupe(c)[1],x=window.LEGI?.index.find(x=>x.h==id);return`<article class="ca"><header><div><h3><a href="#${esc(id)}">${esc(x?.t??id)}</a></h3><p class="note">${esc(x?.s||x?.g||'')}</p></div><button class="ur" data-un="1" data-sc="${esc(id)}">Șterge</button></header>${x?.e?`<p>${esc(x.e)}</p>`:''}<label for="n-${esc(id)}">Notița ta<textarea id="n-${esc(id)}" data-nt="${esc(id)}" rows="2" maxlength="2000" placeholder="Doar tu o vezi în site">${esc(d.n)}</textarea></label></article>`}).join(''):'<p class="note">Apasă „Salvează” la un articol de lege sau la pastila zilei și îl găsești aici.</p>'}</section>
${window.TABLOU?.eu?'<section><h2>Statisticile site-ului</h2><p>Le vezi doar tu.</p><div class="ctl"><a class="da2" href="#tablou">Deschide tabloul</a></div></section>':''}<section><h2>Datele tale</h2><div class="ctl"><button id="cox">Ieși din cont</button><button id="cod1">Descarcă datele</button><button id="cosc" class="per">Șterge contul</button></div><p class="note">La ieșire, lista se șterge de pe dispozitiv și rămâne în cont. <a href="#confidentialitate">Ce păstrăm</a></p></section>`;
  if($('coj'))$('coj').value=sel;if(st.length)$('cost').replaceChildren(...st.slice(0,4).map(a=>STIRE.rand(a)));
  window.ANUNT?.arata();
  if(noi?.size)URM.vazut('om')}
$('cont').addEventListener('click',async e=>{const t=e.target;
  if(t.id=='cvm'){catev+=8;pagina()}
  else if(t.id=='cosm'){e.preventDefault();location.hash='stiri';SUBIECT('*')}
  else if(t.dataset.sc){const c=ch('articol',t.dataset.sc);if(M.get(c)?.n&&!confirm('Articolul are o notiță. O ștergi și pe ea?'))return;scoate(c);anunta()}
  else if(t.id=='cox'){t.disabled=true;if(Q.size)await trimite().catch(()=>{});if(Q.size&&!confirm('Unele schimbări nu au ajuns în cont și se vor pierde. Ieși totuși?')){t.disabled=false;return}await window.ANUNT?.iesire();await A.signOut({scope:'local'}).catch(()=>{});goleste()}
  else if(t.id=='cod1'){let an;try{an=await window.ANUNT?.date()}catch{spune('Datele nu s-au putut descărca. Încearcă din nou.');return}const b=new Blob([JSON.stringify({email:u.email,creat:u.created_at,salvate:[...M].map(([c,d])=>({fel:rupe(c)[0],id:rupe(c)[1],...d})),anunturi:an},null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='datele-mele.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
  else if(t.id=='cosc'){if(!confirm('Ștergi contul și tot ce ai salvat? Nu se poate reface.'))return;t.disabled=true;try{await api('rpc/sterge_contul',{method:'POST',body:'{}'});await window.ANUNT?.iesire();await A.signOut({scope:'local'}).catch(()=>{});goleste();spune('Contul a fost șters.')}catch{t.disabled=false;spune('Contul nu s-a putut șterge. Încearcă din nou.');$('cos').scrollIntoView({block:'center'})}}});
$('cont').addEventListener('change',e=>{const i=e.target.dataset.nt;if(i&&M.has(ch('articol',i)))pune(ch('articol',i),{...M.get(ch('articol',i)),n:e.target.value.trim()})});
function goleste(){u=null;M=new Map();Q=new Map();noi=null;mem.pune('cont-lista',null);URM.inlocuieste([]);anunta()}

/* ---------- Ce folosesc celelalte pagini ---------- */
window.CONT={on,api,get u(){return u},subiecte,card,cere,
  // Lista de la „Ce urmărești” s-a schimbat: trimitem doar diferențele
  dinUrmarite(U){if(!u)return;const a=new Set();for(const i of U){const c=ch(i.k,i.id);a.add(c);const m=M.get(c);if(!m||m.vazut?.length!=i.vazut.length||m.vazut.at(-1)!=i.vazut.at(-1))pune(c,{n:i.n,vazut:i.vazut})}
    for(const c of[...M.keys()])if(URMF.includes(rupe(c)[0])&&!a.has(c))scoate(c)}};
if(G.operator&&G.contact)for(const i of['cfo','cfc']){const o=$(i);if(i=='cfo')o.textContent=G.operator;else{o.textContent=G.contact;o.href='mailto:'+G.contact}}
if(on){
  if(G.email)document.querySelectorAll('[data-em]').forEach(x=>x.hidden=false);
  if(localStorage.getItem(SES)||/[?&](code|error)=/.test(location.search))addEventListener('load',porneste);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&u&&Date.now()-ultima>6e4)aduce().catch(()=>{})})}
addEventListener('pagina',e=>{if(e.detail!='cont')noi=null;pagina()});
for(const e of['stiri:gata','voturi:gata','legi:gata'])addEventListener(e,pagina);
}
