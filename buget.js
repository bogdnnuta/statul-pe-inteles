// Banii publici: bugetul României (Eurostat), contractele mari ale statului (SEAP) și comerțul cu alte țări (Eurostat).
{
const{el,nr,mare,deLa,zi,bare,linii,puncte,tabel,filtru,pagina}=CIF,$=i=>document.getElementById(i),mld=(x,z=1)=>nr(x/1e3,z)+' mld.';
const DOM={10:['Pensii și ajutoare','Pensii, alocații, concedii medicale și de creștere a copilului, sprijin pentru persoane cu dizabilități.'],'07':['Sănătate','Spitale, medici de familie, medicamente gratuite sau compensate.'],'01':['Conducere și dobânzi','Parlament, ministere, primării, ANAF. Tot aici intră dobânzile la datoria statului.'],'04':['Economie și transport','Drumuri, căi ferate, agricultură, energie, sprijin pentru firme.'],'09':['Educație','Școli, grădinițe, universități, burse.'],'03':['Poliție și justiție','Poliție, pompieri, instanțe, parchete, închisori.'],'02':['Armată','Soldați, tehnică militară, apărare.'],'06':['Locuințe și apă','Rețele de apă, iluminat public, amenajarea localităților.'],'08':['Cultură, sport, culte','Teatre, muzee, sport, televiziunea publică, biserici.'],'05':['Mediu','Gunoaie, ape uzate, păduri și arii protejate.']};
const TARI={BE:'Belgia',BG:'Bulgaria',CZ:'Cehia',DK:'Danemarca',DE:'Germania',EE:'Estonia',IE:'Irlanda',EL:'Grecia',ES:'Spania',FR:'Franța',HR:'Croația',IT:'Italia',CY:'Cipru',LV:'Letonia',LT:'Lituania',LU:'Luxemburg',HU:'Ungaria',MT:'Malta',NL:'Țările de Jos',AT:'Austria',PL:'Polonia',PT:'Portugalia',RO:'România',SI:'Slovenia',SK:'Slovacia',FI:'Finlanda',SE:'Suedia'};
const C1='var(--c1)',C2='var(--c2)';

pagina('buget',['buget.json'],D=>{const B=D.b,ani=Object.keys(B.p_TE).map(Number).filter(a=>a<=2025).sort();let u='p',an=2025;
  const fmt=v=>u=='p'?nr(v,1)+'%':mld(v);
  const sus=()=>{const c=u=='p',v=k=>B[(c?'p_':'m_')+k][an],x=(t,b,s)=>{const d=el('div');d.append(el('span','',t),el('b','',b),el('small','',s));return d},p=B.p_DEF[an]??B.p_B9[an],m=B.m_B9[an];
    $('bu-c').replaceChildren(x(`A adunat în ${an}`,mare(B.m_TR[an]*1e6,''),`${nr(B.p_TR[an],1)}% din economie`),x('A cheltuit',mare(B.m_TE[an]*1e6,''),`${nr(B.p_TE[an],1)}% din economie`),x(m<0?'A lipsit':'A rămas',mare(Math.abs(m)*1e6,''),`${nr(Math.abs(p),1)}% din economie`));
    const r=Math.round(B.m_TE[an]/B.m_TR[an]*100);$('bu-z').textContent=`În ${an}, la fiecare 100 de lei adunați, statul a cheltuit ${nr(r)}. ${r>100?'Diferența a fost împrumutată.':''}`};
  const g=()=>linii($('bu-g'),{t:'Cât adună și cât cheltuie statul',s:[{n:'Cheltuieli',c:C2,d:B[u+'_TE']},{n:'Venituri',c:C1,d:B[u+'_TR']}],umplu:[0,1],fmt,an,ax:u=='p'?v=>nr(v)+'%':v=>nr(v/1e3),alege:a=>{an=a;sus()},semne:[[2007,'în UE'],[2009,'criza'],[2020,'pandemia']],dr:100});
  filtru($('bu-u'),[['p','Din economie, %'],['m','Miliarde de lei']],u,k=>{u=k;g()});sus();g();
  tabel($('bu-tb'),['Anul','Venituri, mld. lei','Cheltuieli, mld. lei','Diferența, % din economie'],()=>ani.slice().reverse().map(a=>[a,nr(B.m_TR[a]/1e3,1),nr(B.m_TE[a]/1e3,1),nr(B.p_B9[a],1)+'%']));
  // Din 100 de lei
  const aC=Object.keys(D.c.m01).map(Number).sort((a,b)=>a-b),R=$('bu-r'),part=(k,a)=>{const t=Object.keys(DOM).reduce((s,x)=>s+(D.c['m'+x][a]??0),0);return D.c['m'+k][a]/t*100};let da=aC.at(-1),dk='10';R.min=aC[0];R.max=da;R.value=da;
  const dom=()=>{$('bu-o').textContent=da;const r=Object.keys(DOM).map(k=>({k,n:DOM[k][0],v:part(k,da),m:D.ue[k]/D.ue.AL*100})).sort((a,b)=>b.v-a.v);bare($('bu-d'),r.map(x=>({...x,t:nr(x.v,1)})),{alege:k=>{dk=k;dom()},ales:dk,max:45});
    const o=$('bu-i'),d=Object.fromEntries(aC.map(a=>[a,part(dk,a)])),gr=el('div'),v=d[da],ue=D.ue[dk]/D.ue.AL*100;o.replaceChildren(el('h3','',DOM[dk][0]),el('p','',DOM[dk][1]),el('p','',`În ${da}: ${nr(v,1)} lei din 100. Media din Uniunea Europeană, în ${D.ue_an}: ${nr(ue,1)}.`),gr);linii(gr,{t:DOM[dk][0],s:[{n:'Lei din 100',c:C1,d}],fmt:v=>nr(v,1),an:da,h:220})};
  R.oninput=()=>{da=+R.value;dom()};dom();
  // De unde vin banii
  const m=k=>B['m_'+k][2025],V=[['Contribuții la pensii și sănătate',m('D61REC'),'CAS, CASS și ce plătesc firmele'],['TVA',m('D211REC'),'Inclusă în prețul lucrurilor pe care le cumperi'],['Impozit pe salarii, pensii și profit',m('D5REC'),''],['Accize și alte taxe',m('D2REC')-m('D211REC'),'Carburant, țigări, alcool, clădiri'],['Fonduri europene și alte transferuri',m('D7REC')+m('D9REC'),'']];V.push(['Restul',m('TR')-V.reduce((s,x)=>s+x[1],0),'Dividende, chirii, servicii plătite']);
  bare($('bu-v'),V.map(([n,v,s])=>({n,v,s,t:mld(v)})));
  // Datoria: cât se plătește pe dobânzi cât timp stă pagina deschisă
  const sec=B.m_D41PAY[2025]*1e6/31536e3,t0=Date.now(),S=$('bu-s'),tic=()=>{if(!document.hidden&&S.offsetParent)S.textContent=nr(Math.round((Date.now()-t0)/1e3*sec))+' lei'};S.textContent='0 lei';setInterval(tic,1000);$('bu-st').textContent=`dobânzi, de când ai deschis pagina. În 2025 statul a plătit ${mare(B.m_D41PAY[2025]*1e6)} pentru banii împrumutați, adică vreo ${nr(Math.round(sec/100)*100)} de lei pe secundă.`;
  linii($('bu-dg'),{t:'Datoria statului',s:[{n:'Datoria',c:C2,d:B.p_GD}],fmt:v=>nr(v,1)+'% din economie',ax:v=>nr(v)+'%',prag:[60,'60%, limita din tratatele europene'],an:2025});
  puncte($('bu-ue'),{t:'Datoria țărilor din Uniunea Europeană, în 2025',p:Object.keys(TARI).filter(k=>D.gd[k]).map(k=>({k,e:k,n:TARI[k],v:D.gd[k]})),ales:'RO',r:15,fmt:v=>nr(v,1)+'% din economie',ax:v=>nr(v)+'%',semn:[D.gd.EU27_2020,'media UE']});
});

/* ---------- Contractele mari ---------- */
const PR='https://www.e-licitatie.ro/pub';
pagina('contracte',['contracte.json'],D=>{const x=(t,b,s)=>{const d=el('div');d.append(el('span','',t),el('b','',b),el('small','',s));return d};
  $('co-c').replaceChildren(x('Contracte semnate',nr(D.n),`din ${zi(D.de)} până pe ${zi(D.pana)}`),x('Valoare',mare(D.v),'maximum, fără TVA'),x('Peste 100 de milioane',nr(D.mari),`împreună, ${mare(D.vmari)}`));
  let nT=10,q='';const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),lista=()=>{const w=norm(q).split(/\s+/).filter(Boolean),R=D.top.filter(r=>w.every(z=>norm(r.join(' ')).includes(z)));
    $('co-l').replaceChildren(...(R.length?R.slice(0,nT).map(r=>rand(r,r.at(-1))):[el('li','','Niciun contract din primele 60 nu se potrivește.')]));$('co-m').hidden=R.length<=nT};
  $('co-m').onclick=()=>{nT+=15;lista()};$('co-q').oninput=e=>{q=e.target.value;nT=10;lista()};lista();
  const V={pe:['Pe ce',D.pe.map(([n,v])=>({n,v,t:mare(v)}))],cine:['Cine cumpără',D.cine.slice(0,12).map(([n,v,c])=>({n,v,s:deLa(c,'contracte'),t:mare(v)}))],firme:['Cine câștigă',D.firme.slice(0,12).map(([n,v,c])=>({n,v,s:deLa(c,c==1?'contract':'contracte'),t:mare(v)}))]},ar=k=>bare($('co-b'),V[k][1]);
  filtru($('co-f'),Object.entries(V).map(([k,[t]])=>[k,t]),'pe',ar);ar('pe')});
