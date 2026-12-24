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

/* ---------- Fotografia din spate se potrivește cu pastila arătată ---------- */
addEventListener('pastila',e=>[...$('ac-fun').children].forEach((x,j)=>x.classList.toggle('da',j==e.detail)));

/* ---------- „Ce vrei să afli?”: patru butoane, un singur panou ---------- */
$('ac-q').innerHTML=[['cereri','Am primit o amendă','amenda'],['concediat1','M-au dat afară'],['cereri','Nu mi-au plătit salariul','salariu'],['ajutoare','Vreau un ajutor de la stat'],['termene','Nu știu cât timp mai am'],['ajutor','Altceva']].map(([h,t,c])=>`<a href="#${h}"${c?` data-cerere="${c}"`:''}>${t}</a>`).join('');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const but=(t,f,c)=>{const b=el('button',c,t);b.onclick=f;return b};
const panou=k=>{for(const b of $('ax-t').children)b.setAttribute('aria-pressed',b.dataset.k==k);for(const p of document.querySelectorAll('.ax-p'))p.hidden=p.dataset.p!=k;
  if(k=='quiz')joaca();if(k=='rep')requestAnimationFrame(masoara);if(k=='guv')guvern()};
/* Rezultatul simulatorului de la Politica, pe scurt */
let gt=0;function guvern(){const o=$('ax-g'),b=window.BALANTA;if(!b?.R){o.replaceChildren(el('p','note','Se calculează…'));if(gt++<20)setTimeout(guvern,300);return}
  b.pune([]);const T=[['Cum e azi',[]],['PNL trece de partea cealaltă',[],{PNL:'jos'}],['PNL și UDMR trec de partea cealaltă',[],{PNL:'jos',UDMR:'jos'}],['Toată opoziția și UPR',[],{PNL:'jos',USR:'jos',AUR:'jos','SOS RO':'jos',UDMR:'jos',UPR:'jos'}]];
  const f=el('div','fil'),t=el('h3','ax-gv'),x=el('p','ax-x'),l=el('p','ax-l'),a=el('a','','Schimbă tu fiecare partid');a.href='#acum';l.append(a);
  const arata=i=>{b.pune(T[i][1],T[i][2]);t.textContent=$('bz-v').textContent+': cade în '+$('bz-x').textContent+' de simulări';x.textContent=$('bz-d').textContent;[...f.querySelectorAll('button')].forEach((y,j)=>y.setAttribute('aria-pressed',i==j));window.aluneca?.(f)};
  T.forEach((q,i)=>f.append(but(q[0],()=>arata(i))));o.replaceChildren(f,t,x,l);arata(0)}
