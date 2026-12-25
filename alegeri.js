// „Toate alegerile din România”: linia timpului din 1864, rezultatele fiecărei votări și prezența la vot.
CIF.pagina('alegeri',['alegeri.json'],D=>{
const{el,sv,nr,bare,linii,tabel,filtru}=CIF,$=i=>document.getElementById(i),E=D.e,ID=Object.fromEntries(E.map(e=>[e.id,e]));
const T={prez:['Prezidențiale','var(--c2)'],parl:['Parlamentare','var(--c1)'],ue:['Europarlamentare','var(--c4)'],loc:['Locale','var(--c5)'],ref:['Referendumuri','var(--c3)']};
const ER=[[1864,'Vot după avere'],[1919,'România Mare'],[1938,'Dictaturi și război'],[1948,'Comunism'],[1990,'Democrație']],era=a=>ER.findLast(x=>a>=x[0]);
// Culorile partidelor: aceeași familie politică are aceeași culoare în timp
const cul=n=>{const R=[[/^(PNL|Liberal|Înțelegerea)/,'#0057B7'],[/^(PSD|PDSR|FDSN)/,'#C8102E'],[/^FSN/,'#E4572E'],[/^(PD$|PDL|ARD|USD|Alianța D\.A)/,'#F28C28'],[/^USL/,'#A83279'],[/^(PNȚ|Blocul Național-Ț|Partidul Țăr|Țărănesc|Țărăniș)/,'#3E8E41'],[/^Convenția/,'#5B9A3C'],[/^(USR|ADU)/,'#00A8E8'],[/^AUR/,'#D4AF37'],[/^UDMR|Maghiar/,'#1B7F4B'],[/^PRM/,'#22418F'],[/^PP-DD/,'#7B4FA3'],[/^S\.O\.S/,'#1E3A8A'],[/^POT/,'#0E9F8E'],[/^PUNR/,'#B08D57'],[/Conserv|Albii/,'#7A6A9B'],[/^(Partidul Poporului|Alianța Partidului Pop)/,'#C77D2B'],[/^Partidul Național Român/,'#8E3B46'],[/^Uniunea Națională/,'#8A7A3B'],[/^(Frontul (Dem|Unit)|Blocul Partidelor)/,'#B3261E'],[/^Frontul Ren/,'#31527A'],[/^Totul/,'#4B6B3A'],[/^Național-Cre/,'#6E5B4B'],[/^PMP/,'#7C9A3B'],[/^ALDE/,'#3C78C0']];return R.find(([r])=>r.test(n))?.[1]??'var(--gri)'};
let f='toate',ales='2025p';
const lista=()=>E.filter(e=>f=='toate'||e.tip==f);
/* ---------- Linia timpului ---------- */
function timp(){const L=lista(),o=$('ag-t'),w=$('ag-w'),W=Math.max(w.clientWidth,L.length*15+90),H=340,sus=64,jos=H-46,x=i=>46+(i+.5)*(W-60)/L.length,y=p=>jos-p/100*(jos-sus);o.style.width=W+'px';
 const S=sv('svg',{viewBox:`0 0 ${W} ${H}`,width:W,height:H,role:'img','aria-label':'Votările din România, așezate în ordinea anilor. Înălțimea arată prezența la vot.'});
 for(const p of[0,50,100])S.append(sv('line',{x1:40,x2:W,y1:y(p),y2:y(p),class:p?'cf-x':'cf-0'}),sv('text',{x:32,y:y(p)+5,class:'cf-l','text-anchor':'end'},p+(p==100?'%':'')));
 let v=null,an=null,ux=-99;L.forEach((e,i)=>{const r=era(e.an);if(r!=v){v=r;const X=x(i)-(W-60)/L.length/2,n=L.filter(z=>era(z.an)==r).length*(W-60)/L.length;S.append(sv('line',{x1:X,x2:X,y1:14,y2:jos,class:'cf-s'}));if(n>70)S.append(sv('text',{x:X+8,y:26,class:'cf-et'},n>r[1].length*8.4?r[1]:r[1].split(' ')[0]));if(n>70)S.append(sv('text',{x:X+8,y:45,class:'cf-l'},r[0]))}
  if(e.an!=an&&x(i)-ux>44){an=e.an;ux=x(i);S.append(sv('text',{x:x(i),y:H-22,class:'cf-l ag-a','text-anchor':'middle'},e.an))}
  const g=sv('g',{class:'ag-e'+(e.id==ales?' da':''),'data-id':e.id}),c=T[e.tip][1],Y=e.pr?y(e.pr):y(0)-9;if(e.pr)g.append(sv('line',{x1:x(i),x2:x(i),y1:y(0),y2:Y,stroke:c}));g.append(sv('circle',{cx:x(i),cy:Y,r:e.id==ales?8:5.5,...(e.pr?{fill:c}:{fill:'var(--bg)',stroke:c})}),sv('rect',{x:x(i)-7,y:sus-10,width:14,height:jos-sus+14,fill:'transparent'}));g.append(sv('title',{},`${e.an}, ${T[e.tip][0].toLowerCase()}${e.pr?`: au votat ${nr(e.pr,1)}%`:''}`));S.append(g)});
 S.onclick=e=>{const k=e.target.closest('[data-id]')?.dataset.id;if(k)alege(k)};o.replaceChildren(S);
 const i=L.findIndex(e=>e.id==ales);if(i>=0&&W>w.clientWidth)w.scrollLeft=x(i)-w.clientWidth*.62}
function alege(k){ales=k;$('ag-t').querySelectorAll('.ag-e').forEach(g=>{const d=g.dataset.id==k;g.classList.toggle('da',d);g.querySelector('circle').setAttribute('r',d?8:5.5)});detaliu()}
$('ag-w').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();const L=lista(),n=L[L.findIndex(z=>z.id==ales)+d];if(n){alege(n.id);const c=$('ag-t').querySelector('.da circle'),w=$('ag-w');const X=+c.getAttribute('cx');if(X<w.scrollLeft+60||X>w.scrollLeft+w.clientWidth-60)w.scrollLeft=X-w.clientWidth/2}};
/* ---------- Locurile din Parlament, ca puncte într-o sală ---------- */
function sala(R,tot){const P=[];const rn=Math.max(5,Math.round(Math.sqrt(tot/3.1))),rz=[...Array(rn)].map((_,i)=>.42+.58*i/(rn-1)),sm=rz.reduce((a,b)=>a+b,0);let l=tot;rz.forEach((r,i)=>{const n=i==rn-1?l:Math.round(tot*r/sm);l-=n;for(let j=0;j<n;j++){const u=Math.PI*(n>1?j/(n-1):.5);P.push([u,r])}});P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const S=sv('svg',{viewBox:'-108 -106 216 114',class:'ag-s',role:'img','aria-label':'Locurile: '+R.map(r=>`${r[0]} ${r[2]}`).join(', ')}),rp=Math.min(3.6,58/rn/2*.86);let i=0;const pune=(n,c)=>{for(let j=0;j<n&&i<P.length;j++,i++)S.append(sv('circle',{cx:(-Math.cos(P[i][0])*P[i][1]*100).toFixed(1),cy:(-Math.sin(P[i][0])*P[i][1]*100).toFixed(1),r:rp.toFixed(2),fill:c}))};for(const r of R)pune(r[2]||0,cul(r[0]));pune(tot-i,'var(--gri)');return S}
/* ---------- Detaliul unei votări ---------- */
function detaliu(){const e=ID[ales],o=$('ag-d'),c=el('div','ag-c'),r=el('div','ag-r'),L=lista(),i=L.indexOf(e);
 const p=el('p','ag-k'),b=el('i');b.style.background=T[e.tip][1];p.append(b,`${T[e.tip][0]}, ${e.d}`);c.append(p,el('h2','',e.tip=='parl'&&/^Parlament$|^Marea/.test(e.t)?`${e.t} ales${e.t[0]=='M'?'ă':''} în ${e.an}`:e.tip=='prez'?`Președintele ales în ${e.an}`.replace('Președintele ales în 2024','Alegerile anulate din 2024'):e.tip=='ue'?`Europarlamentarii aleși în ${e.an}`:e.tip=='loc'?`${e.t}, ${e.an}`:e.t));
 if(e.x)c.append(el('p','ag-x',e.x));
 if(e.pr){const q=el('p','ag-pr');q.append(el('b','',nr(e.pr,1)+'%'),e.tip=='prez'&&e.pr2?` au venit la vot în primul tur, ${nr(e.pr2,1)}% în al doilea`:' dintre cei cu drept de vot au venit');c.append(q)}
 const s=el('div','ctl'),bt=(t,d)=>{const z=L[i+d],x=el('button','',t);x.disabled=!z;x.onclick=()=>{alege(z.id)};return x};s.append(bt('Votarea dinainte',-1),bt('Votarea următoare',1));c.append(s);
 if(e.tip=='ref'&&e.da){const t=e.da+e.nu,d=el('div','ag-dn'),A=el('i'),B=el('i');A.style.flexGrow=e.da/t;B.style.flexGrow=Math.max(.004,e.nu/t);d.append(A,B);const pr=v=>nr(v/t*100,v/t>.999&&v/t<1||v/t<.001&&v?3:1)+'%',g=el('div','ag-dt');const u=(t,v)=>{const x=el('div');x.append(el('b','',pr(v)),el('span','',`${t}, ${nr(v)} de voturi`));return x};g.append(u('Da',e.da),u('Nu',e.nu));r.append(g,d)}
 const vt=e.v,ru=(l,f)=>{const d=el('div');bare(d,l.map(f),{max:100});return d};
 if(e.f){const t=e.f[0][1]+e.f[1][1];r.append(el('h3','','Turul al doilea'),ru(e.f,([n,v,p])=>({n,s:p,v:v/t*100,t:nr(v/t*100,1)+'%',c:cul(p)})))}
 if(e.r?.length){const areL=e.r.some(x=>x[2]),areV=vt&&e.r.some(x=>x[1]);if(e.tip!='prez'&&areL)r.append(sala(e.r,e.loc));r.append(el('h3','',e.tip=='prez'?e.f?'Primul tur':'Rezultatul':areV?'Voturi':'Locuri'));
  r.append(ru(e.r.filter(x=>areV?x[1]:x[2]),x=>({n:x[0],s:[x[3],areL&&areV&&x[2]?`${x[2]} ${x[2]==1?'loc':x[2]%100>19||x[2]%100==0?'de locuri':'locuri'}`:''].filter(Boolean).join(', '),v:areV?x[1]/vt*100:x[2]/e.loc*100,t:areV?nr(x[1]/vt*100,1)+'%':`${x[2]} din ${e.loc}`,c:cul(x[3]||x[0])})))}
 if(!r.childNodes.length)r.append(el('p','note','Rezultatele pe toată țara nu sunt strânse într-un singur tabel în sursa folosită.'));
 o.replaceChildren(c,r)}
filtru($('ag-f'),[['toate','Toate'],...Object.entries(T).map(([k,[t]])=>[k,t])],f,k=>{f=k;const L=lista();if(!L.some(e=>e.id==ales))ales=L.at(-1).id;timp();detaliu()});
$('ag-f').querySelectorAll('button').forEach(b=>{const t=T[b.dataset.k];if(t){const i=el('i');i.style.background=t[1];b.prepend(i)}});
timp();detaliu();let w=$('ag-w').clientWidth;new ResizeObserver(()=>{const c=$('ag-w').clientWidth;if(c&&c!=w){w=c;timp()}}).observe($('ag-w'));
/* ---------- Prezența și victoriile ---------- */
const pr=t=>Object.fromEntries(E.filter(e=>e.tip==t&&e.an>=1990&&e.pr).map(e=>[e.an,e.pr]));
linii($('ag-p'),{t:'Prezența la vot după 1990',s:[{n:'Prezidențiale',c:T.prez[1],d:pr('prez')},{n:'Europene',c:T.ue[1],d:pr('ue')},{n:'Parlamentare',c:T.parl[1],d:pr('parl')}],fmt:v=>nr(v,1)+'%',ax:v=>nr(v)+'%',dr:120});
const P=E.filter(e=>e.tip=='parl'&&e.loc&&e.r[0]?.[2]&&e.id!='1907'),N=Object.fromEntries(P.map(e=>[e.an,e.r[0]]));
linii($('ag-v'),{t:'Partea din locuri luată de primul clasat',bare:true,s:[{n:'',c:'var(--c1)',d:Object.fromEntries(P.map(e=>[e.an,e.r[0][2]/e.loc*100]))}],fmt:(v,a)=>`${N[a][0]}: ${nr(v)}%`,ax:v=>nr(v)+'%',prag:[50,'jumătate din locuri'],an:2024});
tabel($('ag-tb'),['Votarea','Prezența','Primul clasat'],()=>[...E].reverse().map(e=>[`${T[e.tip][0]}, ${e.d}`,e.pr?nr(e.pr,1)+'%':'necunoscută',e.f?.[0][0]??e.r?.[0]?.[0]??(e.da?e.da>e.nu?'Da':'Nu':'')]),'Vezi toate votările în tabel');
$('ag-fara').textContent=`Pentru alte alegeri de dinainte de 1907 se știe doar că au avut loc, fără rezultate complete: parlamentare în ${D.fara.parl.join(', ')}. La fel, pentru ${D.fara.loc.length} de alegeri locale ținute între 1864 și 1987.`;
});
