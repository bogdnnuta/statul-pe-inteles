// Biblioteca de legi și cele cinci pagini de explorare a voturilor.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const de=(n,u,s)=>n==1?s:n+(n%100>19||(n%100==0&&n)?' de ':' ')+u;
const ia=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});
const bun=u=>/^https:\/\/www\.(cdep|senat|ccr)\.ro\//.test(u)?esc(u):'#';
const memo={ia(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},pune(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const greseala=(el)=>()=>{el.innerHTML='<p>Datele nu s-au putut încărca. Reîncarcă pagina.</p>'};

/* ---------- Biblioteca ---------- */
let C=null,K=[],raft='intrebari';
const LEGI=window.LEGI={index:[]};
// Literele a), b), c) pe rânduri separate, ca enumerările lungi să se poată citi
const randuri=x=>x.flatMap(t=>t.replace(/^(\(\d+[¹²³⁴⁵⁶]*\))(?=\S)/,'$1 ').replace(/([:;.,]) ?(?=[a-z]\d?\) ?\S)/g,'$1\n').split('\n')).map(t=>t.replace(/^([a-z]\d?\))(?=\S)/,'$1 '));
const articol=(a,cod)=>{const m=cod?ADNOTARI_COD[cod.k]?.[a.n]:ADNOTARI[a.n];return`<details class="lege" id="${cod?`cod-${cod.k}-${a.n}`:'art-'+a.n}"><summary><span class="nr">${a.n}</span><h3>${esc(!cod&&TITLURI[a.n]||a.t)}</h3></summary><div class="lx">
<h4>Pe scurt</h4><p class="fr">${esc(a.s)}</p>${m?`<h4 class="adn-h">${cod?'Ce scrie în lege':'Ce scrie în Constituție'}</h4><div data-adn="${cod?cod.k+'-':''}${a.n}"></div>${a.z?'<p class="note">Fragment. Articolul întreg e mai lung.</p>':''}`:''}
<div class="ex"><div><h4>${a.r?'S-a întâmplat':'Exemplu imaginat'}</h4><p>${esc(a.e)}</p></div><div><h4>E ca și cum</h4><p>${esc(a.a)}</p></div></div>
${m?'':`<details class="of1"><summary>Textul oficial</summary><div>${a.x.map(x=>`<p>${esc(x)}</p>`).join('')}${a.z?'<p class="note">Fragment. Articolul întreg e mai lung.</p>':''}</div></details>`}
<span class="art">${cod?`${esc(cod.t)}, art. ${a.n}`:`Constituția, art. ${a.n}${m&&TITLURI[a.n]?': '+esc(a.t):''}`}</span>${window.SALVB?.(cod?`cod-${cod.k}-${a.n}`:'art-'+a.n)??''}${cod?'':ORIGINI.leg(a.n)}</div></details>`};
const cautat=a=>nz([a.n,a.t,a.s,a.e,...a.x].join(' '));
function rafturi(){
  const q=nz($('bq').value.trim()),acum=q&&raft=='intrebari'?'constitutie':raft;
  $('braft').innerHTML=[{k:'intrebari',t:'Constituția, pe întrebări'},{k:'constitutie',t:'Toată Constituția'},...K].map(k=>`<button data-k="${k.k}" aria-pressed="${k.k==raft}">${esc(k.t)}</button>`).join('');
  window.aluneca?.($('braft'));
  const cod=K.find(k=>k.k==raft),num=/^(?:art\.? ?)?(\d+)$/.exec(q);
  const ok=a=>!q||(num?a.n==num[1]:q.split(/\s+/).every(p=>a.c.includes(p)));
  let h='',n=0;
  if(cod){const l=cod.art.filter(ok);n=l.length;h=l.map(a=>articol(a,cod)).join('')}
  else if(acum=='intrebari'){n=30;h=GRUPE.map(([t,l])=>`<h2 class="titlu">${t}</h2>`+l.map(x=>articol(C.art.find(a=>a.n==x))).join('')).join('')}
  else{let v1='';C.cap.forEach((c,i)=>{const pana=C.cap[i+1]?.d??999,l=C.art.filter(a=>a.n>=c.d&&a.n<pana&&ok(a));if(!l.length)return;n+=l.length;
    const[t,...r]=c.t;h+=(t!=v1?`<h2 class="titlu">${esc(t)}</h2>`:'')+(r.length?`<h3 class="capitol">${r.map(esc).join(' · ')}</h3>`:'')+l.map(a=>articol(a)).join('');v1=t})}
  const tot=q&&raft=='intrebari';if(tot)for(const k of K){const l=k.art.filter(ok);if(l.length){n+=l.length;h+=`<h2 class="titlu">${esc(k.t)}</h2>`+l.map(a=>articol(a,k)).join('')}}
  $('bn').innerHTML=tot?`${de(n,'rezultate','Un rezultat')} în Constituție și în coduri.`:cod?`${de(n,'articole explicate','Un articol explicat')} cuvânt cu cuvânt din ${esc(cod.act)}. Sunt alese cele mai folosite, nu tot codul. Textul oficial de aici e din ${esc(cod.v)} și poate fi schimbat între timp: verifică pe <a href="https://legislatie.just.ro/">legislatie.just.ro</a>.`
    :acum=='intrebari'?'30 de articole explicate cuvânt cu cuvânt.':`${n==156?'Toate cele 156 de articole':de(n,'articole','Un articol')}, cu textul publicat de <a href="${bun(C.sursa)}">Curtea Constituțională</a>.`;
  $('bl').innerHTML=h||'<p>Nimic nu se potrivește. Încearcă un cuvânt mai simplu, de exemplu „chirie”, „vot” sau „poliție”.</p>';
}
LEGI.arata=id=>{const m=/^(?:art-(\d+)|cod-(\w+)-(\d+))$/.exec(id);if(!m||!C)return;raft=m[2]??(ADNOTARI[m[1]]?'intrebari':'constitutie');$('bq').value='';rafturi();const e=$(id);if(e){e.open=true;e.scrollIntoView({behavior:'instant'})}};
$('braft').onclick=e=>{const k=e.target.dataset.k;if(k){raft=k;rafturi()}};
// Explicațiile de pe margine se așază când articolul se deschide, fiindcă depind de lățimea lui
$('bl').addEventListener('toggle',e=>{const o=e.target.open&&e.target.querySelector?.('[data-adn]');if(o&&!o.firstChild){const[n,k]=o.dataset.adn.split('-').reverse();ADNOT(o,k?randuri(K.find(c=>c.k==k).art.find(a=>a.n==n).x):C.art.find(a=>a.n==n).x,k?ADNOTARI_COD[k][n]:ADNOTARI[n])}},true);
$('bq').oninput=()=>C&&rafturi();
addEventListener('articol',e=>LEGI.arata(e.detail));
Promise.all([ia('constitutie.json'),ia('coduri.json')]).then(([c,k])=>{C=c;K=k;
  C.art.forEach(a=>a.c=cautat(a)+' '+nz(TITLURI[a.n]??''));K.forEach(x=>x.art.forEach(a=>a.c=cautat(a)));
  LEGI.index=[...C.art.map(a=>({g:'Constituția',t:`Art. ${a.n}: ${TITLURI[a.n]??a.t}`,s:TITLURI[a.n]?a.t:'',e:a.s,h:'art-'+a.n})),...K.flatMap(x=>x.art.map(a=>({g:'Coduri',t:a.t,s:`${x.t}, art. ${a.n}`,e:a.s,h:`cod-${x.k}-${a.n}`})))];
  dispatchEvent(new Event('legi:gata'));rafturi();LEGI.arata(location.hash.slice(1))}).catch(greseala($('bl')));

