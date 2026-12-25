// „Cum decide algoritmul”: exemple inventate, trecute prin modelul nostru, cu notele adevărate (algoritm.json), și rezultatele probei finale.
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const N=x=>x.toFixed(2).replace('.',','),TEXT=[['0','nu ia nicio poziție'],['S','stânga, despre bani'],['D','dreapta, despre bani'],['S','stânga, despre valori'],['D','dreapta, despre valori'],['0','împotriva UE, nu contează la notă'],['0','pentru UE, nu contează la notă']];
const EX=[['pensii','Pensii mai mari','S'],['taieri','Posturi tăiate','D'],['sedinta','O întâlnire','C'],['doua','Două păreri','A']];
const RASP={S:'Stânga',D:'Dreapta',C:'Fără orientare clară',A:'Amestecat','?':'Semnul întrebării'};
const JUD={pensii:'Corect. Aproape tot articolul cere ajutor de la stat.',taieri:'Prea prudent. Planul primarului este de dreapta, iar scorul pentru dreapta e mai mare, dar nu trece pragul. Algoritmul nu a ales o parte.',sedinta:'Corect. Articolul spune că a avut loc o întâlnire, atât.',doua:'Pe jumătate. Articolul dă cuvântul ambelor părți, deci trebuia „Amestecat”. Măcar nu a ales una dintre ele.'};
const PASI=[['Citește articolul','Primește titlul și tot textul. Nu primește numele publicației.'],
 ['Ascunde numele','Partidele devin „partidul X”, iar oamenii devin „Y”. Așa judecă ideea, nu cine o spune.'],
 ['Notează fiecare frază','Pentru fiecare frază calculează cât de probabil e să susțină o idee de stânga sau de dreapta. Scorul merge de la 0 la 1.'],
 ['Citește articolul ca întreg','Unele idei se văd abia când pui frazele cap la cap. De aceea articolul primește și o notă separată.'],
 ['Dă răspunsul','Combină cele două note: 70% articolul întreg, 30% frazele. Alege o parte doar dacă scorul trece pragul. Dacă e aproape, pune semnul întrebării.']];
let D=null,k=0,p=0;
const bare=(s,d)=>{const o=el('div','al-b');for(const[t,v,c]of[['Stânga',s,'S'],['Dreapta',d,'D']]){const r=el('div',c),h=el('span'),b=el('i'),u=el('u');h.append(el('b','',t),el('span','',N(v)));u.style.width=v*100+'%';b.append(u);r.append(h,b);o.append(r)}return o};
function text(){const x=D[EX[k][0]],o=el('ol');
  x.f.forEach(([a,b,q])=>{const l=el('li');if(!p)l.textContent=a;else for(const t of b.split(/(partidul X|\bY\b|\batunci\b)/))l.append(/^(partidul X|Y|atunci)$/.test(t)?el('mark','',t):t);
    if(p>1){const i=q.indexOf(Math.max(...q)),c=TEXT[i][0];l.className=c=='0'?'gol':c;l.append(el('small','',`${TEXT[i][1][0].toUpperCase()+TEXT[i][1].slice(1)} · ${N(q[i])}`))}o.append(l)});
  $('al-a').replaceChildren(el('p','al-pub','Publicația: ascunsă'),o)}
function pas(){const[e,,asa]=EX[k],x=D[e],o=$('al-x');$('al-s').replaceChildren(...PASI.map((_,i)=>el('li',i<=p?'da':'')));
  o.replaceChildren(el('p','note',`Pasul ${p+1} din ${PASI.length}`),el('h3','',PASI[p][0]),el('p','',PASI[p][1]));
  if(p==3){o.append(bare(x.a[1],x.a[2]));o.append(el('p','note',`Fără poziție: ${N(x.a[0])}. Ambele părți: ${N(x.a[3])}.`))}
  if(p==4){const b=bare(x.n[1],x.n[2]);b.classList.add('prag');const n=x.n[0]=='C'&&Math.max(x.n[1],x.n[2])>=.2?'?':x.n[0];b.append(el('small','','pragul: 0,65 la stânga, 0,55 la dreapta'));o.append(b,el('h3','',RASP[n]),el('p','al-v '+(n==asa?'ok':'nu'),JUD[e]))}
  $('al-i').disabled=!p;$('al-m').textContent=p<PASI.length-1?'Mai departe':k<EX.length-1?'Alt articol':'De la început'}
function arata(){if(!D)return;for(const b of $('al-ex').children)b.setAttribute('aria-pressed',b.dataset.k==k);window.aluneca?.($('al-ex'));text();pas()}
$('al-ex').replaceChildren(...EX.map(([,t],i)=>{const b=el('button','',t);b.dataset.k=i;b.onclick=()=>{k=i;p=0;arata()};return b}));
$('al-i').onclick=()=>{if(p){p--;arata()}};
$('al-m').onclick=()=>{if(p<PASI.length-1)p++;else{p=0;k=(k+1)%EX.length}arata()};
/* Proba finală: 360 de articole, 44 cu orientare */
const PR={nou:{ok:13,gr:3,q:56,ra:7,x:281,t:'A ales o parte de 16 ori și a nimerit de 13 ori. Niciodată nu a confundat stânga cu dreapta. Unde nu era sigur, a pus semnul întrebării: 24 dintre acele 56 de articole aveau o orientare.'},vechi:{ok:7,gr:43,q:0,ra:35,x:275,t:'A ales o parte de 50 de ori și a greșit de 43 de ori. Verificarea judecă ideile din articol, iar regulile vechi se uită la cine vorbește în titlu.'}};
const FEL=[['ok','A ales partea corectă'],['gr','A ales greșit'],['q','A pus semnul întrebării'],['ra','Avea orientare, dar n-a văzut-o'],['x','Nu avea orientare și nu a marcat-o']];
function proba(m){const r=PR[m];for(const b of $('al-q').children)b.setAttribute('aria-pressed',b.dataset.k==m);window.aluneca?.($('al-q'));const o=$('al-d');if(!o.firstChild)for(let i=0;i<360;i++)o.append(el('i'));
  let i=0;for(const[c]of FEL)for(let q=0;q<r[c];q++)o.children[i++].className=c;o.setAttribute('aria-label',FEL.map(([c,t])=>`${t}: ${r[c]}`).join('. '));
  $('al-l').replaceChildren(...FEL.map(([c,t])=>{const l=el('li');l.append(el('i',c),el('span','',t),el('b','',r[c]));return l}));$('al-r').textContent=r.t}
$('al-q').onclick=e=>{const b=e.target.closest('button');if(b)proba(b.dataset.k)};proba('nou');
const ia=()=>{if(D)return arata();fetch('algoritm.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;arata()}).catch(()=>{$('al-x').replaceChildren(el('p','','Exemplele nu s-au putut încărca. Reîncarcă pagina.'))})};
addEventListener('pagina',e=>{if(e.detail=='algoritm'){ia();requestAnimationFrame(()=>window.aluneca?.($('al-q')))}});if(location.hash=='#algoritm')ia();
}
