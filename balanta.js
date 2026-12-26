// „Poate cădea Guvernul?”: calculează șansele din voturi, declarații și acorduri (balanta.json) și din voturile oficiale.
// Regulile sunt scrise aici, la vedere. Nu folosește AI în pagină.
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const P=[['PSD',137],['AUR',91],['PNL',67],['USR',58],['Neafiliați',35],['UDMR',31],['Minorități',17],['UPR',15],['SOS RO',13]],NUME={'SOS RO':'S.O.S. România','Minorități':'Minoritățile naționale'};
const num=p=>NUME[p]??p,SEMN=117,VOT1=233,VIN=.96,GREU={vot:1,declaratie:1,acord:1.6,date:.5},JUM={vot:120,declaratie:21,acord:1e9,date:45};
const LUNI='ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie'.split(' '),zi=d=>{const[a,l,z]=d.split('-');return`${+z} ${LUNI[l-1]}${a==new Date().getFullYear()?'':' '+a}`};
const de=(n,m)=>`${n}${n%100>19||n&&n%100==0?' de':''} ${m}`,azi=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(new Date());
const limita=x=>Math.max(-1,Math.min(1,x));
let B=null,ev=new Set(),mana={},R=null;

/* ---------- 1. Semnale: ce știm despre fiecare partid ----------
   semn = semnează moțiunea, vot = votează demiterea; de la -1 (ține Guvernul) la 1 (îl vrea jos) */
function dinVoturi(){ // la moțiunile simple recente și la voturile disputate
  const V=window.VOT?.D?.voturi??[],o={};
  for(const v of V){const g=v.grupuri,ps=g.PSD;if(!ps)continue;const m=v.tip=='moțiune';if(!m&&Math.min(v.pentru,v.contra)<.1*(v.pentru+v.contra))continue;
    for(const[p,n]of Object.entries(g)){const t=n[0]+n[1]+n[2];if(p=='PSD'||t<3)continue;const a=o[p]??={s:0,g:0,n:0,m:0};
      const x=m?(n[0]-n[1])/t:-((n[0]-n[1])/t)*((ps[0]-ps[1])/Math.max(1,ps[0]+ps[1]+ps[2])),w=m?2:1;a.s+=x*w;a.g+=w;m?a.m++:a.n++}}
  return o}
function disciplina(){const V=window.VOT?.D?.voturi??[],o={};for(const v of V)for(const[p,n]of Object.entries(v.grupuri)){const t=n[0]+n[1]+n[2];if(t<4)continue;const a=o[p]??=[0,0];a[0]+=Math.max(...n);a[1]+=t}return o}
function pozitii(){const d=azi(),dv=dinVoturi(),ds=disciplina(),o={};
  for(const[p,n]of P){const S=B.semnale.filter(x=>x.p==p&&!(x.pana&&x.pana<d)&&![...ev].some(i=>{const f=B.evenimente.find(e=>e.id==i)?.fara;return f&&f[0]==p&&f[1]==x.k})),a={semn:[0,0],vot:[0,0]};
    for(const x of S){const zile=Math.max(0,(Date.parse(d)-Date.parse(x.d))/864e5),w=GREU[x.k]*2**(-zile/JUM[x.k]);for(const k of['semn','vot'])if(x[k]!=null){a[k][0]+=x[k]*w;a[k][1]+=w}}
    if(dv[p]){a.vot[0]+=dv[p].s/dv[p].g*GREU.date;a.vot[1]+=GREU.date}
    const r={n,S,dv:dv[p],disc:ds[p]?Math.min(.995,ds[p][0]/ds[p][1]):.95};
    for(const k of['semn','vot']){let s=a[k][1]?a[k][0]/a[k][1]:0;for(const i of ev){const f=B.evenimente.find(e=>e.id==i).ef[p];if(f)s+=f[k=='semn'?0:1]}
      r[k]=limita(s)}
    // Puține semnale sau semnale vechi înseamnă mai multă nesiguranță
    r.nes=.2+.5/(1+a.vot[1]);
    if(mana[p]){r.semn=r.vot=mana[p]=='jos'?1:-1;r.nes=.08}
    o[p]=r}
  return o}

/* ---------- 2. Simularea: mii de voturi imaginare ----------
   În fiecare, partidele iau o decizie apropiată de poziția lor, iar câțiva oameni lipsesc sau votează altfel */