/* ---------- Date comune pentru voturi ---------- */
const CAM={'Cameră':'Camera Deputaților',Senat:'Senat'},TOT={'Cameră':330,Senat:134},JUM={'Cameră':166,Senat:68};
let D=null,PA=[],NOM={},dupaId={};
const nume=v=>VOT.ex(v)?.[0]??v.titlu;
const membri=c=>PA.filter(p=>p.camera==CAM[c]);
const eti=v=>`${v.camera=='Senat'?'Senat':'Camera Deputaților'}, ${VOT.zi(v.data)}`;
const legat=v=>`<a href="#voturi" data-v1="${esc(v.id)}">Vezi votul</a>`;
document.addEventListener('click',e=>{const id=e.target.dataset?.v1;if(id){e.preventDefault();VOT.deschide(D.voturi.find(v=>v.id==id))}});
const numara=(v,p)=>{const r={P:0,C:0,A:0,N:0,X:0};for(const x of p)r[NOM[v.id][x.id]??'X']++;return r};
// Poziția față de lege: la un vot de respingere, „pentru” înseamnă împotriva legii
const faDeLege=(v,x)=>v.tip=='respingere'?{P:'C',C:'P'}[x]??x:x;

/* ---------- Votează pe nevăzute ---------- */
const ALESE=['cd37554','cd37593','cd37577','cd37588','cd37558','cd37596','cd37560','cd37594',/L649\/2026/,/L650\/2026/];
let nev=memo.ia('nevazute',{}),poz=0;
const abt=n=>n==1?'o abținere':n+' abțineri',AV={P:'A votat pentru',C:'A votat împotrivă',A:'S-a abținut'},PAV={P:'a votat pentru',C:'a votat împotrivă',A:'s-a abținut'};
const CUV={P:'pentru',C:'împotrivă',A:'abținere'};
function nevazute(){
  const L=ALESE.map(a=>D.voturi.find(v=>a instanceof RegExp?a.test(v.numar):v.id==a)).filter(v=>v&&NOM[v.id]&&VOT.ex(v)),gata=L.filter(v=>nev[v.id]);
  if(poz<L.length&&gata.length<L.length){while(nev[L[poz].id])poz=(poz+1)%L.length;const v=L[poz],[t,x]=VOT.ex(v);
    $('nev').innerHTML=`<div class="carte"><p class="note" style="margin:0">Legea ${gata.length+1} din ${L.length}</p><div class="tr fara"><i class="ok" style="width:${gata.length/L.length*100}%"></i></div>
<h2>${esc(t)}</h2><p class="fr">${esc(x)}</p>${v.obiect?`<details class="of1"><summary>Descrierea oficială</summary><div><p>${esc(v.obiect)}</p></div></details>`:''}
<div class="ctl"><button data-r="P">Sunt pentru</button><button data-r="C">Sunt împotrivă</button><button data-r="A">Mă abțin</button><button data-r="S">Sar peste</button></div></div>
<p class="note">Partidele și rezultatul apar la final. Răspunsurile rămân doar în browserul tău.</p>`;return}
  const R=L.filter(v=>nev[v.id]!='S');
  if(!R.length){$('nev').innerHTML='<p>Ai sărit peste toate legile, deci nu avem ce compara.</p><div class="ctl"><button data-r="0">Ia-o de la capăt</button></div>';return}
  const acord=p=>{let s=0,n=0;for(const v of R)for(const m of p){const x=NOM[v.id][m.id];if('PCA'.includes(x??'-')){n++;s+=faDeLege(v,x)==nev[v.id]}}return n?[s/n,n]:null};
  const part=[...new Set(PA.map(p=>p.partid))].filter(p=>p!='Neafiliați').map(p=>[p,acord(PA.filter(m=>m.partid==p)),R.filter(v=>membri(v.camera).some(m=>m.partid==p&&'PCA'.includes(NOM[v.id][m.id]??'-'))).length]).filter(x=>x[1]).sort((a,b)=>b[1][0]-a[1][0]);
  const jud=[...new Set(PA.map(p=>p.judet))].sort((a,b)=>a.localeCompare(b,'ro')),j=memo.ia('nev-judet','');
  $('nev').innerHTML=`<h2>Cine a votat ca tine</h2><p class="lead">Procentul arată câte dintre voturile fiecărui partid au fost la fel ca ale tale, la ${de(R.length,'legi','o lege')}.</p>
<div class="bars">${part.map(([p,[s],n])=>`<div><div class="t"><span>${esc(p)}${n<R.length?` <small class="in1">din ${de(n,'legi','o lege')}</small>`:''}</span><b>${Math.round(s*100)}%</b></div><div class="tr fara"><i class="ok" style="width:${s*100}%"></i></div></div>`).join('')}</div>
<p class="note">Zece legi nu ajung ca să alegi un partid. Procentul nu spune nimic despre celelalte voturi, promisiuni sau oameni. Neafiliații nu apar, pentru că nu sunt un partid.</p>
<h3 style="margin-top:32px">Lege cu lege</h3><div class="tab">${R.map(v=>{const n=numara(v,membri(v.camera)),a=v.tip=='respingere'?[n.C,n.P]:[n.P,n.C];return`<div class="rand"><div><b>${esc(nume(v))}</b><p class="note" style="margin:0">Tu: ${CUV[nev[v.id]]}. Parlamentarii: ${a[0]} de partea legii, ${a[1]} împotriva ei, ${abt(n.A)}. ${v.rezultat=='Adoptat'?'A trecut.':'Nu a trecut.'}</p></div>${legat(v)}</div>`}).join('')}</div>
<label for="nj">Parlamentarii din județul tău</label><select id="nj"><option value="">Alege județul</option>${jud.map(x=>`<option${x==j?' selected':''}>${esc(x)}</option>`).join('')}</select><div id="njl"></div>
<div class="ctl"><button data-r="0">Ia-o de la capăt</button></div>`;
  const arata=()=>{const x=$('nj').value;memo.pune('nev-judet',x);$('njl').innerHTML=x?PA.filter(p=>p.judet==x).map(p=>[p,acord([p])]).sort((a,b)=>(b[1]?.[0]??-1)-(a[1]?.[0]??-1)).map(([p,a])=>`<div class="rand"><div><b>${esc(p.nume)}</b> <span class="note in1">${esc(p.partid)}, ${p.camera=='Senat'?'senator':'deputat'}</span></div><span>${a?`${Math.round(a[0]*a[1])} din ${a[1]} ca tine`:'nu a votat la ele'}</span></div>`).join(''):''};$('nj').onchange=arata;arata()}
