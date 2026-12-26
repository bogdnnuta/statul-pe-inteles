// „Starea Guvernului”: titlul zilei, acul tensiunii, ce l-a mișcat și linia din ultimele 30 de zile.
// Datele: tensiune.json, scris de tensiune.py (reguli, fără AI) după fiecare preluare de știri. Șansa din voturi vine din balanta.js.
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const {sv,LUNI}=CIF,ORA=new Intl.DateTimeFormat('ro-RO',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Bucharest'}),ZF=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'});
const zi=t=>{const s=ZF.format(t),d=Math.round((Date.parse(ZF.format(Date.now()))-Date.parse(s))/864e5);return d==0?'azi':d==1?'ieri':`${+s.slice(8)} ${LUNI[+s.slice(5,7)-1]}`};
const cand=t=>`${zi(t)}, ${ORA.format(t)}`,demult=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<2?'chiar acum':m<60?`acum ${m}${m>19?' de':''} minute`:m<1440?(h=>h==1?'acum o oră':`acum ${h}${h>19?' de':''} ore`)(Math.round(m/60)):cand(t)};
const semn=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('ro-RO',{maximumFractionDigits:1}),NIVEL=v=>v<30?'Destul de liniște':v<50?'Se ceartă':v<70?'Tensiune mare':'Criză politică';
const leg=(u,t)=>{const a=el('a','',t);a.href=/^https:\/\//.test(u)?u:'#stiri';a.target='_blank';a.rel='noopener noreferrer';return a};
let D=null,ales=null,deschis=null,vazute=null,la=0;

/* ---------- Acul ---------- */
const A=v=>-90+v*1.8,G=$('stg-g'),N=51,LIN=[];
for(let i=0;i<N;i++){const l=sv('line',{x1:160,x2:160,y1:18,y2:i%5?30:36,transform:`rotate(${A(i*2)} 160 160)`});LIN.push(l);G.append(l)}
const F=sv('path',{d:'M158.6 160V52h2.8V160Z',class:'umbra'}),K=sv('path',{d:'M156.5 160 159.2 40h1.6L163.5 160Z',class:'ac'});G.append(F,K,sv('circle',{cx:160,cy:160,r:8,class:'nod'}));
const pune=(v,u)=>{K.style.transform=`rotate(${A(v)}deg)`;F.style.transform=`rotate(${A(u??v)}deg)`;F.classList.toggle('da',u!=null);LIN.forEach((l,i)=>l.classList.toggle('da',i*2<=v))};
const cat=(e,t)=>t<e._t?0:e.v*2**(-(t-e._t)/36e5/D.injum),val=(t,fara)=>Math.max(0,Math.min(100,D.baza[0]+D.ev.reduce((s,e)=>e==fara?s:s+cat(e,t),0)));
function ac(){const t=ales??Date.now(),v=ales==null?val(t):laMoment(t);$('stg-v').textContent=Math.round(v);$('stg-n').textContent=NIVEL(v);
  const u=deschis&&ales==null?val(t,deschis):null;pune(v,u);$('stg-x').textContent=ales!=null?`Așa era ${cand(t)}.`:u!=null?`Fără întâmplarea aleasă, acul ar fi la ${Math.round(u)}.`:'din 100. Crește când presa scrie despre certuri, moțiuni sau proteste.'}

/* ---------- Titlul zilei ---------- */
function titlul(){const t=D.titlu[0],o=$('stg-t');o.hidden=!t;if(!t)return;const a=(window.STIRI??[]).find(a=>a.art.some(x=>x.id==t.id)),h=el('h3');let b;
  if(a&&window.STIRE){b=el('button','',t.t);b.setAttribute('aria-haspopup','dialog');b.onclick=()=>STIRE(a)}else b=leg(t.u,t.t);h.append(b);
  o.replaceChildren(el('p','stg-i',`Titlul zilei · ${t.inst}`),h,el('p','stg-m',`${t.s}${t.n>1?` și încă ${t.n-1} ${t.n==2?'publicație':t.n>20?'de publicații':'publicații'}`:''} · ${demult(Date.parse(t.d))}`))}

/* ---------- Ce a mișcat acul ---------- */
function lista(){const o=$('stg-l'),E=[...D.ev].sort((a,b)=>b._t-a._t).slice(0,5);if(!E.length){o.replaceChildren(el('li','note','Încă nimic. Acul stă la punctul de pornire.'));return}
  o.replaceChildren(...E.map(e=>{const l=el('li'),b=el('button'),d=el('div','stg-d'),on=e==deschis,p=el('b',e.v>0?'pl':'mi',semn(e.v));b.setAttribute('aria-expanded',on);
    b.append(p,el('span','',e.x),el('small','',(vazute&&!vazute.has(e._k)?'nou · ':'')+zi(e._t)));b.onclick=()=>{deschis=on?null:e;ales=null;arata();o.querySelectorAll('button')[E.indexOf(e)]?.focus()};l.append(b);
    if(on){const n=e.s.length,c=Math.abs(cat(e,Date.now())),ef=Object.entries(e.ef??{})[0];
      d.append(el('p','',`${cand(e._t)[0].toUpperCase()+cand(e._t).slice(1)}. ${n==1?'A scris o singură publicație, deci contează puțin.':`Au scris ${n}${n>19?' de':''} publicații.`} Acum mai contează ${c.toLocaleString('ro-RO',{maximumFractionDigits:1})}${ef?`. Împinge ${ef[0]} spre ${ef[1]>0?'demitere':'Guvern'}`:''}.`));
      const u=el('ul');for(const a of e.a.slice(0,3)){const i=el('li');i.append(leg(a.l,a.t),el('small','',a.s));u.append(i)}d.append(u);l.append(d)}
    return l}))}

/* ---------- Linia ---------- */
let X=[];const W=1000,H=150;
function laMoment(t){let i=X.findIndex(p=>p[0]>t);if(i<0)return X.at(-1)[1];if(!i)return X[0][1];const[a,b]=[X[i-1],X[i]];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])}
function linia(){const acum=Date.now(),s=$('stg-c');X=D.linie.map(([z,v])=>[Date.parse(z),v]).filter(p=>p[0]>acum-30*864e5&&p[0]<acum);X.push([acum,val(acum)]);const c=$('stg-j');if(X.length<4||X.at(-1)[0]-X[0][0]<864e5){c.hidden=true;return}c.hidden=false;
  const a=X[0][0],l=acum-a,max=Math.max(50,...X.map(p=>p[1]+8)),x=t=>(t-a)/l*W,y=v=>H-v/max*(H-12);s.replaceChildren();
  s.append(sv('path',{d:`M0 ${H}`+X.map(p=>`L${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('')+`L${W} ${H}Z`,class:'sub'}),sv('path',{d:'M'+X.map(p=>`${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L'),class:'lin'}));
  s._y=t=>y(laMoment(t));const V=$('stg-w');V.replaceChildren(...[...D.ev].filter(e=>Math.abs(e.v)>=4&&e._t>a).map(e=>{const i=el('i',e.v>0?'pl':'mi');i.style.left=x(e._t)/W*100+'%';i.style.top=s._y(e._t)/H*100+'%';return i}));
  $('stg-0').textContent=zi(a);const r=$('stg-r');r.max=1000;if(ales==null)r.value=1000;r.oninput=()=>{const k=+r.value;ales=k>=995?null:a+l*k/1000;deschis=null;ac();fir();lista()};fir();
  function fir(){const t=ales??acum,p=$('stg-p'),e=D.ev.filter(e=>Math.abs(e._t-t)<Math.max(l/50,36e5)).sort((m,n)=>Math.abs(n.v)-Math.abs(m.v))[0];p.style.left=x(t)/W*100+'%';p.style.top=s._y(t)/H*100+'%';$('stg-q').textContent=ales==null?'Trage de linie și vezi acul în fiecare zi.':`${cand(t)}: ${Math.round(laMoment(t))} din 100${e?`. ${e.x} (${semn(e.v)})`:''}`;r.setAttribute('aria-valuetext',$('stg-q').textContent)}}

function arata(){titlul();lista();linia();ac();$('stg-a').textContent=`Actualizat ${demult(Date.parse(D.la))}`}
function ia_(d){if(!d?.la||D&&d.la<=D.la)return;const vechi=D;for(const e of d.ev){e._t=Date.parse(e.d);e._k=e.k+e.d}if(vechi)vazute=new Set(vechi.ev.map(e=>e._k));const k=deschis?._k;D=d;deschis=d.ev.find(e=>e._k==k)??null;$('stg').classList.add('gata');
  $('stg-reg').replaceChildren(...[...d.reguli].sort((a,b)=>b[1]-a[1]).map(([x,p])=>{const l=el('li');l.append(el('span','',x),el('b','',semn(p)));return l}));$('stg-bz').textContent=`Acul pornește de la ${d.baza[0]}, pentru că ${d.baza[1][0]=='G'?d.baza[1]:d.baza[1].toLowerCase()}.`;arata()}
const cere=(u)=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}),PUB=location.hostname=='statulpeinteles.github.io';
const proaspat=()=>{la=Date.now();return cere(PUB?'https://raw.githubusercontent.com/statulpeinteles/statulpeinteles.github.io/date/tensiune.json?'+Math.floor(la/18e4):'tensiune.json').then(ia_).catch(()=>{})};
cere('tensiune.json').then(ia_).catch(()=>{}).then(()=>PUB&&proaspat()).then(()=>{if(!D)$('stg').hidden=true});
// Cât timp pagina e deschisă, caută știri noi la trei minute, iar acul coboară singur
setInterval(()=>{if(document.hidden||$('acasa').hidden)return;if(Date.now()-la>175e3)proaspat();if(D&&ales==null){$('stg-a').textContent=`Actualizat ${demult(Date.parse(D.la))}`;ac()}},6e4);
addEventListener('stiri:gata',()=>D&&titlul());
window.STARE={ia:ia_,get D(){return D}};
}
