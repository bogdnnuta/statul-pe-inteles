// Săptămâna în 2 minute, Urmărește, A promis / a votat.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const V=()=>window.VOT?.D?.voturi||[],nz=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tit=v=>window.VOT.ex(v)?.[0]||v.titlu.replace(/^[-\s]+/,'').replace(/^./,c=>c.toUpperCase()),exp=v=>window.VOT.ex(v)?.[1]||'';
const cam=v=>v.camera=='Senat'?'Senat':'Camera Deputaților',ZL=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const zi=s=>{const[,l,z]=s.split('-');return+z+' '+ZL[l-1]},nr=(n,u,m)=>n==1?u:`${n}${n%100>19||n&&n%100==0?' de':''} ${m}`;
const bara=n=>`<div class="vb">${n.map(x=>`<i style="flex:${+x} 0 0"></i>`).join('')}</div>`;
const respinge=v=>v.tip=='respingere';
const stadiu=v=>/respingere definitiva/i.test(v.stadiu)?'S-a oprit aici':/promulgare/i.test(v.stadiu)?'Așteaptă semnătura Președintelui':/Secretarul general/i.test(v.stadiu)?'Poate fi contestată la CCR':v.tip=='moțiune'?'Moțiune votată':v.camera=='Senat'?(v.rezultat=='Adoptat'?'Merge la Camera Deputaților':'Senatul a spus nu, decide Camera'):v.rezultat=='Adoptat'?'A trecut de Cameră':v.rezultat=='Respins'?'Nu a trecut':'Vot înregistrat';
const deschide=id=>{const v=V().find(x=>x.id==id);if(v)window.VOT.deschide(v)};
addEventListener('click',e=>{const b=e.target.closest?.('[data-vot]');if(b){e.preventDefault();deschide(b.dataset.vot)}});