$('nev').onclick=e=>{const r=e.target.dataset.r;if(!r)return;if(r=='0'){nev={};poz=0}else{const L=ALESE.map(a=>D.voturi.find(v=>a instanceof RegExp?a.test(v.numar):v.id==a)).filter(v=>v&&NOM[v.id]&&VOT.ex(v));nev[L[poz].id]=r;poz=(poz+1)%L.length}memo.pune('nevazute',nev);nevazute();$('nev').querySelector('h2')?.scrollIntoView({block:'center',behavior:'instant'})};

/* ---------- Dacă veneau toți? ---------- */
let abs={},absV='';
const praguri=(v,n)=>{const pr=n.P+n.C+n.A+n.N;return{pr,ord:n.P>pr/2,abso:n.P>=JUM[v.camera]}};
// Regula care explică rezultatul oficial, când se poate deduce din cifre
const regula=v=>{const n=numara(v,membri(v.camera)),p=praguri(v,n);if(v.tip=='moțiune'||v.tip=='respingere')return'ord';if(v.rezultat=='Adoptat'&&!p.abso)return'ord';if(v.rezultat=='Respins'&&p.ord)return'abso';return p.ord==p.abso?'':'ord'};
const poate=v=>{const n=numara(v,membri(v.camera)),t=n.P+n.C+n.A+n.N+n.X,r=regula(v)||'ord',acum=r=='abso'?n.P>=JUM[v.camera]:praguri(v,n).ord;return r=='abso'?acum?false:n.P+n.X>=JUM[v.camera]:acum?n.P<=t/2:n.P+n.X>t/2};
function listaAbs(){const L=D.voturi.filter(v=>NOM[v.id]&&v.rezultat||v.tip=='moțiune'&&NOM[v.id]).map(v=>[v,poate(v)]);
  const da=L.filter(x=>x[1]).map(x=>x[0]),nu=L.filter(x=>!x[1]).map(x=>x[0]),o=v=>`<option value="${esc(v.id)}">${esc(nume(v))} (${v.camera=='Senat'?'Senat':'Cameră'})</option>`;
  absV=absV||da[0]?.id||nu[0].id;$('absv').innerHTML=`<optgroup label="Absenții puteau schimba rezultatul">${da.map(o).join('')}</optgroup><optgroup label="Rezultatul era același oricum">${nu.map(o).join('')}</optgroup>`;$('absv').value=absV;
  $('absn').textContent=`La ${da.length} din ${de(L.length,'voturi','un vot')}, cei care au lipsit ar fi putut schimba rezultatul, dacă votau toți la fel.`}