$('ax-t').onclick=e=>{const b=e.target.closest('button');if(b)panou(b.dataset.k)};
let jk='grupe';const joaca=k=>{jk=k??jk;for(const b of $('ax-j').children)b.setAttribute('aria-pressed',b.dataset.k==jk);for(const d of document.querySelectorAll('[data-j]'))d.hidden=d.dataset.j!=jk;const d=document.querySelector(`[data-j=${jk}]`);jk=='quiz'?window.QUIZ?.(d):window.GRUPE?.(d);window.aluneca?.($('ax-j'))};
$('ax-j').onclick=e=>{const b=e.target.closest('button');if(b)joaca(b.dataset.k)};
addEventListener('pagina',e=>{if(e.detail=='acasa'&&!document.querySelector('.ax-p[data-p=quiz]').hidden)joaca()});
/* Știrile zilei, una câte una */
let sk=0,SL=[];
function stire(mut){const a=SL[sk];if(!a)return;const o=$('ax-s'),c=el('article','ax-c'),t=el('div'),p=el('p','ax-x',a.p||(a.lume?`O știre din lume, dată de ${new Set(a.art.map(x=>x.s)).size} publicații. Deschide-o ca să vezi cum o spune fiecare parte.`:''));
  if(a.p)window.cuvinte?.(p);
  const pg=el('div','ax-b');SL.forEach((x,i)=>{const b=but('',()=>{sk=i;stire(1)});b.setAttribute('aria-label',`Știrea ${i+1}: ${x.t}`);if(i==sk)b.setAttribute('aria-current','true');pg.append(b)});
  const n=el('div','ax-n'),i=but('Înapoi',()=>{sk=(sk+SL.length-1)%SL.length;stire(1)}),u=but('Următoarea',()=>{sk=(sk+1)%SL.length;stire(1)},'da2'),l=but('Citește pe larg',()=>STIRE(a));n.append(i,u,l);
  const h=el('h3');h.append(but(a.t,()=>STIRE(a)));t.append(el('p','ax-e',`${sk+1} din ${SL.length} · ${STIRE.cand(a)}`),h,p,STIRE.scurt(a),n);c.append(STIRE.poza(a,1),t);
  if(mut&&!lin.matches)c.animate([{opacity:0,transform:'translateX(16px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
  const j=el('p','ax-l'),v=el('a','','Toate știrile');v.href='#stiri';const bz=el('a','','Unde se duc banii tăi');bz.href='#banii';j.append(v,bz);const as=o.querySelector('.as-b[aria-pressed=true]')??window.ASCULTA?.('Ascultă cele 5 știri',()=>SL.map((a,i)=>`${['Prima','A doua','A treia','A patra','A cincea'][i]} știre. ${a.t}. ${a.p??''}`),i=>{sk=i;stire(1)}),sus=el('div','ax-as');sus.append(pg);if(as)sus.append(as);o.replaceChildren(sus,c,j)}
addEventListener('voce:gata',()=>stire());
{let x0=null;const o=$('ax-s');o.addEventListener('pointerdown',e=>{x0=e.pointerType=='mouse'?null:e.clientX});o.addEventListener('pointerup',e=>{if(x0==null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)<60||!SL.length)return;sk=(sk+(d<0?1:SL.length-1))%SL.length;stire(1)});o.style.touchAction='pan-y'}
const st=()=>{const L=window.STIRI;if(!L?.length)return;const id=SL[sk]?.t,cu=L.filter(a=>a.p);SL=(cu.length>4?cu:L).slice(0,5);const w=window.LUME?.[0];if(w)SL.splice(2,1,w);sk=Math.max(0,SL.findIndex(a=>a.t==id));stire()};
addEventListener('stiri:gata',st);st();
// Licențele cer numele autorului
$('ac-cr').addEventListener('toggle',()=>fetch('foto/foto.json').then(r=>r.json()).then(F=>{const f=new Map(Object.values(F).flat().map(x=>['foto/'+x.f,x])),u=[...new Set([...document.querySelectorAll('#acasa img,.cap-f img')].map(i=>i.getAttribute('src')))];
  const leg=(h,t)=>/^https:/.test(h)?`<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`:esc(t);
  $('ac-cr').querySelector('ul').innerHTML=u.map(s=>f.get(s)).filter(Boolean).map(x=>`<li>${leg(x.pag,decodeURIComponent(x.pag.split('File:')[1]||'Fotografie').replace(/_/g,' '))}, de ${esc(x.aut)}, ${leg(x.licu||x.pag,x.lic)}, micșorată și decupată</li>`).join('')}).catch(()=>{}));

/* ---------- Art. 2: 464 de puncte ---------- */
const CUL={PSD:'#C8102E',AUR:'#D4AF37',PNL:'#0057B7',USR:'#00A8E8','Neafiliați':'#9CA3AF',UDMR:'#008000','Minorități naționale':'#6B7280',UPR:'#8B5CF6','S.O.S. România':'#1E3A8A'},ORD=Object.keys(CUL);
const VC={P:'#15803d',C:'#c8102e',A:'#8f8d87'},VT={P:'pentru',C:'împotrivă',A:'abținere',N:'nu a votat'},VOTUL='cd37577';
const cv=$('ac-cv'),g=cv.getContext('2d');
let P=[],nom={},pas=1,jud='',W=0,H=0,cadre=0,sub=null,vede=false;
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
  pas=k;sub=null;$('ac-n').hidden=true;if(!P.length)return;legenda(ORD.map(o=>[CUL[o],o]));
  numar(...(jud?[P.filter(p=>p.judet==jud).length,'din județul tău']:[464,'parlamentari']));tinte();
}
$('ac-cauta').onclick=()=>dispatchEvent(new Event('cauta'));
$('ac-j').onchange=e=>{jud=e.target.value;const l=P.filter(p=>p.judet==jud).sort((a,b)=>b.cd-a.cd||a.nume.localeCompare(b.nume,'ro')),o=$('ac-jr');o.replaceChildren();
  if(jud){const u=el('ul','ax-o');for(const p of l){const i=el('li'),c=el('i');c.style.background=CUL[p.partid];i.append(c,el('b','',p.nume),el('span','',`${p.partid}, ${p.cd?'deputat':'senator'}`));u.append(i)}
    const b=el('a','bt1','Vezi cum au votat și cum le scrii');b.href='#mei';b.onclick=()=>{const m=$('mj');if(m){m.value=jud;m.dispatchEvent(new Event('change',{bubbles:true}))}};o.append(u,b)}
  schimba(jud?3:1)};
fetch('parlamentari.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  nom=d.nominal[VOTUL]??{};
  P=d.parlamentari.map(p=>({...p,cd:p.camera=='Camera Deputaților'})).sort((a,b)=>ORD.indexOf(a.partid)-ORD.indexOf(b.partid));
  $('ac-j').innerHTML='<option value="">Alege județul</option>'+[...new Set(P.map(p=>p.judet))].sort((a,b)=>a.localeCompare(b,'ro')).map(j=>`<option>${esc(j)}</option>`).join('');
  masoara();schimba(pas)}).catch(()=>{$('ac-k').textContent='Datele nu s-au putut încărca. Reîncarcă pagina.'});

const laPagina=id=>{if(id=='acasa')titlu()};
addEventListener('pagina',e=>laPagina(e.detail));if(!$('acasa').hidden)titlu();
}