/* ---------- Săptămâna în 2 minute ---------- */
let sapt=null,pas=0;
const luni=s=>{const d=new Date(s+'T00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)},plus=(s,n)=>{const d=new Date(s+'T00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const interval=s=>{const f=plus(s,6);return s.slice(5,7)==f.slice(5,7)?`${+s.slice(8)}–${zi(f)}`:`${zi(s)} – ${zi(f)}`};
const rand=v=>`<li><button data-vot="${esc(v.id)}"><b>${esc(tit(v))}</b><span>${esc(exp(v)||'Fără explicație simplă încă.')}</span><em>${cam(v)} · ${stadiu(v)}</em></button></li>`;
const pe=(l,n)=>l.slice().sort((a,b)=>!!window.PROFIL?.ET[b.numar]-!!window.PROFIL?.ET[a.numar]||(b.camera!='Senat')-(a.camera!='Senat')).slice(0,n);
function cartonase(s){const f=plus(s,6),l=V().filter(v=>v.data>=s&&v.data<=f),da=l.filter(v=>v.rezultat=='Adoptat'),nu=l.filter(v=>v.rezultat=='Respins'),alt=l.length-da.length-nu.length,r=[];
  
  if(da.length)r.push(['Ce a trecut',`<ul class="sp-l">${pe(da,3).map(rand).join('')}</ul><p>Un vot nu înseamnă că legea se aplică deja.</p>`]);
  if(nu.length)r.push(['Ce a picat',`<ul class="sp-l">${pe(nu,3).map(rand).join('')}</ul>`]);
  const d=l.filter(v=>v.pentru+v.contra>20).sort((a,b)=>Math.min(b.pentru,b.contra)/(b.pentru+b.contra)-Math.min(a.pentru,a.contra)/(a.pentru+a.contra))[0];
  if(d&&d.contra&&d.pentru)r.push(['Cel mai disputat',`<h2>${esc(tit(d))}</h2><p>${esc(exp(d))}</p><div class="sp-d"><span><b>${d.pentru}</b> ${respinge(d)?'contra legii':'pentru'}</span><span><b>${d.contra}</b> ${respinge(d)?'pentru lege':'împotrivă'}</span></div>${bara([d.pentru,d.contra,d.abtineri])}<p>${nr(d.abtineri,'O abținere','abțineri')}. ${cam(d)}, ${zi(d.data)}.</p><div class="ctl"><button data-vot="${esc(d.id)}">Vezi cum a votat fiecare partid</button></div>`]);
  const as=da.filter(v=>/promulgare/i.test(v.stadiu)),cc=da.filter(v=>/Secretarul general/i.test(v.stadiu)),se=da.filter(v=>v.camera=='Senat'),azi=new Date().toISOString().slice(0,10),bug=s=='2026-12-21'&&azi<='2026-12-23';
  r.push(['Ce urmează',`<ul class="sp-u">${bug?`<li><b>23 decembrie, ora 10:00</b><span>Guvernul este programat să vină în Parlament cu bugetul pe 2027. Dacă o moțiune trece cu 233 de voturi, Guvernul pleacă. <a href="#acum">Vezi disputa pe înțeles</a></span></li>`:''}${as.length?`<li><b>${nr(as.length,'O lege','legi')} la Președinte</b><span>Le poate semna, trimite înapoi sau contesta la CCR.</span></li>`:''}${cc.length?`<li><b>${nr(cc.length,'O lege','legi')} în termen de contestare</b><span>Parlamentarii pot cere verificarea la CCR, apoi merg la Președinte.</span></li>`:''}${se.length?`<li><b>${nr(se.length,'O propunere trecută','propuneri trecute')} de Senat</b><span>La cele mai multe, Camera Deputaților are ultimul cuvânt.</span></li>`:''}</ul>${as.length||cc.length||se.length||bug?'':'<p>Nu avem un pas următor pentru voturile din această săptămână.</p>'}`]);
  return{l,da,nu,d,r,alt}}
function text(s){const c=cartonase(s);return[`Săptămâna ${interval(s)} în Parlament, pe scurt`,'',`${nr(c.l.length,'Un vot','voturi')}: ${c.da.length} au trecut, ${c.nu.length} au picat.`,...(c.da.length?['','Au trecut la vot:',...pe(c.da,3).map(v=>'- '+tit(v)+' ('+cam(v)+')')]:[]),...(c.nu.length?['','Au picat:',...pe(c.nu,3).map(v=>'- '+tit(v)+' ('+cam(v)+')')]:[]),...(c.d?.contra?['',`Cel mai disputat: ${tit(c.d)} (${c.d.pentru} ${respinge(c.d)?'contra legii':'pentru'}, ${c.d.contra} ${respinge(c.d)?'pentru lege':'împotrivă'}).`]:[]),'','Un vot nu înseamnă că legea se aplică deja.','Date: cdep.ro și senat.ro. Rezumat: Statul, pe înțeles.'].join('\n')}
function saptamana(){if(!V().length||!$('sp'))return;const S=[...new Set(V().map(v=>luni(v.data)))].sort().reverse();if(!S.includes(sapt)){sapt=S[0];pas=0}
  $('spf').innerHTML=S.slice(0,6).map(s=>`<button data-s="${s}" aria-pressed="${s==sapt}">${interval(s)}</button>`).join('');window.aluneca?.($('spf'));
  const{r,l,da,nu,alt}=cartonase(sapt),z=V().map(v=>v.data).sort().at(-1);pas=Math.min(pas,r.length-1);
  const ca=l.filter(v=>v.camera!='Senat').length;RASP('saptamana',l.length,nr(l.length,'vot','voturi').replace(/^\d+ /,'')+' în Parlament',`${da.length==1?'Unul a trecut':da.length+' au trecut'}, ${nu.length==1?'unul a picat':nu.length+' au picat'}${alt?`, iar ${alt==1?'unul e altfel':alt+' sunt moțiuni și alte voturi'}`:''}. ${ca} la Camera Deputaților, ${l.length-ca} la Senat.`);
  $('spb').innerHTML=r.map((x,i)=>`<button data-p="${i}" class="${i<=pas?'da':''}"${i==pas?' aria-current="step"':''}><i></i><span>${x[0]}</span></button>`).join('');
  $('spc').innerHTML=`<div class="sp-c">${r[pas][1]}</div>`;$('spi').disabled=!pas;$('spn').textContent=pas==r.length-1?'De la capăt':'Mai departe';
  $('spz').textContent=plus(sapt,6)>z?`Săptămâna nu e completă: avem voturile până pe ${zi(z)}.`:'';$('spt').value=text(sapt);$('sps').textContent=''}
const mergi=n=>{pas=n;saptamana()};
$('spf').onclick=e=>{const b=e.target.closest('[data-s]');if(b){sapt=b.dataset.s;mergi(0)}};
$('spb').onclick=e=>{const b=e.target.closest('[data-p]');if(b){const n=+b.dataset.p;mergi(n);$('spb').children[n].focus()}};
$('spi').onclick=()=>mergi(Math.max(0,pas-1));$('spn').onclick=()=>mergi($('spn').textContent=='De la capăt'?0:pas+1);
$('sp').addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const n=$('spb').children.length;if(e.key=='ArrowRight'&&pas<n-1)mergi(pas+1);if(e.key=='ArrowLeft'&&pas)mergi(pas-1)});
$('spk').onclick=async()=>{const a=$('spt');let ok=false;try{await navigator.clipboard.writeText(a.value);ok=true}catch{$('spd').open=true;a.focus();a.select();try{ok=document.execCommand('copy')}catch{}}$('sps').textContent=ok?'Rezumatul a fost copiat. Îl poți lipi într-un mesaj.':'Textul e selectat. Copiază-l cu Ctrl C.'};