function absenti(){const v=D.voturi.find(x=>x.id==absV),M=membri(v.camera),real=numara(v,M),G=[...new Set(M.map(m=>m.partid))].map(p=>{const l=M.filter(m=>m.partid==p),n=numara(v,l);return{p,n,maj:['P','C','A'].reduce((a,b)=>n[b]>n[a]?b:a),l:l.length}}).filter(g=>g.n.X).sort((a,b)=>b.n.X-a.n.X);
  const sim={...real};for(const g of G){const a=abs[g.p];if(a){sim[a]+=g.n.X;sim.X-=g.n.X}}
  const r=regula(v),rez=n=>{const p=praguri(v,n);return r=='abso'?p.abso:p.ord},a0=rez(real),a1=rez(sim),cine=v.tip=='respingere'?['Legea e respinsă','Respingerea nu trece']:v.tip=='moțiune'?['Critica trece','Critica nu trece']:['Trece','Nu trece'];
  const col=(t,n,ok)=>{const p=praguri(v,n);return`<div class="of"><h3>${t}</h3><p class="mare">${ok?cine[0]:cine[1]}</p>${`<div class="vb">${[n.P,n.C,n.A].map(x=>`<i style="flex:${x} 0 0"></i>`).join('')}</div>`}<p>${n.P} pentru, ${n.C} împotrivă, ${abt(n.A)}</p><p class="note">${n.N?`${de(n.N,'prezenți','un prezent')} fără vot, `:''}${de(n.X,'absenți','un absent')}. ${r=='abso'?`Prag: ${JUM[v.camera]}, adică majoritatea tuturor.`:`Prag: ${Math.floor(p.pr/2)+1}, adică majoritatea celor prezenți.`}</p></div>`};
  $('abs').innerHTML=`<p class="note">${eti(v)}. ${v.tip=='respingere'?'Aici „pentru” înseamnă pentru respingerea legii. ':''}${legat(v)}</p><div class="doua">${col('Ce s-a întâmplat',real,a0)}${col('Dacă veneau și votau așa',sim,a1)}</div>
<p class="fr" role="status" style="margin-top:16px"><strong>${Object.values(abs).some(Boolean)?a0==a1?'Rezultatul rămâne același.':'Rezultatul se schimbă.':'Alege mai jos cum ar fi votat cei absenți.'}</strong> ${poate(v)?'':'La acest vot, absenții nu puteau schimba nimic, oricum ar fi votat.'}</p>
<div class="ctl"><button data-t="maj">Toți votează ca partidul lor</button><button data-t="P">Toți pentru</button><button data-t="C">Toți împotrivă</button><button data-t="0">Anulează</button></div>
<div class="tab">${G.map(g=>`<div class="rand"><div><b>${esc(g.p)}</b> <span class="note in1">${de(g.n.X,'absenți','un absent')} din ${g.l}</span></div><span class="alg" role="group" aria-label="Votul absenților ${esc(g.p)}">${[['','Absenți'],['P','Pentru'],['C','Împotrivă'],['A','Abținere']].map(([k,t])=>`<button data-p="${esc(g.p)}" data-a="${k}" aria-pressed="${(abs[g.p]??'')==k}">${t}</button>`).join('')}</span></div>`).join('')}</div>
${r?'':'<p class="note">Din cifre nu se poate deduce dacă legea cerea majoritatea celor prezenți sau a tuturor membrilor. Am folosit prima variantă.</p>'}`;
  $('abs').onclick=e=>{const t=e.target.dataset;if(t.t){abs={};if(t.t!='0')for(const g of G)abs[g.p]=t.t=='maj'?g.maj:t.t}else if('a'in t)abs[t.p]=t.a;else return;absenti()}}
