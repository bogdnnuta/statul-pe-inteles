// „Fișa parlamentarului” și „Cât de unite sunt partidele”: amândouă pornesc doar de la voturile nominale oficiale.
{
const{el,sv,nr,deLa,zi,bare,filtru,pagina,PC}=CIF,$=i=>document.getElementById(i);
const CUL={...PC,'Minorități naționale':'#6B7280',UPR:'#8B5CF6','Neafiliați':'#9CA3AF'},FEL={P:['Pentru','p'],C:['Împotrivă','c'],A:['Abținere','a'],N:['Prezent, nu a votat','n']},MIN=5;
let D=null,C={};
// Pentru fiecare Cameră: voturile, linia fiecărui partid (cel puțin 60% la fel) și cifrele fiecărui om
function calcul(c){if(C[c])return C[c];const V=Object.entries(D.nominal).filter(([,v])=>Object.keys(v)[0]?.startsWith(c)),O=D.parlamentari.filter(p=>p.id.startsWith(c)),L={};
  for(const p of new Set(O.map(o=>o.partid))){if(p=='Neafiliați')continue;const m=O.filter(o=>o.partid==p);if(m.length<3)continue;L[p]=V.map(([,v])=>{const n={P:0,C:0,A:0};for(const o of m)if(n[v[o.id]]!=null)n[v[o.id]]++;const t=n.P+n.C+n.A,k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return{n,t,k,s:t?n[k]/t:0}})}
  const om=new Map(O.map(o=>{let aici=0,la=0,din=0;const alt=[];V.forEach(([id,v],i)=>{const x=v[o.id];if(x)aici++;const l=L[o.partid]?.[i];if(x&&x!='N'&&l&&l.t>2&&l.s>=.6){din++;if(x==l.k)la++;else alt.push(id)}});return[o.id,{o,aici,din,la,alt,pz:V.length?aici/V.length*100:0,cu:din>=MIN?la/din*100:null}]}));
  const med=k=>{const x=[...om.values()].map(z=>z[k]).filter(z=>z!=null);return x.reduce((a,b)=>a+b,0)/(x.length||1)};return C[c]={V,O,L,om,mp:med('pz'),mc:med('cu')}}
const cam=id=>id.startsWith('se')?'se':'cd',numeC={cd:'Camera Deputaților',se:'Senat'},votul=id=>window.VOT?.D?.voturi.find(v=>v.id==id),titlu=id=>{const v=votul(id);return v?window.VOT.ex(v)?.[0]||v.titlu:'Vot din decembrie 2026'};
const cerc=(v,m,b,t,s)=>{const R=52,P=2*Math.PI*R,d=el('div','fi-c'),g=sv('svg',{viewBox:'0 0 128 128','aria-hidden':'true'}),x=a=>[64+Math.sin(a/50*Math.PI),64-Math.cos(a/50*Math.PI)];
  g.append(sv('circle',{cx:64,cy:64,r:R,class:'fi-b'}));if(v!=null)g.append(sv('circle',{cx:64,cy:64,r:R,class:'fi-v','stroke-dasharray':`${v/100*P} ${P}`,transform:'rotate(-90 64 64)'}));
  if(m!=null){const a=m/50*Math.PI,q=r=>[64+Math.sin(a)*r,64-Math.cos(a)*r],[x1,y1]=q(45),[x2,y2]=q(62);g.append(sv('line',{x1,y1,x2,y2,class:'fi-m'}))}
  g.append(sv('text',{x:64,y:74,'text-anchor':'middle'},v==null?'–':nr(v)+'%'));const e=el('div');e.append(el('h3','',t),el('p','',b),el('p','note',s));d.append(g,e);return d};
const semn=x=>{const[t,c]=FEL[x]??['Fără vot înregistrat','f'];return el('span','fi-s '+c,t)};
function voturi(o,k,cate){const L=el('ul','fi-l'),r=k.V.map(([id,v],i)=>({id,x:v[o.id],l:k.L[o.partid]?.[i],d:votul(id)?.data??''})).filter(z=>votul(z.id)).sort((a,b)=>b.d.localeCompare(a.d));
  for(const z of r.slice(...cate)){const li=el('li'),b=el('button','',titlu(z.id)),p=el('p','note',`${zi(z.d)}${votul(z.id).tip=='respingere'?'. Se vota respingerea legii':''}`);b.type='button';b.onclick=()=>window.VOT.deschide(votul(z.id));const d=el('div');d.append(b,p);li.append(d,semn(z.x));
    if(z.l&&z.l.t>2&&z.l.s>=.6)li.append(el('span','fi-p'+(z.x&&z.x!='N'&&z.x!=z.l.k?' alt':''),`Partidul: ${FEL[z.l.k][0].toLowerCase()}`));else li.append(el('span'));L.append(li)}return L}
let ales=null;
function arata(id,mut){const o=D.parlamentari.find(p=>p.id==id);if(!o)return;ales=id;const c=cam(id),k=calcul(c),z=k.om.get(id),r=$('fi-o'),h=el('div','fi-t'),i=el('i');i.style.background=CUL[o.partid]??'var(--gri)';h.append(i,el('h2','',o.nume),el('p','',`${c=='se'?'Senator':'Deputat'} de ${o.judet}, ${o.partid}`));$('fi-q').value=o.nume;
  const n=k.V.length,cc=el('div','fi-2');
  cc.append(cerc(z.pz,k.mp,`A fost la ${z.aici} din ${deLa(n,'voturi')}.`,'Prezent la vot',`Media în ${c=='se'?'Senat':'Cameră'}: ${nr(k.mp)}%`),
    o.partid=='Neafiliați'?cerc(null,null,'Nu face parte din niciun partid.','Votează ca partidul','Nu avem cu ce compara'):z.cu==null?cerc(null,null,`A votat de prea puține ori ca să putem spune.`,'Votează ca partidul',`Media în ${c=='se'?'Senat':'Cameră'}: ${nr(k.mc)}%`):cerc(z.cu,k.mc,z.alt.length?`A votat altfel de ${z.alt.length==1?'o dată':deLa(z.alt.length,'ori')} din ${z.din}.`:`A votat la fel de fiecare dată.`,'Votează ca partidul',`Media în ${c=='se'?'Senat':'Cameră'}: ${nr(k.mc)}%`));
  const T=el('div','ctl'),f=el('a','','Fișa oficială');f.href=o.url;f.target='_blank';f.rel='noopener noreferrer';if(window.URMB)T.innerHTML=window.URMB('om',o.id);T.append(f);
  const l4=el('section');l4.append(el('h3','','Ultimele voturi'),voturi(o,k,[0,4]));
  // Restul: locul lui față de toți ceilalți și toate voturile
  const L=el('section','fi-r'),v=el('div','lac-v'),pg=el('div','fi-h'),toti=[...k.om.values()],sub=toti.filter(x=>x.pz<z.pz).length,egal=toti.filter(x=>x.pz==z.pz).length-1;v.append(el('h3','',sub?`A venit mai des decât ${nr(sub)} din ${deLa(toti.length-1,'colegi')}`:'Nimeni nu a venit mai rar'),el('p','note',`Câți ${c=='se'?'senatori':'deputați'} au venit atât de des la vot. Bara colorată e a lui.${egal?` La egalitate cu ${egal==1?'un coleg':deLa(egal,'colegi')}.`:''}`),pg);
  if(z.alt.length)v.append(el('h3','','Unde a votat altfel decât partidul'),(()=>{const u=el('ul','fi-l');for(const x of z.alt){const li=el('li'),b=el('button','',titlu(x));b.type='button';b.onclick=()=>votul(x)&&window.VOT.deschide(votul(x));li.append(b,semn(D.nominal[x][id]),el('span'));u.append(li)}return u})());
  v.append(el('h3','','Toate celelalte voturi'),voturi(o,k,[4]));L.append(v);
  r.replaceChildren(h,cc,T,l4,L);const tr=x=>Math.min(9,Math.floor(x/10)),H=Array(10).fill(0);for(const x of toti)H[tr(x.pz)]++;const mx=Math.max(...H);pg.append(...H.map((v,i)=>{const d=el('div',i==tr(z.pz)?'da':''),b=el('i');b.style.height=v/mx*100+'%';d.append(el('b','',nr(v)),b,el('span','',i==9?'90–100%':i*10+'–'+(i*10+9)+'%'));return d}));
  LACAT(L,{k:'fisa',t:'Locul față de colegi și toate voturile',x:'Vezi cum stă la prezență și unde a votat altfel decât partidul.'});if(mut)r.scrollIntoView({block:'start',behavior:'smooth'})}
let cerut=null;
pagina('fisa',['parlamentari.json'],d=>{D=d;const O=d.parlamentari.slice().sort((a,b)=>a.nume.localeCompare(b.nume,'ro')),q=$('fi-q'),j=$('fi-j'),s=$('fi-n');
  $('fi-dl').replaceChildren(...O.map(o=>{const x=el('option');x.value=o.nume;x.label=`${o.partid}, ${o.judet}`;return x}));
  j.replaceChildren(new Option('Toate județele',''),...[...new Set(O.map(o=>o.judet))].sort((a,b)=>a.localeCompare(b,'ro')).map(x=>new Option(x,x)));
  const pl=()=>{const l=j.value?O.filter(o=>o.judet==j.value):[];s.replaceChildren(...l.map(o=>{const b=el('button'),i=el('i');i.style.background=CUL[o.partid]??'var(--gri)';b.type='button';b.append(i,o.nume);b.onclick=()=>arata(o.id,1);return b}))};
  j.onchange=pl;q.oninput=()=>{const o=O.find(o=>o.nume==q.value.trim());if(o)arata(o.id)};q.onfocus=()=>q.select();
  // Cine nu a ales pe nimeni vede parlamentarul zilei: altul în fiecare zi, același pentru toată lumea
  const azi=Math.floor(Date.now()/864e5),n=O.length;const gata=()=>{const eu=cerut??ales;$('fi-z').hidden=!!eu;arata(eu??O[azi*173%n].id);cerut=null};if(window.VOT?.D)gata();else addEventListener('voturi:gata',gata,{once:true});
  let nv=calcul('cd').V.length,ns=calcul('se').V.length;$('fi-i').textContent=`Pornim de la ${deLa(nv,'voturi')} din Cameră și ${deLa(ns,'voturi')} din Senat, cele mai vechi din decembrie 2026. Sunt puține, deci cifrele se pot schimba mult. Cine lipsește poate fi ministru, în concediu sau în delegație.`});
window.FISA={deschide(id){cerut=id;if(D){$('fi-z').hidden=true;arata(id)}location.hash='fisa'}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-fisa]');if(b){e.preventDefault();window.FISA.deschide(b.dataset.fisa)}});

/* ---------- Cât de unite sunt partidele ---------- */
pagina('unite',['parlamentari.json'],d=>{D=d;let c='tot',doar='d',ales=null,vi=0;
  const date=()=>{const R={};for(const x of c=='tot'?['cd','se']:[c]){const k=calcul(x);k.V.forEach(([id],i)=>{const tot={P:0,C:0,A:0};for(const y of Object.values(k.V[i][1]))if(tot[y]!=null)tot[y]++;const t=tot.P+tot.C+tot.A;if(doar=='d'&&Math.max(tot.P,tot.C,tot.A)/t>=.9)return;
      for(const p in k.L){if(p=='Minorități naționale')continue;const l=k.L[p][i];if(l.t<3)continue;(R[p]??=[]).push({id,x,...l})}})}
    return Object.entries(R).filter(([,l])=>l.length>=MIN).map(([p,l])=>({p,l,v:l.reduce((s,z)=>s+z.s,0)/l.length*100})).sort((a,b)=>b.v-a.v)};
  const vot=r=>{const p=r.find(x=>x.p==ales)??r[0];if(!p)return;const l=p.l.slice().sort((a,b)=>a.s-b.s);vi=Math.min(vi,l.length-1);const z=l[vi],V=D.nominal[z.id],m=D.parlamentari.filter(o=>o.partid==p.p&&cam(o.id)==z.x),g=el('div','un-p');
    for(const f of['P','C','A','N',undefined]){const w=m.filter(o=>V[o.id]==f);if(!w.length)continue;const x=el('div'),s=el('div','un-d');for(const o of w){const b=el('button','fi-s '+(FEL[f]?.[1]??'f'));b.type='button';b.setAttribute('aria-label',o.nume);b.dataset.tt=`${o.nume}|${o.judet}`;b.onclick=()=>window.FISA.deschide(o.id);s.append(b)}x.append(el('h4','',`${FEL[f]?.[0]??'Fără vot înregistrat'}: ${w.length}`),s);g.append(x)}
    const n=el('div','un-n'),a=el('button','','Votul dinainte'),b=el('button','','Votul următor');a.type=b.type='button';a.disabled=!vi;b.disabled=vi>=l.length-1;a.onclick=()=>{vi--;vot(r)};b.onclick=()=>{vi++;vot(r)};n.append(a,el('span','',`${vi+1} din ${l.length}`),b);
    $('un-v').replaceChildren(el('h3','',`${p.p}, vot cu vot`),el('p','note','Întâi voturile la care partidul a fost cel mai împărțit. Fiecare punct e un om.'),el('p','fr',titlu(z.id)),el('p','note',`${numeC[z.x]}${votul(z.id)?', '+zi(votul(z.id).data):''}`),g,n)};
  const tot=()=>{const r=date();if(!r.length){$('un-b').replaceChildren(el('p','','Încă nu sunt destule voturi ca să putem compara.'));$('un-z').textContent='';return}if(!r.some(x=>x.p==ales))ales=r.at(-1).p;const a=r[0],b=r.at(-1);
    $('un-z').replaceChildren('Cel mai unit: ',el('strong','',a.p),a.v>99.5?', aproape toți votează la fel. Cel mai împărțit: ':`, ${nr(a.v)} din 100 votează la fel. Cel mai împărțit: `,el('strong','',b.p),`, ${nr(b.v)} din 100.`);
    bare($('un-b'),r.map(x=>({k:x.p,n:x.p,s:deLa(x.l.length,'voturi'),v:x.v,t:nr(x.v,x.v>99.95?0:1)+'%',c:CUL[x.p]})),{max:100,ales,alege:k=>{ales=k;vi=0;tot()}});vot(r)};
  filtru($('un-c'),[['tot','Tot Parlamentul'],['cd','Camera Deputaților'],['se','Senat']],c,k=>{c=k;vi=0;tot()});filtru($('un-d'),[['d','Doar voturile disputate'],['t','Toate voturile']],doar,k=>{doar=k;vi=0;tot()});
  tot();addEventListener('voturi:gata',tot);LACAT($('un-k'),{k:'unite',t:'Cine a ieșit din rând, vot cu vot',x:'Vezi fiecare om, la fiecare vot la care partidul s-a împărțit.'})});
}
