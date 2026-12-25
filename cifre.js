// Unelte comune pentru paginile cu cifre: numere, bare, linii, tabele și încărcarea datelor la deschiderea paginii.
{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const NS='http://www.w3.org/2000/svg',sv=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
const nr=(x,z=0)=>Number(x).toLocaleString('ro-RO',{minimumFractionDigits:z,maximumFractionDigits:z});
// 1.234.567 -> „1,2 milioane”; sumele mari se citesc greu altfel
const mare=(x,u='lei')=>{const a=Math.abs(x),f=(v,s,p)=>{const z=v<10&&v%1>.04?1:0,t=nr(v,z);return t+' '+(t=='1'?s:p)};
  return(x<0?'−':'')+(a>=1e9?f(a/1e9,'miliard','miliarde')+(u?' de '+u:''):a>=1e6?f(a/1e6,'milion','milioane')+(u?' de '+u:''):a>=1e4?nr(Math.round(a/1e3))+' mii'+(u?' de '+u:''):nr(a)+(u?' '+u:''))};
const deLa=(n,s)=>{const q=n%100;return`${nr(n)} ${n&&(q==0||q>19)?'de ':''}${s}`};
const LUNI='ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie'.split(' ');
const zi=d=>{const[a,l,z]=d.slice(0,10).split('-');return`${+z} ${LUNI[l-1]} ${a}`};

/* ---------- Bare orizontale: un rând are nume, bară și valoare ---------- */
// r: {n nume, v valoare, t text, s sub nume, m semn de comparație, c culoare, k cheie}; o: {max, alege, ales, eticheta semnului}
function bare(o,r,q={}){const max=q.max??Math.max(...r.map(x=>Math.max(x.v,x.m??0)),1e-9),l=el('ul','cf-b'+(q.alege?' cf-ba':''));
  for(const x of r){const li=el('li'),e=el(q.alege?'button':'div','cf-r'),i=el('i','cf-t'),u=el('u');
    if(q.alege){e.type='button';e.setAttribute('aria-pressed',x.k==q.ales);e.onclick=()=>q.alege(x.k)}
    const n=el('span','cf-n',x.n);if(x.s)n.append(el('small','',x.s));u.style.width=Math.max(.4,x.v/max*100)+'%';if(x.c)u.style.background=x.c;i.append(u);
    if(x.m!=null){const m=el('b','cf-m');m.style.left=Math.min(100,x.m/max*100)+'%';i.append(m)}
    e.append(n,i,el('strong','',x.t??nr(x.v)));li.append(e);l.append(li)}
  // La schimbarea anului, barele alunecă de la vechea lungime
  const v=o.firstElementChild,w=v?.matches?.('.cf-b')?[...v.querySelectorAll('u')].map(u=>u.style.width):[],act=o.contains(document.activeElement)?[...o.querySelectorAll('.cf-r')].indexOf(document.activeElement):-1;
  o.replaceChildren(l);if(act>=0)l.querySelectorAll('.cf-r')[act]?.focus({preventScroll:true});
  if(w.length==r.length)l.querySelectorAll('u').forEach((u,i)=>{const la=u.style.width;u.style.width=w[i];u.getBoundingClientRect();u.style.width=la})}

/* ---------- Linii în timp ---------- */
// q: {s:[{n,c,d:{an:valoare}}], umplu:[0,1] spațiul dintre două linii, prag:[valoare,text], semne:[[an,text]], fmt, an, alege(an), bare:true, h}
function linii(o,q){
  o.classList.add('cf-g');const ani=[...new Set(q.s.flatMap(s=>Object.keys(s.d)))].map(Number).sort((a,b)=>a-b);let cur=q.an??ani.at(-1);
  const S=sv('svg',{role:'img',tabindex:0}),tip=el('div','cf-tip');tip.hidden=true;o.replaceChildren(S,tip);
  const des=()=>{const W=Math.max(280,o.clientWidth),mic=W<560,H=q.h??(mic?250:330),L=mic?38:48,R=q.s.length>1&&!mic?q.dr??96:16,T=q.semne?30:14,B=30;S.replaceChildren();S.setAttribute('viewBox',`0 0 ${W} ${H}`);S.setAttribute('height',H);
    const val=q.s.flatMap(s=>Object.values(s.d)),max=Math.max(...val,q.prag?.[0]??0),min=Math.min(q.min??0,...val);
    const pas=[1,2,2.5,5,10].map(m=>m*10**Math.floor(Math.log10((max-min)/4))).find(p=>(max-min)/p<=5.2),sus=Math.ceil(max/pas-1e-9)*pas,jos=Math.floor(min/pas+1e-9)*pas;
    const n=ani.length,lat=(W-L-R)/n,x=a=>q.bare?L+(ani.indexOf(a)+.5)*lat:L+(a-ani[0])/(ani.at(-1)-ani[0]||1)*(W-L-R),y=v=>T+(sus-v)/(sus-jos)*(H-T-B);
    for(let v=jos;v<=sus+1e-9;v+=pas){S.append(sv('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:Math.abs(v)<1e-9?'cf-0':'cf-x'}),sv('text',{x:L-8,y:y(v)+4,class:'cf-l','text-anchor':'end'},(q.ax??(z=>nr(z,pas<1?1:0)))(v)))}
    const din=mic?Math.ceil(n/5):Math.ceil(n/(W/70));ani.forEach((a,i)=>{if((n-1-i)%din==0)S.append(sv('text',{x:x(a),y:H-8,class:'cf-l','text-anchor':'middle'},a))});
    for(const[a,t]of q.semne??[])if(!mic||W>420){S.append(sv('line',{x1:x(a),x2:x(a),y1:T-6,y2:H-B,class:'cf-s'}),sv('text',{x:x(a),y:14,class:'cf-l','text-anchor':'middle'},t))}
    
    const pct=s=>ani.filter(a=>s.d[a]!=null).map(a=>[x(a),y(s.d[a])]);
    if(q.umplu){const[a,b]=q.umplu.map(i=>pct(q.s[i]));S.append(sv('path',{d:'M'+a.map(p=>p.join()).join('L')+'L'+b.reverse().map(p=>p.join()).join('L')+'Z',class:'cf-u'}))}
    if(q.bare)for(const a of ani){const v=q.s[0].d[a];if(v==null)continue;const l=Math.min(44,lat-Math.max(2,lat*.28));S.append(sv('rect',{x:x(a)-l/2,width:l,y:y(Math.max(0,v)),height:Math.max(1,Math.abs(y(0)-y(v))),fill:q.s[0].c,class:'cf-bv'+(a==cur?' da':'')}))}
    else for(const s of q.s)S.append(sv('path',{d:'M'+pct(s).map(p=>p.map(z=>z.toFixed(1)).join()).join('L'),fill:'none',stroke:s.c,'stroke-width':2.5,'stroke-linejoin':'round','stroke-linecap':'round',...(s.pct?{'stroke-dasharray':'2 6'}:{})}));
    if(q.s.length>1&&!mic&&!q.bare){const e=q.s.map(s=>{const a=ani.filter(a=>s.d[a]!=null).at(-1);return{s,y:y(s.d[a])+5}}).sort((a,b)=>a.y-b.y);e.forEach((z,i)=>{if(i&&z.y-e[i-1].y<19)z.y=e[i-1].y+19;S.append(sv('text',{x:W-R+10,y:z.y,class:'cf-et'},z.s.n))})}
    if(q.prag)S.append(sv('line',{x1:L,x2:W-R,y1:y(q.prag[0]),y2:y(q.prag[0]),class:'cf-p'}),sv('text',{x:W-R-6,y:y(q.prag[0])-8,class:'cf-l cf-prt','text-anchor':'end'},q.prag[1]));
    const g=sv('g',{class:'cf-c'});S.append(g);
    const arata=()=>{g.replaceChildren();if(q.bare)S.querySelectorAll('.cf-bv').forEach((b,i)=>b.classList.toggle('da',ani.filter(a=>q.s[0].d[a]!=null)[i]==cur));else g.append(sv('line',{x1:x(cur),x2:x(cur),y1:T,y2:H-B}));
      for(const s of q.s)if(s.d[cur]!=null&&!q.bare)g.append(sv('circle',{cx:x(cur),cy:y(s.d[cur]),r:5.5,fill:s.c,class:'cf-d'}));
      S.setAttribute('aria-label',`${q.t??'Grafic'}. ${cur}: `+q.s.filter(s=>s.d[cur]!=null).map(s=>`${s.n} ${q.fmt(s.d[cur],cur)}`).join(', ')+'. Săgețile stânga și dreapta schimbă anul.')};
    const tipul=()=>{tip.replaceChildren(el('b','',cur),...q.s.filter(s=>s.d[cur]!=null).map(s=>{const p=el('span'),i=el('i');i.style.background=s.c;p.append(i,`${s.n} `,el('strong','',q.fmt(s.d[cur],cur)));return p}));tip.hidden=false;const X=x(cur);tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,X>W/2?X-tip.offsetWidth-14:X+14))+'px';tip.style.top=T+4+'px'};
    const la=(a,t)=>{if(a==null)return;const nou=a!=cur;cur=a;arata();if(t)tipul();if(nou)q.alege?.(cur)};
    S.onpointermove=S.onpointerdown=e=>{const X=(e.clientX-S.getBoundingClientRect().left)*W/S.getBoundingClientRect().width;la(ani.reduce((p,a)=>Math.abs(x(a)-X)<Math.abs(x(p)-X)?a:p),true)};
    S.onpointerleave=()=>{tip.hidden=true};S.onblur=()=>{tip.hidden=true};
    S.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();la(ani[ani.indexOf(cur)+d],true)}};arata()};
  let w=0;o._ro?.disconnect();o._ro=new ResizeObserver(()=>{if(o.clientWidth&&o.clientWidth!=w){w=o.clientWidth;des()}});o._ro.observe(o);if(o.clientWidth){w=o.clientWidth;des()}}