$('absv').onchange=e=>{absV=e.target.value;abs={};absenti()};

/* ---------- Altfel decât partidul ---------- */
let camA='Cameră',analiza={};
function calc(c){if(analiza[c])return analiza[c];const M=membri(c),V=D.voturi.filter(v=>v.camera==c&&NOM[v.id]),part=[...new Set(M.map(m=>m.partid))],linie={};
  for(const v of V)for(const p of part){const n=numara(v,M.filter(m=>m.partid==p)),t=n.P+n.C+n.A,k=['P','C','A'].reduce((a,b)=>n[b]>n[a]?b:a);if(t>=5&&n[k]/t>=.6)linie[v.id+p]=k}
  const alt=M.filter(m=>m.partid!='Neafiliați').map(m=>{const l=V.filter(v=>linie[v.id+m.partid]&&'PCA'.includes(NOM[v.id][m.id]??'-')),d=l.filter(v=>NOM[v.id][m.id]!=linie[v.id+m.partid]);return{m,n:l.length,d,op:d.filter(v=>NOM[v.id][m.id]+linie[v.id+m.partid]!='PP'&&NOM[v.id][m.id]!='A'&&linie[v.id+m.partid]!='A').length}}).filter(x=>x.d.length).sort((a,b)=>b.d.length-a.d.length||b.op-a.op);
  const per=[];part.filter(p=>p!='Neafiliați').forEach((a,i,L)=>L.slice(i+1).forEach(b=>{const l=V.filter(v=>linie[v.id+a]&&linie[v.id+b]&&new Set(part.map(p=>linie[v.id+p]).filter(Boolean)).size>1);if(l.length>=5)per.push([a,b,l.filter(v=>linie[v.id+a]==linie[v.id+b]).length,l.length])}));per.sort((x,y)=>y[2]/y[3]-x[2]/x[3]);
  // PCA: fiecare parlamentar e un rând de voturi; păstrăm cele două direcții care despart cel mai mult
  const A=M.filter(m=>V.filter(v=>'PCA'.includes(NOM[v.id][m.id]??'-')).length>=V.length/2),X=A.map(m=>V.map(v=>({P:1,C:-1})[NOM[v.id][m.id]]??0)),med=V.map((_,j)=>X.reduce((s,r)=>s+r[j],0)/X.length),Y=X.map(r=>r.map((x,j)=>x-med[j]));
  const dir=[];for(let k=0;k<2;k++){let w=V.map((_,j)=>Math.sin(j*7+k+1));for(let t=0;t<200;t++){const u=Y.map(r=>r.reduce((s,x,j)=>s+x*w[j],0));w=w.map((_,j)=>Y.reduce((s,r,i)=>s+r[j]*u[i],0));for(const d of dir){const s=w.reduce((a,x,j)=>a+x*d[j],0);w=w.map((x,j)=>x-s*d[j])}const n=Math.hypot(...w)||1;w=w.map(x=>x/n)}dir.push(w)}
  const pct=Y.map(r=>dir.map(d=>r.reduce((s,x,j)=>s+x*d[j],0))),tot=Y.flat().reduce((s,x)=>s+x*x,0),expl=pct.flat().reduce((s,x)=>s+x*x,0)/tot;
  // Verificare: ghicim partidul fiecăruia după cei 7 care au votat cel mai asemănător, fără să ne uităm la el
  const B=A.map((m,i)=>i).filter(i=>A[i].partid!='Neafiliați'),bine=B.filter(i=>{const v=B.filter(j=>j!=i).map(j=>[X[i].reduce((s,x,k)=>s+(x-X[j][k])**2,0),A[j].partid]).sort((a,b)=>a[0]-b[0]).slice(0,7),n={};v.forEach(([,p])=>n[p]=(n[p]??0)+1);return Object.keys(n).reduce((a,b)=>n[b]>n[a]?b:a)==A[i].partid}).length,cel=Math.max(...part.map(p=>B.filter(i=>A[i].partid==p).length));
  return analiza[c]={V,alt,per,A,pct,expl,ghicit:bine/B.length,baza:cel/B.length,linie}}
