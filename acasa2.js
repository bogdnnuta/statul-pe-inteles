// Prima pagină: „Azi în stat”, „Aceeași știre, văzută diferit” și harta județelor.
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const {ia,nr,mare,deLa,LUNI}=CIF,lin=matchMedia('(prefers-reduced-motion: reduce)');
const cand=(o,f)=>new IntersectionObserver((e,z)=>{if(e.some(x=>x.isIntersecting)){z.disconnect();f()}},{rootMargin:'400px'}).observe(o);
const dt=d=>new Date(d+'T12:00'),azi=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(new Date()),zile=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
// Ora României, oriunde ar fi cititorul
const moment=(d,h)=>{const[o,m]=h.split(':').map(Number);for(const f of[2,3]){const t=new Date(`${d}T${String(o).padStart(2,'0')}:${String(m).padStart(2,'0')}:00+0${f}:00`);if(+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bucharest',hour:'2-digit',hourCycle:'h23'}).format(t)==o)return t}return new Date(`${d}T${h}:00+02:00`)};

/* ---------- Azi în stat: patru lucruri care se schimbă de la o zi la alta ---------- */
const sz=$('stz'),da=(k,v,t,u)=>{const a=$('stz-'+k);if(v==null){a.hidden=true;return}a.querySelector('b').textContent=v;if(t!=null)a.querySelector('span').textContent=t;if(u)a.href=u;a.hidden=false};
const numara=()=>{const n=[...sz.querySelectorAll('.stz-l>a')].filter(a=>!a.hidden).length;sz.hidden=!n;sz.style.setProperty('--n',n)};
ia('calendar.json').then(K=>{const S=(K.senat??[]).filter(x=>/plen/i.test(x.ce)).map(x=>({d:x.data,h:x.ora.match(/\d+:\d\d/)?.[0]})).filter(x=>x.h).map(x=>({...x,t:moment(x.d,x.h)})).sort((a,b)=>a.t-b.t),C=[...(K.plen?.zile??[])].sort();
  const pas=()=>{const a=azi(),s=S.find(x=>x.d>=a),c=C.find(d=>d>=a);
    if(s&&(!c||s.d<=c)){const m=Math.ceil((s.t-Date.now())/6e4);if(m<=0)da('p','A început',`ședința Senatului, la ${s.h}`);else{const z=Math.floor(m/1440),h=Math.floor(m/60)%24;da('p',z?`${z==1?'o zi':deLa(z,'zile')} și ${h} h`:h?`${h} h și ${m%60} min`:`${m} min`,'până la ședința Senatului')}}
    else if(c){const n=zile(a,c);da('p',n==0?'Azi':n==1?'Mâine':`${deLa(n,'zile')}`,n>1?'până se întâlnesc deputații în plen':'se întâlnesc deputații în plen')}
    else da('p',null);numara()};
  pas();setInterval(()=>{if(!document.hidden)pas()},2e4)}).catch(()=>{da('p',null);numara()});
Promise.all([ia('legi_drum.json'),ia('explicatii.json')]).then(([D,E])=>{const L=D.legi,jos=s=>s[0].toLowerCase()+s.slice(1),t=l=>E[l.nr]?.[0]??`Legea ${l.nr}`,a=azi();
  const P=L.filter(l=>l.st!='oprita'&&l.cine=='Președintele').map(l=>({l,n:20-zile(l.p.filter(x=>x[1]=='p').at(-1)?.[0]??l.d,a)})).filter(x=>x.n>=0).sort((x,y)=>x.n-y.n),k=L.filter(l=>l.st!='oprita'&&l.cine=='Parlamentarii').length;
  if(P.length){const{l,n}=P[0];da('l',n==0?'Ultima zi':n==1?'O zi':deLa(n,'zile'),`are Președintele să decidă: „${t(l)}”`)}
  else if(k)da('l',nr(k),k==1?'lege votată poate fi încă atacată la Curte':'legi votate pot fi încă atacate la Curte');else da('l',null);
  const g=L.filter(l=>l.st=='gata').sort((x,y)=>y.d.localeCompare(x.d))[0],m=g?.p.at(-1)?.[2].match(/Legea \d+\/\d+/)?.[0];
  if(m)da('n',m,`ultima lege apărută: „${t(g)}”`);else da('n',null);numara()}).catch(()=>{da('l',null);da('n',null);numara()});
ia('buget.json').then(d=>{const v=d.b.m_TE[2025]*1e6/31536e3,b=$('stz-b').querySelector('b');let vede=1,ultim=0,c=0;
  const scrie=()=>{b.textContent=nr(Math.floor(v*(Date.now()-new Date().setHours(0,0,0,0))/1e3))+' lei'},pas=t=>{c=0;if(!vede||document.hidden)return;if(t-ultim>(lin.matches?2000:90)){ultim=t;scrie()}c=requestAnimationFrame(pas)},du=()=>{if(vede&&!document.hidden&&!c)c=requestAnimationFrame(pas)};
  scrie();$('stz-b').hidden=false;numara();new IntersectionObserver(e=>{vede=e.at(-1).isIntersecting;du()}).observe($('stz-b'));document.addEventListener('visibilitychange',du)}).catch(()=>{da('b',null);numara()});
{const d=dt(azi());$('stz-z').textContent=`${['Duminică','Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă'][d.getDay()]}, ${d.getDate()} ${LUNI[d.getMonth()]}`}

/* ---------- Aceeași știre, văzută diferit ----------
   Întâi un subiect din România cu articole și la stânga, și la dreapta, după algoritmul nostru. Dacă nu e niciunul, un subiect din lume, după nota publicației. */
const tr=$('trei');let cat=0;
function compara(){const S=window.STIRE;if(!S?.nota)return;const X=[...(window.STIRI??[]),...(window.LUME??[])].map(a=>{const p={S:[],C:[],D:[],N:[]};for(const x of a.art)(p[S.nota(x)??'N']).push(x);
    for(const k of'SCD'){const v=new Set();p[k]=p[k].filter(x=>!v.has(x.s)&&v.add(x.s))}
    const c=['S','C','D'].filter(k=>p[k].length).length,ex=p.S.length&&p.D.length;return{a,p,n:(!p.S.length&&!p.D.length)||c<2?0:(ex?100:0)+(a.lume?0:c*20+10)+c*10+['S','C','D'].reduce((s,k)=>s+Math.min(2,p[k].length),0)}}).filter(x=>x.n).sort((x,y)=>y.n-x.n).slice(0,4);
  tr.hidden=!X.length;if(!X.length)return;if(cat>=X.length)cat=0;
  const NUME={S:['Stânga','de stânga'],C:['Centru','de centru'],D:['Dreapta','de dreapta']};
  $('trei-n').replaceChildren(...X.map((x,i)=>{const b=el('button','',String(i+1));b.type='button';b.setAttribute('aria-label',`Subiectul ${i+1}: ${x.a.t}`);b.setAttribute('aria-pressed',i==cat);b.onclick=()=>{cat=i;compara()};return b}));$('trei-n').hidden=X.length<2;
  const{a,p}=X[cat],t=el('button','',a.t);t.type='button';t.setAttribute('aria-haspopup','dialog');t.onclick=()=>S(a);$('trei-t').replaceChildren(t);
  $('trei-c').replaceChildren(...['S','C','D'].map(k=>{const c=el('div','trei-'+k),h=el('h4','',NUME[k][0]),n=p[k].length;c.append(h);
    if(!n)c.append(el('p','trei-g',a.lume?`Nicio publicație ${NUME[k][1]} dintre cele urmărite nu scrie despre asta.`:k=='C'?'Niciun articol citit nu e la centru.':`Niciun articol citit nu înclină clar spre ${NUME[k][0].toLowerCase()}.`));
    for(const x of p[k].slice(0,2)){const l=el('a','',x.t);l.href=/^https:\/\//.test(x.u)?x.u:'#stiri';l.target='_blank';l.rel='noopener noreferrer';l.append(el('small','',x.s+(x.o?', tradus automat':'')));c.append(l)}
    if(n>2)c.append(el('p','trei-g',n==3?'Încă o publicație':`Încă ${n-2} publicații`));return c}));
  const q=$('trei-s'),f=new Set(p.N.map(x=>x.s)).size;q.replaceChildren(a.lume?'Știre din lume: împărțirea ține de nota publicației, dată de Ground News sau Media Bias/Fact Check. ':'Împărțire făcută de algoritmul nostru, care a citit articolele. E experimental. ',f?`${f==1?'O publicație nu are notă clară':`${deLa(f,'publicații')} nu au notă clară`}. `:'');const l=el('a','','Cum hotărâm');l.href='#algoritm';q.append(l)}
addEventListener('stiri:gata',compara);compara();

/* ---------- Harta județelor ---------- */
const jd=$('jdh'),NS='http://www.w3.org/2000/svg',svg=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const CUL={PSD:'#C8102E',AUR:'#D4AF37',PNL:'#0057B7',USR:'#00A8E8','Neafiliați':'#9CA3AF',UDMR:'#008000','Minorități naționale':'#6B7280',UPR:'#8B5CF6','S.O.S. România':'#1E3A8A'};
cand(jd,()=>Promise.all([ia('judete.json'),ia('parlamentari.json'),ia('orase.json')]).then(([H,Q,O])=>{
  const or=Object.fromEntries(O.orase.map(r=>[r[0],r])),loc=r=>r[4][O.an][2]*1e6/r[3],J={};
  for(const j of H.j){const l=Q.parlamentari.filter(p=>p.judet==j.n),s=l.filter(p=>p.camera=='Senat').length,m={};for(const p of l)m[p.partid]=(m[p.partid]??0)+1;const r=j.o&&or[j.o];
    J[j.n]={...j,l,s,d:l.length-s,m:Object.entries(m).sort((a,b)=>b[1]-a[1]),r,v:{p:l.length,b:r&&j.n!='București'?loc(r):null}}}
  const F={p:['Parlamentari','mai puțini','mai mulți'],b:['Banii orașului','mai puțini lei pe locuitor','mai mulți']};let fel='p',ales='București',peste=null;try{const x=localStorage.getItem('judet-harta');if(J[x])ales=x}catch{}
  const h=svg('svg',{viewBox:`-6 -6 ${H.v[0]+12} ${H.v[1]+12}`,'aria-hidden':'true'}),T={},E={};
  for(const j of H.j){const p=svg('path',{d:j.p,'data-j':j.n});h.append(p);E[j.n]=p}
  const contur=svg('path',{class:'jdh-a'});h.append(contur);
  for(const j of H.j)if(!['IF','B'].includes(j.c)){const t=svg('text',{x:j.x,y:j.y+8});t.textContent=j.c;h.append(t)}
  $('jdh-h').append(h);
  const sel=$('jdh-q');sel.append(...Object.keys(J).sort((a,b)=>a.localeCompare(b,'ro')).map(n=>{const o=el('option','',n);o.value=n;return o}));
  const pune=n=>{ales=n;peste=null;try{localStorage.setItem('judet-harta',n)}catch{}arata()};
  h.addEventListener('pointerover',e=>{const n=e.target.dataset?.j;if(e.pointerType=='mouse'&&n&&n!=peste){peste=n;arata()}});h.addEventListener('pointerleave',()=>{if(peste){peste=null;arata()}});
  h.addEventListener('click',e=>{const n=e.target.dataset?.j;if(n)pune(n)});sel.onchange=()=>pune(sel.value);
  $('jdh-f').replaceChildren(...Object.entries(F).map(([k,[t]])=>{const b=el('button','',t);b.type='button';b.dataset.f=k;b.onclick=()=>{fel=k;culori();arata()};return b}));
  function culori(){const V=Object.values(J).map(j=>j.v[fel]).filter(v=>v!=null).sort((a,b)=>a-b);
    // cinci trepte, după locul în clasament, ca Bucureștiul să nu le facă pe toate la fel
    for(const n in J){const v=J[n].v[fel];E[n].style.setProperty('--t',v==null?0:Math.min(5,1+Math.floor(5*V.indexOf(v)/V.length)));E[n].classList.toggle('gol',v==null)}
    for(const b of $('jdh-f').children)b.setAttribute('aria-pressed',b.dataset.f==fel);$('jdh-1').textContent=F[fel][1];$('jdh-2').textContent=F[fel][2]}
  function arata(){const n=peste??ales,j=J[n],o=$('jdh-c');contur.setAttribute('d',j.p);sel.value=n;const B=[el('h3','',n=='București'?n:`Județul ${n}`)];
    B.push(el('p','jdh-s',`${j.d==1?'Un deputat':deLa(j.d,'deputați')} și ${j.s==1?'un senator':deLa(j.s,'senatori')}`));const u=el('ul','jdh-p');
    for(const[p,c]of j.m){const l=el('li'),x=el('span','jdh-o');x.setAttribute('aria-hidden','true');for(let i=0;i<c;i++){const q=el('i');q.style.background=CUL[p]??'#6B7280';x.append(q)}l.append(el('span','',p),x,el('b','',c));u.append(l)}B.push(u);
    if(j.r){const d=el('div','jdh-b');d.append(el('p','',`${j.r[1]}, cheltuieli în ${O.an}`),el('b','',mare(j.r[4][O.an][2]*1e6)));d.append(el('p','',n=='București'?'Doar Primăria generală, fără sectoare':`${nr(Math.round(loc(j.r)))} lei pentru fiecare locuitor`));B.push(d)}
    else B.push(el('p','jdh-b','Nu avem bugetul unui municipiu din acest județ.'));
    const c=el('div','ctl'),a=el('button','da1','Vezi parlamentarii');a.type='button';a.onclick=()=>{const m=$('mj');if(m){m.value=n;m.dispatchEvent(new Event('change'))}location.hash='mei'};c.append(a);
    if(j.r){const b=el('button','','Vezi banii orașului');b.type='button';b.onclick=()=>{try{localStorage.setItem('oras',j.o)}catch{}dispatchEvent(new CustomEvent('oras',{detail:j.o}));location.hash='oras'};c.append(b)}
    B.push(c);o.replaceChildren(...B)}
  const na=Q.parlamentari.filter(p=>p.judet=='La nivel național').length,di=Q.parlamentari.filter(p=>p.judet=='Diaspora').length;
  $('jdh-n').textContent=`Pe hartă nu apar ${deLa(na,'deputați')} ai minorităților, aleși la nivel național, și ${deLa(di,'parlamentari')} din diaspora. Contur: Natural Earth.`;
  culori();arata();jd.classList.add('gata')}).catch(()=>{jd.hidden=true}));

/* ---------- Datoria statului, pe om: tragi de ani și cad monedele ---------- */
const dto=$('dto');if(dto)cand(dto,()=>ia('economie.json').then(({om})=>{
  const S=$('dto-m'),R=$('dto-r'),b=$('dto-p'),M=[],ani=Object.keys(om);R.min=ani[0];R.max=ani.at(-1);$('dto-0').textContent=ani[0];
  for(let k=0;k<60;k++){const x=31+k%10*62,y=164-(k/10|0)*25,g=CIF.sv('g',{class:'nu'});g.style.setProperty('--k',k%10);g.append(CIF.sv('path',{d:`M${x-27} ${y-12}v12a27 8 0 0 0 54 0v-12Z`,fill:'#a8561a'}),CIF.sv('ellipse',{cx:x,cy:y-12,rx:27,ry:8,fill:'#e8924a'}),CIF.sv('ellipse',{cx:x,cy:y-12,rx:19,ry:5,fill:'none',stroke:'#a8561a','stroke-width':1.4}));M.push(g);S.append(g)}
  const E=[[2000,'Datorii mici.'],[2004,'Economia crește repede.'],[2009,'Criza. Statul se împrumută mult.'],[2012,'Datoria crește mai încet.'],[2020,'Pandemia. Împrumuturi mari.'],[2022,'Război la graniță, prețuri mari.'],[2023,'Datoria crește din nou repede.']];
  const f=()=>{const a=+R.value,v=Math.round(om[a]/100)*100;$('dto-a').textContent=a;$('dto-e').textContent=E.filter(e=>e[0]<=a).at(-1)[1];$('dto-n').textContent=nr(v)+' de lei';$('dto-x').textContent=`datorie pentru fiecare om, în ${a}`;R.setAttribute('aria-valuetext',`${a}, ${nr(v)} de lei`);M.forEach((g,i)=>g.classList.toggle('nu',i>=Math.round(v/1000)))};
  let h=0;const stop=()=>{clearInterval(h);h=0;b.textContent='Dă drumul timpului'},start=()=>{if(+R.value>=+R.max){R.value=R.min;f()}b.textContent='Oprește';h=setInterval(()=>{R.value=+R.value+1;f();if(+R.value>=+R.max)stop()},lin.matches?900:330)};
  b.onclick=()=>h?stop():start();R.oninput=()=>{if(h)stop();f()};f()}).catch(()=>{dto.hidden=true}));
}