/* ---------- Șir de puncte: fiecare punct e un oraș sau o țară, așezat după valoare ---------- */
// q: {p:[{k,n,v,e scris în punct}], ales, fmt, ax, r raza, alege(k), semn:[valoare,text], t}
function puncte(o,q){o.classList.add('cf-g');const S=sv('svg',{role:q.alege?'group':'img','aria-label':q.t??''}),tip=el('div','cf-tip');tip.hidden=true;o.replaceChildren(S,tip);const r=q.r??5;let ales=q.ales;
  const des=()=>{const W=Math.max(280,o.clientWidth),raza=W<560?Math.max(3.5,r*.76):r,L=raza+6,max=q.max??Math.max(...q.p.map(p=>p.v)),min=q.min??0,x=v=>L+(v-min)/(max-min)*(W-2*L),pus=[];
    for(const p of[...q.p].sort((a,b)=>a.v-b.v)){const X=x(p.v);let y=0,d=0;while(pus.some(z=>(z.X-X)**2+(z.y-y)**2<(2*raza+1.5)**2)){d++;y=(d%2?1:-1)*Math.ceil(d/2)*(raza*.5)}pus.push({p,X,y})}
    const A=Math.max(...pus.map(z=>Math.abs(z.y)))+raza+4,T=q.semn?34:30,H=T+2*A+30,M=T+A;S.replaceChildren();S.setAttribute('viewBox',`0 0 ${W} ${H}`);S.setAttribute('height',H);
    S.append(sv('line',{x1:L,x2:W-L,y1:H-26,y2:H-26,class:'cf-0'}));const pas=[1,2,2.5,5,10].map(m=>m*10**Math.floor(Math.log10((max-min)/4))).find(p=>(max-min)/p<=(W<560?4.2:6.2));for(let v=Math.ceil(min/pas)*pas;v<=max;v+=pas)S.append(sv('text',{x:Math.max(18,Math.min(W-22,x(v))),y:H-8,class:'cf-l','text-anchor':'middle'},(q.ax??nr)(v)));
    if(q.semn)S.append(sv('line',{x1:x(q.semn[0]),x2:x(q.semn[0]),y1:18,y2:H-26,class:'cf-s'}),sv('text',{x:x(q.semn[0]),y:12,class:'cf-l','text-anchor':'middle'},q.semn[1]));
    const g=[];for(const z of pus){const e=sv('g',{class:'cf-pt'+(z.p.k==ales?' da':''),transform:`translate(${z.X.toFixed(1)} ${(M+z.y).toFixed(1)})`});e.append(sv('circle',{r:raza}));if(z.p.e)e.append(sv('text',{y:4,'text-anchor':'middle'},z.p.e));z.e=e;if(z.p.k!=ales)S.append(e);else g.push(z)}
    for(const z of g){S.append(z.e);if(!z.p.e){z.e.firstChild.setAttribute('r',raza+3);const la=z.X>W*.6;S.append(sv('text',{x:z.X+(la?-raza-9:raza+9),y:M+z.y+5,class:'cf-et cf-al','text-anchor':la?'end':'start'},`${z.p.n}, ${q.fmt(z.p.v)}`))}}
    const cel=e=>{const b=S.getBoundingClientRect(),X=(e.clientX-b.left)*W/b.width,Y=(e.clientY-b.top)*W/b.width;const z=pus.reduce((a,c)=>(c.X-X)**2+(M+c.y-Y)**2<(a.X-X)**2+(M+a.y-Y)**2?c:a);return(z.X-X)**2+(M+z.y-Y)**2<(raza+14)**2?z:null};
    S.onpointermove=e=>{const z=cel(e);S.style.cursor=z&&q.alege?'pointer':'';S.querySelectorAll('.sus').forEach(x=>x.classList.remove('sus'));tip.hidden=!z;if(!z)return;z.e.classList.add('sus');tip.replaceChildren(el('b','',z.p.n),el('span','',q.fmt(z.p.v)));tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,z.X-tip.offsetWidth/2))+'px';tip.style.top=Math.max(0,M+z.y-raza-tip.offsetHeight-8)+'px'};
    S.onpointerleave=()=>{tip.hidden=true};S.onclick=e=>{const z=cel(e);if(z&&q.alege){ales=z.p.k;tip.hidden=true;q.alege(z.p.k)}else S.onpointermove(e)}};
  let w=0;o._ro?.disconnect();o._ro=new ResizeObserver(()=>{if(o.clientWidth&&o.clientWidth!=w){w=o.clientWidth;des()}});o._ro.observe(o);if(o.clientWidth){w=o.clientWidth;des()}}