const CUL={PSD:'#C8102E',AUR:'#D4AF37',PNL:'#0057B7',USR:'#00A8E8',UDMR:'#008000','S.O.S. România':'#1E3A8A',UPR:'#8B5CF6',Neafiliați:'#9CA3AF'};
let cateA=12;
function altfel(){const R=calc(camA);$('acam').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==camA));window.aluneca?.($('acam'));
  const xs=R.pct.map(p=>p[0]),ys=R.pct.map(p=>p[1]),m=(a)=>[Math.min(...a),Math.max(...a)],[x0,x1]=m(xs),[y0,y1]=m(ys),zg=i=>((Math.sin(i*91.7)*1e4)%1)*9;
  const pr=[...new Set(R.A.map(a=>a.partid))];
  $('apca').innerHTML=`<svg viewBox="0 0 640 380" role="img" aria-label="Parlamentarii așezați după cât de asemănător au votat">${R.A.map((a,i)=>`<circle cx="${(24+592*(xs[i]-x0)/(x1-x0||1)+zg(i+1)).toFixed(1)}" cy="${(24+332*(ys[i]-y0)/(y1-y0||1)+zg(i+400)).toFixed(1)}" r="5" fill="${CUL[a.partid]??'#6B7280'}"><title>${esc(a.nume)}, ${esc(a.partid)}</title></circle>`).join('')}</svg><p class="leg">${pr.map(p=>`<span><i style="background:${CUL[p]??'#6B7280'}"></i>${esc(p)}</span>`).join('')}</p>`;
  $('apct').innerHTML=`<p class="fr">Doar din voturi, programul ghicește partidul la <strong>${Math.round(R.ghicit*100)}%</strong> dintre parlamentari.</p><p class="note">Dacă ar spune mereu cel mai mare partid, ar nimeri la ${Math.round(R.baza*100)}%. Neafiliații nu intră în acest calcul.</p><p class="note">Un punct e un om. Cine a votat la fel stă aproape. Pozițiile nu înseamnă stânga sau dreapta. Desenul păstrează ${Math.round(R.expl*100)}% din diferențele dintre voturi.</p>`;
  $('aper').innerHTML=R.per.slice(0,8).map(([a,b,k,n])=>`<div><div class="t"><span>${esc(a)} și ${esc(b)}</span><b>${k} din ${n}</b></div><div class="tr fara"><i class="ok" style="width:${k/n*100}%"></i></div></div>`).join('');
  $('alis').innerHTML=R.alt.slice(0,cateA).map(({m,n,d})=>`<details class="sec mic"><summary><div><b>${esc(m.nume)}</b> <span class="note in1">${esc(m.partid)}, ${esc(m.judet)}</span></div><span class="note in1">altfel la ${d.length} din ${n}</span></summary><div>${d.map(v=>`<div class="rand"><div>${esc(nume(v))}<p class="note" style="margin:0">${AV[NOM[v.id][m.id]]}, partidul ${PAV[R.linie[v.id+m.partid]]}${v.tip=='respingere'?', la respingerea legii':''}</p></div>${legat(v)}</div>`).join('')}</div></details>`).join('')||'<p>Nimeni, la voturile din perioada asta.</p>';
  $('amai').hidden=R.alt.length<=cateA;$('acat').textContent=`${de(R.alt.length,'parlamentari au','Un parlamentar a')} votat cel puțin o dată altfel decât majoritatea partidului, la ${de(R.V.length,'voturi','un vot')} din decembrie.`}
