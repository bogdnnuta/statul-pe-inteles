// „Fila zilei” (nașteri și evenimente, de pe Wikipedia) și „Fila statului” (un moment din istoria statului), pe prima pagină.
{
const $=i=>document.getElementById(i),lin=matchMedia('(prefers-reduced-motion: reduce)');
const LU='ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie'.split(' ');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const leg=(t,h)=>{const a=el('a','',t);a.href=h;if(h[0]!='#'){a.target='_blank';a.rel='noopener noreferrer'}return a};
const intoarce=(o,d)=>{if(!lin.matches)o.animate([{opacity:.1,transform:`perspective(1400px) rotateX(${d<0?38:-38}deg)`},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,0,0,1)'})};
const ia=u=>fetch(u).then(r=>{if(!r.ok)throw r;return r.json()});

/* ---------- Fila zilei ----------
   Pe zi: [oamenii, evenimentele, care eveniment e cel mare]. Un om: [anul, numele, cine a fost, titlul de pe Wikipedia, portretul] */
const luni={};
let azi=new Date(),zi=azi,cer=0;
const aceeasi=(a,b)=>a.getMonth()==b.getMonth()&&a.getDate()==b.getDate();
const acum=a=>{const n=azi.getFullYear()-a;return n<1?'':n==1?'acum un an':`acum ${n}${n%100>0&&n%100<20?'':' de'} ani`};
async function fila(d){
  const nr=++cer,m=zi.getMonth()+1,z=zi.getDate();let D;
  try{D=await(luni[m]??=ia(`zile/${m}.json`))}catch{delete luni[m];if(nr==cer)$('fz-e').replaceChildren(el('p','note','Fila nu s-a încărcat. Reîncarcă pagina.'));return}
  if(nr!=cer)return;
  $('fz-n').textContent=z;$('fz-l').textContent=LU[m-1];$('fz-s').textContent=aceeasi(zi,azi)?'Azi, '+zi.toLocaleDateString('ro-RO',{weekday:'long'}):'În această zi';
  $('fz-z').value=z;$('fz-m').value=m;$('fz-0').disabled=aceeasi(zi,azi);
  const [N,E,k=0]=D[z],w=t=>'https://ro.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_')),e=el('ul'),[a,t]=E[k];
  // Un eveniment mare, apoi celelalte
  for(const[an,x]of E.filter((_,i)=>i!=k)){const l=el('li');l.append(el('b','',an),el('p','',x));e.append(l)}
  const c=el('p','fz-a');c.append(el('b','',a),', ',acum(a));$('fz-e').replaceChildren(c,el('p','fz-x'+(t.length>95?' lung':''),t),e);
  $('fz-t').textContent=`S-au născut pe ${z} ${LU[m-1]}`;const au=[];
  $('fz-o').replaceChildren(...N.map(([an,nume,rol,q,p],i)=>{const l=el('li'),f=el('span','fz-i'),x=el('div'),h=leg(nume,w(q??nume));
    if(p){const g=el('img');g.src=`zile/p/${m}-${z}-${i}.webp`;g.alt='';g.width=g.height=96;g.loading='lazy';g.decoding='async';g.onerror=()=>f.replaceChildren(initiale(nume));f.append(g);
      const s=el('li','',nume+': ');s.append(leg(p[0]||'autor necunoscut',p[2]),', ',p[3]?leg(p[1],p[3]):p[1]);au.push(s)}else f.append(initiale(nume));
    x.append(h,el('p','',rol?(rol[0].toUpperCase()+rol.slice(1)).replace(/(\d)-(lea|a)\b/g,'$1\u2011$2'):''),el('b','',an));l.append(f,x);return l}));
  $('fz-p').replaceChildren(...au);$('fz-w').href=w(z+' '+LU[m-1]);if(d)intoarce($('fz-f'),d);
}
const initiale=n=>{const x=n.replace(/\(.*/,'').split(/[ -]+/).filter(p=>/^[A-ZȘȚĂÂÎ]/.test(p));return el('i','',(x[0]?.[0]??'')+(x.length>1?x.at(-1)[0]:''))};
const pas=k=>{zi=new Date(zi.getFullYear(),zi.getMonth(),zi.getDate()+k);fila(k)};
function alege(){const m=+$('fz-m').value,z=Math.min(+$('fz-z').value,new Date(2024,m,0).getDate()),v=zi;zi=new Date(m==2&&z==29?2024:azi.getFullYear(),m-1,z);fila(zi<v?-1:1)}

/* ---------- Fila statului ---------- */
let M=[],k=0;
const potrivit=()=>{const x=M.findIndex(a=>a.l==azi.getMonth()+1&&a.z==azi.getDate());return x>=0?x:Math.floor(Date.UTC(azi.getFullYear(),azi.getMonth(),azi.getDate())/864e5)*11%M.length};
function moment(d){
  const x=M[k],m=azi.getMonth()+1,de=azi.getFullYear()-x.a-(m<x.l||m==x.l&&azi.getDate()<x.z),o=$('fs-c'),s=el('div','fs-d'),p=el('div','fs-p'),r=el('div','fs-r'),j=el('p','fs-l');
  s.append(el('p','fs-zi',`${x.z} ${LU[x.l-1]}`),el('p','fs-an',x.a),el('p','fs-de',(x.l==azi.getMonth()+1&&x.z==azi.getDate()?'Chiar azi, acum ':'Acum ')+(de==1?'un an':de+(de%100>0&&de%100<20?' ani':' de ani'))+(x.v?', pe calendarul vechi':'')));
  p.append(el('h3','',x.t),el('p','',x.s));r.append(el('h4','','Ce a rămas'),el('p','',x.u));
  if(x.h)j.append(leg('Vezi pe harta statului','#harta-'+x.h));j.append(leg('Constituția, articolul '+x.art,'#art-'+x.art),leg('Sursa: '+x.src[0],x.src[1]));r.append(j);
  o.replaceChildren(s,p,r);
  const g=$('fs-g');g.value=k;g.setAttribute('aria-valuetext',`${x.z} ${LU[x.l-1]} ${x.a}: ${x.t}`);
  [...$('fs-t').children].forEach((t,i)=>t.classList.toggle('da',i==k));$('fs-i').disabled=!k;$('fs-u').disabled=k==M.length-1;
  if(d&&!lin.matches)o.animate([{opacity:.15,transform:`translateX(${d*14}px)`},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,0,0,1)'});
}
const mergi=i=>{const d=Math.sign(i-k);k=Math.max(0,Math.min(M.length-1,i));moment(d)};
async function stat(){
  try{M=await ia('momente.json')}catch{$('fs-c').replaceChildren(el('p','note','Fila nu s-a încărcat. Reîncarcă pagina.'));return}
  const g=$('fs-g');g.max=M.length-1;$('fs-t').replaceChildren(...M.map(()=>el('i')));$('fs-0').textContent=M[0].a;$('fs-9').textContent=M.at(-1).a;
  g.oninput=()=>{k=+g.value;moment()};k=potrivit();moment();
}

/* ---------- Pornire, abia când se apropie de ecran ---------- */
$('fz-z').append(...Array.from({length:31},(_,i)=>new Option(i+1,i+1)));$('fz-m').append(...LU.map((l,i)=>new Option(l,i+1)));
$('fz-z').onchange=$('fz-m').onchange=alege;$('fz-i').onclick=()=>pas(-1);$('fz-u').onclick=()=>pas(1);$('fz-0').onclick=()=>{zi=azi;fila(-1)};
$('fs-i').onclick=()=>mergi(k-1);$('fs-u').onclick=()=>mergi(k+1);
let gata=0;const porneste=()=>{if(gata)return;gata=1;fila();stat()};
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();porneste()}},{rootMargin:'600px'}).observe($('fz'));
// Dacă pagina rămâne deschisă peste noapte, fila se schimbă
addEventListener('visibilitychange',()=>{const n=new Date();if(document.hidden||!gata||aceeasi(n,azi))return;const era=aceeasi(zi,azi);azi=n;if(era){zi=n;fila(1)}if(M.length){k=potrivit();moment()}});
}
