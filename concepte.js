// Concepte juridice: explicații scurte și jocul „Recunoaște conceptul”. Datele stau în concepte.json.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const LEGATURI={hartie:'Explică-mi o scrisoare',termene:'Vezi termenele',drepturi:'Vezi ce drepturi ai'};
let D=null,grup='toate';
const dupa=id=>D.c.find(c=>c.id==id);
const fisa=c=>`<details class="lege conc" id="con-${c.id}"><summary><div><h3>${esc(c.t)}</h3></div></summary><div class="lx">
<h4>Pe scurt</h4><p class="fr">${esc(c.s)}</p>
<div class="ex"><div><h4>Exemplu imaginat</h4><p>${esc(c.e)}</p></div><div><h4>E ca și cum</h4><p>${esc(c.a)}</p></div></div>
<h4 class="conf">Nu confunda cu: ${esc(c.c[0])}</h4><p>${esc(c.c[1])}</p>
<span class="art">${esc(c.l)}</span>${c.h?`<p><a href="#${esc(c.h)}">${LEGATURI[c.h]||(c.h.startsWith('art-')?`Citește articolul ${esc(c.h.slice(4))} din Constituție`:'Citește un articol legat de asta')}</a></p>`:''}</div></details>`;
function lista(){
  $('cong').innerHTML=[['toate','Toate'],...D.g].map(([k,t])=>`<button data-k="${k}" aria-pressed="${k==grup}">${t}</button>`).join('');
  window.aluneca?.($('cong'));
  const q=nz($('conq').value.trim()).split(/\s+/).filter(Boolean),l=D.c.filter(c=>(grup=='toate'||c.g==grup)&&q.every(x=>c.z.includes(x)));
  $('conn').textContent=l.length==1?'Un concept':`${l.length}${l.length%100>19||(l.length&&l.length%100==0)?' de':''} concepte`;
  $('conl').innerHTML=D.g.map(([k,t])=>{const x=l.filter(c=>c.g==k);return x.length?`<h2 class="titlu">${t}</h2>${x.map(fisa).join('')}`:''}).join('')||'<p>Nimic nu se potrivește. Încearcă un cuvânt mai simplu, de exemplu „casă”, „bani” sau „furt”.</p>';
}
$('cong').onclick=e=>{const k=e.target.dataset.k;if(k){grup=k;lista()}};
$('conq').oninput=()=>D&&lista();

// Joc: o situație, trei variante
let i=0,bune=0,ordine=[],spus=null;
const amesteca=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
function joc(focus){
  if(i>=D.t.length)$('conj').innerHTML=`<p class="fr" tabindex="-1">Ai recunoscut ${bune} din ${D.t.length}.</p><button data-iar="1">Încearcă din nou</button>`;
  else{const[s,ok,,de]=D.t[i];
  $('conj').innerHTML=`<p class="note">Situația ${i+1} din ${D.t.length}</p><p class="fr" tabindex="-1">${esc(s)}</p>`+(spus==null
    ?`<div class="par">${ordine.map(x=>`<button data-o="${x}">${esc(dupa(x).t)}</button>`).join('')}</div>`
    :`<p><b>${spus==ok?'Corect':'Nu. Răspunsul era'}: ${esc(dupa(ok).t)}.</b> ${esc(de)}</p><p><a href="#con-${ok}">Citește explicația</a></p><button data-mai="1">${i+1<D.t.length?'Situația următoare':'Vezi rezultatul'}</button>`)}
  if(focus)$('conj').querySelector('.fr').focus({preventScroll:true});
}
const pune=()=>{spus=null;ordine=i<D.t.length?amesteca([D.t[i][1],...D.t[i][2]]):[]};
$('conj').onclick=e=>{const d=e.target.dataset;
  if(d.o){spus=d.o;if(spus==D.t[i][1])bune++}else if(d.mai){i++;pune()}else if(d.iar){i=bune=0;pune()}else return;joc(1)};

const arata=id=>{if(!D||!/^con-/.test(id))return;grup='toate';$('conq').value='';lista();const e=$(id);if(e){e.open=true;e.scrollIntoView({behavior:'instant'})}};
addEventListener('concept',e=>arata(e.detail));
fetch('concepte.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;
  D.c.forEach(c=>c.z=nz([c.t,c.s,c.e,c.a,...c.c,c.l].join(' ')));
  window.CONCEPTE=D.c;pune();lista();joc();arata(location.hash.slice(1))}).catch(()=>{$('conl').innerHTML='<p>Datele nu s-au putut încărca. Reîncarcă pagina.</p>'});
}
