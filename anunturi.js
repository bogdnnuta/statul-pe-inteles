// Anunțuri: pastila săptămânii pe email și notificări despre știri. Doar pentru cine are cont și doar dacă le cere.
{
const $=i=>document.getElementById(i),G=window.CONT_CFG??{},on=!!(window.CONT?.on&&G.anunturi&&G.vapid);
const push='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
const FEL=[['','Fără'],['importante','Doar cele importante'],['toate','Toate știrile']];
let al=null,news=false,fel='',mesaj='',rau=false,lucreaza=false;
const abon=async()=>push?(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()??null:null;
const spune=(t,r)=>{mesaj=t;rau=!!r;arata()};
async function ia(){const om=CONT.u?.id;if(!om||al==om)return;al=om;
  try{const[a,s]=await Promise.all([CONT.api('abonari?select=newsletter'),abon()]);news=!!a[0]?.newsletter;fel='';
    if(s)fel=(await CONT.api('dispozitive?select=fel&endpoint=eq.'+encodeURIComponent(s.endpoint)))[0]?.fel??'';mesaj=''}
  catch{al=null;mesaj='Alegerile tale nu s-au putut încărca. Reîncarcă pagina.';rau=true}
  if(CONT.u?.id==om)arata()}
function arata(){const o=$('coan');if(!o||!on)return;
  const nu=!push?(ios?'Pe iPhone și iPad, pune întâi site-ul pe ecranul principal: apasă Partajează, apoi „Adaugă pe ecranul principal”. Deschide-l de acolo și revino aici.':'Browserul acesta nu poate primi notificări.'):Notification.permission=='denied'?'Notificările sunt blocate pentru site. Le poți permite din lacătul de lângă adresă, apoi reîncarcă pagina.':'';
  const f=document.activeElement?.closest?.('#coan')&&(document.activeElement.id||document.activeElement.dataset.nf);
  o.innerHTML=`<h2>Anunțuri</h2><label class="cd-a an-n"><input type="checkbox" id="an-n" ${news?'checked':''} ${lucreaza?'disabled':''}><span><b>Pastila săptămânii pe email</b><br>Un articol de lege, explicat pe scurt. Lunea dimineața, la adresa contului tău.</span></label>
<h3 id="an-t">Notificări pe dispozitivul acesta</h3><div class="fil csb" role="group" aria-labelledby="an-t">${FEL.map(([k,t])=>`<button data-nf="${k||'fara'}" aria-pressed="${fel==k}" ${lucreaza||(nu&&k)?'disabled':''}>${t}</button>`).join('')}</div>
<p class="note">${nu||{'':'Alege ce vrei să afli fără să deschizi site-ul.',importante:'Când cel puțin 6 publicații scriu despre același subiect în 3 ore. Cel mult 3 pe zi.',toate:'Subiectele noi, adunate într-o singură notificare, cel mult de 4 ori pe oră. Între 22 și 7 primești doar știrile importante.'}[fel]}</p>
<p class="${rau?'rau1':'note'}" id="an-m" role="status">${mesaj}</p><p class="note">Le oprești oricând de aici. Emailul are și el un link de dezabonare.</p>`;
  if(f)(f=='an-n'?$('an-n'):o.querySelector(`[data-nf="${f}"]`))?.focus()}
async function cuLucru(f){if(lucreaza)return;lucreaza=true;arata();try{await f()}finally{lucreaza=false;arata()}}
const biti=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat(-t.length&3)),c=>c.charCodeAt());
async function scoate(){const s=await abon();if(s){await CONT.api('dispozitive?endpoint=eq.'+encodeURIComponent(s.endpoint),{method:'DELETE',headers:{Prefer:'return=minimal'}});await s.unsubscribe().catch(()=>{})}fel=''}
async function pune(k){
  if(await Notification.requestPermission()!='granted')throw{t:'Nu ai permis notificările, așa că nu trimitem nimic.'};
  await navigator.serviceWorker.register('sw.js');const r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();const vechi=s?.endpoint;
  if(s&&s.options?.applicationServerKey&&btoa(String.fromCharCode(...new Uint8Array(s.options.applicationServerKey)))!=btoa(String.fromCharCode(...biti(G.vapid)))){await s.unsubscribe();s=null}
  try{s??=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:biti(G.vapid)})}
  catch{throw{t:navigator.brave?'Brave blochează notificările. Deschide Setări, Confidențialitate și securitate, pornește „Use Google services for push messaging”, apoi repornește browserul.':'Browserul nu a putut porni notificările. Încearcă din nou.'}}
  const j=s.toJSON();await CONT.api('dispozitive?on_conflict=user_id,endpoint',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,fel:k})});
  if(!fel)r.showNotification('Notificările sunt pornite',{body:'Așa vor arăta. Le oprești din „Contul meu”.',icon:'foto/icon-192.png',badge:'foto/insigna.png',tag:'proba'}).catch(()=>{});fel=k}
