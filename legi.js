// Biblioteca de legi și cele cinci pagini de explorare a voturilor.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const de=(n,u,s)=>n==1?s:n+(n%100>19||(n%100==0&&n)?' de ':' ')+u;
const ia=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});
const bun=u=>/^https:\/\/www\.(cdep|senat|ccr)\.ro\//.test(u)?esc(u):'#';
const memo={ia(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},pune(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const greseala=(el)=>()=>{el.innerHTML='<p>Datele nu s-au putut încărca. Reîncarcă pagina.</p>'};

/* ---------- Biblioteca: alegi un subiect, apoi o întrebare; în dreapta apare un singur articol, pe bucăți ---------- */
let C=null,K=[],raft='constitutie',tema=0,toata=false,ales=null,fila='x',sir=[],cate=12;
const LEGI=window.LEGI={index:[]},lat=matchMedia('(min-width:1000px)');
const RAFT=[['constitutie','Constituția','Statul și drepturile tale','M4 21h16M5 10h14M12 3l8 5H4zM7 10v8M12 10v8M17 10v8M4 18h16'],['munca','La muncă','Salariu, concediu, demisie','M4 8h16v11H4zM9 8V5h6v3M4 13h16'],['civil','Casă și familie','Chirie, moștenire, pagube','M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6'],['penal','Fapte și pedepse','Furt, violență, mită','M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM12 8v5M12 16v.5'],['procpenal','Dosar penal','Audiere, reținere, plângere','M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'],['rutier','La volan','Amenzi, permis, accidente','M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v3M17 16v3']];
const TEME={civil:[['Contracte',[14,1270,1707]],['Chirie',[1777,1824,1831]],['Familie și moștenire',[41,373,483,975,1088]],['Vecini și pagube',[73,630,1357,1375,2517]]],
penal:[['Când răspunzi',[19,20,113,154]],['Violență și amenințări',[193,199,206,207,208,226]],['Furt și înșelăciune',[228,244]],['Mită și justiție',[268,289,290,297]],['La volan',[336,338]]],
procpenal:[['Drepturile tale',[4,10,81,83,90]],['Reținere și arest',[209,223]],['Plângeri',[289,336]]],
munca:[['Contractul',[16,31,38,41]],['Când pleci sau ești dat afară',[60,75,81]],['Program și ore suplimentare',[112,114,120,123]],['Zile libere',[139,145,146]],['Salariu și plângeri',[166,268]]],
rutier:[['Amenzi',[36,98,118]],['Permis',[102,103,111]],['Accidente',[79]]]};
// Literele a), b), c) pe rânduri separate, ca enumerările lungi să se poată citi
const randuri=x=>x.flatMap(t=>t.replace(/^(\(\d+[¹²³⁴⁵⁶]*\))(?=\S)/,'$1 ').replace(/([:;.,]) ?(?=[a-z]\d?\) ?\S)/g,'$1\n').split('\n')).map(t=>t.replace(/^([a-z]\d?\))(?=\S)/,'$1 '));
const cautat=a=>nz([a.n,a.t,a.s,a.e,...a.x].join(' '));
const cheie=(k,n)=>k=='constitutie'?'art-'+n:`cod-${k}-${n}`,ia1=id=>{const m=/^(?:art-(\d+)|cod-(\w+)-(\d+))$/.exec(id);if(!m||!C)return null;const cod=m[2]&&K.find(k=>k.k==m[2]),a=(m[2]?cod?.art:C.art)?.find(a=>a.n==(m[1]??m[3]));return a?{id,a,cod,k:m[2]??'constitutie',t:!m[2]&&TITLURI[a.n]||a.t}:null};
const teme=()=>raft!='constitutie'?TEME[raft]:toata?C.cap.map((c,i)=>[c.t.at(-1).replace(/^(?:Titlul|Capitolul) [IVX]+: /,''),C.art.filter(a=>a.n>=c.d&&a.n<(C.cap[i+1]?.d??999)).map(a=>a.n)]):GRUPE;
const rand=x=>`<li><button data-id="${x.id}"${x.id==ales?' aria-current="true"':''}>${esc(x.t)}</button></li>`;
function lista(){const q=nz($('bq').value.trim());
  $('braft').innerHTML=RAFT.map(([k,t,d,i])=>`<button data-k="${k}" aria-pressed="${!q&&k==raft}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg><b>${t}</b><span>${d}</span></button>`).join('');
  if(q){const num=/^(?:art\.? ?)?(\d+)$/.exec(q),w=q.split(/\s+/),ok=a=>num?a.n==num[1]:w.every(p=>a.c.includes(p)),R=[...C.art.filter(ok).map(a=>'art-'+a.n),...K.flatMap(k=>k.art.filter(ok).map(a=>cheie(k.k,a.n)))].map(ia1);
    // Întâi cele la care cuvântul e chiar în titlu
    R.sort((x,y)=>w.every(p=>nz(y.t).includes(p))-w.every(p=>nz(x.t).includes(p)));sir=R.map(x=>x.id);
    $('bl').innerHTML=R.length?`<p class="lg-n" role="status">${de(R.length,'rezultate','Un rezultat')}</p><ul>${R.slice(0,cate).map(rand).join('')}</ul>${R.length>cate?'<button class="lg-m" data-mai>Arată mai multe</button>':''}`:'<p role="status">Nimic nu se potrivește. Încearcă un cuvânt mai simplu, de exemplu „chirie” sau „vot”.</p>';return}
  const T=teme();sir=T.flatMap(([,l])=>l.map(n=>cheie(raft,n)));
  $('bl').innerHTML=T.map(([t,l],i)=>`<div class="lg-t"><button data-t="${i}" aria-expanded="${i==tema}">${esc(t)}<span>${l.length}</span></button>${i==tema?`<ul>${l.map(n=>rand(ia1(cheie(raft,n)))).join('')}</ul>`:''}</div>`).join('')+(raft=='constitutie'?`<button class="lg-m" data-tot>${toata?'Arată doar întrebările importante':'Toate cele 156 de articole'}</button>`:'')}
