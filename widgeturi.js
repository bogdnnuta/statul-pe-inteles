// Două widgeturi: „Ceasul Parlamentului” (prima pagină) și „Despre ce citesc românii” (Știri).
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const {deLa,LUNI}=CIF,ZI=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'],cap=s=>s[0].toUpperCase()+s.slice(1),lin=matchMedia('(prefers-reduced-motion: reduce)');
const dt=d=>new Date(d+'T12:00'),lunga=d=>`${ZI[dt(d).getDay()]}, ${dt(d).getDate()} ${LUNI[dt(d).getMonth()]}`,scurta=d=>`${dt(d).getDate()} ${LUNI[dt(d).getMonth()]}`;
const azi=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(new Date()),peste=(d,a=azi())=>Math.round((dt(d)-dt(a))/864e5);
// Ora României, oriunde ar fi cititorul
const moment=(d,h)=>{const[o,m]=h.split(':').map(Number);for(const f of[2,3]){const t=new Date(`${d}T${String(o).padStart(2,'0')}:${String(m).padStart(2,'0')}:00+0${f}:00`);if(+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bucharest',hour:'2-digit',hourCycle:'h23'}).format(t)==o)return t}return new Date(`${d}T${h}:00+02:00`)};
const leg=(t,u,c)=>{const a=el('a',c,t);a.href=u;if(!u.startsWith('#')){a.target='_blank';a.rel='noopener noreferrer'}return a};
const cand=(o,f)=>new IntersectionObserver((e,z)=>{if(e.some(x=>x.isIntersecting)){z.disconnect();f()}},{rootMargin:'300px'}).observe(o);

/* ---------- Ceasul Parlamentului ---------- */
const cep=$('cep');
cand(cep,()=>Promise.all([CIF.ia('calendar.json'),fetch('legi_drum.json').then(r=>r.json()),fetch('explicatii.json').then(r=>r.json())]).then(([K,D,E])=>{
  const S=(K.senat??[]).map(x=>({...x,h:x.ora.match(/\d+:\d\d/)?.[0]??'0:00'})),plenS=S.filter(x=>/plen/i.test(x.ce)),plenC=K.plen?.zile??[];
  let tinta,U;
  function alege(){const a=azi(),s=plenS.map(x=>({d:x.data,h:x.h,t:moment(x.data,x.h),cam:'s'})).filter(x=>x.d>=a).sort((x,y)=>x.t-y.t)[0],c=plenC.filter(d=>d>=a).sort()[0];
    // Camera anunță doar ziua, fără oră, deci numărătoarea merge după Senat când e în aceeași zi
    tinta=s&&(!c||s.d<=c)?s:c?{d:c,cam:'c'}:null}
  function programul(){const o=$('cep-p');if(!tinta){o.replaceChildren();return}const acum=Date.now(),L=[];
    for(const x of S.filter(x=>x.data==tinta.d)){const u=L.at(-1);u?.h==x.h?u.ce.push(x.ce):L.push({h:x.h,ce:[x.ce]})}
    o.replaceChildren(...L.map(x=>{const l=el('li',+moment(tinta.d,x.h)<acum?'gata':/plen/i.test(x.ce.join())?'ac':'');l.append(el('time','',x.h),el('span','',x.ce.map((t,i)=>i?t[0].toLowerCase()+t.slice(1):t).join(', ')));return l}))}
  function cap1(){const o=$('cep-c');U=null;
    if(!tinta){$('cep-t').textContent='Nu e anunțată nicio ședință în plen';$('cep-d').textContent='Parlamentul publică programul cu câteva zile înainte.';o.hidden=true;return}
    $('cep-d').textContent=`${cap(lunga(tinta.d))}${tinta.h?`, ora ${tinta.h}`:''}`;
    if(tinta.t&&tinta.t>Date.now()){$('cep-t').textContent='Până la ședința Senatului';o.hidden=false;U=['zile','ore','minute','secunde'].map(n=>{const d=el('div'),b=el('b');d.append(b,el('span','',n));return[d,b]});o.replaceChildren(...U.map(x=>x[0]));tic()}
    else{o.hidden=true;const n=peste(tinta.d);$('cep-t').textContent=tinta.t?`Ședința Senatului a început la ${tinta.h}`:`Deputații se întâlnesc în plen ${n==0?'azi':n==1?'mâine':`peste ${deLa(n,'zile')}`}`}}
  function tic(){if(!U)return;const s=Math.floor((tinta.t-Date.now())/1e3);if(s<0){cap1();programul();return}[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((v,i)=>U[i][1].textContent=i?String(v).padStart(2,'0'):v)}
  alege();cap1();programul();setInterval(()=>{if(!document.hidden)tic()},1000);
  /* ordinea de zi a deputaților */
  {const o=$('cep-o'),P=K.plen?.puncte??[],v=plenC.filter(d=>d>=azi());if(!P.length||!v.length)o.hidden=true;else{const f=P.filter(x=>x.final).length,g=P.filter(x=>x.org).length;
    $('cep-ot').textContent=`${cap(v.length>1?`${dt(v[0]).getDate()}–${scurta(v.at(-1))}`:scurta(v[0]))}, la Camera Deputaților`;
    $('cep-ol').replaceChildren(...[[P.length,P.length==1?'lege':'legi','pe ordinea de zi'],[f,'','la vot final'],[g,'',`${g==1?'are':'au'} nevoie de peste jumătate din toți deputații`]].filter(x=>x[0]).map(([n,,t])=>{const l=el('li');l.append(el('b','',n),el('span','',t));return l}))}}
  /* unde sunt legile */
  const L=D.legi.filter(l=>l.st!='oprita'),pas=(l,k)=>l.p.filter(x=>x[1]==k).at(-1)?.[0],nume=l=>E[l.nr]??[`Legea ${l.nr}`,''];
  const F=[['p','La Președinte','O poate semna, o poate contesta sau o poate trimite o dată înapoi.',L.filter(l=>l.cine=='Președintele')],
    ['k','Pot fi contestate','Votate de Parlament. Parlamentarii au câteva zile să le conteste, apoi ajung la Președinte.',L.filter(l=>l.cine=='Parlamentarii')],
    ['c','La Curte','Judecătorii Curții Constituționale decid dacă respectă Constituția.',L.filter(l=>l.cine=='Curtea Constituțională')],
    ['g','Abia au devenit legi','Semnate și publicate. Se aplică la data scrisă în ele sau la trei zile de la publicare.',L.filter(l=>l.st=='gata').sort((a,b)=>b.d.localeCompare(a.d))]].filter(x=>x[3].length);
  let ales=F[0]?.[0];
  function rand(l,k){const[t,x]=nume(l),o=el('li');o.append(leg(t,l.u,'cep-n'));if(x)o.append(el('p','',x));
    if(k=='p'){const d=pas(l,'p'),n=d?peste(azi(),d):null;if(n!=null&&n>=0){if(n<=20){const z=el('div','cep-z');z.setAttribute('aria-hidden','true');for(let i=0;i<20;i++)z.append(el('i',i<n?'t':i==n?'a':''));o.append(z);const u=dt(d);u.setDate(u.getDate()+20);
        const r=20-n;o.append(el('p','cep-r',r?`${r==1?'Mai are o zi':`Mai are ${deLa(r,'zile')}`} să decidă, până pe ${u.getDate()} ${LUNI[u.getMonth()]}.`:'Azi e ultima zi din termenul de 20 de zile.'))}else o.append(el('p','cep-r','Cele 20 de zile au trecut. Vezi în fișa legii ce s-a întâmplat.'))}}
    if(k=='g'){const m=l.p.at(-1)?.[2].match(/Legea \d+\/\d+/)?.[0];if(m)o.append(el('p','cep-r',`${m}, ${scurta(l.d)}`))}return o}
  function legi(){const f=F.find(x=>x[0]==ales);for(const b of $('cep-f').children)b.setAttribute('aria-pressed',b.dataset.f==ales);if(!f)return;
    $('cep-x').textContent=f[2];$('cep-l').replaceChildren(...f[3].slice(0,3).map(l=>rand(l,f[0])));const r=f[3].length-3;$('cep-m').textContent=r>0?`Vezi și ${r==1?'încă una':`celelalte ${r}`}`:'Vezi drumul fiecărei legi'}
  $('cep-f').replaceChildren(...F.map(([k,t,,l])=>{const b=el('button');b.type='button';b.dataset.f=k;b.append(el('b','',l.length),el('span','',t));b.onclick=()=>{ales=k;legi()};return b}));legi();
  const zc=d=>d?(d.slice(0,10)==azi()?'azi':`pe ${scurta(d.slice(0,10))}`):'';$('cep-s').textContent=`Programul Senatului, citit ${zc(K.la?.senat)}. Camera, ${zc(K.la?.plen)}. Fișele legilor, ${zc(D.la)}.`;
  cep.classList.add('gata')}).catch(()=>{cep.hidden=true}));

/* ---------- Despre ce citesc românii ---------- */
const cit=$('cit');
cand(cit,()=>fetch('cautari.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(D=>{
  const P=D.p,Z=D.zile,N=7,M=Math.max(...P.flatMap(x=>x.v)),nr=v=>v.toLocaleString('ro-RO');let zi=Z.length-1,joc=0,ales=null;
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),
    stiri=x=>{const n=norm(x.t.replace(/ \(.*/,''));return n.includes(' ')||n.length>3?(window.STIRI??[]).filter(a=>norm([a.t,a.p,...a.art.map(y=>y.t)].join(' ')).includes(n)).slice(0,2):[]};
  const R=P.map(x=>{const b=el('button'),r=el('span','cit-r'),v=el('i'),bar=el('span','cit-b');b.type='button';r.append(el('b','',x.t.replace(/ \((România|2022–prezent)\)$/,'')),v);b.append(r,bar);b.onclick=()=>{ales=ales==x?null:x;stop();pune()};$('cit-l').append(b);return{x,b,v,bar}});
  const juc=$('cit-j');Z.forEach((z,i)=>{const b=el('button');b.type='button';b.append(el('small','',ZI[dt(z).getDay()].slice(0,2)),el('b','',dt(z).getDate()));b.setAttribute('aria-label',lunga(z));b.onclick=()=>{stop();zi=i;pune()};$('cit-z').append(b)});
  const ic=j=>{juc.innerHTML=j?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';juc.setAttribute('aria-label',j?'Oprește':'Derulează săptămâna')},stop=()=>{clearInterval(joc);joc=0;ic(0)};ic(0);
  juc.onclick=()=>{if(joc)return stop();ales=null;zi=0;pune();ic(1);joc=setInterval(()=>{zi++;pune();if(zi>=Z.length-1)stop()},lin.matches?2200:1300)};
  function detaliu(){const o=$('cit-d'),x=ales??[...P].sort((a,b)=>b.v[zi]-a.v[zi])[0],a=zi?x.v[zi-1]:0,v=x.v[zi],s=stiri(x),B=[el('h3','',x.t),el('p','',x.d+'.')];
    const g=el('div','cit-g'),mx=Math.max(...x.v);g.setAttribute('aria-hidden','true');x.v.forEach((n,i)=>{const c=el('span',i==zi?'da':''),b=el('i');b.style.setProperty('--h',n/mx);c.append(b,el('small','',dt(Z[i]).getDate()));g.append(c)});
    const q=a?Math.round((v-a)/a*100):0,cf=el('p','cit-n');cf.append(el('b','',nr(v)),` citiri pe ${scurta(Z[zi])}`+(!a?'.':Math.abs(q)<10?', cam ca în ziua dinainte.':q>=100?`, de ${(v/a).toLocaleString('ro-RO',{maximumFractionDigits:1})} ori mai multe ca în ziua dinainte.`:`, cu ${Math.abs(q)}% mai ${q>0?'multe':'puține'} ca în ziua dinainte.`));B.push(cf,g);
    if(s.length){B.push(el('h4','','În știrile noastre'));for(const n of s){const b=el('button','cit-s',n.t);b.type='button';b.setAttribute('aria-haspopup','dialog');b.onclick=()=>STIRE(n);B.push(b)}}
    B.push(leg('Citește pagina pe Wikipedia',x.u,'cit-w'));o.replaceChildren(...B)}
  function pune(){const L=[...R].sort((a,b)=>b.x.v[zi]-a.x.v[zi]),vz=L.slice(0,N).map(r=>r.x);if(ales&&!vz.includes(ales))ales=null;
    L.forEach((r,k)=>{const v=r.x.v[zi],a=zi?r.x.v[zi-1]:v,in7=k<N;r.b.style.transform=`translateY(${Math.min(k,N)*52}px)`;r.b.style.opacity=in7?1:0;r.b.inert=!in7;r.b.style.order=k;r.v.textContent=nr(v);r.bar.style.transform=`scaleX(${v/M})`;r.b.classList.toggle('sus',v>a*1.5);r.b.setAttribute('aria-pressed',ales?r.x==ales:k==0)});
    [...$('cit-z').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==zi));detaliu()}
  addEventListener('stiri:gata',detaliu);pune();cit.classList.add('gata');
  $('cit-u').textContent=`Ultima zi numărată: ${scurta(Z.at(-1))}.`}).catch(()=>{cit.hidden=true}));
}
