// „Cine votează cu cine”: pune aproape parlamentarii care votează la fel. Folosește doar voturile nominale oficiale.
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const CUL={PSD:'#C8102E',AUR:'#D4AF37',PNL:'#0057B7',USR:'#00A8E8','Neafiliați':'#9CA3AF',UDMR:'#008000','Minorități naționale':'#6B7280',UPR:'#8B5CF6','S.O.S. România':'#1E3A8A'},SC={'Minorități naționale':'Minorități','S.O.S. România':'S.O.S.'};
const MIN=6,NS='http://www.w3.org/2000/svg',svg=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e},pc=x=>Math.round(x*100)+'%';
const de=(n,m)=>`${n}${n%100>19||n&&n%100==0?' de':''} ${m}`;
let D=null,cam='cd',G={},ales=null,pereche=null,mod='toti';
/* Fiecare om devine un rând: 1 pentru, -1 împotrivă, 0 abținere, null dacă nu a votat */
function pregateste(c){if(G[c])return G[c];const V=Object.entries(D.nominal).filter(([,v])=>Object.keys(v)[0]?.startsWith(c)),O=D.parlamentari.filter(p=>p.id.startsWith(c)).map(p=>({...p,v:V.map(([,v])=>({P:1,C:-1,A:0})[v[p.id]]??null)}));
  for(const o of O)o.n=o.v.filter(x=>x!=null).length;
  const L={};for(const p of Object.keys(CUL)){const m=O.filter(o=>o.partid==p);if(m.length>2)L[p]=V.map((_,k)=>{const n=[0,0,0];for(const o of m)if(o.v[k]!=null)n[o.v[k]+1]++;const t=n[0]+n[1]+n[2],i=n.indexOf(Math.max(...n));return t>=5&&n[i]/t>=.6?i-1:null})}
  for(const o of O){const l=L[o.partid]??[];o.alt=o.v.map((x,k)=>x!=null&&l[k]!=null&&o.partid!='Neafiliați'&&x!=l[k]?k:-1).filter(k=>k>=0);o.ca=o.v.filter((x,k)=>x!=null&&l[k]!=null).length}
  const g={V:V.map(v=>v[0]),O,L,A:O.filter(o=>o.n>=MIN)};g.pus={};return G[c]=g}
const la=(a,b)=>{let e=0,n=0;for(let k=0;k<a.length;k++)if(a[k]!=null&&b[k]!=null){n++;e+=a[k]==b[k]}return[n?e/n:0,n]};
/* Din toate voturile rămân cele două direcții care îi despart cel mai mult; apoi punctele se împing ca să nu se suprapună */
function aseaza(g,W,H,R){const ck=W+'x'+H;if(g.pus[ck])return g.pus[ck];const m=g.V.length,X=g.A.map(o=>o.v.map((x,k)=>x??g.L[o.partid]?.[k]??0)),med=[...Array(m)].map((_,k)=>X.reduce((s,r)=>s+r[k],0)/X.length);for(const r of X)for(let k=0;k<m;k++)r[k]-=med[k];
  const ax=[];for(let j=0;j<2;j++){let u=[...Array(m)].map((_,k)=>Math.sin(k*(j+1)+1));for(let i=0;i<120;i++){const s=X.map(r=>r.reduce((a,x,k)=>a+x*u[k],0));u=u.map((_,k)=>X.reduce((a,r,q)=>a+r[k]*s[q],0));for(const w of ax){const d=u.reduce((a,x,k)=>a+x*w[k],0);u=u.map((x,k)=>x-d*w[k])}const n=Math.hypot(...u)||1;u=u.map(x=>x/n)}ax.push(u)}
  const P=X.map(r=>ax.map(u=>r.reduce((a,x,k)=>a+x*u[k],0))),sc=(j,L)=>{const v=P.map(p=>p[j]),a=Math.min(...v),b=Math.max(...v);return p=>R*11+(p[j]-a)/(b-a||1)*(L-R*22)},fx=sc(0,W),fy=sc(1,H),T=P.map(p=>[fx(p),fy(p)]),Q=T.map(([x,y],i)=>[x+Math.cos(i*2.4)*Math.sqrt(i%40)*2,y+Math.sin(i*2.4)*Math.sqrt(i%40)*2]),d0=R*2+2.4;
  for(let t=0;t<260;t++){const f=t<200?.03:0;for(let i=0;i<Q.length;i++){Q[i][0]+=(T[i][0]-Q[i][0])*f;Q[i][1]+=(T[i][1]-Q[i][1])*f}
    for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){const dx=Q[j][0]-Q[i][0],dy=Q[j][1]-Q[i][1];if(Math.abs(dx)>d0||Math.abs(dy)>d0)continue;const d=Math.hypot(dx,dy)||.01;if(d<d0){const k=(d0-d)/d/2;Q[i][0]-=dx*k;Q[i][1]-=dy*k;Q[j][0]+=dx*k;Q[j][1]+=dy*k}}
    for(const q of Q){q[0]=Math.max(R+2,Math.min(W-R-2,q[0]));q[1]=Math.max(R+2,Math.min(H-R-2,q[1]))}}
  return g.pus[ck]=Q}