function zar(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function simuleaza(o,N,fix={}){const r=zar(2027),g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r()),cati=(n,p)=>Math.max(0,Math.min(n,Math.round(n*p+Math.sqrt(n*p*(1-p))*g())));
  const da={},V=[],S=[];let dep=0,cad=0,tot=0;for(const[p]of P)da[p]=0;
  for(let i=0;i<N;i++){const soc=g()*.08;let v=0,s=0;
    for(const[p,n]of P){const x=o[p],e=g(),e2=g();let pv,ps;
      if(p=='Neafiliați'){pv=1/(1+Math.exp(-4*(x.vot+soc+e*x.nes*.6)));ps=1/(1+Math.exp(-4*(x.semn-.3+soc+e*x.nes*.6)))}
      else{pv=x.vot+soc+e*x.nes>.12?x.disc:1-x.disc;ps=x.semn+soc+(.8*e+.6*e2)*x.nes>.3?.98:.01}
      if(fix[p]!=null)pv=fix[p]?x.disc:1-x.disc;
      const c=cati(n,pv*VIN);v+=c;s+=cati(n,ps);da[p]+=c/n/VIN}
    V.push(v);S.push(s);const a=s>=SEMN,b=v>=VOT1;dep+=a;cad+=b;tot+=a&&b}
  V.sort((a,b)=>a-b);S.sort((a,b)=>a-b);const q=(a,k)=>a[Math.floor((a.length-1)*k)];for(const p in da)da[p]/=N;
  return{da,dep:dep/N,cad:cad/N,tot:tot/N,v:[q(V,.1),q(V,.5),q(V,.9)],s:[q(S,.1),q(S,.5),q(S,.9)]}}
function calcul(){const o=pozitii(),r=simuleaza(o,4000);r.o=o;
  r.inf=P.map(([p])=>{const a=simuleaza(o,900,{[p]:1}),b=simuleaza(o,900,{[p]:0});return[p,a.cad-b.cad,a.cad]});return r}