// Un contract: titlul, cine cumpără, cine a câștigat și valoarea
const rand=(r,cine)=>{const[d,v,firma,plus,titlu,,cpv]=r,li=el('li'),p=el('p');li.append(el('b','',CIF.titlu(titlu||cpv||'Fără titlu în date')),el('strong','',mare(v)));p.textContent=[cine,`câștigat de ${firma}${plus?plus==1?' și încă o firmă':` și încă ${plus} firme`:''}`,zi(d)].filter(Boolean).join(' · ');li.append(p);return li};
CIF.contract=rand;

/* ---------- Licitațiile deschise, din TED ---------- */
const azi=new Date().toLocaleDateString('sv-SE'),zile=d=>Math.round((new Date(d+'T12:00')-new Date(azi+'T12:00'))/864e5);
CIF.licitatie=x=>{const li=el('li'),b=el('b'),a=el('a','',CIF.titlu(x.t)),n=zile(x.d);a.href='https://ted.europa.eu/ro/notice/-/detail/'+x.nr;a.target='_blank';a.rel='noopener';b.append(a);li.append(b,el('strong','',x.v?mare(x.v,{RON:'lei',EUR:'euro',USD:'dolari'}[x.m]??''):''),el('p','',`${x.c} · oferte până pe ${zi(x.d)}${n<8?n<1?', azi':n==1?', mâine':`, în ${n} zile`:''}`));return li};
pagina('contracte',['licitatii.json'],D=>{const L=D.l.filter(x=>x.d>=azi);if(!L.length)return;$('co-ted').hidden=false;const lei=L.filter(x=>x.m=='RON'),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  $('co-tl').textContent=`${deLa(L.length,'cumpărături publice mari')} la care firmele încă pot trimite oferte, estimate la ${mare(lei.reduce((s,x)=>s+(x.v||0),0))}. Lista se reface zilnic, ultima dată pe ${zi(D.la)}.`;
  let n=6,q='',o='mari';const ar=()=>{const w=norm(q).split(/\s+/).filter(Boolean),R=L.filter(x=>w.every(z=>norm(x.t+' '+x.c).includes(z))).sort((a,b)=>o=='mari'?(b.v||0)*(b.m=='EUR'?5:1)-(a.v||0)*(a.m=='EUR'?5:1):o=='noi'?b.p.localeCompare(a.p):a.d.localeCompare(b.d));$('td-l').replaceChildren(...(R.length?R.slice(0,n).map(CIF.licitatie):[el('li','','Nicio licitație deschisă nu se potrivește.')]));$('td-m').hidden=R.length<=n};
  $('td-m').onclick=()=>{n+=20;ar()};$('td-q').oninput=e=>{q=e.target.value;n=6;ar()};filtru($('td-f'),[['mari','Cele mai mari'],['curand','Se închid curând'],['noi','Cele mai noi']],o,k=>{o=k;n=6;ar()});ar()});

