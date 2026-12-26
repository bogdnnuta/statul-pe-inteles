// „Ordonanțe de urgență”: câte legi a dat Guvernul fără să treacă întâi prin Parlament. Datele: ordonante.json, din registrul Camerei Deputaților.
{
const{el,nr,deLa,zi,LUNI,bare,linii,filtru,ia,pagina}=CIF,$=i=>document.getElementById(i);
pagina('ordonante',['ordonante.json'],D=>{const A=D.ani,ani=Object.keys(A).map(Number),an0=ani.at(-1),c=(t,b,s)=>{const d=el('div');d.append(el('span','',t),el('b','',b),el('small','',s));return d};
  const ziua=Math.round((Date.parse(D.ultima)-Date.parse(an0+'-01-01'))/864e5)+1,rap=a=>A[a][0]/A[a][1]*100,
   // Anul neterminat se compară după ritm, nu după total
   an1=ani.at(-2),pas=A[an0][0]/ziua*365,din=ani.filter(a=>a<an0&&A[a][0]<=pas).at(-1),ritm=pas<A[an1][0]?`cel mai rar din ${(din??ani[0]-1)+1} încoace`:`mai des decât în ${an1}`;let an=an0,m='n';
  $('or-c').replaceChildren(c(`Ordonanțe în ${an0}`,nr(A[an0][0]),`ultima pe ${zi(D.ultima)}`),c('În medie, una la',deLa(Math.round(ziua/A[an0][0]),'zile'),ritm),c('Schimbă legi care există',nr(A[an0][2]/A[an0][0]*100)+'%','după cuvintele din titlu'));
  const det=()=>{const[o,l,s]=A[an];$('or-z').replaceChildren(el('strong','',`${an}: `),`${deLa(o,'ordonanțe de urgență')} și ${deLa(l,'legi')} votate de Parlament. ${o>l?'Guvernul a dat mai multe acte decât Parlamentul.':`Adică ${nr(rap(an))} la fiecare 100 de legi.`}`)};
  const g=()=>{linii($('or-g'),{t:'Ordonanțe de urgență pe ani',bare:true,s:[{n:m=='n'?'Ordonanțe':'La 100 de legi',c:'var(--c2)',d:Object.fromEntries(ani.filter(a=>a>=1997).map(a=>[a,m=='n'?A[a][0]:+rap(a).toFixed(1)]))}],an,fmt:v=>nr(v),ax:v=>nr(v),semne:[[2000,'record'],[2020,'pandemia']],alege:a=>{an=a;det()}})};
  filtru($('or-m'),[['n','Câte au fost'],['r','La 100 de legi']],m,k=>{m=k;g()});g();det();
  // Guvernele: câte pe lună, ca să se poată compara unul lung cu unul scurt
  let ord='l';const guv=()=>{const G=D.gv.map(x=>({...x,v:x.k/x.zile*30.44})),r=ord=='l'?G.sort((a,b)=>b.v-a.v):G.sort((a,b)=>b.a.localeCompare(a.a));bare($('or-gv'),r.map(x=>({n:x.n,s:`${x.a.slice(0,4)}${x.b?(x.b.slice(0,4)==x.a.slice(0,4)?'':'–'+x.b.slice(0,4)):' – acum'}, ${nr(x.k)} în total`,v:x.v,t:nr(x.v,1),c:x.b?null:'var(--c1)'})))};
  filtru($('or-go'),[['l','Cele mai multe pe lună'],['t','Cele mai noi']],ord,k=>{ord=k;guv()});guv();
  // Lunile
  const S=LUNI.map((_,i)=>ani.reduce((s,a)=>s+D.luni[a][i],0)),mx=Math.max(...S),lu=$('or-l');lu.replaceChildren(...S.map((v,i)=>{const d=el('div',v>mx*.6?'da':''),b=el('i');b.style.height=v/mx*100+'%';d.append(el('b','',nr(v)),b,el('span','',LUNI[i].slice(0,3)));return d}));
  // Titlurile
  const sel=$('or-a'),q=$('or-q'),o=$('or-t');let cat=12,cer=0;sel.replaceChildren(...ani.slice().reverse().map(a=>{const x=el('option','',a);x.value=a;return x}));
  const fara=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const lista=()=>{const eu=++cer;ia(`ordonante/${sel.value}.json`).then(T=>{if(eu!=cer)return;const k=fara(q.value.trim()),r=T.filter(x=>x[3]&&(!k||fara(x[3]).includes(k)||String(x[0])==k)).reverse();
    o.replaceChildren(...r.slice(0,cat).map(x=>{const l=el('li'),a=el('a','',CIF.titlu(x[3]));a.href='https://www.cdep.ro/ords/pls/legis/legis_pck.htp_act?ida='+x[2];a.target='_blank';a.rel='noopener noreferrer';const b=el('b');b.append(a);l.append(b,el('p','',`Ordonanța ${x[0]} din ${zi(x[1])}`));return l}));
    $('or-n').textContent=r.length?`${r.length==1?'Un rezultat':deLa(r.length,'rezultate')} în ${sel.value}`:`Nimic găsit în ${sel.value}. Încearcă alt an.`;$('or-x').hidden=r.length<=cat}).catch(()=>{$('or-n').textContent='Lista nu s-a putut încărca. Încearcă din nou.'})};
  sel.onchange=()=>{cat=12;lista()};q.oninput=()=>{cat=12;lista()};$('or-x').onclick=()=>{cat+=20;lista()};lista();
  LACAT($('or-k1'),{k:'ordonante-luni',t:'În ce luni vin cele mai multe',x:'Două luni din an se văd de departe.'});
  LACAT($('or-k2'),{k:'ordonante-lista',t:`Toate cele ${nr(ani.reduce((s,a)=>s+A[a][0],0))} de ordonanțe`,x:'Cauți după un cuvânt și ajungi la textul oficial.'})});
}