/* ---------- Urmărește ---------- */
// Lista stă doar în browserul omului: [{k:'lege'|'om'|'tema', id, n, vazut:[...]}]
const CH='urmaresc1';let U=[],P=null,salvat=true;try{const x=JSON.parse(localStorage.getItem(CH)||'[]');if(Array.isArray(x))U=x.filter(i=>i&&['lege','om','tema'].includes(i.k)&&typeof i.id=='string'&&Array.isArray(i.vazut))}catch{salvat=false}
const scrie=x=>{try{localStorage.setItem(CH,JSON.stringify(U));salvat=true}catch{salvat=false}if(!x)window.CONT?.dinUrmarite(U)};
const cheie=(k,id)=>k+'|'+id,are=c=>U.some(i=>cheie(i.k,i.id)==c);
window.URMB=(k,id)=>`<button class="ur" data-ur="${esc(cheie(k,id))}" aria-pressed="${are(cheie(k,id))}">${are(cheie(k,id))?'Urmărești':'Urmărește'}</button>`;
const oameni=()=>P?.parlamentari||[],VT={P:'a votat pentru',C:'a votat împotrivă',A:'s-a abținut',N:'a fost prezent, dar nu a votat'};
const potriv=(t,s)=>{const q=nz(t).split(/\s+/).filter(x=>x.length>2);return q.length&&q.every(x=>(' '+nz(s).replace(/[^a-z0-9]+/g,' ')).includes(' '+x))};
// Tot ce știm acum despre un lucru urmărit: [cheie unică, dată, text, legătură]
function fapte(i){
  if(i.k=='lege')return V().filter(v=>v.numar==i.id).map(v=>[v.id+'#'+v.stadiu,v.data,`${cam(v)}: ${v.pentru} ${respinge(v)?'contra legii':'pentru'}, ${v.contra} ${respinge(v)?'pentru lege':'împotrivă'}. ${stadiu(v)}.`,v]);
  if(i.k=='om')return P?V().filter(v=>P.nominal[v.id]?.[i.id]).map(v=>[v.id,v.data,`${tit(v)}: ${VT[P.nominal[v.id][i.id]]||'vot înregistrat'}${respinge(v)?' (se vota respingerea)':''}`,v]):[];
  const p=window.PROFIL,pr=p&&Object.keys(p.PR).find(k=>p.PR[k]==i.id);
  return[...V().filter(v=>pr?(' '+(p.ET[v.numar]||'')+' ').includes(' '+pr+' '):potriv(i.id,tit(v)+' '+exp(v)+' '+v.titlu+' '+v.obiect)).map(v=>[v.id,v.data,`Vot: ${tit(v)}. ${stadiu(v)}.`,v]),...(pr?[]:(window.STIRI||[]).filter(s=>s.art?.some(a=>potriv(i.id,a.t))).map(s=>{const a=s.art.find(a=>potriv(i.id,a.t));return[a.u,String(a.d||'').slice(0,10),'Știre: '+a.t,a.u]}))]}
