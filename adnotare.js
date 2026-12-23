// Text oficial cu explicații pe margine, la înălțimea cuvintelor explicate, și dicționarul de cuvinte grele din știri.
{
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),$=i=>document.getElementById(i);
const leg=t=>esc(t).replace(/\{(\d+)\}/g,(_,n)=>`<a href="#art-${n}">art. ${n}</a>`);
let nr=0;
/* o: unde; x: alineatele; l: [cuvintele exacte, explicația, detaliu], în ordinea din text */
window.ADNOT=(o,x,l)=>{
  const id='ad'+nr++;let k=0;
  const p=x.map(t=>{let h='',r=t;while(k<l.length){const i=r.indexOf(l[k][0]);if(i<0)break;h+=esc(r.slice(0,i))+`<mark tabindex="0" aria-describedby="${id}-${k}">${esc(l[k][0])}</mark>`;r=r.slice(i+l[k][0].length);k++}return`<p>${h+esc(r)}</p>`}).join('');
  o.classList.add('adn');o.innerHTML=`<div class="adn-g"><div class="adn-t">${p}</div><ol class="adn-n">${l.map((n,i)=>`<li id="${id}-${i}"><b>${esc(n[0])}</b>${leg(n[1])}${n[2]?`<small>${leg(n[2])}</small>`:''}</li>`).join('')}</ol><svg class="adn-f" aria-hidden="true"><path/></svg></div>`;
  const g=o.firstChild,T=g.children[0],N=g.children[1],f=g.querySelector('path'),mk=[...T.querySelectorAll('mark')],nt=[...N.children];let act=0;
  const larg=()=>getComputedStyle(N).position=='relative';
  const fir=()=>{const c=g.getBoundingClientRect(),a=[...mk[act].getClientRects()].pop(),n=nt[act].getBoundingClientRect(),z=N.getBoundingClientRect().left-c.left,m=T.getBoundingClientRect().right-c.left+14;f.setAttribute('d',`M${a.right-c.left} ${a.bottom-c.top-1}H${m}V${n.top-c.top+12}H${z}`)};
  const aseaza=()=>{if(!g.offsetWidth)return;if(!larg()){N.style.height='';return}const b=N.getBoundingClientRect().top;let y=0;nt.forEach((n,i)=>{const t=Math.max(y,mk[i].getClientRects()[0].top-b+2);n.style.top=t+'px';y=t+n.offsetHeight+14});N.style.height=y+'px';fir()};
  const alege=i=>{act=i;mk.forEach((m,j)=>m.classList.toggle('on',i==j));nt.forEach((m,j)=>m.classList.toggle('on',i==j));if(g.offsetWidth&&larg())fir()};
  for(const q of[mk,nt])q.forEach((m,i)=>{m.onmouseenter=m.onclick=()=>alege(i);if(q==mk)m.onfocus=()=>alege(i)});
  o._ro?.disconnect();o._ro=new ResizeObserver(aseaza);o._ro.observe(g);alege(0);aseaza();document.fonts.ready.then(aseaza)};

/* ---------- Prima pagină: pastila juridică de azi ----------
   sursa + articol + alineat (de la 0). Ziua alege una; butonul le ia pe toate pe rând. Numărul lor e prim, deci pasul de 23 nu repetă nimic. */
