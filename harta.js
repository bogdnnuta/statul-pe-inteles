// Harta statului: cine are putere asupra cui și patru povești care o parcurg. Stă în pagina „Cine ce face”.
{
const $=i=>document.getElementById(i),lin=matchMedia('(prefers-reduced-motion: reduce)');
/* Noduri: nume, ce face, [x,y] pe hartă lată, [x,y] pe hartă îngustă (procente) */
const N={
ccr:['Curtea Constituțională','apără Constituția',[48,8],[46,7]],
csm:['CSM','apără judecătorii',[87,8],[87,8]],
parlament:['Parlamentul','face legile',[13,35],[16,43]],
presedinte:['Președintele','îi ține împreună',[46,38],[45,29]],
instante:['Judecătorii','fac dreptate',[76,45],[70,50]],
guvern:['Guvernul','conduce țara',[14,68],[15,71]],
parchet:['Procurorii','anchetează și acuză',[86,72],[84,76]],
tu:['Tu','puterea pornește de aici',[48,92],[45,93]]};
/* Legături: cine, asupra cui, ce poate face, articolul */
const L=[
['tu','parlament','Îl votezi o dată la 4 ani.',62],
['tu','presedinte','Îl votezi o dată la 5 ani. Dacă e suspendat, tu hotărăști la referendum dacă pleacă.',95],
['tu','instante','Lor le ceri dreptate, inclusiv împotriva statului.',21],
['tu','parchet','Lor le faci plângere când cineva comite o infracțiune.','cod-procpenal-289'],
['parlament','guvern','Îi dă votul de încredere și îl poate da jos printr-o moțiune.',113],
['parlament','presedinte','Îl poate suspenda, dar nu îl poate demite singur.',95],
['parlament','ccr','Numește 6 dintre cei 9 judecători ai ei.',142],
['parlament','csm','Senatul alege 2 dintre cei 19 membri și îi validează pe alți 14.',133],
['parlament','tu','Face legile pe care trebuie să le respecți.',61],
['presedinte','guvern','Propune premierul și numește miniștrii. Nu îl poate da afară pe premier.',107],
['presedinte','parlament','Îi semnează legile sau i le trimite înapoi, o singură dată. Îl poate dizolva doar în cazuri rare.',89],
['presedinte','ccr','Numește 3 dintre cei 9 judecători ai ei.',142],
['presedinte','instante','Îi numește, la propunerea CSM. Nu îi poate da afară.',125],
['presedinte','parchet','Îi numește, de obicei la propunerea CSM.',134],
['guvern','parlament','Îi trimite proiecte de lege. Poate risca totul pe una: ori trece legea, ori cade Guvernul.',114],
['guvern','parchet','Ministrul Justiției are autoritate asupra lor.',132],
['guvern','tu','Conduce serviciile de zi cu zi, de la pașapoarte la pensii. Nu îl votezi direct.',102],
['ccr','parlament','Îi poate opri legile care încalcă Constituția.',147],
['ccr','guvern','Îi poate opri ordonanțele care încalcă Constituția.',147],
['ccr','presedinte','Îi confirmă alegerea. Își dă părerea când Parlamentul vrea să îl suspende.',146],
['instante','guvern','Îi pot anula deciziile ilegale.',126],
['instante','parchet','Hotărăsc dacă acuzațiile lor sunt dovedite.',124],
['instante','ccr','Îi trimit o lege la verificat, când cineva din proces o contestă.',146],
['instante','csm','Aleg 9 dintre membrii lui, din rândul judecătorilor.',133],
['instante','tu','Hotărăsc în procesul tău.',124],
['parchet','instante','Le trimit dosarele celor acuzați. Nu pot condamna singuri.',131],
['parchet','csm','Aleg 5 dintre membrii lui, din rândul procurorilor.',133],
['csm','instante','Îi propune pentru numire și îi sancționează când greșesc.',134],
['csm','parchet','Îi propune pentru numire și îi sancționează când greșesc.',134]];
/* Povești: n = nume în filă, p = pași [titlu, text, articol, unde se petrece, săgeți], r = exemple reale [an, texte, surse: nume, adresă, până la ce pas] */
const P={
lege:{n:'O idee devine lege',p:[
['Cineva are o idee','Pot propune o lege Guvernul, un parlamentar sau cel puțin 100.000 de cetățeni.',74,['parlament'],['tu>parlament','guvern>parlament']],
['Prima Cameră votează','Deputații sau senatorii o discută primii. Dacă nu votează în 45 de zile, ori 60 pentru legile complicate, legea merge mai departe ca adoptată.',75,['parlament'],[]],
['A doua Cameră hotărăște','De regulă, ea are ultimul cuvânt: adoptă legea sau o respinge.',75,['parlament'],[]],
['Se poate cere o verificare','Înainte de semnare, Curtea Constituțională poate fi întrebată dacă legea respectă Constituția. O pot întreba, de exemplu, Președintele, Guvernul sau 50 de deputați.',146,['ccr'],['parlament>ccr']],
['Președintele semnează','Are cel mult 20 de zile. O poate trimite înapoi la Parlament, dar o singură dată.',77,['presedinte'],['parlament>presedinte']],
['Legea te privește','Apare în Monitorul Oficial. Se aplică după 3 zile sau de la data scrisă în ea.',78,['tu'],['presedinte>tu']]]},
guvern:{n:'Cade Guvernul',p:[
['Se strâng semnături','Cel puțin un sfert dintre parlamentari semnează o moțiune de cenzură.',113,['parlament'],[]],
['Parlamentul votează','Deputații și senatorii votează împreună. Trebuie mai mult de jumătate din toți, nu doar din cei prezenți.',113,['guvern'],['parlament>guvern']],
['Guvernul pleacă, dar nu imediat','Rămâne până vine altul și face doar strictul necesar.',110,['guvern'],[]],
['Președintele propune un premier','Întâi se consultă cu partidele din Parlament.',103,['presedinte'],['presedinte>guvern']],
['Parlamentul votează noua echipă','Și aici trebuie mai mult de jumătate din toți parlamentarii.',103,['parlament'],['parlament>guvern']],
['Dacă tot nu iese','După cel puțin două refuzuri și 60 de zile, Președintele poate dizolva Parlamentul. Atunci votezi din nou.',89,['parlament','tu'],['presedinte>parlament','tu>parlament']]],
r:[['2026',['Moțiunea e pornită de PSD și AUR.','Pe 5 mai, Guvernul Bolojan e demis cu 281 de voturi. Trebuiau 233.','Guvernul Bolojan rămâne interimar mai multe luni.','Nicușor Dan propune mai multe nume, pe rând.','Guvernul Veștea primește 189 de voturi, iar Guvernul Mureșan 182. Amândouă pică.','Nu s-a ajuns la alegeri. Pe 20 octombrie, Guvernul Niculescu trece cu 280 de voturi.'],[['TVR Info','https://tvrinfo.ro/live-guvernul-bolojan-a-picat-motiunea-a-trecut-cu-281-de-voturi/',4],['Financiarul','https://financiarul.ro/politica/parlamentul-a-aprobat-guvernul-luca-niculescu-cu-280-de-voturi/',6]]],
['2017',['PSD și ALDE semnează o moțiune împotriva propriului guvern.','Pe 21 iunie, Guvernul Grindeanu cade cu 241 de voturi. Trebuiau 233.','Miniștrii rămân până vine noua echipă.','Klaus Iohannis îl propune pe Mihai Tudose, după câteva zile.','Pe 29 iunie, Guvernul Tudose trece cu 275 de voturi.','Nu s-a ajuns aici. Criza a ținut opt zile.'],[['TVR Info','https://tvrinfo.ro/guvernul-grindeanu-a-picat-mo-iunea-de-cenzura-a-trecut-cu-241-de-voturi-pentru-i-10-impotriva_819028/',3],['TVR Info','https://tvrinfo.ro/noul-guvern-a-fost-investit-in-parlament-cu-275-de-voturi-prim-ministrul-mihai-tudose-vom-avea-o-guvernare-profesionista-responsabila_819334/',6]]],
['2009',['PNL și UDMR depun moțiunea, după ce PSD iese de la guvernare.','Pe 13 octombrie, Guvernul Boc cade cu 254 de voturi. Trebuiau 236.','Emil Boc rămâne interimar mai bine de două luni.','Traian Băsescu îl propune pe Lucian Croitoru.','Pe 4 noiembrie, Parlamentul îl respinge: 189 de voturi pentru, 250 împotrivă.','Nu s-a ajuns la dizolvare. După alegerile prezidențiale, Boc revine pe 23 decembrie cu un guvern nou.'],[['Bursa','https://www.bursa.ro/motiune-cu-succes-in-premiera-trantit-de-parlament-2974561',2],['Mediafax','https://www.mediafax.ro/politic/sedinta-de-investire-a-guvernului-croitoru-cronologie-5079961/amp',5],['Wikipedia, în engleză','https://en.wikipedia.org/wiki/Boc_Cabinets',6]]]]},
suspendare:{n:'Președintele e suspendat',p:[
['Parlamentarii cer suspendarea','E nevoie de cel puțin o treime dintre ei. Motivul: fapte grave prin care Președintele încalcă Constituția.',95,['parlament'],[]],
['Curtea Constituțională își spune părerea','Parlamentul trebuie să o ceară, dar nu e obligat să o urmeze.',146,['ccr'],['ccr>parlament']],
['Parlamentul votează','Dacă mai mult de jumătate din toți parlamentarii spun da, Președintele e oprit din funcție.',95,['presedinte'],['parlament>presedinte']],
['Altcineva îi ține locul','Primul la rând este președintele Senatului.',98,['parlament'],[]],
['Tu hotărăști','În cel mult 30 de zile se face referendum. Numai votul oamenilor îl poate demite.',95,['tu'],['tu>presedinte']],
['Se confirmă rezultatul','Curtea Constituțională verifică votul. Dacă demiterea trece, în 3 luni se alege alt președinte. Dacă nu, se întoarce cel suspendat.',146,['ccr','presedinte'],['ccr>presedinte']]],
r:[['2012',['Majoritatea USL cere suspendarea lui Traian Băsescu.','Curtea răspunde pe 6 iulie, chiar în ziua votului.','Suspendarea trece cu 256 de voturi pentru și 114 împotrivă.','Crin Antonescu devine președinte interimar.','Pe 29 iulie, 87% dintre votanți cer demiterea, dar vin la vot doar 46% dintre alegători. Pragul era jumătate.','Pe 21 august, Curtea constată că pragul nu a fost atins. Băsescu se întoarce.'],[['Bursa','https://www.bursa.ro/ziua-suspendarii-lui-basescu-basescu-a-fost-suspendat-cu-258-de-voturi-pentru-41044717',3],['Adevărul','https://adevarul.ro/politica/referendum-2012-judecatorii-curtii-643752.html',6]]],
['2007',['PSD strânge semnăturile pentru suspendarea lui Traian Băsescu.','Pe 5 aprilie, Curtea dă un aviz negativ. Parlamentul merge mai departe.','Pe 19 aprilie, suspendarea trece cu 322 de voturi pentru și 108 împotrivă.','Nicolae Văcăroiu devine președinte interimar.','Pe 19 mai, trei din patru votanți spun nu demiterii.','Rezultatul e confirmat, iar Băsescu se întoarce la Cotroceni.'],[['Cotidianul','https://www.cotidianul.ro/prima-suspendare-din-2007/',3],['Antena 3 CNN','https://www.antena3.ro/politica/traian-basescu-a-fost-suspendat-31332.html',4],['Wikipedia, în engleză','https://en.wikipedia.org/wiki/2007_Romanian_presidential_impeachment_referendum',6]]]]},
plangere:{n:'Faci o plângere penală',p:[
['Spui ce s-a întâmplat','Mergi la poliție sau la parchet. Scrii ce ți s-a făcut, când, unde și ce dovezi ai.','cod-procpenal-289',['parchet'],['tu>parchet']],
['Se strâng dovezi','Polițiștii caută, iar procurorul conduce ancheta.',131,['parchet'],[]],
['Dosarul poate fi închis','Dacă procurorul crede că nu e infracțiune sau nu sunt dovezi, îl închide. Te poți plânge în 20 de zile: întâi la șeful lui, apoi la judecător.',21,['tu'],['parchet>tu']],
['Sau merge la judecător','Omul e trimis în judecată. Asta înseamnă acuzat, nu vinovat.',131,['instante'],['parchet>instante']],
['Judecătorul hotărăște','Ascultă ambele părți. Nu primește ordine de la nimeni.',124,['instante'],[]],
['Se poate face apel','De obicei în 10 zile. Până la hotărârea definitivă, omul e considerat nevinovat.',129,['tu','instante'],['instante>tu']]]}};

STAT.harta=new Set(Object.keys(N));
const H=$('hz-h'),D=$('hz-d'),F=$('hz-p');let nod='tu',pov='',pas=0,an='';
const art=a=>{const c=String(a).startsWith('cod-');return `<a href="#${c?a:'art-'+a}">${c?'Codul de procedură penală, articolul '+a.split('-').pop():'Constituția, articolul '+a}</a>`};
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');H.append(svg);
const B={};for(const k in N){const b=B[k]=document.createElement('button');b.dataset.h=k;b.innerHTML=`<b>${N[k][0]}</b><span>${N[k][1]}</span>`;b.onclick=()=>alege(k);H.append(b)}
F.innerHTML=`<button data-p="">Toate legăturile</button>`+Object.keys(P).map(k=>`<button data-p="${k}">${P[k].n}</button>`).join('');
F.onclick=e=>{const b=e.target.closest('[data-p]');if(b){pov=b.dataset.p;pas=0;an='';tot(1);if(pov&&innerWidth<861)F.scrollIntoView({behavior:lin.matches?'auto':'smooth',block:'start'})}};

/* Unde iese linia dintr-un nod, ca să nu treacă pe sub el */
function linie(a,b){
  const c=k=>({x:B[k].offsetLeft,y:B[k].offsetTop,w:B[k].offsetWidth/2,h:B[k].offsetHeight/2}),p=c(a),q=c(b),dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;
  const t=n=>Math.min(Math.abs(dx)>.1?(n.w+7)/Math.abs(dx):9,Math.abs(dy)>.1?(n.h+7)/Math.abs(dy):9),u=t(p),v=1-t(q);
  return{x1:p.x+dx*u,y1:p.y+dy*u,x2:p.x+dx*v,y2:p.y+dy*v,ux:dx/d,uy:dy/d};
}
const varf=(x,y,ux,uy)=>`M${x} ${y}L${x-ux*11-uy*5.5} ${y-uy*11+ux*5.5}L${x-ux*11+uy*5.5} ${y-uy*11-ux*5.5}Z`;
/* act: săgeți „a>b” aprinse; vechi: parcurse deja; nou: desenate acum */
function deseneaza(act,vechi=[],nou){
  if(!H.offsetWidth)return;
  const W=H.offsetWidth,G=H.offsetHeight,sc=W<600;for(const k in N){const p=N[k][sc?3:2];B[k].style.left=p[0]+'%';B[k].style.top=p[1]+'%'}
  svg.setAttribute('viewBox',`0 0 ${W} ${G}`);let s='';const per=new Set();
  if(!pov)for(const[a,b]of L){const k=[a,b].sort().join();if(per.has(k))continue;per.add(k);const l=linie(a,b);s+=`<path class="l" d="M${l.x1} ${l.y1}L${l.x2} ${l.y2}"/>`}
  for(const[c,A]of[['v',vechi],['a',act]])for(const e of A){const[a,b]=e.split('>'),l=linie(a,b);
    s+=`<g class="${c}${nou&&c=='a'?' nou':''}" data-l="${e}"><path pathLength="1" d="M${l.x1} ${l.y1}L${l.x2-l.ux*9} ${l.y2-l.uy*9}"/><path class="f" d="${varf(l.x2,l.y2,l.ux,l.uy)}"/></g>`}
  svg.innerHTML=s;
}
let ult=[];
function tot(mut){
  F.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==pov));
  if(mut)F.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  window.aluneca?.(F);H.classList.toggle('pov',!!pov);pov?poveste():legaturi();
}
function legaturi(){
  const da=L.filter(l=>l[0]==nod),la=L.filter(l=>l[1]==nod),vec=new Set([...da.map(l=>l[1]),...la.map(l=>l[0])]);
  for(const k in N){B[k].setAttribute('aria-pressed',k==nod);B[k].classList.toggle('vec',vec.has(k))}
  const r=(A,i)=>`<ul>${A.map(l=>`<li data-l="${l[0]}>${l[1]}"><b>${N[l[i]][0]}</b><p>${l[2]} ${art(l[3])}</p></li>`).join('')}</ul>`,eu=nod=='tu';
  RASP('stat','',N[nod][0],({tu:'Puterea pornește de aici: tu alegi, iar restul lucrează în numele tău.'})[nod]??N[nod][1].replace(/^./,x=>x.toUpperCase())+'.');D.innerHTML=`<h3>${eu?'Ce poți face tu':'Ce poate face'}</h3>${r(da,1)}<h3>${eu?'Cine hotărăște pentru tine':'Cine are putere aici'}</h3>${r(la,0)}<button class="hz-c">Ce face și ce nu face</button>`;
  D.querySelector('.hz-c').onclick=()=>$('card').scrollIntoView({behavior:lin.matches?'auto':'smooth',block:'start'});
  ult=[[...da,...la].map(l=>l[0]+'>'+l[1])];deseneaza(...ult);
}
function alege(k){nod=k;pov='';tot();STAT.arata(k)}
function poveste(){
  const S=P[pov],[t,x,a,n,e]=S.p[pas];RASP('stat','',S.n,`Pasul ${pas+1} din ${S.p.length}. Mergi înainte și vezi cine intră în joc.`);const R=(S.r||[]).find(r=>r[0]==an),c=S.p.length,so=R?.[2].find(y=>pas<y[2]);
  for(const k in N){B[k].setAttribute('aria-pressed',n.includes(k));B[k].classList.toggle('vec',e.some(y=>y.split('>').includes(k)))}
  D.innerHTML=(S.r?`<div class="hz-r" role="group" aria-label="Regula sau un caz real"><button data-a="" aria-pressed="${!an}">Regula</button>${S.r.map(r=>`<button data-a="${r[0]}" aria-pressed="${r[0]==an}">În ${r[0]}</button>`).join('')}</div>`:'')+
  `<p class="hz-n">Pasul ${pas+1} din ${c}</p><div class="hz-b"><i style="width:${(pas+1)/c*100}%"></i></div><h2>${t}</h2><p class="hz-x">${R?R[1][pas]:x}</p><p class="hz-s">${art(a)}${so?`<a href="${so[1]}" target="_blank" rel="noopener noreferrer">Sursa: ${so[0]}</a>`:''}</p>
  <div class="hz-k"><button data-m="-1"${pas?'':' disabled'}>Înapoi</button><button class="da1" data-m="1">${pas<c-1?'Pasul următor':'Ia-o de la capăt'}</button></div>`;
  const v=[...new Set(S.p.slice(0,pas).flatMap(y=>y[4]))].filter(y=>!e.includes(y));ult=[e,v,1];deseneaza(...ult);ult=[e,v];
}
D.addEventListener('click',e=>{const m=e.target.closest('[data-m]'),a=e.target.closest('[data-a]');
  if(m){const c=P[pov].p.length;pas=(pas+ +m.dataset.m+c)%c;poveste();D.querySelector(`[data-m="${m.dataset.m}"]:not(:disabled)`)?.focus({preventScroll:true})??0}
  if(a){an=a.dataset.a;poveste();D.querySelector(`[data-a="${an}"]`).focus({preventScroll:true})}});