/* ---------- Comerțul ---------- */
pagina('comert',['comert.json'],D=>{const x=(t,b,s)=>{const d=el('div');d.append(el('span','',t),el('b','',b),el('small','',s));return d},[im,ex]=D.total,eur=v=>nr(v/1e3,1)+' mld. €';
  $('cm-c').replaceChildren(x('A cumpărat din alte țări',eur(im),'în 2025'),x('A vândut în alte țări',eur(ex),'în 2025'),x('Diferența',eur(im-ex),`${nr(Math.round(im/ex*100))} € cumpărați la 100 € vânduți`));
  linii($('cm-g'),{t:'Importurile și exporturile României',s:[{n:'Importuri',c:C2,d:Object.fromEntries(Object.entries(D.an).map(([a,v])=>[a,v[0]]))},{n:'Exporturi',c:C1,d:Object.fromEntries(Object.entries(D.an).map(([a,v])=>[a,v[1]]))}],umplu:[0,1],fmt:eur,ax:v=>nr(v/1e3),semne:[[2007,'în UE'],[2020,'pandemia']],dr:100});
  tabel($('cm-tb'),['Anul','Importuri, mld. €','Exporturi, mld. €'],()=>Object.entries(D.an).reverse().map(([a,v])=>[a,nr(v[0]/1e3,1),nr(v[1]/1e3,1)]));
  let k='tari';const ar=()=>{const r=(k=='tari'?D.tari:D.prod).slice(0,k=='tari'?20:18),max=Math.max(...r.flatMap(z=>[z[1],z[2]])),l=el('ul','cm-o');for(const[n,i,e]of r){const li=el('li'),a=el('i','cm-a'),b=el('i','cm-b'),A=el('u'),B=el('u');A.style.width=i/max*100+'%';B.style.width=e/max*100+'%';a.append(A);b.append(B);li.append(el('span','cm-v',nr(i/1e3,1)),a,el('b','',n),b,el('span','cm-v cm-w',nr(e/1e3,1)));l.append(li)}$('cm-o').replaceChildren(l);
    const f=D.tari.filter(t=>t[2]>t[1]).map(t=>t[0]);$('cm-z').textContent=k=='tari'?`Dintre cei mai mari 24 de parteneri, România vinde mai mult decât cumpără doar în ${f.slice(0,-1).join(', ')} și ${f.at(-1)}.`:'Mașinile și piesele auto sunt printre puținele categorii mari la care România vinde mai mult decât cumpără. La medicamente cumpără de trei ori mai mult decât vinde.'};
  filtru($('cm-f'),[['tari','După țară'],['prod','După produs']],k,z=>{k=z;ar()});ar()});
}