const PJ=`C61.0 munca81.2 C23.2 civil1831.0 C16.1 C41.2 C107.1 munca145.0 C27.0 civil1357.0 C113.0 munca31.2 C36.0 penal113.0 C77.1 civil483.0 C44.2 procpenal10.3 C115.3 civil73.0 C41.3 penal290.2 C124.2 munca41.0 C31.0 civil1707.1 C22.2 munca75.0 C15.1 procpenal4.1 C85.0 civil1270.0 C30.1 munca81.1 C21.0 penal228.0 C95.2 munca112.0 C23.10 civil975.2 C39.0 munca146.2 C61.1 penal193.0 C44.7 civil1707.2 C24.1 munca120.1 C74.1 penal113.1 C26.0 civil14.1 C114.1 munca114.0 C27.7 procpenal209.2 C21.2 munca81.7 C124.1 munca166.0 C22.0`.split(/\s+/),azi=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
let art=null,cod=null,zi=azi(),pas=0;
// Notele care cad în alineatul cerut
const note=(a,l,al)=>{let k=0;const r=[];a.x.forEach((t,i)=>{while(k<l.length){const j=t.indexOf(l[k][0]);if(j<0)break;if(i==al)r.push(l[k]);t=t.slice(j+l[k][0].length);k++}});return r};
const arata=()=>{
  const n=PJ.length,[,c,nr,al]=/^([a-zA-Z]+)(\d+)\.(\d+)$/.exec(PJ[((zi+pas*23)%n+n)%n]),C=c=='C'?null:cod?.find(z=>z.k==c);
  if(c!='C'&&!C){pas++;return arata()} // codurile nu s-au încărcat
  const a=(C?C.art:art).find(z=>z.n==nr);
  $('pj-e').textContent=pas?'Pastila juridică':'Pastila juridică de azi';$('pj-t').textContent=C?a.t:TITLURI[nr]??a.t;$('pj-s').textContent=`${C?C.t:'Constituția României'}, art. ${nr}`;
  ADNOT($('ac-ad'),[a.x[al].replace(/^\(\d+[^)]*\) ?/,'')],note(a,C?ADNOTARI_COD[c][nr]:ADNOTARI[nr],+al));
  $('ac-al').href=C?`#cod-${c}-${nr}`:'#art-'+nr;$('ac-al').textContent='Citește tot articolul';$('pj-v').innerHTML=window.SALVB?.($('ac-al').hash.slice(1))??'';$('pj-z').hidden=!pas;
  dispatchEvent(new CustomEvent('pastila',{detail:!C&&nr>=61&&nr<=115?1:0}))};
$('pj-r').onclick=()=>{if(!art)return;pas=(pas+1)%PJ.length;arata();$('pj-r').classList.toggle('rot')};
$('pj-z').onclick=()=>{pas=0;arata();$('pj-r').focus()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&art&&zi!=azi()){zi=azi();pas=0;arata()}});
const iaJ=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});
Promise.all([iaJ('constitutie.json'),iaJ('coduri.json').catch(()=>null)]).then(([c,k])=>{art=c.art;cod=k;arata()}).catch(()=>{$('ac-ad').textContent='Textul nu s-a putut încărca. Reîncarcă pagina.'});

/* ---------- Pagina „Legea”: începe cu o întrebare ---------- */
$('statul').insertAdjacentHTML('beforeend',`<section class="band"><div class="in"><h2>Începe cu o întrebare</h2><p class="big">Cele mai importante 30 de articole din Constituție, explicate cuvânt cu cuvânt.</p><div class="intr">${GRUPE.map(([t,l])=>`<div><h3>${t}</h3><ul>${l.map(n=>`<li><a href="#art-${n}">${TITLURI[n]}</a></li>`).join('')}</ul></div>`).join('')}</div></div></section>`);

