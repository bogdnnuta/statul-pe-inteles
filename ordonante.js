// „Ordonanțe de urgență”: fiecare punct e una. Apeși pe un an, pe un guvern sau cauți un cuvânt, iar punctele se aprind.
// Datele: ordonante.json (numărătoarea) și ordonante/AN.json (titlurile), din registrul Camerei Deputaților.
{
const{el,nr,deLa,zi,LUNI,ia,pagina}=CIF,$=i=>document.getElementById(i),de=(n,u,m)=>n==1?u:deLa(n,m);
const fara=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),lit=t=>t[0].toUpperCase()+t.slice(1),nume=g=>g.n.split(' ').at(-1);
// Titlurile oficiale vin des fără ș și ț, iar uneori cu „?” în loc de ghilimele. Repar doar cuvintele despre care nu e nicio îndoială.
const REP=[[/\bsi\b/g,'și'],[/urgent[ăa](?![a-zăâîșț])/g,'urgență'],[/([Oo])rdonant/g,'$1rdonanț'],[/activităti/g,'activități'],[/autorităti/g,'autorități'],[/finantare/g,'finanțare'],[/functiona/g,'funcționa'],[/\bunitătil/g,'unitățil'],[/institutii/g,'instituții'],[/investitii/g,'investiții'],[/protectia/g,'protecția'],[/organizatii/g,'organizații'],[/(^|\s)\?([A-ZȘȚÎÂĂ][^?]*)\?(?![a-zăâîșț])/g,'$1„$2”'],[/ \?i /g,' și ']];
const titlu=t=>t?REP.reduce((s,[a,b])=>s.replace(a,b),CIF.titlu(t)):'Fără titlu în registru';
pagina('ordonante',['ordonante.json'],D=>{
  const AN=Object.keys(D.ani).map(Number),U=AN.at(-1),G=D.gv,ritm=G.map(g=>g.k/g.zile*30.44),ord=[...ritm].sort((a,b)=>b-a),S=LUNI.map((_,i)=>AN.reduce((s,a)=>s+D.luni[a][i],0)),inG=(o,g)=>o.d>=g.a&&(!g.b||o.d<g.b);
  // Punctele se desenează imediat din numărătoare; data și titlul fiecăreia vin după aceea
  const T=AN.flatMap(a=>{let k=0;return D.luni[a].flatMap((n,l)=>Array.from({length:n},()=>({a,k:k++,l})))});let M={m:'an',v:U},ales=[],cat=8,P=[],h=null,la0=0;
  // Titlurile vin pe ani, doar când e nevoie de ele: anul ales la deschidere, toți anii la căutare. Cel mult șase fișiere deodată.
  const luat={},unul=a=>luat[a]??=ia(`ordonante/${a}.json`).catch(()=>ia(`ordonante/${a}.json`)).then(l=>{const o=T.filter(o=>o.a==a);l.slice().sort((x,y)=>x[1].localeCompare(y[1])||x[0]-y[0]).forEach((x,i)=>o[i]&&Object.assign(o[i],{nr:x[0],d:x[1],id:x[2],t:titlu(x[3]),f:fara(x[3]||'')}))}).catch(e=>{delete luat[a];throw e});
  const incarca=async(ani=AN)=>{const r=[...ani];await Promise.all(Array.from({length:6},async()=>{while(r.length)await unul(r.shift())}))},plin=()=>T.every(o=>o.d);
  const zileU=Math.round((Date.parse(D.ultima)-Date.parse(U+'-01-01'))/864e5)+1,pas=D.ani[U][0]/zileU*365,din=(AN.filter(a=>a<U&&D.ani[a][0]<=pas).at(-1)??AN[0]-1)+1;
  const opt=(s,L)=>s.replaceChildren(...[['','Oricare'],...L].map(([v,t])=>{const o=el('option','',t);o.value=v;return o}));
  opt($('or-gu'),G.map((g,i)=>[i,`${g.n}, ${g.a.slice(0,4)}${g.b?'':' – acum'}`]).reverse());opt($('or-lu'),LUNI.map((l,i)=>[i,lit(l)]));
  function text(){const n=ales.length,{m,v}=M;let a,b;
    if(m=='an'){const[o,l]=D.ani[v],pe=Math.round((v==U?zileU:365)/o);a=[o,`în ${v}`];b=(v==U?`Una la ${de(pe,'zi','zile')}, ${pas>=D.ani[AN.at(-2)][0]?`mai des decât în ${AN.at(-2)}`:din>AN[0]?`cel mai rar ritm din ${din} încoace`:'cel mai rar ritm de până acum'}. `:o==Math.max(...AN.map(x=>D.ani[x][0]))?'Cele mai multe într-un singur an. ':v==AN[0]?'Registrul începe cu acest an. ':`Una la ${de(pe,'zi','zile')}. `)+`Parlamentul a votat ${de(l,'o lege','legi')} în același an.`}
    else if(m=='gu'){const g=G[v],loc=ord.indexOf(ritm[v])+1;a=[g.k,`sub Guvernul ${nume(g)}`];b=`Cam ${nr(Math.round(ritm[v]))} pe lună, ${loc==1?'cel mai des dintre toate guvernele':loc==G.length?'cel mai rar dintre toate guvernele':`locul ${loc} din ${G.length} guverne`}.`+(g.dem&&g.indem===0?` Niciuna în cele ${de(g.dem,'zi','zile')} de după demitere.`:'')}
    else if(m=='lu'){const loc=[...S].sort((x,y)=>y-x).indexOf(S[v])+1;a=[n,`în ${LUNI[v]}`];b=loc==1?`E luna cu cele mai multe ordonanțe${v==5?', chiar înainte de vacanța Parlamentului':''}.`:loc==12?'E luna cu cele mai puține.':`Locul ${loc} din 12 luni, toți anii la un loc.`}
    else if(m=='q'){const pe=AN.map(x=>[ales.filter(o=>o.a==x).length,x]).sort((x,y)=>y[0]-x[0])[0];a=[n,`despre „${v}”`];b=n?n==1?`Este din ${pe[1]}.`:`Cele mai multe, ${nr(pe[0])}, sunt din ${pe[1]}.`:'Caută alt cuvânt sau doar începutul lui.'}
    else{a=[n,`din ${AN[0]} încoace`];b='Alege un an, un guvern sau o lună. Ori caută un cuvânt.'}
    $('or-1').replaceChildren(el('i','',nr(a[0])),' '+a[1]);$('or-2').textContent=b}
  function lista(){$('or-lt').textContent=ales.length?({an:`Ordonanțele din ${M.v}`,gu:`Ordonanțele Guvernului ${G[M.v]&&nume(G[M.v])}`,lu:`Ordonanțele din ${LUNI[M.v]}`,q:`Titluri care conțin „${M.v}”`,to:'Cele mai noi ordonanțe'})[M.m]:'Niciun rezultat';if(ales.some(o=>!o.d)){$('or-li').replaceChildren();$('or-x').hidden=true;return}
    const r=[...ales].sort((x,y)=>y.d.localeCompare(x.d)||y.nr-x.nr);$('or-li').replaceChildren(...r.slice(0,cat).map(o=>{const l=el('li'),a=el('a'),e=el('em','','↗');a.href='https://www.cdep.ro/ords/pls/legis/legis_pck.htp_act?ida='+o.id;a.target='_blank';a.rel='noopener noreferrer';e.setAttribute('aria-hidden','true');a.append(el('time','',zi(o.d)),el('span','',o.t),e);l.append(a);return l}));$('or-x').hidden=r.length<=cat}
  let cerere=0;async function alege(m,v){const eu=++cerere;
    if((m=='gu'||m=='q')&&!plin()){$('or-2').textContent='Se încarcă titlurile…';try{await incarca()}catch{if(eu==cerere)$('or-2').textContent='Titlurile nu s-au putut încărca. Încearcă din nou.';return}if(eu!=cerere)return}
    M={m,v};cat=8;const k=m=='q'&&fara(v);ales=m=='an'?T.filter(o=>o.a==v):m=='gu'?T.filter(o=>inG(o,G[v])):m=='lu'?T.filter(o=>o.l==v):m=='q'?T.filter(o=>o.f.includes(k)):T;const s=new Set(ales);for(const o of T){o.din=o.on??0;o.la=s.has(o)?1:0}
    if(m!='q')$('or-q').value='';$('or-gu').value=m=='gu'?v:'';$('or-lu').value=m=='lu'?v:'';c.setAttribute('aria-valuenow',m=='an'?v:U);c.setAttribute('aria-valuetext',m=='an'?`${v}: ${deLa(ales.length,'ordonanțe')}`:'niciun an ales');$('or-to').style.visibility=m=='to'?'hidden':'';text();lista();la0=performance.now();mers();
    if(ales.some(o=>!o.d))incarca(m=='an'?[v]:AN).then(()=>{if(eu==cerere)lista()}).catch(()=>{if(eu==cerere)$('or-lt').textContent='Titlurile nu s-au putut încărca'})}
  // Desenul: pe calculator anii stau în coloane, pe telefon pe rânduri. Sub ei, guvernele, pe aceeași axă de timp.
  const c=$('or-d').querySelector('canvas'),x=c.getContext('2d'),tp=$('or-tp'),F='400 14px "IBM Plex Sans",Arial';let W=0,H,tel,Z={},C={};c.setAttribute('aria-valuemin',AN[0]);c.setAttribute('aria-valuemax',U);
  const culori=()=>{const e=el('i');$('ordonante').append(e);for(const k of['pt','act','ink','dim']){e.style.color=`var(--${k})`;C[k]=getComputedStyle(e).color}e.remove()};
  function asaza(){W=c.clientWidth;if(!W)return;tel=W<640;const dp=devicePixelRatio||1;
    if(tel){const x0=44,p=(W-x0-2)/100,rh=p*3+7;H=AN.length*rh+4;P=T.map(o=>({x:x0+(o.k/3|0)*p+p/2,y:(o.a-AN[0])*rh+o.k%3*p+p/2+2,r:p*.42}));Z={p,rh}}
    else{const cw=W/AN.length,p=Math.min((cw-7)/5,7.6),hs=Math.ceil(Math.max(...AN.map(a=>D.ani[a][0]))/5)*p;H=hs+78;P=T.map(o=>({x:(o.a-AN[0])*cw+o.k%5*p+p/2,y:hs-(o.k/5|0)*p-p/2,r:p*.38}));Z={cw,p,hs}}
    c.style.height=H+'px';c.width=W*dp;c.height=H*dp;x.setTransform(dp,0,0,dp,0,0);culori();des()}
  function des(){if(!W)return;x.clearRect(0,0,W,H);for(const f of[0,1]){x.fillStyle=f?C.act:C.pt;T.forEach((o,i)=>{const on=o.on??0;if(f?!on:on>=1)return;x.globalAlpha=f?on:1;x.beginPath();x.arc(P[i].x,P[i].y,P[i].r*(1+.12*on*f),0,7);x.fill()})}x.globalAlpha=1;
    if(h!=null){x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.arc(P[h].x,P[h].y,P[h].r+3,0,7);x.stroke()}
    x.font=F;x.textBaseline='middle';const eA=a=>M.m=='an'&&M.v==a;
    if(tel){x.textAlign='left';AN.forEach((a,i)=>{if(!eA(a)&&(a%5||M.m=='an'&&Math.abs(M.v-a)<2))return;x.fillStyle=eA(a)?C.act:C.dim;x.fillText(a,0,i*Z.rh+Z.p*1.5+2)});return}
    const{cw,hs,p}=Z;x.textAlign='center';AN.forEach((a,i)=>{if(cw<46&&a%2&&!eA(a))return;if(cw<46&&!eA(a)&&M.m=='an'&&Math.abs(M.v-a)==1)return;x.fillStyle=eA(a)?C.act:C.dim;x.fillText(a,Math.max(i*cw+p*2.5,x.measureText(a).width/2),hs+18)});
    x.textAlign='left';const f=d=>{const[a,l,z]=d.split('-').map(Number);return(a-AN[0]+(l-1+z/31)/12)*cw};Z.g=G.map((g,i)=>{const l=Math.max(f(g.a),0),r=g.b?f(g.b):f(D.la),s=M.m=='gu'&&M.v==i,n=nume(g),w=x.measureText(n).width;x.fillStyle=s?C.act:C.pt;x.fillRect(l,hs+40,Math.max(r-l-3,3),s?5:3);if(!s&&w<r-l-8){x.fillStyle=C.dim;x.fillText(n,l,hs+62)}return[l,r]});
    if(M.m=='gu'){const n=nume(G[M.v]),w=x.measureText(n).width,L=Math.min(Z.g[M.v][0],W-w);x.clearRect(L-8,hs+52,w+16,22);x.fillStyle=C.act;x.fillText(n,L,hs+62)}}
  const lin=matchMedia('(prefers-reduced-motion:reduce)');let cadru=0;function mers(){cancelAnimationFrame(cadru);const t=lin.matches||document.hidden?1:Math.min((performance.now()-la0)/320,1);for(const o of T)o.on=o.din+(o.la-o.din)*t;des();if(t<1)cadru=requestAnimationFrame(mers)}
  const poz=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
  c.onpointermove=e=>{if(e.pointerType=='touch')return;const[X,Y]=poz(e);let b=null,m=70;P.forEach((p,i)=>{const d=(p.x-X)**2+(p.y-Y)**2;if(d<m){m=d;b=i}});if(b===h&&(b==null||!tp.hidden))return;h=b;des();if(b!=null&&!T[b].d){tp.hidden=true;unul(T[b].a).catch(()=>{});return}tp.hidden=b==null;if(b==null)return;const o=T[b],st=P[b].x>W/2;tp.replaceChildren(el('b','',`Ordonanța ${o.nr} din ${zi(o.d)}`),o.t.length>130?o.t.slice(0,128).replace(/\s\S*$/,'')+'…':o.t);tp.style.left=st?'':P[b].x+16+'px';tp.style.right=st?W-P[b].x+16+'px':'';tp.style.top=Math.max(0,Math.min(P[b].y-20,H-130))+'px'};
  c.onpointerleave=()=>{h=null;tp.hidden=true;des()};
  c.onclick=e=>{const[X,Y]=poz(e);if(!tel&&Y>Z.hs+32){const i=Z.g.findIndex(([l,r])=>X>=l&&X<r);if(i>=0)alege('gu',i);return}alege('an',AN[Math.max(0,Math.min(AN.length-1,Math.floor(tel?Y/Z.rh:X/Z.cw)))])};
  c.onkeydown=e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!s)return;e.preventDefault();alege('an',Math.max(AN[0],Math.min(U,(M.m=='an'?M.v:U)+s)))};
  let tq;$('or-q').oninput=()=>{clearTimeout(tq);tq=setTimeout(()=>{const v=$('or-q').value.trim();v.length>1?alege('q',v):v||alege('an',U)},180)};
  $('or-gu').onchange=e=>e.target.value===''?alege('an',U):alege('gu',+e.target.value);$('or-lu').onchange=e=>e.target.value===''?alege('an',U):alege('lu',+e.target.value);$('or-to').onclick=()=>alege('to');$('or-x').onclick=()=>{cat+=20;lista()};
  new ResizeObserver(()=>{if(c.clientWidth!=W)asaza()}).observe($('or-d'));new MutationObserver(()=>{culori();des()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  LACAT($('or-k'),{k:'ordonante-lista',t:'Lista cu titluri',x:'Vezi ce scrie în fiecare și ajungi la textul oficial.'});
  document.fonts.load('14px "IBM Plex Sans"').finally(()=>{asaza();alege('an',U)});
});
}
