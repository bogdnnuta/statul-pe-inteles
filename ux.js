// Comportamentul comun: liste pe două coloane, „Surse și limite”, pagini legate între ele, situațiile din căutare.
{
const $=i=>document.getElementById(i),lat=matchMedia('(min-width:1100px)');

/* ---------- Două coloane: lista rămâne pe loc, detaliile stau alături ---------- */
let clic=0;
const masoara=()=>{for(const d of document.querySelectorAll('.dl')){if(!d.offsetParent)continue;const y=d.getBoundingClientRect().top+scrollY;d.style.setProperty('--dlh',Math.round(innerHeight-y-24)+'px')}};
const titlu=d=>{const c=d.querySelector('.vd,.lx'),h=d.querySelector('summary h3');if(c&&h&&!c.querySelector('.dl-t')){const t=document.createElement('h2');t.className='dl-t';t.textContent=h.textContent;c.prepend(t)}};
const prima=o=>{if(!lat.matches)return;let d=o.querySelector('details[open]');if(!d){d=o.querySelector('details');if(d){d.dataset.auto=1;d.open=true}}if(d)titlu(d)};
for(const o of document.querySelectorAll('.dl-l>div:first-child')){
  new MutationObserver(()=>prima(o)).observe(o,{childList:true});prima(o);
  const l=o.parentElement;
  l.addEventListener('click',e=>{const s=e.target.closest('summary');if(!s||s.parentElement.parentElement.closest('details'))return;clic=Date.now();if(lat.matches&&s.parentElement.open)e.preventDefault()});
  l.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.matches('.lege,.vot>details'))return;titlu(d);if(!lat.matches)return;
    for(const x of l.querySelectorAll('details[open]'))if(x!=d&&x.matches('.lege,.vot>details'))x.open=false;
    d.querySelector('.vd,.lx').scrollTop=0;
    if(d.dataset.auto){delete d.dataset.auto;return}
    if(Date.now()-clic>400){const a=d.getBoundingClientRect(),b=l.getBoundingClientRect();l.scrollTop+=a.top-b.top-8;scrollTo({top:0,behavior:'instant'})}},true);
  // Săgețile trec de la un rând la altul
  l.addEventListener('keydown',e=>{if(!lat.matches||!/^Arrow(Up|Down)$/.test(e.key)||!e.target.matches('summary'))return;const s=[...l.querySelectorAll('.lege>summary,.vot>details>summary')],n=s[s.indexOf(e.target)+(e.key=='ArrowDown'?1:-1)];if(n){e.preventDefault();n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',behavior:'instant'});clic=Date.now();n.parentElement.open=true}});
}
addEventListener('resize',masoara);addEventListener('pagina',()=>requestAnimationFrame(masoara));
{const r=new ResizeObserver(masoara);document.querySelectorAll('.un1').forEach(x=>r.observe(x))}
lat.addEventListener('change',()=>{document.querySelectorAll('.dl-l>div:first-child').forEach(prima);masoara()});

/* ---------- Pagini legate între ele ---------- */
const NUME={};for(const s of NAV){NUME[s.id]=s.t;for(const[,,p]of s.c??[])for(const[id,t]of p)NUME[id]=t}
const LEG={cereri:['termene','drepturi','institutii'],termene:['cereri','drepturi'],hartie:['termene','cereri','concepte'],drepturi:['cereri','termene','institutii'],ajutoare:['acte','institutii','salariu'],salariu:['banii','ajutoare','drepturi'],banii:['buget','salariu','bpartide'],acte:['institutii','ajutoare'],institutii:['cereri','acte','mei'],
buget:['banii','oras','contracte'],oras:['contracte','buget','institutii'],contracte:['oras','comert','buget'],comert:['contracte','buget'],bpartide:['alegeri','buget','promisiuni'],alegeri:['exitpoll','bpartide','epoci'],urmeaza:['drum','voturi','faravot'],
grupe:['quiz','concepte','dictionar'],drum:['urmeaza','voturi','urmarite'],apropiati:['altfel','mei','parlament'],quiz:['grupe','saptamana','biblioteca','concepte'],saptamana:['quiz','pentrumine','mei','urmarite'],urmarite:['saptamana','voturi','mei'],voturi:['urmeaza','drum','apropiati'],pentrumine:['mei','voturi','drepturi'],variante:['voturi','faravot'],faravot:['voturi','biblioteca'],mei:['voturi','urmarite','parlament'],parlament:['hemi3d','mei','voturi'],altfel:['apropiati','promisiuni','putere','parlament'],absenti:['altfel','parlament'],promisiuni:['voturi','altfel','nevazute'],nevazute:['promisiuni','mei','voturi'],
stat:['biblioteca','dictionar','parlament'],biblioteca:['concepte','stat','drepturi'],concepte:['biblioteca','dictionar'],dictionar:['concepte','stat','biblioteca'],cifre:['parlament','hemi3d','putere'],hemi3d:['parlament','cifre'],exitpoll:['alegeri','putere'],putere:['exitpoll','parlament','acum'],epoci:['istoria','pastile','idei'],pastile:['istoria','epoci','biblioteca'],istoria:['pastile','epoci','idei'],idei:['epoci','statul','stat'],acum:['stiri','stat','saptamana'],stiri:['acum','saptamana','concepte']};

/* ---------- Notele, strânse la finalul paginii ---------- */
const AI=new Set(['saptamana','voturi','pentrumine','variante','nevazute','promisiuni','biblioteca','concepte','epoci','istoria','idei','pastile']),REG=new Set(['cereri','termene']);
for(const p of document.querySelectorAll('[data-v]')){
  if(!LEG[p.id])continue;
  const d=document.createElement('details'),s=document.createElement('summary'),z=document.createElement('div');d.className='sl';s.textContent='Surse și limite';d.append(s,z);
  if(p.id!='stiri'&&p.id!='parlament')for(const n of p.querySelectorAll('.in>p.note:not([id]):not([data-stai]),.in>#act,.in>#fd,.in>details.of1:not([id])')){
    if(n.matches('details')){const c=[...n.children].slice(1);z.append(...c)}else z.append(n)}
  if(p.id=='termene'){const b=p.querySelectorAll('.band')[1];z.prepend(...b.querySelector('.in').childNodes);b.remove()}
  for(const b of p.querySelectorAll('.band'))if(!b.querySelector('.in')?.textContent.trim()&&!b.querySelector('.in [id]'))b.remove();
  const f=[...p.querySelectorAll('.band>.in')].pop();
  // Pe un rând cu două coloane, legăturile vin într-un rând nou
  let o=f;if(getComputedStyle(f).display=='grid'||f.matches('.two,.bi')){const b=document.createElement('section');b.className='band';o=document.createElement('div');o.className='in';b.append(o);f.parentElement.after(b)}
  const l=document.createElement('nav');l.className='leg2';l.setAttribute('aria-label','Legat de asta');l.innerHTML='<b>Legat de asta</b>'+LEG[p.id].map(x=>`<a href="#${x}">${NUME[x]}</a>`).join('');o.append(l);
  if(z.childNodes.length)o.append(d);
  const t=AI.has(p.id)?['epoci','istoria','idei','pastile'].includes(p.id)?'Explicații scrise de AI, neverificate de un istoric sau de un jurist.':'Explicații scrise de AI, neverificate de un jurist.':REG.has(p.id)?'Neverificat încă de un jurist.':'';
  if(t&&z.childNodes.length){const a=document.createElement('p'),b=document.createElement('button');a.className='ai1';b.className='leg1';b.textContent='Surse și limite';b.onclick=()=>{d.open=true;s.focus({preventScroll:true});d.scrollIntoView({block:'center'})};a.append(t+' ',b);p.querySelector('.big').after(a)}
}


/* ---------- Situații de viață, pentru căutare ---------- */
// k: cuvinte după care se găsește; f: ce ai de făcut; termenul și legea vin din pagina Termene
const S=[
['amenda','amenda amendat contraventie radar parcare proces verbal politie rutiera viteza',[['Fă contestația la amendă','!amenda']]],
['concediat','concediat concediere demis dat afara preaviz job serviciu munca somaj sef',[['Vezi ce faci și ce nu semnezi','concediat1'],['Găsește instituția','institutii']]],
['sanctiune','sanctionat avertisment disciplinar munca sef serviciu',[['Vezi drepturile tale la muncă','concediat1']]],
['salariu','salariu salariul neplatit leafa bani angajator firma sef munca intarziat',[['Fă sesizarea la Inspecția Muncii','!salariu']]],
['anaf','anaf decizie impozit taxe fisc datorie stat',[['Vezi cât timp ai să contești','termene']]],
['executor','executor executare silita poprire popriri somatie datorie datorii banca rate',[['Vezi ce faci și ce nu semnezi','executor1']]],
['apel','apel hotarare sentinta proces pierdut judecata instanta tribunal judecatorie',[['Vezi cât timp ai pentru apel','termene']]],
['retragere','retur returnez returnare online produs cumparat colet magazin bani inapoi anpc',[['Fă reclamația dacă magazinul refuză','!anpc']]],
['reparatie','garantie garantia stricat defect produs telefon magazin reparatie anpc consumator',[['Fă reclamația la ANPC','!anpc']]],
['petitie','primarie primaria groapa gunoi zgomot vecin iluminat strada petitie sesizare raspuns institutie',[['Fă sesizarea la primărie','!primarie'],['Găsește instituția','institutii']]],
['info','informatii publice contracte cheltuieli bani publici transparenta',[['Fă cererea de informații','!informatii']]]];
const X=[
['Te oprește poliția','politie politist oprit legitimat control sectie',[['Vezi ce poți face și ce spui','politie1']]],
['Ești chemat la audieri','audieri audiere citatie martor suspect politie parchet procuror declaratie',[['Vezi ce faci înainte să declari','audieri1']]],
['Vrei un ajutor de la stat','ajutor ajutoare social alocatie copil indemnizatie somaj crestere pensie incalzire',[['Vezi la ce ai dreptul','ajutoare']]],
['Ai nevoie de acte','acte act buletin carte identitate pasaport permis certificat nastere casatorie',[['Vezi ce acte îți trebuie','acte'],['Găsește instituția','institutii']]]];
const du=h=>()=>h[0]=='!'?CERERE(h.slice(1)):/^https:/.test(h)?open(h,'_blank','noopener'):(location.hash=h);
const fa=l=>l.map(([t,h])=>({g:'Ce ai de făcut',t,f:du(h)}));
window.PROBLEME=S.map(([k,c,f])=>{const t=TERMEN.T[k],z=TERMEN.de(t.n,t.u=='ani'?'ani':'zile','');
  return{t:t.t,k:c,r:[...fa(f),{g:'Până când',t:`${t.ei?'Au':'Ai'} ${z} de la ${t.z[0].toLowerCase()+t.z.slice(1)}`,s:'Calculează data',f:()=>TERMEN.alege(k)},
  ...t.s.map(a=>{const m=/href="([^"]+)">([^<]+)</.exec(a);return{g:'Ce spune legea',t:m[2],s:/^#/.test(m[1])?'explicat aici':'sursă externă',f:du(m[1].replace(/^#/,''))}})]}})
  .concat(X.map(([t,k,f])=>({t,k,r:fa(f)})));
masoara();
}