const numeU=i=>i.k=='lege'?(V().find(v=>v.numar==i.id)&&tit(V().find(v=>v.numar==i.id)))||i.n||i.id:i.k=='om'?oameni().find(o=>o.id==i.id)?.nume||i.n||i.id:i.id;
let NOU=new Map(); // noutățile rămân pe ecran până pleci din pagină
function comuta(c){const k=c.slice(0,c.indexOf('|')),id=c.slice(k.length+1);if(are(c)){U=U.filter(i=>cheie(i.k,i.id)!=c);NOU.delete(c)}else{const i={k,id,n:'',vazut:[]};i.n=numeU(i);i.vazut=fapte(i).map(f=>f[0]);U.unshift(i)}scrie();sincron();urmarite()}
// Pentru cont: lista venită din cont o înlocuiește pe cea de aici
window.URM={lista:()=>U,inlocuieste(l){U=l;for(const i of U)i.n||=numeU(i);NOU=new Map();scrie(1);sincron();urmarite()},
  adauga(l){for(const[k,id]of l)if(!are(cheie(k,id))){const i={k,id,n:'',vazut:[]};i.n=numeU(i);i.vazut=fapte(i).map(f=>f[0]);U.push(i)}scrie();sincron();urmarite()},
  vazut(k){let s=0;for(const i of U)if(i.k==k){const v=new Set(i.vazut),f=fapte(i).filter(f=>!v.has(f[0]));if(f.length){i.vazut=[...i.vazut,...f.map(x=>x[0])].slice(-600);s=1}}if(s)scrie()}};
function sincron(){document.querySelectorAll('[data-ur]').forEach(b=>{const a=are(b.dataset.ur);b.setAttribute('aria-pressed',a);b.textContent=b.dataset.un?(a?'Nu mai urmări':'Urmărește'):a?'Urmărești':'Urmărește'})}
addEventListener('click',e=>{const b=e.target.closest?.('[data-ur]');if(b)comuta(b.dataset.ur)});
function noi(){let n=0;for(const i of U){const v=new Set(i.vazut),c=cheie(i.k,i.id),x=NOU.get(c)||new Set();for(const f of fapte(i))if(!v.has(f[0]))x.add(f[0]);NOU.set(c,x);n+=x.size}return n}
function vede(){if(STAT.pagina!='urmarite'||!U.length)return;let s=false;for(const i of U){const v=new Set(i.vazut),f=fapte(i).filter(f=>!v.has(f[0]));if(f.length){i.vazut.push(...f.map(x=>x[0]));if(i.vazut.length>600)i.vazut=i.vazut.slice(-600);s=true}}if(s)scrie()}
function urmarite(){if(!$('uo')||!V().length)return;const n=noi();
  U.length?n?RASP('urmarite',n,nr(n,'noutate','noutăți').replace(/^\d+ /,''),`Urmărești ${nr(U.length,'un singur lucru','lucruri')}. Ce e nou apare primul.`):RASP('urmarite','','Nimic nou',`Urmărești ${nr(U.length,'un singur lucru','lucruri')}. De la ultima vizită nu s-a schimbat nimic.`):RASP('urmarite','','Lista e goală','Caută o lege sau un parlamentar, ori pornește de la un subiect gata făcut.');
  $('uo').innerHTML=U.length?U.map(i=>{const c=cheie(i.k,i.id),x=NOU.get(c)||new Set(),f=fapte(i).sort((a,b)=>x.has(b[0])-x.has(a[0])||b[1].localeCompare(a[1])),o=i.k=='om'&&oameni().find(o=>o.id==i.id);
    return`<article class="uc${x.size?' nou':''}"><header><div><p class="note">${{lege:'Lege, '+esc(i.id),om:o?`${esc(o.partid)}, ${esc(o.judet)}`:'Parlamentar',tema:'Subiect'}[i.k]}</p><h3>${esc(numeU(i))}</h3></div><button class="ur" data-un="1" data-ur="${esc(c)}">Nu mai urmări</button></header><p class="un">${x.size?nr(x.size,'O noutate','noutăți'):'Nimic nou'}</p>${f.length?`<ul>${f.slice(0,Math.max(3,Math.min(x.size,6))).map(q=>`<li${x.has(q[0])?' class="nou"':''}><time>${q[1]?zi(q[1]):''}</time>${typeof q[3]=='string'?(/^https:\/\//.test(q[3])?`<a href="${esc(q[3])}" target="_blank" rel="noopener noreferrer">${esc(q[2])}</a>`:esc(q[2])):`<a href="#voturi" data-vot="${esc(q[3].id)}">${esc(q[2])}</a>`}</li>`).join('')}</ul>`:'<p class="note">Încă nu avem nimic despre asta. Apare aici când se schimbă ceva.</p>'}</article>`}).join(''):'';
  $('us').textContent=salvat?'':'Browserul nu permite salvarea. Lista se pierde când închizi pagina.';sincron();vede()}