const sus=()=>{if(!D)return;const g=pregateste(cam),n=g.O.filter(o=>o.alt.length).length;RASP('apropiati',n,`din ${g.O.length}`,`${n==1?'Un':'Atâția'} ${cam=='se'?n==1?'senator a':'senatori au':n==1?'deputat a':'deputați au'} votat cel puțin o dată altfel decât partidul. Ceilalți au votat mereu ca el.`)};
function harta(){const s=$('ap-h'),w=s.parentElement.clientWidth;if(!w)return;const mic=w<560,W=mic?420:1000,H=mic?520:560,R=mic?7:8.5,g=pregateste(cam),Q=aseaza(g,W,H,R);s.setAttribute('viewBox',`-14 -14 ${W+28} ${H+28}`);s.replaceChildren();
  const ln=svg('g',{class:'ap-ln'});const puse=[];s.append(ln);g.A.forEach((o,i)=>{o.x=Q[i][0];o.y=Q[i][1];const c=svg('circle',{cx:o.x.toFixed(1),cy:o.y.toFixed(1),r:R,fill:CUL[o.partid],'data-i':i,'data-tt':`${o.nume}|${o.partid}, ${o.judet}`});o.c=c;s.append(c)});
  for(const p of Object.keys(CUL)){const m=g.A.filter(o=>o.partid==p);if(m.length<8||p=='Neafiliați')continue;const med=k=>m.map(o=>o[k]).sort((a,b)=>a-b)[m.length>>1],x=med('x');let y=med('y');for(const[a,b]of puse)if(Math.abs(a-x)<100&&Math.abs(b-y)<24)y=b+26;puse.push([x,y]);const t=svg('text',{x:x.toFixed(0),y:y.toFixed(0),class:'ap-et'});t.textContent=SC[p]??p;s.append(t)}
  marcheaza()}
function marcheaza(){const g=pregateste(cam),s=$('ap-h'),ln=s.querySelector('.ap-ln');if(!ln)return;ln.replaceChildren();const S=ales&&g.A.includes(ales)?rude(ales):null,ap=S&&new Set(S.top);
  for(const o of g.A)o.c.setAttribute('class',S?(o==ales?'eu':ap.has(o)?'ap':'st'):mod=='alt'&&!o.alt.length?'st':'');
  if(S)for(const o of S.top)ln.append(svg('line',{x1:ales.x,y1:ales.y,x2:o.x,y2:o.y}))}
