// „Patru câte patru”: jocul zilei. 16 cuvinte, patru grupe ascunse (grupe.json). Același joc pentru toți, în aceeași zi.
{
const o=document.getElementById('gp'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const azi=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(new Date()),nz=()=>Math.round(Date.parse(azi())/864e5),lin=matchMedia('(prefers-reduced-motion: reduce)');
const tine=v=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('grupe1'));localStorage.setItem('grupe1',JSON.stringify(v))}catch{return null}};
let J=null,S=null,ales=new Set(),ord=[],mesaj='';
const amesteca=(l,s)=>{let r=s;l=[...l];for(let i=l.length-1;i>0;i--){r=(r*1103515245+12345)>>>0;const j=(r>>>8)%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const joc=()=>J[nz()%J.length],gata=()=>S.g.length==4||S.x>=4,grupa=c=>joc().findIndex(g=>g.c.includes(c));
function incepe(){const v=tine();S=v?.z==azi()&&Array.isArray(v.g)?v:{z:azi(),g:[],x:0,i:[],r:v?.z&&nz()-Math.round(Date.parse(v.z)/864e5)==1&&v.ok?v.r||0:0};ord=amesteca(joc().flatMap(g=>g.c),nz()*7919);ales.clear();mesaj='';arata()}
function verifica(){const a=[...ales],k=a.map(grupa),n=Math.max(...k.map(x=>k.filter(y=>y==x).length)),ch=[...a].sort().join('|');if(S.i.includes(ch)){mesaj='Ai încercat deja aceste patru cuvinte.';return arata()}S.i.push(ch);
  if(n==4){S.g.push(k[0]);ales.clear();mesaj='Corect.'}else{S.x++;mesaj=n==3?'Aproape. Trei sunt din aceeași grupă.':'Nu sunt din aceeași grupă.'}
  if(gata()){S.ok=S.g.length==4;S.r=S.ok?(S.r||0)+1:0;ales.clear()}tine(S);arata();if(n!=4&&!lin.matches)o.querySelector('.gp-t')?.animate([{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:260});o.querySelector('[role=status]')?.focus?.()}
function arata(){const G=joc(),f=gata(),L=[],rand=(g,a)=>{const d=el('div','gp-g g'+g+(a?' rat':''));d.append(el('b','',G[g].t),el('span','',G[g].c.join(', ')));if(G[g].e)d.append(el('small','',G[g].e));return d};
  for(const g of S.g)L.push(rand(g));
  if(f){for(let g=0;g<4;g++)if(!S.g.includes(g))L.push(rand(g,1));const h=el('h2','',S.ok?S.x?`Ai găsit toate grupele, cu ${S.x==1?'o greșeală':S.x+' greșeli'}`:'Ai găsit toate grupele, fără nicio greșeală':`Ai găsit ${S.g.length} din 4 grupe`),p=el('p','',(S.r>1?`Ești la ${S.r} zile la rând. `:'')+'Mâine apar alte cuvinte.'),c=el('div','ctl'),b=el('button','','Trimite rezultatul'),m=el('span','note');m.setAttribute('role','status');
    b.onclick=async()=>{const t=`Patru câte patru, Statul pe Înțeles: ${S.g.length} din 4 grupe, ${S.x} greșeli. Încearcă și tu: https://bogdnnuta.github.io/statul-pe-inteles/#grupe`;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);m.textContent='Rezultatul a fost copiat.'}}catch(e){if(e?.name!='AbortError')m.textContent='Nu am putut copia rezultatul.'}};c.append(b,m);L.push(h,p,c)}
  else{const t=el('div','gp-t');for(const c of ord.filter(c=>!S.g.includes(grupa(c)))){const b=el('button','',c);b.setAttribute('aria-pressed',ales.has(c));b.onclick=()=>{ales.has(c)?ales.delete(c):ales.size<4&&ales.add(c);mesaj='';for(const x of t.children)x.setAttribute('aria-pressed',ales.has(x.textContent));v.disabled=ales.size<4;s.textContent=stare()};t.append(b)}
    const stare=()=>mesaj||(ales.size?`Ai ales ${ales.size} din 4.`:'Alege patru cuvinte care merg împreună.'),s=el('p','gp-m',stare());s.setAttribute('role','status');const c=el('div','ctl'),v=el('button','da1','Verifică'),a=el('button','','Amestecă');v.disabled=ales.size<4;v.onclick=verifica;a.onclick=()=>{ord=amesteca(ord,Date.now()>>>0);arata()};c.append(v,a,el('span','gp-x',4-S.x==1?'Mai poți greși o dată':`Mai poți greși de ${4-S.x} ori`));L.push(t,s,c)}
  o.replaceChildren(...L)}
async function porneste(){try{J??=await fetch('grupe.json').then(r=>{if(!r.ok)throw 0;return r.json()});if(S?.z!=azi())incepe()}catch{o.replaceChildren(el('p','','Jocul nu s-a putut încărca. Reîncarcă pagina.'))}}
const loc=document.createComment('');o.before(loc);window.GRUPE=x=>{if(o.parentElement!=x)x.append(o);porneste()};
addEventListener('pagina',e=>{if(e.detail=='grupe'){loc.after(o);porneste()}});if(!document.getElementById('grupe').hidden)porneste();
}
