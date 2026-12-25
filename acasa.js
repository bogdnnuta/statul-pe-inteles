// Pagina de start: titlul scris la mașină, drumurile principale, știrile pe scurt și câte voturi mai lipsesc până cade Guvernul.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const lin=matchMedia('(prefers-reduced-motion: reduce)'),somn=t=>new Promise(r=>setTimeout(r,t));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---------- Mașina de scris ----------
   Literele există de la început, ascunse, deci pagina nu se mișcă în timp ce se scrie. */
function masina(o,text,marcat){
  const i=text.indexOf(marcat),lit=s=>[...s].map(c=>`<s>${esc(c)}</s>`).join('');
  // Cuvintele rămân întregi la capăt de rând
  const cuv=s=>s.split(/( )/).map(x=>x==' '?'<s> </s>':x?`<span class="cuv">${lit(x)}</span>`:'').join('');
  o.innerHTML=cuv(text.slice(0,i))+`<span class="cuv subl">${lit(marcat)}</span>`+cuv(text.slice(i+marcat.length));
  const l=[...o.querySelectorAll('s')],bara=el('i','bara');
  const pana=n=>{l.forEach((x,k)=>x.classList.toggle('da',k<n));n?l[n-1].after(bara):l[0].before(bara)};
  pana(0);return{n:l.length,pana,bara,lit:k=>l[k].textContent};
}
const T=$('ac-t'),t=masina(T,'Statul pe Înțeles','Înțeles');let scris=0;
async function titlu(){
  if(scris)return;scris=1;
  if(lin.matches){t.pana(t.n);T.classList.add('gata');$('acasa').classList.add('pornit');return}
  await somn(500);t.bara.classList.add('scrie');
  for(let k=1;k<=t.n;k++){t.pana(k);await somn(t.lit(k-1)==' '?190:70+Math.random()*90)}
  t.bara.classList.remove('scrie');await somn(260);T.classList.add('gata');$('acasa').classList.add('pornit');
}
$('ac-cauta').onclick=()=>dispatchEvent(new Event('cauta'));

/* ---------- Fotografia din spate se potrivește cu pastila arătată ---------- */
addEventListener('pastila',e=>[...$('ac-fun').children].forEach((x,j)=>x.classList.toggle('da',j==e.detail)));

/* ---------- Cât mai lipsește până cade Guvernul: aceeași sală ca la Politica ---------- */
let gt=0;function guvern(){const b=window.BALANTA;if(!b?.R){if(gt++<40)setTimeout(guvern,300);return}
  const p=b.pe_scurt();$('gv-s').replaceChildren(p.sala);$('gv-n').textContent=p.voturi;
  $('gv-t').textContent=p.voturi>=p.prag?`Ajung pentru demitere. Pragul este ${p.prag}.`:`voturi pentru demitere. Mai lipsesc ${p.prag-p.voturi} până la pragul de ${p.prag}.`;
  $('ac-i-g').textContent=`Azi, în ${p.suta} din 100 de simulări`}

/* ---------- Azi, pe scurt: cinci știri, prima cu fotografia mare ---------- */
function azi(){const L=window.STIRI;if(!L?.length||!window.STIRE)return;const cu=L.filter(a=>a.p),S=(cu.length>4?cu:L).slice(0,5),w=window.LUME?.[0];if(w)S.splice(3,0,w);
  const luate=new Set();$('az-l').replaceChildren(...S.slice(0,5).map((a,i)=>{const l=el('li',i?'':'az-p'),d=el('div'),b=el('button','',a.t),f=STIRE.altaPoza(a,luate);if(f.foto)luate.add(f.foto.f);else l.classList.add('fara');b.setAttribute('aria-haspopup','dialog');b.onclick=()=>STIRE(a);d.append(b,STIRE.scurt(a));l.append(STIRE.poza(f),d);return l}));
  const v=$('az-v');v.replaceChildren();const k=window.ASCULTA?.('Ascultă știrile',()=>S.slice(0,5).map((a,i)=>`${['Prima','A doua','A treia','A patra','A cincea'][i]} știre. ${a.t}. ${a.p??''}`));if(k)v.append(k)}
addEventListener('stiri:gata',azi);addEventListener('voce:gata',azi);azi();

// Licențele cer numele autorului
$('ac-cr').addEventListener('toggle',()=>fetch('foto/foto.json').then(r=>r.json()).then(F=>{const f=new Map(Object.values(F).flat().map(x=>['foto/'+x.f,x])),u=[...new Set([...document.querySelectorAll('#acasa img,.cap-f img')].map(i=>i.getAttribute('src')))];
  const leg=(h,t)=>/^https:/.test(h)?`<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`:esc(t);
  $('ac-cr').querySelector('ul').innerHTML=u.map(s=>f.get(s)).filter(Boolean).map(x=>`<li>${leg(x.pag,decodeURIComponent(x.pag.split('File:')[1]||'Fotografie').replace(/_/g,' '))}, de ${esc(x.aut)}, ${leg(x.licu||x.pag,x.lic)}, micșorată și decupată</li>`).join('')}).catch(()=>{}));

let pornit=0;const laPagina=id=>{if(id!='acasa')return;titlu();if(!pornit){pornit=1;guvern()}};
addEventListener('pagina',e=>laPagina(e.detail));if(!$('acasa').hidden)laPagina('acasa');
}
