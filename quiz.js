// Quizul săptămânii: cel mult două întrebări din știri (analize_stiri.json) și restul din Constituție (quiz.json).
// În date, primul răspuns este cel bun. Aici ordinea se amestecă la fel pentru toată lumea, în aceeași săptămână.
{
const o=document.getElementById('qz'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let B=null,Q=[],k=0,bune=0,cheia='';
const zi=864e5,luni=()=>{const [a,l,z]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(new Date()).split('-').map(Number),d=Date.UTC(a,l-1,z);return d-(new Date(d).getUTCDay()+6)%7*zi};
const sapt=m=>{const j=new Date(m+3*zi).getUTCFullYear(),p=Date.UTC(j,0,4),p1=p-(new Date(p).getUTCDay()+6)%7*zi;return`${j}-${String(Math.round((m-p1)/zi/7)+1).padStart(2,'0')}`};
const nr=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const tine=v=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('quiz'));localStorage.setItem('quiz',JSON.stringify(v))}catch{return null}};
function alege(){const m=luni(),w=Math.round((m+3*zi)/zi/7);cheia=sapt(m);const s=window.QUIZST,st=s?.s==cheia&&Array.isArray(s.q)?s.q.slice(0,2):[];
  Q=[...st,...Array.from({length:5-st.length},(_,i)=>B[(w*5+i)*7%B.length])]}
function intrebare(){const q=Q[k],h=el('h2','',q.q),l=el('div','qz-v'),r=el('div');r.setAttribute('role','status');h.tabIndex=-1;
  const v=q.v.map((t,i)=>({t,i,h:nr(cheia+t)})).sort((a,b)=>a.h-b.h);
  for(const x of v){const b=el('button','',x.t);b.bun=!x.i;b.onclick=()=>{if(b.bun)bune++;for(const y of l.children){y.disabled=true;if(y.bun)y.classList.add('bun');else if(y==b)y.classList.add('rau')}
      const p=el('p','qz-e'),n=el('button','da1',k<Q.length-1?'Întrebarea următoare':'Vezi rezultatul');p.append(el('strong','',b.bun?'Corect. ':`Nu. Răspunsul bun: ${q.v[0]}. `),q.e);
      if(q.a){const a=el('a','',`Citește art. ${q.a}`);a.href='#art-'+q.a;p.append(' ',a)}
      n.onclick=()=>{k++;k<Q.length?intrebare():gata();o.querySelector('h2')?.focus()};r.append(p,n)};l.append(b)}
  o.replaceChildren(el('p','note',`Întrebarea ${k+1} din ${Q.length} · ${q.a?'Din Constituție':'Din știri'}`),h,l,r)}
function gata(){tine({s:cheia,r:bune,n:Q.length});rezultat(bune,Q.length)}
function rezultat(r,n){const h=el('h2','',`Ai răspuns corect la ${r} din ${n}`),d=el('div','ctl'),b=el('button','','Ia-o de la capăt'),a=el('a','bt1','Constituția pe întrebări');h.tabIndex=-1;a.href='#statul';b.onclick=()=>{k=bune=0;intrebare()};d.append(b,a);
  o.replaceChildren(h,el('p','',r==n?'Le-ai știut pe toate.':'La cele greșite, articolul din lege te ajută să ții minte.'),el('p','note','Luni apar întrebări noi.'),d)}
async function porneste(){if(Q.length&&k&&k<Q.length)return;try{B??=await fetch('quiz.json').then(r=>{if(!r.ok)throw 0;return r.json()});
    if(!window.QUIZST)await Promise.race([new Promise(r=>addEventListener('stiri:gata',r,{once:true})),new Promise(r=>setTimeout(r,2500))]);
    alege();k=bune=0;const v=tine();v?.s==cheia&&Number.isInteger(v.r)?rezultat(v.r,v.n):intrebare()}catch{o.replaceChildren(el('p','','Quizul nu s-a putut încărca. Reîncarcă pagina.'))}}
const loc=document.createComment('');o.before(loc);window.QUIZ=x=>{if(o.parentElement!=x)x.append(o);porneste()};
addEventListener('pagina',e=>{if(e.detail=='quiz'){loc.after(o);porneste()}});if(!document.getElementById('quiz').hidden)porneste();
}