function rude(a){const g=pregateste(cam),R=g.A.filter(o=>o!=a).map(o=>[o,...la(a.v,o.v)]).filter(r=>r[2]>=Math.max(MIN,a.n/2)).sort((x,y)=>y[1]-x[1]||y[2]-x[2]||x[0].nume.localeCompare(y[0].nume,'ro'));return{R,top:R.slice(0,5).map(r=>r[0]),alt:R.filter(r=>r[0].partid!=a.partid).slice(0,3),tot:R.filter(r=>r[1]==1).map(r=>r[0])}}
const nume=o=>{const b=el('button','ap-o'),i=el('i');i.style.background=CUL[o.partid];b.append(i,el('b','',o.nume),el('span','',SC[o.partid]??o.partid));b.onclick=()=>alege(o,1);return b};
const votul=id=>{const v=window.VOT?.D?.voturi.find(x=>x.id==id),b=el('button','ap-v',v?window.VOT.ex(v)?.[0]||v.titlu:'Vot din decembrie');if(v)b.onclick=()=>window.VOT.deschide(v);return b};
function alege(o,derula){ales=o;$('ap-q').value=o?.nume??'';const c=$('ap-c');marcheaza();
  if(!o){c.replaceChildren(el('p','ap-gol','Apasă pe un punct sau caută un nume.'));sus();return}
  const g=pregateste(cam),L=[];RASP('apropiati','',o.nume,`${o.camera=='Senat'?'Senator':'Deputat'} de ${o.judet}, ${o.partid}. ${o.n<MIN?'A votat prea rar ca să putem compara.':'Punctele legate de el sunt cei care votează cel mai des la fel.'}`);
  if(o.n<MIN){L.push(el('p','ap-m',`A votat doar de ${o.n} ori din ${g.V.length}. Sunt prea puține voturi ca să putem compara.`));c.replaceChildren(...L);return}
  const r=rude(o),m=el('p','ap-m');
  if(o.partid=='Neafiliați')m.append('Nu are partid. ',el('strong','',r.tot.length?'Voturile spun cu cine seamănă.':'Nimeni nu votează exact la fel.'));else m.append('Votează ca partidul în ',el('strong','',pc(1-o.alt.length/(o.ca||1))),` din cazuri${o.alt.length?'.':', adică mereu.'}`);
  L.push(m);if(r.tot.length){const n={};for(const x of r.tot)n[x.partid]=(n[x.partid]||0)+1;const t=el('p','ap-m');t.append('Exact la fel votează ',el('strong','',r.tot.length==1?'un coleg':de(r.tot.length,'colegi')),': '+Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([p,k])=>`${SC[p]??p} ${k}`).join(', ')+'.');L.push(t)}
  L.push(el('h3','','Votează cel mai des la fel cu'));const u=el('div','ap-l');for(const x of r.R.slice(0,5)){const d=el('div');d.append(nume(x[0]),el('span','',pc(x[1])));u.append(d)}L.push(u);
  if(o.partid!='Neafiliați'&&r.alt.length){L.push(el('h3','','Din alt partid'));const z=el('div','ap-l');for(const x of r.alt){const d=el('div');d.append(nume(x[0]),el('span','',pc(x[1])));z.append(d)}L.push(z)}
  if(o.alt.length){L.push(el('h3','',`Când a votat altfel decât partidul (${o.alt.length})`));const z=el('div','ap-vl');o.alt.slice(0,6).forEach(x=>z.append(votul(g.V[x])));L.push(z)}
  L.push(el('p','note',`Comparația folosește ${de(o.n,'voturi')} din ${g.V.length}. La egalitate, primii apar cei cu mai multe voturi comune.`));c.replaceChildren(...L);
  if(derula&&innerWidth<1000)c.scrollIntoView({block:'nearest',behavior:'smooth'})}