function cit(){const x=ia1(ales),o=$('bc');if(!x){o.replaceChildren();return}const{a,cod}=x,m=cod?ADNOTARI_COD[cod.k]?.[a.n]:ADNOTARI[a.n],i=sir.indexOf(ales);
  o.innerHTML=`<button class="lg-b" data-inapoi>Înapoi la listă</button><p class="lg-s">${cod?esc(cod.t):'Constituția'}, art. ${a.n}</p><h2 tabindex="-1">${esc(x.t)}</h2><p class="lg-f">${esc(a.s)}</p>
<div class="fil" role="group" aria-label="Ce vrei să vezi">${[['x','Pagina din lege'],['e','Exemplu'],['a','E ca și cum']].map(([k,t])=>`<button data-f="${k}" aria-pressed="${k==fila}">${t}</button>`).join('')}</div>
<div class="lg-p">${fila=='x'?`<div class="pg"></div>${m?'<p class="note">Apasă pe ce e subliniat ca să vezi ce înseamnă.</p>':''}<details class="lg-y"><summary>Citește ca text simplu</summary><div class="lg-x"></div><p class="note">${a.z?'Este un fragment. Articolul întreg e mai lung. ':''}${cod?`Text din ${esc(cod.v)}, ${esc(cod.act)}. Verifică forma de azi pe <a href="https://legislatie.just.ro/" target="_blank" rel="noopener noreferrer">legislatie.just.ro</a>.`:`Text publicat de <a href="${bun(C.sursa)}" target="_blank" rel="noopener noreferrer">Curtea Constituțională</a>.`}</p></details>${cod?'':ORIGINI.leg(a.n)}`:fila=='a'?`<p>${esc(a.a)}</p>`:`<p>${esc(a.e)}</p><p class="note">${a.r?'S-a întâmplat cu adevărat.':'Exemplu imaginat.'}</p>`}</div>
<div class="lg-j">${window.SALVB?.(ales)??''}<span></span>${i>0?'<button data-pas="-1">Anterioara</button>':''}${i>=0&&i<sir.length-1?'<button class="da1" data-pas="1">Următoarea</button>':''}</div>`;
  if(fila=='x'){const y=o.querySelector('.lg-y'),pg=o.querySelector('.pg');ADNOT(o.querySelector('.lg-x'),cod?randuri(a.x):a.x,m??[]);
    PAGINA(pg,ales,m??[],`${cod?cod.t:'Constituția'}, art. ${a.n}`).then(r=>{if(!r){y.open=true;return}if(r.e.m){y.firstChild.textContent='Textul de azi';y.open=!r.e.t}
      y.querySelector('.note').insertAdjacentHTML('beforeend',` <a href="${bun(r.d.l)}" target="_blank" rel="noopener noreferrer">Documentul original, întreg</a>.`);
      pg.querySelector('[data-azi]')?.addEventListener('click',()=>{y.open=true;y.scrollIntoView({block:'start',behavior:'instant'});y.firstChild.focus({preventScroll:true})})}).catch(()=>{y.open=true;pg.innerHTML='<p role="status">Pagina originală nu s-a încărcat. Textul articolului e mai jos.</p>'})}window.aluneca?.(o.querySelector('.fil'))}