$('acam').onclick=e=>{const c=e.target.dataset.c;if(c){camA=c;cateA=12;altfel()}};$('amai').onclick=()=>{cateA+=20;altfel()};

ia('parlamentari.json').then(p=>{PA=p.parlamentari;NOM=p.nominal;const sus=()=>{if(!VOT.D)return;D=VOT.D;nevazute();listaAbs();absenti();analiza={};altfel()};sus();addEventListener('voturi:gata',sus)}).catch(()=>['nev','abs','alis'].forEach(i=>greseala($(i))()));
addEventListener('pagina',e=>{if(e.detail=='altfel')window.aluneca?.($('acam'));if(e.detail=='biblioteca')window.aluneca?.($('braft'))});

/* ---------- Legi trecute fără vot ---------- */
ia('legi_fara_vot.json').then(F=>{const L=F.legi,ST={'la comisii':'Se discută la Camera Deputaților','la Senat':'A ajuns la Senat','raport depus':'Așteaptă votul Camerei Deputaților','respinsa definitiv':'Respins până la urmă','la promulgare':'Așteaptă semnătura Președintelui','sesizare de neconstitutionalitate':'Contestat la CCR'},st=l=>/^Lege \d/.test(l.stadiu)?`A devenit Legea ${l.stadiu.slice(5)}`:ST[l.stadiu]??(l.stadiu=='-'?'Stadiu nespecificat':l.stadiu),lege=l=>/^Lege \d/.test(l.stadiu);
  const FI={Toate:()=>1,'Trecute așa de Senat':l=>l.camera=='Senat','Trecute așa de Camera Deputaților':l=>l.camera!='Senat','Au devenit legi':lege};let f='Toate',n=15;
  $('fcif').innerHTML=[[L.length,`din ${de(F.total,'proiecte','un proiect')} înregistrate la Cameră în ${F.an}`],[L.filter(l=>l.camera=='Senat').length,'au trecut astfel de Senat'],[L.filter(lege).length,'au devenit deja legi, după votul celeilalte Camere']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('fd').textContent=`Preluat de pe cdep.ro la ${VOT.zi(F.actualizat)}. Lista cuprinde proiectele care au primit număr la Camera Deputaților în ${F.an}.`;
  $('ffil').innerHTML=Object.keys(FI).map(k=>`<button data-f="${k}">${k}</button>`).join('');
  const deseneaza=()=>{const q=nz($('fq').value.trim()),l=L.filter(x=>FI[f](x)&&nz(x.titlu+x.numar+x.obiect).includes(q));$('ffil').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==f));window.aluneca?.($('ffil'));
    $('fl').innerHTML=l.slice(0,n).map(x=>`<details class="sec mic"><summary><div><b>${esc(x.titlu)}</b><p class="note" style="margin:4px 0 0">${esc(x.numar)} · fără vot la ${x.camera=='Senat'?'Senat':'Camera Deputaților'}, ${VOT.zi(x.data)} · ${esc(st(x))}</p></div></summary><div><p>${esc(x.obiect||'Fișa oficială nu are o descriere.')}</p><p class="note"><a href="${bun(x.url)}">Fișa proiectului</a></p></div></details>`).join('')||'<p>Niciun proiect nu se potrivește.</p>';$('fmai').hidden=l.length<=n;$('fcat').textContent=l.length==1?'Un proiect':de(l.length,'proiecte','')};
  $('ffil').onclick=e=>{if(e.target.dataset.f){f=e.target.dataset.f;n=15;deseneaza()}};$('fq').oninput=()=>{n=15;deseneaza()};$('fmai').onclick=()=>{n+=20;deseneaza()};
  addEventListener('pagina',e=>e.detail=='faravot'&&deseneaza());deseneaza()}).catch(greseala($('fl')));