if(on){
  $('cont').addEventListener('change',e=>{if(e.target.id!='an-n')return;const v=e.target.checked;cuLucru(async()=>{try{await CONT.api('abonari?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({newsletter:v})});news=v;spune(v?'Te-ai abonat. Primul email vine luni dimineața.':'Te-ai dezabonat.')}catch{spune('Nu s-a putut salva. Încearcă din nou.',1)}})});
  $('cont').addEventListener('click',e=>{const b=e.target.closest('[data-nf]');if(!b)return;const k=b.dataset.nf=='fara'?'':b.dataset.nf;if(k==fel)return;cuLucru(async()=>{try{await(k?pune(k):scoate());spune(k?'Notificările sunt pornite pe dispozitivul acesta.':'Notificările sunt oprite pe dispozitivul acesta.')}catch(x){spune(x?.t??(x?.cod=='P0001'?'Ai deja 10 dispozitive cu notificări. Oprește-le pe unul dintre ele.':'Nu s-a putut salva. Încearcă din nou.'),1)}})});
  document.querySelectorAll('[data-anunt]').forEach(b=>b.hidden=false);
  document.addEventListener('click',e=>{if(!e.target.closest?.('[data-anunt]'))return;CONT.u?du():CONT.cere('Alegi în cont ce primești: pastila săptămânii pe email sau notificări despre știri.','anunturi')});
}
const du=()=>{location.hash='cont';setTimeout(()=>$('coan')?.scrollIntoView({block:'start'}),150)};
window.ANUNT={arata(){if(!on)return;arata();ia()},du,
  // La ieșire sau la ștergerea contului, dispozitivul nu mai primește nimic
  async iesire(){al=null;news=false;mesaj='';if(!on)return;try{await scoate()}catch{(await abon().catch(()=>null))?.unsubscribe().catch(()=>{});fel=''}},
  async date(){if(!on)return undefined;return{newsletter:(await CONT.api('abonari?select=newsletter,la'))[0]??null,dispozitive:await CONT.api('dispozitive?select=fel,endpoint,la')}}};

/* ---------- Linkul de dezabonare din email: merge fără cont ---------- */
const jet=new URLSearchParams(location.search).get('dez');
if(jet)addEventListener('load',()=>{history.replaceState(null,'',location.pathname+'#dezabonare');STAT.ruta()});
$('dezb').hidden=!jet;if(!jet)$('dezm').textContent='Deschide linkul „Dezabonează-mă” din emailul primit sau schimbă alegerea din „Contul meu”.';
$('dezb').onclick=async()=>{const b=$('dezb'),m=$('dezm');b.disabled=true;try{const r=await fetch(G.url+'/rest/v1/rpc/dezaboneaza',{method:'POST',headers:{apikey:G.cheie,'Content-Type':'application/json'},body:JSON.stringify({j:jet})});if(!r.ok)throw 0;m.textContent='Gata. Nu mai primești pastila pe email. Contul tău rămâne.';b.hidden=true;al=null}catch{b.disabled=false;m.textContent='Nu a mers. Încearcă din nou sau scrie-ne la adresa din pagina „Ce păstrăm despre tine”.'}};
}