/* ---------- Tabelul din spatele graficului ---------- */
function tabel(o,cap,r,t='Vezi cifrele în tabel'){const d=el('details','of1 cf-tb'),s=el('summary','',t),b=el('div'),T=el('table','cf-ta'),h=el('tr');for(const c of cap){const x=el('th','',c);x.scope='col';h.append(x)}const H=el('thead');H.append(h);const B=el('tbody');
  d.addEventListener('toggle',()=>{if(!d.open||B.firstChild)return;for(const x of r()){const q=el('tr');x.forEach((v,i)=>{const c=el(i?'td':'th','',v);if(!i)c.scope='row';q.append(c)});B.append(q)}});T.append(H,B);b.append(T);d.append(s,b);o.replaceChildren(d)}

/* ---------- Butoane de filtru și încărcarea paginii ---------- */
function filtru(o,l,ales,f){o.replaceChildren(...l.map(([k,t])=>{const b=el('button','',t);b.type='button';b.dataset.k=k;b.setAttribute('aria-pressed',k==ales);b.onclick=()=>{o.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));window.aluneca?.(o);f(k)};return b}));requestAnimationFrame(()=>window.aluneca?.(o))}
const cer={},ia=f=>cer[f]??=fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete cer[f];throw e});
// Datele se încarcă abia când se deschide pagina
function pagina(id,fis,f){let gata=false;const p=document.getElementById(id),h=()=>{if(gata)return;gata=true;Promise.all(fis.map(ia)).then(d=>f(...d)).catch(e=>{gata=false;console.error(e);const x=p.querySelector('.cf-er')??el('p','note cf-er');x.textContent='Datele nu s-au putut încărca. Reîncarcă pagina.';p.querySelector('.big').after(x)})};
  addEventListener('pagina',e=>{if(e.detail==id)h()});if(location.hash=='#'+id)h()}
window.CIF={el,sv,nr,mare,deLa,zi,LUNI,bare,linii,puncte,tabel,filtru,ia,pagina,
 // Ghilimelele fără pereche din titlurile oficiale
 titlu:t=>(t.match(/[„”“"]/g)?.length??0)%2?t.replace(/^[„”“"]\s*|\s*[„”“"](?=[^„”“"]*$)/,' ').trim().replace(/ ([,.;:])/g,'$1'):t,
 // Partidul are aceeași culoare peste tot
 PC:{PSD:'#C8102E',AUR:'#D4AF37',PNL:'#0057B7',USR:'#00A8E8',UDMR:'#008000','S.O.S. România':'#1E3A8A',POT:'#0E9F8E',PMP:'#7C9A3B'}};
}