/* ---------- Înainte și după ---------- */
// Compară cuvânt cu cuvânt (cel mai lung subșir comun)
function diferente(a,b){const cheie=x=>nz(x).replace(/[^\p{L}\p{N}]/gu,''),A=a.split(/\s+/),B=b.split(/\s+/),m=A.length,n=B.length,T=[...Array(m+1)].map(()=>new Uint16Array(n+1));for(let i=m;i--;)for(let j=n;j--;)T[i][j]=cheie(A[i])==cheie(B[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const s=[],d=[];let i=0,j=0;while(i<m||j<n){if(i<m&&j<n&&cheie(A[i])==cheie(B[j])){s.push([0,A[i++]]);d.push([0,B[j++]])}else if(j>=n||(i<m&&T[i+1][j]>=T[i][j+1]))s.push([1,A[i++]]);else d.push([1,B[j++]])}
  const h=(l,t)=>{let o='',k=0;for(const[x,w]of l){if(k&&!x)o+=`</${t}>`;if(o)o+=' ';if(x&&!k)o+=`<${t}>`;o+=esc(w);k=x}return o+(k?`</${t}>`:'')};return[h(s,'del'),h(d,'ins')]}
ia('variante.json').then(L=>{let i=0;const arata=()=>{const v=L[i];$('vfil').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i));window.aluneca?.($('vfil'));
  $('vr').innerHTML=`<h2>${esc(v.titlu)}</h2><p class="fr">${esc(v.pescurt)}</p><p class="note">${esc(v.drum)}</p>${v.schimbari.map(s=>{const[a,b]=diferente(s.inainte||'Nu exista.',s.dupa);return`<article class="cmp"><h3>${esc(s.ce)}</h3><p>${esc(s.inseamna)}</p>${s.cine?`<p class="note">${esc(s.cine)}</p>`:''}<div class="doua"><div class="of"><h4>${esc(v.eticheta)}</h4><p>${s.inainte?a:'<span class="note in1">Nu exista.</span>'}</p></div><div class="of"><h4>Textul final al Camerei</h4><p>${s.inainte?b:`<ins>${esc(s.dupa)}</ins>`}</p></div></div></article>`}).join('')}
<p class="note">Documente: <a href="${bun(v.doc1)}">${esc(v.eticheta)}</a>, <a href="${bun(v.doc2)}">textul final</a>, <a href="${bun(v.fisa)}">fișa proiectului</a>${v.raport?`, <a href="${bun(v.raport)}">raportul comisiei</a>`:''}.</p>`};
  $('vfil').innerHTML=L.map((v,k)=>`<button data-i="${k}">${esc(v.scurt)}</button>`).join('');$('vfil').onclick=e=>{if(e.target.dataset.i){i=+e.target.dataset.i;arata()}};addEventListener('pagina',e=>e.detail=='variante'&&window.aluneca?.($('vfil')));arata()}).catch(greseala($('vr')));
}
