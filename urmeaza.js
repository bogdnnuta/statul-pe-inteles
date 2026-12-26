// „Ce urmează în Parlament”: zilele care vin, ordinea de zi și legile care pot trece fără vot. Datele: calendar.json, actualizat zilnic.
CIF.pagina('urmeaza',['calendar.json'],D=>{
const{el,deLa,zi,LUNI}=CIF,$=i=>document.getElementById(i),Z=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'],d0=new Date(),azi=`${d0.getFullYear()}-${String(d0.getMonth()+1).padStart(2,'0')}-${String(d0.getDate()).padStart(2,'0')}`;
const dt=d=>new Date(d+'T12:00'),peste=d=>Math.round((dt(d)-dt(azi))/864e5),cand=d=>{const n=peste(d);return n==0?'azi':n==1?'mâine':`în ${deLa(n,'zile')}`},norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),cap=s=>s[0].toUpperCase()+s.slice(1);
const plen=D.plen?.zile??[],com=D.comisii??[],sen=D.senat??[],ter=(D.termene??[]).filter(t=>t.data>=azi).sort((a,b)=>a.data.localeCompare(b.data));
const zile=[...new Set([azi,...plen,...com.map(x=>x.data),...sen.map(x=>x.data),...ter.slice(0,40).map(x=>x.data)])].filter(d=>d>=azi).sort().slice(0,7);
const cate=d=>[plen.includes(d)?'ședință la Cameră':'',sen.some(x=>x.data==d)?'program la Senat':'',com.some(x=>x.data==d)&&!plen.includes(d)?'comisii':'',ter.some(x=>x.data==d)?`${deLa(ter.filter(x=>x.data==d).length,ter.filter(x=>x.data==d).length==1?'termen':'termene')}`:''].filter(Boolean);
let ales=zile.find(d=>plen.includes(d)||sen.some(x=>x.data==d))??zile[0];
const ur=(t,...x)=>{const d=el('div','ur-b');d.append(el('h3','',t),...x);return d},leg=(t,u)=>{if(!u)return el('span','',t);const a=el('a','',t);a.href=u;a.target='_blank';a.rel='noopener';return a};
function arata(){$('ur-z').replaceChildren(...zile.map(d=>{const b=el('button'),q=dt(d);b.type='button';b.setAttribute('aria-pressed',d==ales);b.append(el('small','',d==azi?'azi':Z[q.getDay()]),el('b','',q.getDate()),el('span','',LUNI[q.getMonth()]),el('em','',cate(d)[0]??'nimic anunțat'));b.onclick=()=>{ales=d;arata();$('ur-z').querySelector('[aria-pressed=true]').focus({preventScroll:true})};return b}));
 const nz=peste(ales),qz=dt(ales),S1=[];
 if(plen.includes(ales))S1.push(`Deputații au ${deLa(D.plen.puncte.length,'legi')} pe ordinea de zi.`);{const a=sen.filter(x=>x.data==ales).length,b=com.filter(x=>x.data==ales).length,c=ter.filter(x=>x.data==ales).length;if(a)S1.push(`Senatul are ${a==1?'un punct':deLa(a,'puncte')} în program.`);if(b)S1.push(`Se ${b==1?'întâlnește o comisie':`întâlnesc ${deLa(b,'comisii')}`} la Cameră.`);if(c)S1.push(c==1?'Unei legi îi expiră termenul.':`La ${deLa(c,'legi')} expiră termenul.`)}
 RASP('urmeaza',cap(nz==0?'azi':nz==1?'mâine':Z[qz.getDay()]),`${qz.getDate()} ${LUNI[qz.getMonth()]}`,(nz>1?`Peste ${deLa(nz,'zile')}. `:'')+(S1.join(' ')||'Nu e nimic anunțat.'));
 const o=$('ur-d'),B=[],s=sen.filter(x=>x.data==ales),c=com.filter(x=>x.data==ales),t=ter.filter(x=>x.data==ales);
 if(plen.includes(ales)){const b=el('button','leg1','Vezi legile');b.onclick=()=>$('ur-l').closest('.band').scrollIntoView({block:'start'});const p=el('p','',`Deputații se întâlnesc în plen. Pe ordinea de zi sunt ${deLa(D.plen.puncte.length,'legi')}. `);p.append(b);B.push(ur('Camera Deputaților',p))}
 if(s.length){const u=el('ul','ur-o');for(const x of s){const l=el('li');l.append(el('time','',x.ora),el('span','',x.ce));u.append(l)}B.push(ur('Senat',u))}
 if(c.length){const u=el('ul','ur-c');for(const x of c){const l=el('li');l.append(leg(cap(x.c),x.doc));u.append(l)}B.push(ur('Comisii la Cameră',u))}
 if(t.length){const u=el('ul','ur-c');for(const x of t){const l=el('li');l.append(leg(x.t,x.u));u.append(l)}B.push(ur('Expiră termenul la Cameră',el('p','','Dacă nu sunt votate până atunci, trec singure la Senat.'),u))}
 o.replaceChildren(...(B.length?B:[el('p','','Nu e nimic anunțat pentru această zi.')]))}
arata();
/* Ordinea de zi */
let n=8,q='';const L=D.plen?.puncte??[],trec=plen.length&&plen.at(-1)<azi;$('ur-pl').textContent=L.length?`${trec?'Ultima ordine de zi, pentru':'Pentru'} ${D.plen.cand}. ${deLa(L.length,'puncte')}, în ordinea oficială.`:'Nu e publicată nicio ordine de zi.';
const rand=x=>{const l=el('li'),b=el('b');b.append(leg(x.t,x.u));b.title=x.o;l.append(b,el('strong','ur-s',x.final?'Vot final':''),el('p','',[x.nr,x.org?'lege organică, are nevoie de majoritatea tuturor deputaților':'',x.urgenta?'procedură de urgență':''].filter(Boolean).join(' · ')));return l};
const lista=()=>{const w=norm(q).split(/\s+/).filter(Boolean),R=L.filter(x=>w.every(z=>norm(x.t+' '+x.o+' '+x.nr).includes(z)));$('ur-l').replaceChildren(...(R.length?R.slice(0,n).map(rand):[el('li','','Nicio lege de pe ordinea de zi nu se potrivește.')]));$('ur-m').hidden=R.length<=n};
$('ur-m').onclick=()=>{n+=20;lista()};$('ur-q').oninput=e=>{q=e.target.value;n=8;lista()};lista();
/* Termene */
let nt=6;const tl=()=>{$('ur-t').replaceChildren(...(ter.length?ter.slice(0,nt).map(x=>{const l=el('li'),b=el('b');b.append(leg(x.t,x.u));b.title=x.o;l.append(b,el('strong','ur-s',cap(cand(x.data))),el('p','',`${x.nr} · termen de ${x.zile} de zile, până pe ${zi(x.data)}`));return l}):[el('li','','Niciun termen apropiat.')]));$('ur-tm').hidden=ter.length<=nt};$('ur-tm').onclick=()=>{nt=99;tl()};tl();
const cd=['plen','comisii','termene'].map(k=>D.la?.[k]).filter(Boolean).sort()[0],se=D.la?.senat;$('ur-la').textContent=[cd&&`Camera Deputaților: citit pe ${zi(cd)}.`,se&&`Senatul: citit pe ${zi(se)}.`].filter(Boolean).join(' ');
});
/* Pe prima pagină: ce e pe ordinea de zi */
CIF.ia('calendar.json').then(D=>{const a=document.getElementById('rc-u'),p=n=>String(n).padStart(2,'0'),t=new Date();if(!a)return;const azi=`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`,z=D.plen?.zile?.find(d=>d>=azi),T=(D.termene??[]).filter(x=>x.data>=azi).length,n=z?D.plen.puncte.length:T;if(!n)return;
a.querySelector('b').textContent=CIF.deLa(n,n==1?'lege':'legi');a.querySelector('span').textContent=z?`pe ordinea de zi a deputaților, ${z==azi?'azi':'pe '+CIF.zi(z).replace(/ \d{4}$/,'')}`:'pot trece de Cameră fără vot, la termen';a.hidden=false}).catch(()=>{});