/* Un rând din listă își aprinde linia */
const arata=l=>{svg.classList.toggle('unu',!!l);svg.querySelectorAll('g').forEach(g=>g.classList.toggle('sel',g.dataset.l==l))};
D.addEventListener('pointerover',e=>{if(!pov)arata(e.target.closest('li')?.dataset.l)});D.addEventListener('pointerleave',()=>arata());
D.addEventListener('focusin',e=>{if(!pov)arata(e.target.closest('li')?.dataset.l)});D.addEventListener('focusout',()=>arata());

new ResizeObserver(()=>deseneaza(...ult)).observe(H);document.fonts?.ready.then(()=>deseneaza(...ult));
/* #harta-stat, #harta-lege, #harta-suspendare-2007; #i-ccr alege nodul */
function deschide(h){const[,p,y]=h.split('-');pov=P[p]?p:'';pas=0;an=P[p]?.r?.some(r=>r[0]==y)?y:'';tot()}
addEventListener('harta',e=>deschide(e.detail));
addEventListener('institutie',e=>{if(N[e.detail]&&(e.detail!=nod||pov)){nod=e.detail;pov='';tot()}});
const h=(DIRECT[location.hash.slice(1)]??location.hash.slice(1));if(h.startsWith('i-')&&N[h.slice(2)])nod=h.slice(2);if(!h.startsWith('i-'))STAT.arata(nod);h.startsWith('harta-')?deschide(h):tot();
}
