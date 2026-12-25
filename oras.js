// „Orașul tău”: bugetul, contractele și licitațiile fiecărui municipiu și ale sectoarelor din București.
CIF.pagina('oras',['orase.json','buget.json'],(D,B)=>{
const{el,nr,mare,deLa,zi,bare,linii,puncte,tabel,filtru,ia,contract}=CIF,$=i=>document.getElementById(i),C={};
const DOM=[['Conducerea primăriei și datoriile'],['Poliție locală și pază'],['Școli și grădinițe'],['Sănătate'],['Cultură, sport, parcuri'],['Ajutoare sociale'],['Locuințe, apă, iluminat'],['Curățenie și canalizare'],['Căldură'],['Străzi și transport public'],['Restul']];
const FEL=[['Salarii'],['Bunuri și servicii','de la curent la rechizite'],['Subvenții','de exemplu la bilete și căldură'],['Ajutoare pentru oameni'],['Proiecte cu bani europeni'],['Investiții din bani proprii'],['Dobânzi'],['Rate la credite'],['Bani dați altor instituții','spitale, teatre, asociații']];
const loc=r=>r[4][2025][2]*1e6/r[3],med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]},ord=[...D.orase].sort((a,b)=>loc(b)-loc(a)),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
for(const r of D.orase)C[r[0]]=r;const sect=r=>/^Sector/.test(r[1]),nume=r=>sect(r)?r[1]+', București':r[1];
$('or-dl').append(...D.orase.map(r=>{const o=el('option');o.value=nume(r);return o}));
let cod='179132',infl='n',imp='dom',f='top';try{const x=localStorage.getItem('oras');if(C[x])cod=x}catch{}
const x3=(t,b,s)=>{const d=el('div');d.append(el('span','',t),el('b','',b),el('small','',s));return d};
addEventListener('oras',e=>{if(C[e.detail]&&e.detail!=cod)deschide(e.detail)});
function deschide(k,sus){cod=k;try{localStorage.setItem('oras',k)}catch{}arata();if(sus)$('or-x').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function arata(){const r=C[cod],[,n,j,pop,A,fel,dom]=r,o=$('or-x'),ch=A[2025][2],l=loc(r),p=ord.indexOf(r)+1,inv=(fel[4]+fel[5])/ch*100;
 const h=el('h2','or-t',nume(r)),s=el('p','lead',`${sect(r)?'':n=='București'?'Primăria generală, fără sectoare. ':`Județul ${j}. `}${deLa(Math.round(pop/1e3)*1e3,'locuitori').replace(/ de de /,' de ')}.`),c=el('div','cf-3');
 c.append(x3('A cheltuit în 2025',mare(ch*1e6,''),'de lei'),x3('Pentru fiecare locuitor',nr(Math.round(l))+' lei',`locul ${p} din ${ord.length}`),x3('Din 100 de lei, investiții',nr(Math.round(inv)),'cu tot cu proiectele europene'));
 if(j=='București')s.append(el('br'),'Primăria generală plătește mai ales transportul și căldura, iar sectoarele școlile, curățenia și ajutoarele. De aceea comparația cu alte orașe e doar orientativă.');
 const ha=el('h3','','Cum au crescut cheltuielile'),fa=el('div','fil'),g=el('div'),z=el('p','cf-z');
 const ani=Object.keys(A).map(Number),v=a=>A[a][2]*(infl=='r'?B.ipc[2025]/B.ipc[a]:1);
 const gr=()=>{const a0=ani[0],x=v(2025)/v(a0);linii(g,{t:'Cheltuielile primăriei',bare:true,s:[{n:infl=='r'?'În bani din 2025':'Cheltuieli',c:'var(--c1)',d:Object.fromEntries(ani.map(a=>[a,v(a)]))}],fmt:y=>mare(y*1e6),ax:y=>y>=1e3?nr(y/1e3,y%1e3?1:0)+' mld.':nr(y)+' mil.',an:2025,h:270});
  z.textContent=infl=='r'?`Scoțând scumpirile, primăria cheltuie de ${nr(x,1)} ori cât în ${a0}.`:`Față de ${a0}, suma e de ${nr(x,1)} ori mai mare. O parte din creștere e doar inflație.`};
 filtru(fa,[['n','Sumele de atunci'],['r','Fără scumpiri']],infl,k=>{infl=k;gr()});
 const hb=el('h3','','Pe ce merg banii'),fb=el('div','fil'),lg=el('ul','cf-lg'),b=el('div'),li=el('li');li.append(el('i','sm'),'cât cheltuie municipiul din mijlocul clasamentului');lg.append(li);
 const im=()=>{const L=imp=='dom'?DOM:FEL,i=imp=='dom'?6:5,R=L.map(([n,s],q)=>({n,s:s??'',v:r[i][q]*1e6/pop,m:med(D.orase.map(z=>z[i][q]*1e6/z[3])),tot:r[i][q]})).filter(x=>x.tot>.005||x.m>1).sort((a,b)=>b.v-a.v);bare(b,R.map(x=>({n:x.n,s:x.s,v:Math.max(0,x.v),m:x.m,t:nr(Math.round(x.v))+' lei'})))};
 filtru(fb,[['dom','După domeniu'],['fel','După tip']],imp,k=>{imp=k;im()});
 const hc=el('h3','','Contracte și licitații'),fc=el('div','fil'),q=el('div');q.append(el('p','','Se încarcă…'));
 o.replaceChildren(h,s,c,ha,fa,g,z,hb,el('p','lead','Lei pentru fiecare locuitor, în 2025.'),fb,lg,b,hc,fc,q);gr();im();
 const k=cod;Promise.all([ia(`orase/${k}.json`),ia('licitatii.json').catch(()=>null)]).then(([d,T])=>{if(cod!=k)return;contracte(fc,q,d,r,T?.l.filter(x=>x.o==k)??[])}).catch(()=>q.replaceChildren(el('p','','Contractele nu s-au putut încărca. Reîncarcă pagina.')));
 puncte($('or-p'),{t:'Cheltuieli pe locuitor în fiecare municipiu',p:D.orase.map(r=>({k:r[0],n:nume(r),v:loc(r)})),ales:cod,r:7,min:2000,fmt:v=>nr(Math.round(v))+' lei',ax:v=>nr(v)+' lei',semn:[med(D.orase.map(loc)),'mijlocul'],alege:k=>deschide(k,1)})}
const LIC=s=>/desf/i.test(s)?'fără rezultat anunțat':/atrib/i.test(s)?'atribuită':/anulat/i.test(s)?'anulată':/suspend/i.test(s)?'suspendată':'';
function contracte(fc,q,d,r,T){const lista=(R,f)=>{const u=el('ul','cf-li'),m=el('button','','Arată mai multe'),w=el('div','ctl');let n=8;const a=()=>{u.replaceChildren(...R.slice(0,n).map(f));m.hidden=R.length<=n};m.onclick=()=>{n+=16;a()};a();w.append(m);return[u,w]};
 const P=(...x)=>el('p','lead',x.join(' ')),gol=t=>[el('p','',t)];
 const V={top:['Contracte mari',()=>d.top.length?[P(`Primăria a semnat ${deLa(d.n,'contracte')}, în valoare de cel mult ${mare(d.v)}, din ianuarie 2025 până în septembrie 2026.`),...lista(d.top,x=>contract(x))]:gol('Niciun contract publicat în această perioadă.')],
  firme:['Firme',()=>{const b=el('div');bare(b,d.firme.map(([n,v,c])=>({n,v,s:deLa(c,c==1?'contract':'contracte'),t:mare(v)})));return d.firme.length?[P('Cine a câștigat cei mai mulți bani din contractele primăriei.'),b]:gol('Nicio firmă în această perioadă.')}],
  lic:['Licitații',()=>[...(T.length?[el('h4','','Deschise acum'),...lista(T,CIF.licitatie)]:[]),...(d.lic.length?[...(T.length?[el('h4','','Lansate din ianuarie 2025')]:[P(`Primăria a lansat ${deLa(d.nl,'licitații')} din ianuarie 2025. Sunt arătate cele mai mari.`)]),...lista(d.lic,([a,t,,v,s,nr2,cpv])=>{const l=el('li');l.append(el('b','',t||cpv),el('strong','',v?mare(v):''),el('p','',[LIC(s),zi(a),`anunțul ${nr2}`].filter(Boolean).join(' · ')));return l})]:gol('Nicio licitație publicată în această perioadă.'))]],
  ...(d.cadru?.length?{cadru:['Acorduri-cadru',()=>[P('Un acord-cadru stabilește cât se poate cumpăra cel mult, în timp. Nu înseamnă că banii s-au și cheltuit.'),...lista(d.cadru.filter((x,i,a)=>a.findIndex(y=>y[4]==x[4]&&y[1]==x[1])==i),x=>contract(x))]]}:{})};
 if(!V[f])f='top';const ar=k=>{f=k;q.replaceChildren(...V[k][1]())};filtru(fc,Object.entries(V).map(([k,[t]])=>[k,t]),f,ar);ar(f)}
const I=$('or-q');I.oninput=()=>{const v=norm(I.value),r=D.orase.find(r=>norm(nume(r))==v||norm(r[1])==v);if(r){deschide(r[0]);I.blur();I.value=''}};
I.onkeydown=e=>{if(e.key!='Enter')return;const v=norm(I.value),r=v&&D.orase.find(r=>norm(nume(r)).startsWith(v))||v&&D.orase.find(r=>norm(nume(r)).includes(v));if(r){deschide(r[0]);I.value=''}};
tabel($('or-tb'),['Locul','Municipiul','Lei pe locuitor','Total, mil. lei'],()=>ord.map((r,i)=>[i+1,nume(r),nr(Math.round(loc(r))),nr(r[4][2025][2],1)]),'Vezi clasamentul întreg');arata()});