/* cum: 1 = l-a ales omul, deci pe telefon arătăm doar articolul */
function alege(id,cum){ales=id;const q=$('bq').value.trim();if(!q){const T=teme(),n=+id.split('-').at(-1),i=T.findIndex(([,l])=>l.includes(n));if(i>=0)tema=i}lista();cit();if(!cum)return;
  $('blg').classList.add('cit');history.replaceState(history.state,'','#'+id);if(!lat.matches)$('blg').scrollIntoView({behavior:'instant',block:'start'});$('bc').querySelector('h2').focus({preventScroll:true})}
const inapoi=()=>$('blg').classList.remove('cit');
LEGI.arata=id=>{const x=ia1(id);if(!x)return;raft=x.k;toata=raft=='constitutie'&&!GRUPE.some(([,l])=>l.includes(x.a.n));$('bq').value='';fila='x';alege(id,1)};
$('braft').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;raft=k;tema=0;toata=false;$('bq').value='';inapoi();alege(cheie(k,teme()[0][1][0]))};
$('bl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.id)alege(d.id,1);else if(d.t!=null){tema=tema==d.t?-1:+d.t;lista();$('bl').querySelector(`[data-t="${d.t}"]`).focus({preventScroll:true})}else if('tot'in d){toata=!toata;tema=toata?-1:0;lista()}else if('mai'in d){cate+=20;lista()}};
$('bc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.f){fila=d.f;cit();if(fila=='x'&&$('bc').querySelector('.pg').getBoundingClientRect().top>innerHeight*.45)$('bc').scrollIntoView({block:'start',behavior:'instant'});$('bc').querySelector(`[data-f="${fila}"]`).focus({preventScroll:true})}else if(d.pas)alege(sir[sir.indexOf(ales)+ +d.pas],1);else if('inapoi'in d){inapoi();$('bl').querySelector('[aria-current]')?.focus({preventScroll:true});$('blg').scrollIntoView({behavior:'instant',block:'start'})}});
$('bq').oninput=()=>{if(!C)return;cate=12;inapoi();lista();if(sir.length&&!sir.includes(ales)&&$('bq').value.trim()){ales=sir[0];lista();cit()}else if(!$('bq').value.trim()&&ales){const x=ia1(ales);raft=x.k;toata=raft=='constitutie'&&!GRUPE.some(([,l])=>l.includes(x.a.n));alege(ales)}else if(ales)cit()};
addEventListener('articol',e=>LEGI.arata(e.detail));
Promise.all([ia('constitutie.json'),ia('coduri.json')]).then(([c,k])=>{C=c;K=k;
  C.art.forEach(a=>a.c=cautat(a)+' '+nz(TITLURI[a.n]??''));K.forEach(x=>x.art.forEach(a=>a.c=cautat(a)));
  LEGI.index=[...C.art.map(a=>({g:'Constituția',t:`Art. ${a.n}: ${TITLURI[a.n]??a.t}`,s:TITLURI[a.n]?a.t:'',e:a.s,h:'art-'+a.n})),...K.flatMap(x=>x.art.map(a=>({g:'Coduri',t:a.t,s:`${x.t}, art. ${a.n}`,e:a.s,h:`cod-${x.k}-${a.n}`})))];
  dispatchEvent(new Event('legi:gata'));alege('art-1');LEGI.arata(location.hash.slice(1))}).catch(greseala($('bl')));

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
  {const al=Object.values(abs).some(Boolean),om=v.camera=='Senat'?['senator','senatori']:['deputat','deputați'];al?RASP('absenti',a0==a1?'':'Se schimbă',a0==a1?'Nu se schimbă nimic':'rezultatul',`${a1?cine[0]:cine[1]}: ${sim.P} pentru${v.tip=='respingere'?' respingere':''}, ${sim.C} împotrivă.${a0==a1?' La fel ca în realitate.':` În realitate a fost invers, cu ${real.P} la ${real.C}.`}`):RASP('absenti',real.X,real.X==1?om[0]+' lipsă':de(real.X,om[1],'').replace(/^\d+ /,'')+' lipsă',poate(v)?'Puteau schimba rezultatul. Alege mai jos cum ar fi votat.':'Nu puteau schimba rezultatul, oricum ar fi votat.')}
  $('abs').innerHTML=`<p class="note">${eti(v)}. ${v.tip=='respingere'?'Aici „pentru” înseamnă pentru respingerea legii. ':''}${legat(v)}</p><div class="doua">${col('Ce s-a întâmplat',real,a0)}${col('Dacă veneau și votau așa',sim,a1)}</div>
<div class="ctl"><button data-t="maj">Toți votează ca partidul lor</button><button data-t="P">Toți pentru</button><button data-t="C">Toți împotrivă</button><button data-t="0">Anulează</button></div>
<div class="tab">${G.map(g=>`<div class="rand"><div><b>${esc(g.p)}</b> <span class="note in1">${de(g.n.X,'absenți','un absent')} din ${g.l}</span></div><span class="alg" role="group" aria-label="Votul absenților ${esc(g.p)}">${[['P','Pentru'],['C','Împotrivă'],['A','Abținere']].map(([k,t])=>`<button data-p="${esc(g.p)}" data-a="${k}" aria-pressed="${(abs[g.p]??'')==k}">${t}</button>`).join('')}</span></div>`).join('')}</div>
${r?'':'<p class="note">Din cifre nu se poate deduce dacă legea cerea majoritatea celor prezenți sau a tuturor membrilor. Am folosit prima variantă.</p>'}`;
  $('abs').onclick=e=>{const t=e.target.dataset;if(t.t){abs={};if(t.t!='0')for(const g of G)abs[g.p]=t.t=='maj'?g.maj:t.t}else if('a'in t)abs[t.p]=abs[t.p]==t.a?'':t.a;else return;absenti()}}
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
let cateA=8;
function altfel(){const R=calc(camA);$('acam').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==camA));window.aluneca?.($('acam'));
  const xs=R.pct.map(p=>p[0]),ys=R.pct.map(p=>p[1]),m=(a)=>[Math.min(...a),Math.max(...a)],[x0,x1]=m(xs),[y0,y1]=m(ys),zg=i=>((Math.sin(i*91.7)*1e4)%1)*9;
  const pr=[...new Set(R.A.map(a=>a.partid))];
  $('apca').innerHTML=`<svg viewBox="0 0 640 380" role="img" aria-label="Parlamentarii așezați după cât de asemănător au votat">${R.A.map((a,i)=>`<circle cx="${(24+592*(xs[i]-x0)/(x1-x0||1)+zg(i+1)).toFixed(1)}" cy="${(24+332*(ys[i]-y0)/(y1-y0||1)+zg(i+400)).toFixed(1)}" r="5" fill="${CUL[a.partid]??'#6B7280'}"><title>${esc(a.nume)}, ${esc(a.partid)}</title></circle>`).join('')}</svg><p class="leg">${pr.map(p=>`<span><i style="background:${CUL[p]??'#6B7280'}"></i>${esc(p)}</span>`).join('')}</p>`;
  $('apct').innerHTML=`<p class="fr">Doar din voturi, programul ghicește partidul la <strong>${Math.round(R.ghicit*100)}%</strong> dintre parlamentari.</p><p class="note">Dacă ar spune mereu cel mai mare partid, ar nimeri la ${Math.round(R.baza*100)}%. Neafiliații nu intră în acest calcul.</p><p class="note">Un punct e un om. Cine a votat la fel stă aproape. Pozițiile nu înseamnă stânga sau dreapta. Desenul păstrează ${Math.round(R.expl*100)}% din diferențele dintre voturi.</p>`;
  $('aper').innerHTML=R.per.slice(0,8).map(([a,b,k,n])=>`<div><div class="t"><span>${esc(a)} și ${esc(b)}</span><b>${k} din ${n}</b></div><div class="tr fara"><i class="ok" style="width:${k/n*100}%"></i></div></div>`).join('');
  $('alis').innerHTML=R.alt.slice(0,cateA).map(({m,n,d})=>`<details class="sec mic"><summary><div><b>${esc(m.nume)}</b> <span class="note in1">${esc(m.partid)}, ${esc(m.judet)}</span></div><span class="note in1">altfel la ${d.length} din ${n}</span></summary><div>${d.map(v=>`<div class="rand"><div>${esc(nume(v))}<p class="note" style="margin:0">${AV[NOM[v.id][m.id]]}, partidul ${PAV[R.linie[v.id+m.partid]]}${v.tip=='respingere'?', la respingerea legii':''}</p></div>${legat(v)}</div>`).join('')}</div></details>`).join('')||'<p>Nimeni, la voturile din perioada asta.</p>';
  $('amai').hidden=R.alt.length<=cateA;RASP('altfel',R.alt.length,camA=='Senat'?R.alt.length==1?'senator':de(R.alt.length,'senatori','').replace(/^\d+ /,''):R.alt.length==1?'deputat':de(R.alt.length,'deputați','').replace(/^\d+ /,''),`${R.alt.length==1?'A':'Au'} votat cel puțin o dată altfel decât partidul, la ${de(R.V.length,'voturi','un vot')} din decembrie.`)}
