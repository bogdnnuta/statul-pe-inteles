// Economia, pe înțeles: inflația, ce se scumpește, ce face fiecare decizie, bugetul statului ca bugetul unei familii, PIB-ul și salariile.
{
const{el,nr,mare,zi,bare,linii,tabel,filtru,pagina,LUNI}=CIF,$=i=>document.getElementById(i),C1='var(--c1)',C2='var(--c2)',proc=(v,z=1)=>nr(v,z)+'%';
const lunaN=l=>`${LUNI[+l.slice(5)-1]} ${l.slice(0,4)}`,leiN=v=>{v=Math.round(v);const q=v%100;return`${nr(v)} ${v>19&&(q==0||q>19)?'de ':''}lei`};
const suma=(i,min,max)=>{const v=parseFloat(i.value.replace(/[.\s]/g,'').replace(',','.'));return v>=min&&v<=max?v:null};

/* ---------- Ce se întâmplă dacă… : direcția obișnuită, din manualele de economie ---------- */
// [nume, cine hotărăște, pașii, [prețuri, rate la bancă, locuri de muncă, banii statului], exemplu]; 1 cresc, -1 scad, 0 aproape la fel
const DEC={
 dob:['Banca Națională crește dobânda','Banca Națională',['Băncile dau împrumuturi mai scumpe.','Oamenii și firmele împrumută mai puțin și cumpără mai puțin.','Magazinele nu mai pot scumpi la fel de ușor.'],[[-1,'cresc mai încet'],[1,'cresc'],[-1,'se fac mai puține'],[-1,'dobânzi mai mari la datorie']]],
 tva:['Statul crește TVA','Guvernul și Parlamentul',['Taxa din prețul fiecărui produs devine mai mare.','Magazinele pun diferența în preț.','Oamenii cumpără mai puțin din aceiași bani.'],[[1,'sar o dată'],[0,'aproape la fel'],[-1,'se fac mai puține'],[1,'intră mai mulți bani']],'În august 2025, TVA a crescut de la 19% la 21%.'],
 chelt:['Statul cheltuie mult mai mult','Guvernul și Parlamentul',['Mai mulți bani ajung la oameni și la firme.','Se cumpără mai mult. Dacă nu se și produce mai mult, prețurile urcă.','Diferența se împrumută și se plătește cu dobândă.'],[[1,'cresc mai repede'],[1,'cresc'],[1,'se fac mai multe'],[-1,'deficit și datorie mai mari']]],
 taie:['Statul taie din cheltuieli','Guvernul și Parlamentul',['Mai puțini bani ajung la oameni și la firme.','Se cumpără mai puțin și economia încetinește.','Statul împrumută mai puțin, deci plătește mai puține dobânzi.'],[[-1,'cresc mai încet'],[-1,'pot scădea, în timp'],[-1,'se fac mai puține'],[1,'deficit mai mic']]],
 petrol:['Se scumpește petrolul','Nimeni din România',['Benzina și motorina costă mai mult.','Transportul se scumpește, deci și marfa din magazine.','Oamenilor le rămân mai puțini bani pentru restul.'],[[1,'cresc'],[1,'pot rămâne mari'],[-1,'se fac mai puține'],[-1,'cheltuieli mai mari']]],
 leu:['Leul slăbește față de euro','Piața, cu Banca Națională',['Ce vine din străinătate costă mai mulți lei.','Ratele și chiriile în euro cresc.','Firmele care vând în străinătate câștigă mai mult.'],[[1,'cresc'],[1,'cresc cele în euro'],[0,'depinde de firmă'],[-1,'datoria în euro costă mai mult']]],
 sal:['Cresc toate salariile','Firmele și statul',['Oamenii au mai mulți bani de cheltuit.','Dacă firmele produc și ele mai mult, toată lumea câștigă.','Dacă nu, pun salariile în preț și scumpirea mănâncă din mărire.'],[[1,'cresc'],[0,'aproape la fel'],[0,'depinde de firmă'],[1,'mai multe taxe încasate']]]};
const EF=['Prețurile','Ratele la bancă','Locurile de muncă','Banii statului'],SAG={1:'M12 19V5M6 11l6-6 6 6',0:'M5 12h14','-1':'M12 5v14M6 13l6 6 6-6'};
const sageata=d=>{const s=el('span','ec-s');s.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SAG[d]}"/></svg>`;return s};
function decizii(){let k='dob';const L=$('ec-dl'),o=$('ec-do'),ar=()=>{for(const b of L.children)b.setAttribute('aria-pressed',b.dataset.k==k);const[n,cine,pasi,ef,ex]=DEC[k],p=el('ol','ec-p'),u=el('ul','ec-ef');
   for(const x of pasi)p.append(el('li','',x));ef.forEach(([d,t],i)=>{const l=el('li'),x=el('div');x.append(el('b','',EF[i]),el('span','',t));l.append(sageata(d),x);u.append(l)});
   o.replaceChildren(el('p','ec-c',`Hotărăște: ${cine}`),el('h3','',n),p,u,...(ex?[el('p','note',ex)]:[]))};
 L.replaceChildren(...Object.entries(DEC).map(([z,[n]])=>{const b=el('button','',n);b.type='button';b.dataset.k=z;b.onclick=()=>{k=z;ar();if(innerWidth<900)o.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};return b}));ar()}

pagina('economie',['economie.json','buget.json'],(D,Z)=>{const B=Z.b,ref=lunaN(D.luna);
  // Patru cifre, fiecare duce la explicația ei
  const tr=Object.keys(D.trima).sort().at(-1),dt=D.trima[tr],t4=[['Inflația',proc(D.rata[0]),`într-un an, până în ${ref}`,'ec-inf'],['Dobânda Băncii Naționale',proc(D.bnr.dob),`hotărâtă pe ${zi(D.bnr.la)}`,'ec-dec'],['Deficitul',proc(-B.p_B9[2025]),'din economie, în 2025','ec-fam'],['Economia',(dt>0?'+':'−')+proc(Math.abs(dt)),`în iulie–septembrie ${tr.slice(0,4)}, față de anul trecut`,'ec-pib']];
  if(!/Q3$/.test(tr))t4[3][2]=`în trimestrul ${tr.at(-1)} din ${tr.slice(0,4)}, față de anul trecut`;
  $('ec-4').replaceChildren(...t4.map(([t,b,s,u])=>{const x=el('button');x.type='button';x.append(el('span','',t),el('b','',b),el('small','',s));x.onclick=()=>$(u).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return x}));

  // Inflația: ce mai cumperi cu aceiași bani
  const ani=Object.keys(D.pret).filter(a=>a!='acum'),R=$('ec-r'),S=$('ec-v'),G=$('ec-g');R.min=ani[0];R.max=ani.at(-1);R.value=2015;G.replaceChildren(...Array.from({length:100},()=>el('i')));
  const infl=()=>{const a=R.value,v=suma(S,1,1e8);$('ec-ra').textContent=a;$('ec-ve').textContent=v?'':'Scrie o sumă între 1 și 100.000.000 de lei.';if(!v)return;const f=D.pret.acum/D.pret[a],ram=Math.round(100/f);
    [...G.children].forEach((x,i)=>x.classList.toggle('dus',i>=ram));$('ec-a').textContent=leiN(v*f);$('ec-at').textContent=`îți trebuie azi ca să cumperi ce cumpărai cu ${leiN(v)} în ${a}.`;$('ec-b').textContent=`Dacă i-ai ținut la saltea, cu cei ${leiN(v)} cumperi azi cât cumpărai atunci cu ${leiN(v/f)}. Din 100 de lei au rămas ${ram}.`};
  R.oninput=S.oninput=infl;infl();
  $('ec-rt').textContent=`În ${ref}, prețurile erau cu ${proc(D.rata[0])} mai mari decât cu un an înainte. Media din Uniunea Europeană: ${proc(D.rata[1])}. Ținta Băncii Naționale este 2,5%.`;
  linii($('ec-ig'),{t:'Inflația pe ani',s:[{n:'România',c:C2,d:D.inf},{n:'Media UE',c:'var(--cb)',d:D.inf_ue}],fmt:v=>proc(v),ax:v=>nr(v)+'%',prag:[2.5,'ținta, 2,5%'],semne:[[2009,'criza'],[2022,'războiul']]});
  $('ec-pr').textContent=`Ce crede Banca Națională că urmează: ${D.bnr.prog.map(([c,v])=>`${proc(v)} în ${c}`).join(', ')}. Este o prognoză și se schimbă la trei luni.`;

  // Ce s-a scumpit
  let u=1;const cat=()=>{const r=[...D.cat].sort((a,b)=>b[u]-a[u]);bare($('ec-cb'),r.map(x=>({n:x[0],v:x[u],t:'+'+proc(x[u],u-1),m:D.cat_tot[u-1]})));$('ec-cz').textContent=u==1?`Linia arată media: +${D.cat_tot[0]}% din decembrie 2019. Cel mai mult: ${r[0][0].toLowerCase()} și ${r[1][0].toLowerCase()}.`:`Linia arată media: +${proc(D.cat_tot[1])} într-un an. Cel mai mult: ${r[0][0].toLowerCase()}.`};
  filtru($('ec-cf'),[['1','Din 2019'],['2','În ultimul an']],'1',k=>{u=+k;cat()});cat();
  decizii();

  // Statul ca o familie: aceleași proporții, alt număr de zerouri
  const F=$('ec-f'),V=B.m_TR[2025],fam=()=>{const v=suma(F,500,1e6);$('ec-fe').textContent=v?'':'Scrie un venit între 500 și 1.000.000 de lei.';if(!v)return;const k=v/V,x=m=>leiN(m*k),r=[['Câștigă pe lună',x(V),'Taxe, contribuții și fonduri europene.','venituri'],['Cheltuie pe lună',x(B.m_TE[2025]),'Pensii, salarii, spitale, drumuri, dobânzi.','cheltuieli'],['Împrumută în fiecare lună',x(-B.m_B9[2025]),'Ce lipsește ca să ajungă banii. Asta este deficitul.','deficit'],['Din care dobânzi la împrumuturi vechi',x(B.m_D41PAY[2025]),'Cât costă, pe lună, banii deja împrumutați.','dobânzi'],['Are de dat înapoi',leiN(B.m_GD[2025]*k*12),'Toate împrumuturile strânse până acum. Asta este datoria.','datorie']];
    r[3][0]='Plătește dobânzi pe lună';
    $('ec-fl').replaceChildren(...r.map(([n,s,t,c],i)=>{const l=el('li',i==2?'da':i==4?'tot':''),d=el('div');d.append(el('b','',n),el('span','',t));l.append(d,el('strong','',s));return l}));
    $('ec-fz').textContent=`În realitate, în 2025 statul a adunat ${mare(V*1e6)} și a cheltuit ${mare(B.m_TE[2025]*1e6)}.`};F.oninput=fam;fam();
  // Pe ce se duc 100 de lei
  const N={10:'Pensii și ajutoare','07':'Sănătate','01':'Conducere și dobânzi','04':'Economie și transport','09':'Școli','03':'Poliție și justiție','02':'Armată'},an=Object.keys(Z.c.m01).sort().at(-1),tot=Object.keys(Z.c).filter(k=>k[0]=='m').reduce((s,k)=>s+(Z.c[k][an]??0),0),rd=Object.entries(N).map(([k,n])=>({n,v:Z.c['m'+k][an]/tot*100}));rd.push({n:'Restul',v:100-rd.reduce((s,x)=>s+x.v,0)});
  bare($('ec-sb'),rd.sort((a,b)=>(a.n=='Restul')-(b.n=='Restul')||b.v-a.v).map(x=>({...x,t:nr(x.v,1)+' lei'})));$('ec-sa').textContent=`Din 100 de lei cheltuiți de stat în ${an}.`;

  // PIB
  const p=D.lei,q=k=>p[k]/p.B1GQ*100,ex=q('P7')-q('P6');$('ec-pt').textContent=`În 2025, România a produs bunuri și servicii de ${mare(p.B1GQ*1e6).replace(/^([\d.]*(?:[2-9]\d|00)) mil/,'$1 de mil')}. Suma aceasta se numește PIB. Din fiecare 100 de lei:`;
  bare($('ec-pb'),[{n:'Au cumpărat oamenii',v:q('P31_S14_S15'),s:'Mâncare, chirii, haine, servicii'},{n:'S-au investit',v:q('P5G'),s:'Clădiri, drumuri, utilaje, mărfuri puse pe stoc'},{n:'A cheltuit statul',v:q('P3_S13'),s:'Școli, spitale, poliție'}].map(x=>({...x,t:nr(x.v)+' lei'})));
  $('ec-pe').textContent=`Împreună trec de 100, pentru că ${nr(ex)} lei au plecat afară: țara cumpără din străinătate mai mult decât vinde.`;
  linii($('ec-pg'),{t:'Cu cât a crescut economia',s:[{n:'Creșterea economiei',c:C1,d:D.pib}],bare:true,min:0,fmt:v=>(v>0?'+':'')+proc(v),ax:v=>nr(v)+'%',semne:[[2009,'criza'],[2020,'pandemia']]});
  const tk=Object.keys(D.trim).sort(),neg=tk.filter((t,i)=>D.trim[t]<0&&(D.trim[tk[i-1]]<0||D.trim[tk[i+1]]<0)),nt=t=>`trimestrul ${{1:'I',2:'II',3:'III',4:'IV'}[t.at(-1)]} din ${t.slice(0,4)}`;
  $('ec-rc').textContent=`Când economia scade două trimestre la rând, se spune că țara e în recesiune.${neg.length>1?` Așa a fost din ${nt(neg[0])} până în ${nt(neg.at(-1))}.`:''}${D.trim[tk.at(-1)]>0&&neg.length>1&&neg.at(-1)<tk.at(-1)?` În ${nt(tk.at(-1))} economia a crescut din nou, cu ${proc(D.trim[tk.at(-1)])} față de trimestrul de dinainte.`:''}`;
  const pp=Object.keys(D.pps).sort().at(-1);$('ec-pp').textContent=`Ca să compari țări, se împarte PIB-ul la locuitori și se ține cont de prețuri. În 2000, România era la ${nr(D.pps[2000])}% din media europeană. În ${pp}, la ${nr(D.pps[pp])}%.`;

  // Salarii și prețuri, amândouă pornite de la 100 în 2018
  const sl=Object.keys(D.sal).sort(),ds=Object.fromEntries(sl.map(a=>[a,D.sal[a]/D.sal[sl[0]]*100])),dp=Object.fromEntries(sl.map(a=>[a,D.pret[a]/D.pret[sl[0]]*100])),ul=sl.at(-1),cs=ds[ul]-100,cp=dp[ul]-100,real=(ds[ul]/dp[ul]-1)*100;
  $('ec-sz').textContent=`Din ${sl[0]} până în ${ul}, salariul mediu brut a crescut cu ${nr(cs)}%, iar prețurile cu ${nr(cp)}%. Deci din salariul mediu se poate cumpăra cu aproximativ ${nr(real)}% mai mult.`;
  linii($('ec-sg'),{t:'Salariile și prețurile',s:[{n:'Salarii',c:C1,d:ds},{n:'Prețuri',c:C2,d:dp}],umplu:[0,1],min:100,fmt:v=>`${nr(v)} (${v>=100?'+':''}${nr(v-100)}%)`,ax:v=>nr(v)});
  $('ec-som').textContent=`Șomajul: ${proc(D.som[1])} în ${lunaN(D.som[0])}, față de ${proc(D.som[2])} în Uniunea Europeană. Se numără doar cei care caută de lucru, nu toți cei care nu lucrează.`;
  $('ec-la').textContent=zi(D.la)});
}
