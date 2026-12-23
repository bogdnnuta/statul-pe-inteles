// Pagina de start: titlul scris la mașină, legea rescrisă pe înțeles și cei 464 de parlamentari ca puncte.
{
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const lin=matchMedia('(prefers-reduced-motion: reduce)'),somn=t=>new Promise(r=>setTimeout(r,t));

/* ---------- Mașina de scris ----------
   Literele există de la început, ascunse, deci pagina nu se mișcă în timp ce se scrie. */
function masina(el,text,marcat){
  const i=marcat?text.indexOf(marcat):-1,lit=(s)=>[...s].map(c=>c==' '?'<s> </s>':`<s>${esc(c)}</s>`).join('');
  // Cuvintele rămân întregi la capăt de rând
  const cuv=s=>s.split(/( )/).map(x=>x==' '?'<s> </s>':x?`<span class="cuv">${lit(x)}</span>`:'').join('');
  el.innerHTML=i<0?cuv(text):cuv(text.slice(0,i))+`<span class="cuv subl">${lit(marcat)}</span>`+cuv(text.slice(i+marcat.length));
  const l=[...el.querySelectorAll('s')],bara=document.createElement('i');bara.className='bara';
  const pana=n=>{l.forEach((x,k)=>x.classList.toggle('da',k<n));n?l[n-1].after(bara):l[0].before(bara)};
  pana(0);return{n:l.length,pana,bara,lit:k=>l[k].textContent};
}
const T=$('ac-t'),t=masina(T,'Statul pe Înțeles','Înțeles');let scris=0;
async function titlu(){
  if(scris)return;scris=1;
  if(lin.matches){t.pana(t.n);T.classList.add('gata');$('acasa').classList.add('pornit');return}
  await somn(500);t.bara.classList.add('scrie');
  for(let k=1;k<=t.n;k++){t.pana(k);await somn(t.lit(k-1)==' '?190:70+Math.random()*90)}
  t.bara.classList.remove('scrie');await somn(260);T.classList.add('gata');$('acasa').classList.add('pornit');
}

/* ---------- Fotografia din spate urmează propoziția aleasă; prima dată le arată pe toate ---------- */
{const o=$('ac-at'),im=[...$('ac-fun').children],f=$('ac-h').querySelector('.ac-fisa');let atins=0,pornit=0;
const vezi=()=>{const k=[...o.children].findIndex(b=>b.getAttribute('aria-pressed')=='true');if(k>=0)im.forEach((x,j)=>x.classList.toggle('da',j==k))};
new MutationObserver(vezi).observe(o,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
for(const e of['pointerenter','focusin','pointerdown'])f.addEventListener(e,()=>{atins=1});
new IntersectionObserver(async e=>{if(!e[0].isIntersecting||pornit||lin.matches)return;pornit=1;for(const k of[1,2,3,0]){await somn(9000);if(atins||$('acasa').hidden||scrollY>300)return;o.children[k]?.click()}}).observe(f)}

/* ---------- Punctul de lucru: situații, ultimele voturi și știri ---------- */
$('ac-q').innerHTML=[['cereri','Am primit o amendă','amenda'],['concediat1','M-au dat afară'],['cereri','Nu mi-au plătit salariul','salariu'],['ajutoare','Vreau un ajutor de la stat'],['termene','Nu știu cât timp mai am']].map(([h,t,c])=>`<a href="#${h}"${c?` data-cerere="${c}"`:''}>${t}</a>`).join('');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const but=(t,f,c)=>{const b=el('button',c,t);b.onclick=f;return b};
/* Coloana din stânga: rezumatul zilei și ultimele voturi */
{const vt=()=>{const D=VOT.D;if(!D)return;const l=[...D.voturi].filter(v=>v.rezultat&&VOT.ex(v)).sort((a,b)=>b.data.localeCompare(a.data)).slice(0,4);
  $('ac-uv').replaceChildren(...l.map(v=>{const li=el('li'),h=el('h3'),b=el('div','vb');h.append(but(VOT.ex(v)[0],()=>VOT.deschide(v)));b.setAttribute('aria-hidden','true');for(const n of[v.pentru,v.contra,v.abtineri]){const i=el('i');i.style.flexGrow=n;b.append(i)}
    li.append(h,b,el('p','',v.rezultat=='Adoptat'?`A trecut: ${v.pentru} pentru, ${v.contra} împotrivă`:v.tip=='respingere'?`Nu a trecut: ${v.pentru} au votat pentru respingere`:`Nu a trecut: ${v.pentru} pentru, ${v.contra} împotrivă`),el('p','',`${v.camera=='Senat'?'Senat':'Camera Deputaților'}, ${VOT.zi(v.data)}`));return li}))};
const st=()=>{const L=window.STIRI;if(!L?.length)return;const cu=L.filter(a=>a.p),A=cu.length>4?cu:L;
  $('az-prim').replaceChildren(STIRE.erou(A[0]));$('az-l').replaceChildren(...A.slice(1,8).map(a=>STIRE.rand(a)));
  // Rezumatul: prima știre pe larg, următoarele ca legături
  const z=$('az-rez'),p=el('ul','az-plus');A.slice(2,5).forEach(a=>{const l=el('li');l.append(but(a.t,()=>STIRE(a),'leg1'));p.append(l)});
  z.replaceChildren(el('p','az-m',`${L.length} subiecte din ${new Set(L.flatMap(a=>a.art.map(x=>x.s))).size} publicații`),el('h3','',A[1].t),...(A[1].p?[el('p','',A[1].p)]:[]),p);z.querySelector('h3').replaceChildren(but(A[1].t,()=>STIRE(A[1])));
  // Legea din spatele știrilor: cuvintele grele care apar azi, fiecare o singură dată
  const vaz=new Set(),c=[];for(const a of A.slice(0,40)){for(const d of CUVINTE([a.t,a.p].filter(Boolean).join(' '))?.querySelectorAll('dl>div')??[]){const t=d.querySelector('dt').textContent;if(c.length<4&&!vaz.has(t)&&d.querySelector('a')){vaz.add(t);const x=el('li');x.append(el('h3','',t));const e=el('p');e.innerHTML=d.querySelector('dd').innerHTML;const u=el('p','az-m','Apare în: ');u.append(but(a.t,()=>STIRE(a),'leg1'));x.append(e,u);c.push(x);break}}}
  $('az-lege').replaceChildren(...c)};
addEventListener('voturi:gata',vt);addEventListener('stiri:gata',st);vt();st()}
// Licențele cer numele autorului
$('ac-cr').addEventListener('toggle',()=>fetch('foto/foto.json').then(r=>r.json()).then(F=>{const f=new Map(Object.values(F).flat().map(x=>['foto/'+x.f,x])),u=[...new Set([...document.querySelectorAll('#acasa img,.cap-f img')].map(i=>i.getAttribute('src')))];
  const leg=(h,t)=>/^https:/.test(h)?`<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`:esc(t);
  $('ac-cr').querySelector('ul').innerHTML=u.map(s=>f.get(s)).filter(Boolean).map(x=>`<li>${leg(x.pag,decodeURIComponent(x.pag.split('File:')[1]||'Fotografie').replace(/_/g,' '))}, de ${esc(x.aut)}, ${leg(x.licu||x.pag,x.lic)}, micșorată și decupată</li>`).join('')}).catch(()=>{}));

/* ---------- Art. 2: 464 de puncte ---------- */
const CUL={PSD:'#C8102E',AUR:'#D4AF37',PNL:'#0057B7',USR:'#00A8E8','Neafiliați':'#9CA3AF',UDMR:'#008000','Minorități naționale':'#6B7280',UPR:'#8B5CF6','S.O.S. România':'#1E3A8A'},ORD=Object.keys(CUL);
const VC={P:'#15803d',C:'#c8102e',A:'#8f8d87'},VT={P:'pentru',C:'împotrivă',A:'abținere',N:'nu a votat'},VOTUL='cd37577';
const cv=$('ac-cv'),g=cv.getContext('2d');
let P=[],nom={},pas=0,jud='',W=0,H=0,cadre=0,sub=null,vede=false;
// Locuri în semicerc, așezate pe rânduri și citite de la stânga la dreapta
function arc(n,r0,r1,rand){
  const raze=Array.from({length:rand},(_,k)=>r0+(r1-r0)*k/(rand-1)),sum=raze.reduce((a,b)=>a+b),loc=raze.map(r=>Math.round(n*r/sum));
  loc[rand-1]+=n-loc.reduce((a,b)=>a+b);
  return raze.flatMap((r,k)=>Array.from({length:loc[k]},(_,j)=>{const u=Math.PI*(1-j/(loc[k]-1));return[r*Math.cos(u),r*Math.sin(u),u]})).sort((a,b)=>b[2]-a[2]||a[0]-b[0]);
}
function tinte(){
  if(!P.length||!W)return;
  const R=Math.min(W/2-10,H-24),cx=W/2,cy=H-(H-R)/2,nou=(l,loc,f)=>l.forEach((p,k)=>f(p,cx+loc[k][0]*R,cy-loc[k][1]*R));
  const rz=R*.0185,cer=getComputedStyle($('ac-gri')),sters=cer.color,cern=cer.backgroundColor;
  const pune=(p,x,y,r,c,a)=>{p.x0=p.x??cx;p.y0=p.y??cy;p.r0=p.r??0;p.a0=p.a??0;Object.assign(p,{x1:x,y1:y,r1:r,a1:a,c1:c,t:lin.matches?-1e9:performance.now()+(x-cx+R)/R*110});};
  if(pas==2){
    nou(P.filter(p=>p.cd),arc(330,.42,1,10),(p,x,y)=>{const v=nom[p.id]??'N';pune(p,x,y,rz*1.05,VC[v]??sters,v=='N'||v=='X'?.35:1)});
    nou(P.filter(p=>!p.cd),arc(134,.17,.38,6),(p,x,y)=>pune(p,x,y,0,sters,0));
  }else nou(P,arc(464,.36,1,12),(p,x,y)=>{const al=pas==3&&jud,e=al&&p.judet==jud;pune(p,x,y,e?rz*1.55:rz,pas?CUL[p.partid]:cern,al&&!e?.13:1)});
  porneste();
}
function deseneaza(){
  cadre=0;const ac=performance.now();let mai=false;g.clearRect(0,0,W,H);
  for(const p of P){let u=Math.min(1,Math.max(0,(ac-p.t)/850));if(u<1)mai=true;u=1-(1-u)**4;
    p.x=p.x0+(p.x1-p.x0)*u;p.y=p.y0+(p.y1-p.y0)*u;p.r=p.r0+(p.r1-p.r0)*u;p.a=p.a0+(p.a1-p.a0)*u;if(u>.25)p.c=p.c1;
    g.globalAlpha=p.a;g.fillStyle=p.c??p.c1;g.beginPath();g.arc(p.x,p.y,Math.max(0,p==sub?p.r*1.6:p.r),0,7);g.fill()}
  g.globalAlpha=1;if(mai&&vede)porneste();
}
const porneste=()=>{cadre||=requestAnimationFrame(deseneaza)};
function masoara(){const b=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!b.width)return;W=b.width;H=b.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);tinte()}
new ResizeObserver(masoara).observe(cv);
new IntersectionObserver(e=>{vede=e[0].isIntersecting;if(vede)porneste()}).observe(cv);
new MutationObserver(()=>tinte()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>tinte());
function atinge(e){
  const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let s=null,d=196;
  for(const p of P){if(!p.a1)continue;const q=(p.x-x)**2+(p.y-y)**2;if(q<d){d=q;s=p}}
  if(s!=sub){sub=s;porneste()}
  const n=$('ac-n');n.hidden=!s;if(!s)return;
  const v=pas==2&&s.cd?`, ${VT[nom[s.id]]??'absent'}`:'';
  n.innerHTML=`<b>${esc(s.nume)}</b><span>${esc(s.partid)}, ${esc(s.judet)}${v}</span>`;
  n.style.left=Math.min(Math.max(s.x,90),W-90)+'px';n.style.top=s.y-12+'px';
}
cv.onpointermove=cv.onpointerdown=atinge;cv.onpointerleave=e=>{if(e.pointerType=='mouse'){sub=null;$('ac-n').hidden=true;porneste()}};
const legenda=l=>$('ac-k').innerHTML=l.map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('');
let nrA=464,nrJ=0;
function numar(n,t){$('ac-mt').textContent=t;const a=nrA,j=++nrJ,s=performance.now(),f=()=>{if(j!=nrJ)return;const u=lin.matches?1:Math.min(1,(performance.now()-s)/700);nrA=Math.round(a+(n-a)*(1-(1-u)**3));$('ac-mn').textContent=nrA;if(u<1)requestAnimationFrame(f)};f()}
function schimba(k){
  pas=k;$('ac-dec').dataset.pas=k;sub=null;$('ac-n').hidden=true;document.querySelectorAll('.ac-p').forEach((x,j)=>{x.hidden=j!=k});[...$('ac-pasi').children].forEach((x,j)=>x.setAttribute('aria-pressed',j==k));
  if(!P.length)return;
  if(k==2){const c={P:0,C:0,A:0};P.forEach(p=>{if(p.cd&&nom[p.id]in c)c[nom[p.id]]++});legenda([[VC.P,`Pentru ${c.P}`],[VC.C,`Împotrivă ${c.C}`],[VC.A,`Abțineri ${c.A}`]])}
  else legenda(k?ORD.map(o=>[CUL[o],o]):[]);
  numar(...[[464,'parlamentari'],[233,'majoritatea'],[P.filter(p=>nom[p.id]=='P').length,'voturi pentru'],jud?[P.filter(p=>p.judet==jud).length,'din județul tău']:[464,'parlamentari']][k]);
  tinte();
}
// Trece singur prin primii pași, până alegi tu
let ales=0;$('ac-pasi').onclick=e=>{const k=e.target.dataset.k;if(k!=null){ales=1;schimba(+k)}};
new IntersectionObserver(async(e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();if(lin.matches)return;for(let k=1;k<3;k++){await somn(3200);if(ales)return;schimba(k)}},{threshold:.6}).observe(cv);
$('ac-cauta').onclick=()=>dispatchEvent(new Event('cauta'));
$('ac-j').onchange=e=>{jud=e.target.value;const l=P.filter(p=>p.judet==jud);
  $('ac-jr').textContent=jud?`${l.length} parlamentari: ${l.slice(0,6).map(p=>p.nume).join(', ')}${l.length>6?' și alții':''}.`:'';schimba(3)};
fetch('parlamentari.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  nom=d.nominal[VOTUL]??{};
  P=d.parlamentari.map(p=>({...p,cd:p.camera=='Camera Deputaților'})).sort((a,b)=>ORD.indexOf(a.partid)-ORD.indexOf(b.partid));
  $('ac-j').innerHTML='<option value="">Alege județul</option>'+[...new Set(P.map(p=>p.judet))].sort((a,b)=>a.localeCompare(b,'ro')).map(j=>`<option>${esc(j)}</option>`).join('');
  masoara();schimba(pas)}).catch(()=>{$('ac-k').textContent='Datele nu s-au putut încărca. Reîncarcă pagina.'});

const laPagina=id=>{if(id=='acasa')titlu()};
addEventListener('pagina',e=>laPagina(e.detail));if(!$('acasa').hidden)titlu();
}