$('acam').onclick=e=>{const c=e.target.dataset.c;if(c){camA=c;cateA=8;altfel()}};$('amai').onclick=()=>{cateA+=20;altfel()};

ia('parlamentari.json').then(p=>{PA=p.parlamentari;NOM=p.nominal;const sus=()=>{if(!VOT.D)return;D=VOT.D;nevazute();listaAbs();absenti();analiza={};altfel()};sus();addEventListener('voturi:gata',sus)}).catch(()=>['nev','abs','alis'].forEach(i=>greseala($(i))()));
addEventListener('pagina',e=>{if(e.detail=='altfel')window.aluneca?.($('acam'));if(e.detail=='biblioteca'&&ales)cit()});

/* ---------- Legi trecute fără vot ---------- */
ia('legi_fara_vot.json').then(F=>{const L=F.legi,ST={'la comisii':'Se discută la Camera Deputaților','la Senat':'A ajuns la Senat','raport depus':'Așteaptă votul Camerei Deputaților','respinsa definitiv':'Respins până la urmă','la promulgare':'Așteaptă semnătura Președintelui','sesizare de neconstitutionalitate':'Contestat la CCR'},st=l=>/^Lege \d/.test(l.stadiu)?`A devenit Legea ${l.stadiu.slice(5)}`:ST[l.stadiu]??(l.stadiu=='-'?'Stadiu nespecificat':l.stadiu),lege=l=>/^Lege \d/.test(l.stadiu);
  const FI={Toate:()=>1,'Trecute așa de Senat':l=>l.camera=='Senat','Trecute așa de Camera Deputaților':l=>l.camera!='Senat','Au devenit legi':lege};let f='Toate',n=8;
  $('fd').textContent=`Preluat de pe cdep.ro la ${VOT.zi(F.actualizat)}. Lista cuprinde proiectele care au primit număr la Camera Deputaților în ${F.an}.`;
  $('ffil').innerHTML=Object.keys(FI).map(k=>`<button data-f="${k}">${k}</button>`).join('');
  const deseneaza=()=>{const q=nz($('fq').value.trim()),l=L.filter(x=>FI[f](x)&&nz(x.titlu+x.numar+x.obiect).includes(q));$('ffil').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==f));window.aluneca?.($('ffil'));
    $('fl').innerHTML=l.slice(0,n).map(x=>`<details class="sec mic"><summary><div><b>${esc(x.titlu)}</b><p class="note" style="margin:4px 0 0">${esc(x.numar)} · fără vot la ${x.camera=='Senat'?'Senat':'Camera Deputaților'}, ${VOT.zi(x.data)} · ${esc(st(x))}</p></div></summary><div><p>${esc(x.obiect||'Fișa oficială nu are o descriere.')}</p><p class="note"><a href="${bun(x.url)}">Fișa proiectului</a></p></div></details>`).join('')||'<p>Niciun proiect nu se potrivește.</p>';$('fmai').hidden=l.length<=n;{const g=l.filter(lege).length,q1=$('fq').value.trim();RASP('faravot',l.length,l.length==1?'proiect':de(l.length,'proiecte','').replace(/^\d+ /,''),q1?`Conțin „${q1}”.`:f=='Au devenit legi'?'Au trecut de o Cameră fără vot, iar cealaltă le-a votat. Acum sunt legi.':`Din cele ${de(F.total,'proiecte','')} înregistrate în ${F.an}, ${f=='Toate'?'atâtea au trecut de o Cameră':f=='Trecute așa de Senat'?'atâtea au trecut de Senat':'atâtea au trecut de Camera Deputaților'} fără vot. ${g==1?'Unul a devenit deja lege.':g+' au devenit deja legi.'}`)}};
  $('ffil').onclick=e=>{if(e.target.dataset.f){f=e.target.dataset.f;n=8;deseneaza()}};$('fq').oninput=()=>{n=8;deseneaza()};$('fmai').onclick=()=>{n+=20;deseneaza()};
  addEventListener('pagina',e=>e.detail=='faravot'&&deseneaza());deseneaza()}).catch(greseala($('fl')));

