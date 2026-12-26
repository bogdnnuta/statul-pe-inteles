// „Cuvinte grele”: lista, cuvântul ales, mare, și jocul „Ghicește cuvântul” (concepte.json și dicționarul din stat.js).
// „Are voie sau nu?”: întrebările din VOT.QA, una câte una.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const LEGATURI={hartie:'Explică-mi o scrisoare',termene:'Vezi termenele',drepturi:'Vezi ce drepturi ai'};
let D=null,T=[],grup='reguli',desc=null,fila='e',mod='c';
const dupa=id=>T.find(c=>c.id==id);
const lege=c=>c.h?`<a href="#${esc(c.h)}">${LEGATURI[c.h]||(c.h.startsWith('art-')?`Constituția, art. ${esc(c.h.slice(4))}`:'Vezi articolul')}</a>`:c.l?`<span class="note">${esc(c.l)}</span>`:'';
const larg=matchMedia('(min-width:1000px)');
let sir=[];
function lista(){
  const qq=$('conq').value.trim(),q=nz(qq).split(/\s+/).filter(Boolean);
  $('cong').innerHTML=[...D.g,['politica','Politică']].map(([k,t])=>`<button data-k="${k}" aria-pressed="${mod=='c'&&!qq&&k==grup}">${t}</button>`).join('')+`<button data-joc aria-pressed="${mod=='j'}">Joacă</button>`;
  sir=T.filter(c=>q.length?q.every(x=>c.z.includes(x)):c.g==grup);
  if(q.length)sir.sort((a,b)=>q.every(x=>nz(b.t).includes(x))-q.every(x=>nz(a.t).includes(x)));
  if(!sir.some(c=>c.id==desc)){desc=sir[0]?.id;fila='e'}
  $('conl').innerHTML=sir.length?`<ul>${sir.map(c=>`<li><button data-c="${c.id}"${c.id==desc?' aria-current="true"':''}>${esc(c.t)}</button></li>`).join('')}</ul>`:'<p role="status">Nimic nu se potrivește. Încearcă un cuvânt mai simplu, de exemplu „casă”, „bani” sau „furt”.</p>';
  cuvant();window.aluneca?.($('cong'))}
// Cuvântul ales, mare, cu un singur detaliu odată
function cuvant(){const c=dupa(desc),o=$('conc');if(!c){o.replaceChildren();return}const i=sir.indexOf(c);
  o.innerHTML=`<button class="lg-b" data-inapoi>Înapoi la cuvinte</button><div class="nu-r"><h2 tabindex="-1"><strong>${esc(c.t)}</strong></h2><p>${esc(c.s)}</p></div>${c.e?`<div class="fil" role="group" aria-label="Ce vrei să vezi">${[['e','Exemplu'],['a','E ca și cum'],['c','Nu confunda']].map(([k,t])=>`<button data-f="${k}" aria-pressed="${k==fila}">${t}</button>`).join('')}</div><p class="cc-p">${fila=='c'?`<b>${esc(c.c[0])}.</b> ${esc(c.c[1])}`:esc(c[fila])}</p>`:''}<div class="cc-j">${lege(c)}</div>
<div class="lg-j">${i>0?'<button data-pas="-1">Anteriorul</button>':''}${i<sir.length-1?'<button class="da1" data-pas="1">Următorul</button>':''}</div>`;
  const f=o.querySelector('.fil');if(f)window.aluneca?.(f)}
const inapoi=()=>$('con-c').classList.remove('lg-des');
const alege=id=>{desc=id;fila='e';lista();$('con-c').classList.add('lg-des');if(!larg.matches)$('con-c').scrollIntoView({behavior:'instant',block:'start'});$('conc').querySelector('h2').focus({preventScroll:true})};
$('cong').onclick=e=>{const b=e.target.closest('button');if(!b)return;inapoi();$('conq').value='';if(b.dataset.k){grup=b.dataset.k;desc=null;modul('c')}else modul('j');$('cong').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
$('conq').oninput=()=>{desc=null;inapoi();if(D)modul('c')};
$('conl').onclick=e=>{const b=e.target.closest('button');if(b)alege(b.dataset.c)};
$('conc').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.f){fila=d.f;cuvant();$('conc').querySelector(`[data-f="${fila}"]`).focus({preventScroll:true})}else if(d.pas)alege(sir[sir.indexOf(dupa(desc))+ +d.pas].id);else if('inapoi'in d){inapoi();$('conl').querySelector('[aria-current]')?.focus({preventScroll:true});$('con-c').scrollIntoView({behavior:'instant',block:'start'})}});
const modul=k=>{mod=k;$('con-c').hidden=k!='c';$('con-j').hidden=k!='j';if(D)lista()};