/* ---------- 3. Ce se vede ---------- */
const LOC=(()=>{const L=[],R=11,rs=[...Array(R)].map((_,i)=>170+i*21),sum=rs.reduce((a,b)=>a+b);let left=464;rs.forEach((r,i)=>{const n=i==R-1?left:Math.round(464*r/sum);left-=n;for(let k=0;k<n;k++){const a=Math.PI*(1-k/(n-1));L.push([a,400+r*Math.cos(a),400-r*Math.sin(a)])}});return L.sort((a,b)=>b[0]-a[0]||a[1]-b[1])})();
const NS='http://www.w3.org/2000/svg',svg=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const suta=x=>x>0&&x<.01?'sub 1':String(Math.round(x*100)),VERD=x=>x<.03?'Foarte puțin probabil':x<.15?'Puțin probabil':x<.4?'Se poate, dar greu':x<.6?'Poate fi oricum':x<.85?'Probabil că da':'Foarte probabil că da';
function sala(s=$('bz-h')){if(!s.firstChild){LOC.forEach(([,x,y],i)=>s.append(svg('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:7.8,style:'--i:'+i})));
    s.append(svg('line',{x1:400,x2:400,y1:0,y2:252,class:'pr'}));const t=svg('text',{x:400,y:-14,class:'pt'});t.textContent='233, pragul';s.append(t,svg('g',{class:'bz-et'}),svg('text',{x:400,y:372,class:'n'}),svg('text',{x:400,y:404,class:'m'}))}
  const G=[];for(const[p,n]of P){const d=R.da[p];if(p=='Neafiliați'){const j=Math.round(n*d);G.push([p,j,'jos',.9],[p,n-j,'sus',.25])}else G.push([p,n,d>.68?'jos':d<.32?'sus':'nu',d])}
  const r={jos:0,nu:1,sus:2};G.sort((a,b)=>r[a[2]]-r[b[2]]||b[3]-a[3]||b[1]-a[1]);const c=s.querySelectorAll('circle'),e=s.querySelector('.bz-et');e.replaceChildren();let i=0;
  for(const[p,n,k]of G){if(!n)continue;const m=LOC[Math.min(463,i+(n>>1))][0];if(n>=30||p=='SOS RO'&&0){const t=svg('text',{x:(400+408*Math.cos(m)).toFixed(0),y:(404-406*Math.sin(m)).toFixed(0),style:`text-anchor:${Math.cos(m)<-.2?'end':Math.cos(m)>.2?'start':'middle'}`});t.textContent=p;if(Math.abs(Math.cos(m))>.16)e.append(t)}for(let q=0;q<n;q++,i++){c[i].setAttribute('class','bz-'+k);c[i].dataset.p=p}}
  s.querySelector('.n').textContent=R.v[1];s.querySelector('.m').textContent='voturi pentru demitere';
  s.setAttribute('aria-label',`Calculul arată cam ${R.v[1]} voturi pentru demitere. Pragul este 233.`)}
const prag=(t,a,p,max,u)=>{const d=el('div','bz-g'),h=el('p'),b=el('div','bz-b'),i=el('i'),j=el('u'),k=el('s'),f=x=>Math.min(100,x/max*100)+'%';h.append(el('b','',t),el('span','',`cam ${a[1]} din ${p}`));i.style.width=f(a[1]);j.style.left=f(a[0]);j.style.width=(Math.min(max,a[2])-a[0])/max*100+'%';k.style.left=f(p);b.append(i,j,k);d.append(h,b,el('p','bz-m',a[1]>=p?`${u} ajung.`:`Lipsesc cam ${p-a[1]}.`));return d};
function motiv(){const s=R.s[1]>=SEMN,v=R.v[1]>=VOT1;
  const lip=VOT1-R.v[1],cheie=P.filter(([p,n])=>R.da[p]<.5&&p!='PSD'&&p!='Neafiliați').map(([p,n])=>[p,Math.round(n*(1-R.da[p])*VIN)]).sort((a,b)=>b[1]-a[1]);
  if(s&&Math.abs(lip)<=8)return`Ar fi foarte strâns: cam ${de(R.v[1],'voturi')}, iar pragul este 233. Câțiva oameni absenți pot schimba tot.`;
  if(v&&s)return'Sunt destule semnături ca să ceară votul și destule voturi ca Guvernul să plece.';
  if(v)return`Voturi ar fi, dar cineva trebuie să ceară votul. Pentru asta lipsesc cam ${de(SEMN-R.s[1],'semnături')}.`;
  let t=s?'Pot cere votul, dar nu îl câștigă.':'';
  const u=cheie.find(x=>x[1]>=lip);return(t+(u?` Lipsesc cam ${de(lip,'voturi')}: ar ajunge dacă trece ${num(u[0])} de partea cealaltă.`:` Lipsesc cam ${de(lip,'voturi')}, iar niciun partid singur nu are atâtea.`)).trim()}
// Ce face fiecare partid: o apăsare îl mută, încă una îl lasă iar după știri
const muta=(p,k)=>{mana[p]==k?delete mana[p]:mana[p]=k;refa()},stare=p=>{const d=R.da[p];return p=='Neafiliați'&&!mana[p]?'nu':d>.68?'jos':d<.32?'sus':'nu'};
function tabla(){const o=$('bz-p');
  if(!o.firstChild)for(const[p,n]of P){const r=el('div'),t=el('button','nu-n',num(p)),w=el('div','nu-w');t.append(el('small','',n));t.setAttribute('aria-expanded',false);t.setAttribute('aria-label',`${num(p)}, ${de(n,'voturi')}. Vezi ce a spus`);w.hidden=true;t.onclick=()=>{w.hidden=!w.hidden;t.setAttribute('aria-expanded',!w.hidden)};r.dataset.p=p;r.append(t);
      for(const[k,x]of[['sus','Îl ține'],['jos','Îl dă jos']]){const b=el('button','',x);b.dataset.k=k;b.setAttribute('aria-label',`${num(p)}: ${x.toLowerCase()}`);b.onclick=()=>muta(p,k);r.append(b)}r.append(w);o.append(r)}
  for(const r of o.children){const p=r.dataset.p,x=R.o[p],z=stare(p);
    for(const b of r.querySelectorAll('[data-k]')){b.setAttribute('aria-pressed',mana[p]==b.dataset.k);b.toggleAttribute('data-azi',!mana[p]&&z==b.dataset.k);b.title=!mana[p]&&z==b.dataset.k?'Așa reiese din știri':''}
    const l=el('ul');if(z=='nu')l.append(el('li','',p=='Neafiliați'?'Nu votează împreună: îi socotim împărțiți.':'Din știri nu reiese clar ce ar face.'));for(const q of [...x.S].sort((a,b)=>b.d<a.d?-1:1)){const i=el('li'),a=el('a','',q.s[0]);a.href=q.s[1];a.target='_blank';a.rel='noopener noreferrer';i.append(el('b','',zi(q.d)),q.x+' ',a);l.append(i)}
    if(x.dv){const s=x.dv.s/x.dv.g,i=el('li'),a=el('a','','Vezi voturile');a.href='#voturi';i.append(el('b','','Voturile recente'),`${s>.25?'Votează des altfel decât PSD.':s<-.25?'Votează des la fel ca PSD.':'Uneori votează ca PSD, alteori nu.'} `,a);l.append(i)}r.lastChild.replaceChildren(l)}}
// Sala: apeși direct pe punctele unui partid ca să îl muți
{const s=$('bz-h'),tp=$('bz-tp');let pe=null;
const care=e=>{const m=s.getScreenCTM();if(!m)return null;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());let b=null,d=420;s.querySelectorAll('circle').forEach((c,i)=>{const z=(LOC[i][1]-q.x)**2+(LOC[i][2]-q.y)**2;if(z<d){d=z;b=c.dataset.p}});return b};
const arata=(p,e)=>{if(p!==pe){pe=p;s.classList.toggle('pe',!!p);s.querySelectorAll('circle').forEach(c=>c.classList.toggle('pe',c.dataset.p==p))}tp.hidden=!p;if(!p)return;const z=stare(p),b=$('bz-hd').getBoundingClientRect(),X=e.clientX-b.left;tp.replaceChildren(el('b','',`${num(p)}, ${de(P.find(x=>x[0]==p)[1],'voturi')}`),`${mana[p]?'Ales de tine: ':''}${z=='jos'?'ar vota demiterea':z=='sus'?'ar ține Guvernul':p=='Neafiliați'?'împărțiți':'nu e clar'}. Apasă ca să îl muți.`);const st=X>b.width/2;tp.style.left=st?'':X+18+'px';tp.style.right=st?b.width-X+18+'px':'';tp.style.top=Math.max(0,e.clientY-b.top-20)+'px'};
s.onpointermove=e=>{if(e.pointerType!='touch'&&R)arata(care(e),e)};s.onpointerleave=()=>arata(null);
s.onclick=e=>{if(!R)return;const p=care(e);if(p){muta(p,mana[p]??(stare(p)=='jos'?'sus':'jos'));arata(null)}}}
function influenta(){const I=[...R.inf].filter(x=>x[0]!='PSD').sort((a,b)=>b[1]-a[1]||P.find(p=>p[0]==b[0])[1]-P.find(p=>p[0]==a[0])[1]);
  $('bz-it').textContent=I[0][1]<.02?'Acum, niciun partid nu poate schimba singur rezultatul. Trebuie să se miște cel puțin două.':`Acum, cel mai mult contează ${num(I[0][0])}. Dacă ar vota demiterea, Guvernul ar cădea în ${suta(I[0][2])} din 100 de simulări, dacă se ajunge la vot.`}
function refa(){if(!B)return;R=calcul();const x=R.tot;$('bz-v').textContent=VERD(x);$('bz-d').replaceChildren('Guvernul cade în ',el('i','',`${suta(x)} din 100`),` de simulări. ${motiv()}`);$('bz-g').replaceChildren(prag('Semnături ca să ceară votul',R.s,SEMN,200,'Semnăturile'),prag('Voturi ca să cadă',R.v,VOT1,464,'Voturile'));
  $('bz-l').textContent=`Cade în ${suta(x)} din 100`;$('bz-l2').textContent=`${R.s[1]} din ${SEMN} semnături · ${R.v[1]} din ${VOT1} voturi`;
  sala();tabla();influenta();for(const b of $('bz-ev').children)b.setAttribute('aria-pressed',ev.has(b.dataset.id));const s=ev.size||Object.keys(mana).length;$('bz-o').hidden=!s;$('bz-as').textContent=s?'Subliniat: ce ai ales tu.':'Îngroșat: ce reiese din știri. Apasă pe un nume ca să vezi de ce.'}
function evenimente(){$('bz-ev').replaceChildren(...B.evenimente.map(e=>{const b=el('button');b.dataset.id=e.id;const m=Object.entries(e.ef).map(([p,f])=>`${p} ${f[1]>0?'spre demitere':'spre Guvern'}`).join(', ');b.append(el('b','',e.t),el('span','',e.x),el('small','',m));b.onclick=()=>{ev.has(e.id)?ev.delete(e.id):ev.add(e.id);if(ev.has('intra')&&e.id=='proprie')ev.delete('intra');if(ev.has('proprie')&&e.id=='intra')ev.delete('proprie');refa()};return b}));
  const s=$('bz-es');s.replaceChildren('De unde știm: ');const v=new Map(B.evenimente.map(e=>[e.s[1],e]));[...v.values()].forEach((e,i)=>{const a=el('a','',e.s[0]);a.href=e.s[1];a.target='_blank';a.rel='noopener noreferrer';s.append(i?', ':'',a)});s.append('. Cât de tare mișcă fiecare întâmplare un partid este presupunerea noastră.')}
let di=0;function dispute(){const D=B.dispute,q=D[di],o=$('bz-c');$('bz-ct').replaceChildren(...D.map((x,i)=>{const b=el('button','',x.t);b.setAttribute('aria-pressed',i==di);b.onclick=()=>{di=i;dispute()};return b}));
  const parte=(x,c)=>{const d=el('div','bz-pa '+c);d.append(el('h3','',x[0]),el('p','',x[1]));return d},g=el('div','bz-vs'),u=el('div','bz-u'),l=el('p','bz-s'),a=el('a','',q.l[0]);g.append(parte(q.a,'bz-sus'),parte(q.b,'bz-jos'));u.append(el('h3','','Ce urmează'),el('p','',q.u));a.href='#'+q.l[1];
  l.append(a,' · Surse: ');q.s.forEach((s,i)=>{const z=el('a','',s[0]);z.href=s[1];z.target='_blank';z.rel='noopener noreferrer';l.append(i?', ':'',z)});for(const p of[...g.querySelectorAll('p'),u.lastChild])window.cuvinte?.(p);o.replaceChildren(el('h2','',q.q),g,u,l);requestAnimationFrame(()=>window.aluneca?.($('bz-ct')))}
/* Știrile de azi care au legătură cu soarta Guvernului */
const RX=/mo[tț]iun|cenzur|asum[ăa]r|angaj\S* r[ăa]spunder|coali[tț]i|la guvernare|guvern\w* minoritar|demi(?:s|t)\S* guvern|buget\S* pe 2027|semn[ăa]turi/i;
function stiri(){const L=(window.STIRI??[]).filter(a=>a.art.some(x=>RX.test(x.t))).slice(0,4),o=$('bz-st');$('bz-sb').hidden=!L.length;o.replaceChildren(...L.map(a=>{const i=el('li'),b=el('button','',a.t);b.onclick=()=>STIRE(a);i.append(b,el('span','',STIRE.cand(a)));return i}))}
const file=k=>{for(const d of document.querySelectorAll('#acum [data-f3]'))if(d.dataset.f3==k)d.open=true};
for(const d of document.querySelectorAll('#acum [data-f3]'))d.addEventListener('toggle',()=>window.aluneca?.($('bz-ct')));$('bz-o').onclick=()=>{ev.clear();mana={};refa()};
addEventListener('hashchange',()=>{if(location.hash=='#simulator'){file('dupa');$('simulator').scrollIntoView()}});if(location.hash=='#simulator')file('dupa');

fetch('balanta.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(b=>{B=b;const t=b.termen,m=$('bz-te');m.textContent=t?azi()<=t.d?t.x:'Termenul pentru moțiunea pe buget a trecut. Calculul arată ce s-ar întâmpla la o moțiune nouă.':'';
  $('bz-la').textContent=`Poziții actualizate pe ${zi(b.la)}.`;evenimente();refa();dispute();stiri()}).catch(()=>{$('bz-v').textContent='Datele nu s-au putut încărca';$('bz-d').textContent='Reîncarcă pagina.'});
addEventListener('voturi:gata',refa);addEventListener('stiri:gata',stiri);
// Cum stau lucrurile azi, fără scenariul încercat pe pagină
window.BALANTA={pe_scurt(){const a=ev,b=mana,r=R;if(ev.size||Object.keys(mana).length){ev=new Set();mana={};R=calcul()}const s=svg('svg',{viewBox:'0 -40 800 440','aria-hidden':'true'});sala(s);const o={sala:s,voturi:R.v[1],prag:VOT1,suta:suta(R.tot)};ev=a;mana=b;R=r;return o},calcul:()=>calcul(),get R(){return R},pune(e,m){ev=new Set(e);mana=m??{};refa();return R}};
}