/* Partidele, două câte două: poziția unui partid este votul a cel puțin 60% din oamenii lui */
function perechi(){const g=pregateste(cam),P=Object.keys(g.L).filter(p=>p!='Neafiliați'),t=$('ap-p');t.style.setProperty('--n',P.length);t.replaceChildren(el('span'));for(const p of P)t.append(el('span','ap-cp',SC[p]??p));
  // Voturile în care toată lumea a fost de acord nu spun nimic
  const dif=g.V.map((_,k)=>new Set(P.map(p=>g.L[p][k]).filter(x=>x!=null)).size>1),A=g.L,cmp=(a,b)=>{const n=[],e=[];g.V.forEach((_,k)=>{if(dif[k]&&A[a][k]!=null&&A[b][k]!=null)(A[a][k]==A[b][k]?e:n).push(k)});return[e,n]};
  if(!pereche||!P.includes(pereche[0])||!P.includes(pereche[1]))pereche=['PSD','PNL'];
  P.forEach((a,i)=>{t.append(el('span','ap-cr',SC[a]??a));P.forEach((b,j)=>{if(i==j){t.append(el('span','ap-ce'));return}const[e,n]=cmp(a,b),x=e.length+n.length?e.length/(e.length+n.length):0,c=el('button','',e.length+n.length?Math.round(x*100):'–');c.style.setProperty('--x',Math.round(x*100)+'%');c.setAttribute('aria-label',`${a} și ${b}: ${pc(x)}`);c.setAttribute('aria-pressed',pereche.includes(a)&&pereche.includes(b));c.onclick=()=>{pereche=[a,b];perechi()};t.append(c)})});
  const[a,b]=pereche,[e,n]=cmp(a,b),o=$('ap-pd'),h=el('p','ap-m');h.append(`${a} și ${b} au votat la fel `,el('strong','',`în ${e.length} din ${de(e.length+n.length,'cazuri')}`),'.');const L=[h];if(n.length){L.push(el('h3','','Unde s-au despărțit'));const z=el('div','ap-vl');n.slice(0,5).forEach(k=>z.append(votul(g.V[k])));L.push(z)}o.replaceChildren(...L)}
function tot(){if(!D)return;const g=pregateste(cam);for(const b of $('ap-f').children)b.setAttribute('aria-pressed',b.dataset.c==cam);for(const b of $('ap-g').children)b.setAttribute('aria-pressed',b.dataset.m==mod);
  $('ap-n').replaceChildren(...g.O.map(o=>{const x=el('option');x.value=o.nume;return x}).sort((a,b)=>a.value.localeCompare(b.value,'ro')));const f=g.O.length-g.A.length;
  $('ap-i').textContent=`${de(g.A.length,'parlamentari')}, ${de(g.V.length,'voturi')} din decembrie 2026.${f?` ${f} au votat prea rar și lipsesc de pe hartă.`:''}`;harta();perechi();if(!ales)sus()}
$('ap-f').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.c==cam)return;cam=b.dataset.c;ales=null;tot();alege(null)};
$('ap-g').onclick=e=>{const b=e.target.closest('button');if(!b)return;mod=b.dataset.m;alege(null);for(const x of $('ap-g').children)x.setAttribute('aria-pressed',x==b)};
// Pe telefon punctele sunt mici: alegem cel mai apropiat de deget
$('ap-h').onclick=e=>{const A=pregateste(cam).A;let i=e.target.dataset?.i,o=i!=null?A[i]:null;if(!o){const m=$('ap-h').getScreenCTM()?.inverse();if(m){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);let b=24;for(const x of A){const d=Math.hypot(x.x-p.x,x.y-p.y);if(d<b){b=d;o=x}}}}alege(o,1)};
const cauta=()=>{const q=$('ap-q').value.trim();if(!q||!D)return;for(const c of[cam,cam=='cd'?'se':'cd']){const o=pregateste(c).O.find(o=>o.nume==q);if(o){if(c!=cam){cam=c;ales=null;tot()}alege(o,1);return}}};$('ap-q').oninput=cauta;
let lw=0;const arata=()=>{if($('apropiati').hidden)return;const w=$('ap-h').parentElement.clientWidth;if(w&&w!=lw){lw=w;tot()}};
function incarca(){if(D)return arata();fetch('parlamentari.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;alege(null);arata()}).catch(()=>{$('ap-i').textContent='Datele nu s-au putut încărca. Reîncarcă pagina.'})}
addEventListener('pagina',e=>{if(e.detail=='apropiati')requestAnimationFrame(incarca)});addEventListener('resize',arata);addEventListener('voturi:gata',()=>{if(D&&!$('apropiati').hidden){perechi();if(ales)alege(ales)}});if(!$('apropiati').hidden)incarca();
}