// Joc: o situație, trei variante
let i=0,bune=0,ordine=[],spus=null;
const amesteca=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
function joc(focus){
  if(i>=D.t.length)$('conj').innerHTML=`<h2 tabindex="-1">Ai recunoscut ${bune} din ${D.t.length}</h2><div class="ctl"><button class="da1" data-iar="1">Încearcă din nou</button></div>`;
  else{const[s,ok,,de]=D.t[i];
  $('conj').innerHTML=`<p class="note">Situația ${i+1} din ${D.t.length}</p><h2 tabindex="-1">${esc(s)}</h2>`+(spus==null
    ?`<div class="av-b">${ordine.map(x=>`<button data-o="${x}">${esc(dupa(x).t)}</button>`).join('')}</div>`
    :`<div class="nu-r"><strong><i>${esc(dupa(ok).t)}</i></strong><p>${spus==ok?'Corect.':'Nu ai ghicit.'} ${esc(de)}</p></div><div class="ctl"><button class="da1" data-mai="1">${i+1<D.t.length?'Următoarea':'Vezi rezultatul'}</button></div>`)}
  if(focus)$('conj').querySelector('h2').focus({preventScroll:true})}
const pune=()=>{spus=null;ordine=i<D.t.length?amesteca([D.t[i][1],...D.t[i][2]]):[]};
$('conj').onclick=e=>{const d=e.target.dataset;
  if(d.o){spus=d.o;if(spus==D.t[i][1])bune++}else if(d.mai){i++;pune()}else if(d.iar){i=bune=0;pune()}else return;joc(1)};

const arata=id=>{const c=D&&/^con-/.test(id)&&dupa(id.slice(4));if(!c)return;grup=c.g;$('conq').value='';modul('c');alege(c.id)};
addEventListener('concept',e=>arata(e.detail));
addEventListener('pagina',e=>{if(e.detail=='concepte')modul(mod)});
fetch('concepte.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;
  T=[...D.c,...STAT.W.map(([t,s],n)=>({id:'dic'+n,g:'politica',t,s}))];
  T.forEach(c=>c.z=nz([c.t,c.s,c.e,c.a,...(c.c??[]),c.l].join(' ')));
  window.CONCEPTE=D.c;pune();lista();joc();arata(location.hash.slice(1))}).catch(()=>{$('conl').innerHTML='<p>Datele nu s-au putut încărca. Reîncarcă pagina.</p>'});

/* ---------- Are voie sau nu? ---------- */
const QA=window.VOT.QA,bun=b=>/^Nu/.test(b)?['nu']:b=='Da.'?['da']:/^Da/.test(b)?['da','lim']:['lim'],BT=[['da','Da'],['lim','Da, dar cu limite'],['nu','Nu']];
let n=0,scor=0,rasp=null;
const art=d=>`<a href="#art-${/\d+/.exec(d)[0]}">Constituția, ${d}</a>`;
function intreb(focus){const o=$('avn');if(n>=QA.length){o.innerHTML=`<h2 tabindex="-1">Ai răspuns bine la ${scor} din ${QA.length}</h2><div class="ctl"><button class="da1" data-iar>Ia-o de la capăt</button></div>`}
  else{const[a,b,c,d]=QA[n];o.innerHTML=`<div class="av-s" aria-hidden="true">${QA.map((_,k)=>`<i${k<n?' class="da"':k==n?' class="aici"':''}></i>`).join('')}</div><p class="note">Întrebarea ${n+1} din ${QA.length}</p><h2 tabindex="-1">${esc(a)}</h2>${rasp==null?`<div class="av-b">${BT.map(([k,t])=>`<button data-r="${k}">${t}</button>`).join('')}</div>`:`<div class="nu-r"><strong><i>${esc(b)}</i></strong><p>${esc(c)}</p></div><p class="av-o">${bun(b).includes(rasp)?'Ai răspuns bine.':'Tu ai ales „'+BT.find(x=>x[0]==rasp)[1]+'”.'}</p><div class="ctl"><button class="da1" data-mai>${n+1<QA.length?'Următoarea':'Vezi rezultatul'}</button>${art(d)}</div>`}`}
  if(focus)o.querySelector('h2').focus({preventScroll:true})}
$('avn').onclick=e=>{const d=e.target.dataset;if(d.r){rasp=d.r;if(bun(QA[n][1]).includes(rasp))scor++}else if('mai'in d){n++;rasp=null}else if('iar'in d){n=scor=0;rasp=null}else return;intreb(1)};intreb();
VOT.intreaba=t=>{$('q').value=t;$('q').dispatchEvent(new Event('input'));$('av-t').open=true;const x=$('qa').querySelector('details');if(x)x.open=true;location.hash='dictionar';setTimeout(()=>$('av-t').scrollIntoView({behavior:'instant',block:'start'}),350)};
VOT.termen=t=>{const c=T.find(c=>c.g=='politica'&&c.t==t);location.hash=c?'con-'+c.id:'concepte'};
}
