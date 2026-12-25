// „Cât cheltuie statul acum”: sumele din 2025 împărțite egal la secundele unui an, numărate cât timp te uiți.
{
const $=i=>document.getElementById(i),o=$('lch'),AN=31536e3,nr=v=>Math.floor(v).toLocaleString('ro-RO');
const lin=matchMedia('(prefers-reduced-motion: reduce)');
// cheia din buget.json, numele de pe rând, propoziția de sub număr
const R=[['TE','Tot ce cheltuie','a cheltuit statul'],['D62PAY','Pensii și ajutoare','au mers la pensii și ajutoare'],['D1PAY','Salarii la stat','au mers la salariile bugetarilor'],['D41PAY','Dobânzi','a plătit statul pentru banii împrumutați'],['DEF','Bani împrumutați','a împrumutat statul, ca să-i ajungă']];
const T={aici:['Cât ai stat aici',()=>performance.timeOrigin,'de când ai deschis pagina'],azi:['Azi',()=>new Date().setHours(0,0,0,0),'de la miezul nopții'],an:['Anul acesta',()=>+new Date(new Date().getFullYear(),0,1),'de la 1 ianuarie']};
let S,ales='TE',cand='aici',vede=0,ultim=0,cadru=0,cerut=0;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const de=n=>n%100>0&&n%100<20?n:n+' de',durata=s=>s<120?de(s)+' secunde':de(Math.round(s/60))+' minute',ceas=s=>{s=Math.max(1,Math.ceil(s));return s<60?s+' s':`${Math.floor(s/60)} min ${s%60} s`};
const suma=k=>S[k]*(Date.now()-T[cand][1]())/1e3;
function scrie(){const v=suma(ales),t=nr(v),n=$('lch-n');n.textContent=t;n.parentElement.dataset.l=t.length>11?3:t.length>9?2:1;
  for(const[k]of R)$('lch-'+k).textContent=nr(suma(k));
  const p=v%1e6/1e6;$('lch-b').style.transform=`scaleX(${p})`;$('lch-u').textContent=`încă ${ceas((1-p)*1e6/S[ales])}`}
function pas(t){cadru=0;if(!vede||document.hidden)return;if(t-ultim>(lin.matches?1000:70)){ultim=t;scrie()}cadru=requestAnimationFrame(pas)}
const porneste=()=>{if(S&&vede&&!document.hidden&&!cadru)cadru=requestAnimationFrame(pas)};
function arata(){$('lch-t').textContent=`${R.find(r=>r[0]==ales)[2]} ${T[cand][2]}`;$('lch-m').textContent=`Un milion la fiecare ${durata(Math.round(1e6/S[ales]))}`;
  for(const b of o.querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',b.dataset.k==ales);for(const b of o.querySelectorAll('[data-c]'))b.setAttribute('aria-pressed',b.dataset.c==cand);scrie()}
function construieste(){
  $('lch-c').replaceChildren(...Object.entries(T).map(([k,[n]])=>{const b=el('button','',n);b.dataset.c=k;b.onclick=()=>{cand=k;arata()};return b}));
  $('lch-l').replaceChildren(...R.map(([k,n])=>{const l=el('li'),b=el('button'),s=el('span','',n),v=el('i');v.id='lch-'+k;v.setAttribute('aria-hidden','true');b.dataset.k=k;b.append(s,v);b.onclick=()=>{ales=k;arata()};l.append(b);return l}));
  o.classList.add('gata');arata();porneste()}
new IntersectionObserver(e=>{vede=e.at(-1).isIntersecting;if(vede&&!S&&!cerut){cerut=1;fetch('buget.json').then(r=>r.json()).then(d=>{S={};for(const[k]of R)S[k]=Math.abs(d.b['m_'+k][2025])*1e6/AN;construieste()}).catch(()=>{o.hidden=true})}porneste()},{rootMargin:'200px'}).observe(o);
document.addEventListener('visibilitychange',porneste);
}