/* ---------- Cuvinte grele: [regulă pe text fără diacritice, cuvântul, explicația] ---------- */
const CV=[
['motiun\\w* de cenzura|\\bmotiun(?!\\w* simpl)','Moțiune de cenzură','Votul prin care Parlamentul dă jos Guvernul. Trebuie mai mult de jumătate din toți parlamentarii. {113}'],
['angaj\\w*\\W+(?:\\w+\\W+)?raspunderea','Angajarea răspunderii','Guvernul spune: ori trece legea, ori mă dați jos. {114}'],
['ordonant\\w* de urgenta|\\boug\\b','Ordonanță de urgență','Regulă dată rapid de Guvern, cu putere de lege. E permisă doar în situații neobișnuite. {115}'],
['ordonant(?!\\w* de urgenta)','Ordonanță','Regulă dată de Guvern cu voia Parlamentului, doar în domeniile și pe perioada stabilite de el. {115}'],
['promulg','Promulgare','Semnătura Președintelui pe o lege. Fără ea, legea nu se publică. {77}'],
['reexamin','Reexaminare','Președintele trimite legea înapoi la Parlament. O poate face o singură dată. {77}'],
['\\bccr\\b|curt\\w+ constitutional','Curtea Constituțională (CCR)','Verifică dacă legile respectă Constituția. Nu judecă oameni. {146}'],
['neconstitutional','Neconstituțional','Care încalcă Constituția. {147}'],
['remanier','Remaniere','Schimbarea unor miniștri, la propunerea premierului. {85}'],
['vot\\w* de (?:incredere|investi)|\\binvesti(?:rea|tura|t)\\b','Votul de învestire','Votul prin care Parlamentul acceptă un guvern nou. {85}'],
['dizolv|alegeri\\w* anticipate','Dizolvarea Parlamentului','Parlamentul e trimis acasă înainte de termen și urmează alegeri. Condițiile sunt grele. {89}'],
['suspend\\w+ (?:din functie|presedint)','Suspendarea Președintelui','Parlamentul îl oprește din funcție, apoi cetățenii decid la referendum. {95}'],
['referendum','Referendum','Cetățenii votează direct o întrebare, cu da sau nu.'],
['amendament','Amendament','O modificare propusă la textul unei legi.'],
['consiliul\\w* economic si social|\\bces\\b','Consiliul Economic și Social','Dă o părere despre proiectele de lege. Părerea lui nu le oprește. {141}'],
['\\bimunitat','Imunitate','O protecție pentru parlamentari. Nu înseamnă că nu pot fi judecați. {72}'],
['arest\\w* preventiv','Arest preventiv','Închisoare înainte de verdict. Doar un judecător o poate hotărî. {23}'],
['\\binculpat','Inculpat','Persoana trimisă în judecată sau acuzată oficial. Încă nu înseamnă vinovat. {23}'],
['\\bdna\\b','DNA','Procurorii care se ocupă de corupția mare și medie. Ei acuză, nu dau pedepse.'],
['\\bdiicot\\b','DIICOT','Procurorii care se ocupă de crimă organizată, droguri și terorism.'],
['\\bcsm\\b|consiliul superior al magistraturii','CSM','Se ocupă de cariera și disciplina judecătorilor și procurorilor. {133}'],
['\\biccj\\b|inalt\\w+ curt','Înalta Curte','Cea mai înaltă instanță din țară. {126}'],
['deficit','Deficit','Statul cheltuiește mai mult decât strânge. Diferența o împrumută.'],
['\\bcass\\b','CASS','Contribuția la sănătate, oprită de obicei din salariu.'],
['\\btva\\b','TVA','Taxa inclusă în prețul lucrurilor pe care le cumperi.'],
['majoritate\\w* absolut','Majoritate absolută','Mai mult de jumătate din toți parlamentarii, nu doar din cei prezenți.'],
['interimar|interimat','Interimar','Înlocuitor pentru o vreme. {107}'],
['avocatul\\w* poporului','Avocatul Poporului','Te ajută când o instituție publică îți încalcă drepturile. {58}']
].map(([r,t,e])=>[new RegExp(r),t,e]);
const fara=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
window.CUVINTE=t=>{const f=fara(t),l=CV.filter(([r])=>r.test(f)).slice(0,5);if(!l.length)return null;
  const d=document.createElement('div');d.className='cvg';d.innerHTML=`<h3>Cuvinte grele</h3><dl>${l.map(([,c,e])=>`<div><dt>${c}</dt><dd>${leg(e)}</dd></div>`).join('')}</dl>`;return d};
}