function cauta(){const q=$('uq').value.trim(),z=nz(q);if(z.length<2){$('ur').innerHTML='';return}
  const l=[...new Map(V().map(v=>[v.numar,v])).values()].filter(v=>nz(v.numar+' '+tit(v)+' '+v.titlu).includes(z)).slice(0,5),o=oameni().filter(o=>nz(o.nume+' '+o.judet).includes(z)).slice(0,5);
  $('ur').innerHTML=[...l.map(v=>[tit(v),'Lege, '+v.numar,'lege',v.numar]),...o.map(o=>[o.nume,`${o.partid}, ${o.judet}`,'om',o.id]),[`Subiectul „${q}”`,'Voturi și știri care conțin cuvintele','tema',q]].map(r=>`<li><div><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>${URMB(r[2],r[3])}</li>`).join('')}
$('uq').oninput=cauta;
function teme(){const p=window.PROFIL?.PR;if(p)$('ut').innerHTML=Object.entries(p).filter(([k])=>k!='toti').map(([,t])=>`<li><span>${esc(t)}</span>${URMB('tema',t)}</li>`).join('')}
addEventListener('hashchange',()=>setTimeout(()=>{if(STAT.pagina!='urmarite')NOU=new Map();urmarite()},50));

/* ---------- A promis, a votat ---------- */
let R=null,pf='Toate',OK={},eu=false,db=null;
const VERD={da:'A votat în sensul promisiunii',nu:'A votat în sens opus',ab:'S-a abținut',im:'Vot împărțit',fara:'Niciun vot în datele noastre',lipsa:'Votul nu e în date'};
function verdict(x,numar){const v=V().filter(v=>v.numar==numar&&v.grupuri[x.p]).sort((a,b)=>b.data.localeCompare(a.data))[0];if(!v)return['lipsa'];let[a,b,c]=v.grupuri[x.p].map(Number);if(respinge(v))[a,b]=[b,a];const t=a+b+c;return[!t?'lipsa':a>t/2?'da':b>t/2?'nu':c>t/2?'ab':'im',v,[a,b,c]]}
function promisiuni(){if(!R||!V().length)return;$('prf').innerHTML=['Toate',...R.partide].map(p=>`<button data-p="${p}" aria-pressed="${p==pf}">${p=='SOS RO'?'S.O.S. România':p}</button>`).join('');window.aluneca?.($('prf'));
  const l=R.lista.filter(x=>pf=='Toate'||x.p==pf),cu=l.filter(x=>x.v.length),fara=l.filter(x=>!x.v.length);
  const sursa=x=>{const s=R.surse[x.s];return`<a href="${esc(s[1]+(x.pag?'#page='+x.pag:''))}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>${x.pag?`, pagina ${x.pag} din PDF`:''}`};
  const stare=x=>OK[x.id]?'<span class="pok">Verificată de un om</span>':'<span>Neverificată de un om</span>',but=x=>eu?`<button data-ok="${x.id}">${OK[x.id]?'Retrage verificarea':'Marchează ca verificată'}</button>`:'';
  const vd=cu.map(x=>x.v.map(n=>verdict(x,n)[0])).flat(),cd=k=>vd.filter(x=>x==k).length;RASP('promisiuni',cu.length,nr(cu.length,'promisiune ajunsă la vot','promisiuni ajunse la vot').replace(/^\d+ /,''),cu.length?`${pf=='Toate'?'La':`${pf=='SOS RO'?'S.O.S. România':pf}: la`} ${vd.length==1&&cd('da')?'singurul vot, partidul a votat în sensul promisiunii':[[cd('da'),`din ${nr(vd.length,'un vot','voturi')}, partidul a votat în sensul promisiunii`],[cd('nu'),'în sens opus'],[cd('ab')+cd('im'),'s-a abținut sau s-a împărțit']].filter((x,i)=>x[0]||!i).map((x,i)=>(i?'la ':'')+x[0]+' '+x[1]).join(', ')}.${cd('lipsa')?` La ${cd('lipsa')} nu avem votul.`:''}`:'Nu am găsit încă un vot legat de promisiunile lui.');
  $('prm').hidden=!$('pro').classList.contains('scurt')||cu.length<6;
  $('pro').innerHTML=(cu.length?cu.map(x=>`<article class="pr"><div class="pr-a"><p class="note">${x.p=='SOS RO'?'S.O.S. România':x.p} a promis în 2024</p><h3>${esc(x.t)}</h3><p class="note">Sursa: ${sursa(x)}</p></div><div class="pr-b">${x.v.map(n=>{const[k,v,g]=verdict(x,n);return`<div class="pv ${k}"><p class="pvd">${VERD[k]}</p>${v?`<p><a href="#voturi" data-vot="${esc(v.id)}">${esc(tit(v))}</a></p>${bara(g)}<p class="note">${g[0]} pentru lege, ${g[1]} împotriva ei, ${g[2]} abțineri. ${cam(v)}, ${zi(v.data)}.${respinge(v)?' La vot s-a cerut respingerea legii, așa că am întors cifrele.':''}</p>`:''}</div>`}).join('')}<p class="pde"><b>${x.leg=='direct'?'Legătură directă':'Legătură parțială'}.</b> ${esc(x.de)}</p><p class="note pst">${stare(x)}${but(x)}</p></div></article>`).join(''):`<p>Nu am găsit încă un vot care să se lege de promisiunile ${pf=='SOS RO'?'S.O.S. România':pf}.</p>`)+(fara.length?`<h2>Promisiuni fără vot în datele noastre</h2><p class="lead">Avem voturile din 7 decembrie 2026 încoace. Unele teme au putut fi votate mai devreme.</p><ul class="pf">${fara.map(x=>`<li><b>${x.p=='SOS RO'?'S.O.S. România':x.p}</b><div><p>${esc(x.t)}</p><p class="note pst"><span>Sursa: ${sursa(x)}</span>${stare(x)}${but(x)}</p></div></li>`).join('')}</ul>`:'')}