/* ---------- Înainte și după ---------- */
// Compară cuvânt cu cuvânt (cel mai lung subșir comun)
function diferente(a,b){const cheie=x=>nz(x).replace(/[^\p{L}\p{N}]/gu,''),A=a.split(/\s+/),B=b.split(/\s+/),m=A.length,n=B.length,T=[...Array(m+1)].map(()=>new Uint16Array(n+1));for(let i=m;i--;)for(let j=n;j--;)T[i][j]=cheie(A[i])==cheie(B[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const s=[],d=[];let i=0,j=0;while(i<m||j<n){if(i<m&&j<n&&cheie(A[i])==cheie(B[j])){s.push([0,A[i++]]);d.push([0,B[j++]])}else if(j>=n||(i<m&&T[i+1][j]>=T[i][j+1]))s.push([1,A[i++]]);else d.push([1,B[j++]])}
  const h=(l,t)=>{let o='',k=0;for(const[x,w]of l){if(k&&!x)o+=`</${t}>`;if(o)o+=' ';if(x&&!k)o+=`<${t}>`;o+=esc(w);k=x}return o+(k?`</${t}>`:'')};return[h(s,'del'),h(d,'ins')]}
ia('variante.json').then(L=>{let i=0;const arata=()=>{const v=L[i];$('vfil').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i));window.aluneca?.($('vfil'));
  RASP('variante','',v.titlu,v.pescurt);$('vr').innerHTML=`<p class="note">${esc(v.drum)}</p>${v.schimbari.map(s=>{const[a,b]=diferente(s.inainte||'Nu exista.',s.dupa);return`<article class="cmp"><h3>${esc(s.ce)}</h3><p>${esc(s.inseamna)}</p>${s.cine?`<p class="note">${esc(s.cine)}</p>`:''}<div class="doua"><div class="of"><h4>${esc(v.eticheta)}</h4><p>${s.inainte?a:'<span class="note in1">Nu exista.</span>'}</p></div><div class="of"><h4>Textul final al Camerei</h4><p>${s.inainte?b:`<ins>${esc(s.dupa)}</ins>`}</p></div></div></article>`}).join('')}
<p class="note">Documente: <a href="${bun(v.doc1)}">${esc(v.eticheta)}</a>, <a href="${bun(v.doc2)}">textul final</a>, <a href="${bun(v.fisa)}">fișa proiectului</a>${v.raport?`, <a href="${bun(v.raport)}">raportul comisiei</a>`:''}.</p>`};
  $('vfil').innerHTML=L.map((v,k)=>`<button data-i="${k}">${esc(v.scurt)}</button>`).join('');$('vfil').onclick=e=>{if(e.target.dataset.i){i=+e.target.dataset.i;arata()}};addEventListener('pagina',e=>e.detail=='variante'&&window.aluneca?.($('vfil')));arata()}).catch(greseala($('vr')));
}