$('prf').onclick=e=>{const b=e.target.closest('[data-p]');if(b){pf=b.dataset.p;$('pro').classList.add('scurt');promisiuni()}};$('pro').classList.add('scurt');$('prm').onclick=()=>{$('pro').classList.remove('scurt');$('prm').hidden=true};
$('pro').addEventListener('click',async e=>{const b=e.target.closest('[data-ok]');if(!b||!db)return;b.disabled=true;const d=db.doc('promisiuni/'+b.dataset.ok);try{OK[b.dataset.ok]?await d.delete():await d.set({la:new Date().toISOString()});$('prs').textContent=''}catch{$('prs').textContent='Nu s-a putut salva. Încearcă din nou.';b.disabled=false}});
const ia=f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()});
ia('promisiuni.json').then(d=>{R=d;promisiuni()}).catch(()=>{$('pro').innerHTML='<p>Promisiunile nu s-au putut încărca. Reîncarcă pagina.</p>'});
ia('parlamentari.json').then(d=>{P=d;urmarite()}).catch(()=>{});
const tot=()=>{saptamana();teme();urmarite();promisiuni()};
addEventListener('voturi:gata',tot);addEventListener('load',teme);addEventListener('stiri:gata',urmarite);
(async()=>{const C=window.claude;db=await C?.use?.('db')??null;if(!db)return;db.collection('promisiuni').limit(200).onSnapshot(s=>{OK=Object.fromEntries(s.docs.map(d=>[d.id,1]));promisiuni()},()=>{});const u=await C.use('user');eu=(await u?.isOwner())??false;promisiuni()})();
}
