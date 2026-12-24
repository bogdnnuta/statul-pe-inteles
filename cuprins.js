// Cuprinsul din meniu: pe calculator, toate paginile unei secțiuni se văd într-un singur loc, în stânga.
// Structura vine din nav.js. Pe telefon rămân filele de sus.
{
const deschis=()=>{const p=STAT.pagina;return NAV.find(s=>s.id==p||s.c?.some(([,,q])=>q.some(([id])=>id==p)))};
const pune=()=>{const s=deschis(),p=STAT.pagina;document.querySelectorAll('.lat .cup').forEach(x=>{if(x.dataset.s!=s?.id)x.remove()});if(!s?.c)return;
  const l=document.querySelector(`.lat nav a[href="#${s.id}"]`)?.parentElement;if(!l)return;
  let u=l.querySelector('.cup');if(!u){u=document.createElement('ul');u.className='cup';u.dataset.s=s.id;l.append(u)}
  const a=(id,t)=>{const x=document.createElement('a');x.href='#'+id;x.textContent=t;if(id==p)x.setAttribute('aria-current','page');return x};
  u.replaceChildren(...s.c.map(([t,,q])=>{const li=document.createElement('li'),aici=q.some(([id])=>id==p),x=a(q[0][0],t);
    if(q.length>1&&aici){x.removeAttribute('aria-current');x.className='des';const v=document.createElement('ul');v.append(...q.map(([id,n])=>{const y=document.createElement('li');y.append(a(id,n));return y}));li.append(x,v)}else li.append(x);return li}))};
addEventListener('pagina',pune);
// Meniul e desenat de portal.js; așteptăm să apară
const asteapta=()=>document.querySelector('.lat nav')?pune():requestAnimationFrame(asteapta);asteapta();
// Pagina nouă apare imediat; mișcarea vine din tipar.css, de sus în jos
window.tranzitie=(noua,comuta)=>{comuta();noua.style.opacity=noua.style.transform=''};
}
// „Parlamentarii tăi”: până alegi județul, județele stau la vedere, ca într-un cuprins
{
const S=document.getElementById('mj'),L=document.createElement('ul');L.className='jud';L.setAttribute('aria-label','Județele');
document.getElementById('mo').before(L);
const arata=()=>{L.hidden=!!S.value;if(L.hidden||L.childElementCount==S.options.length-1)return;
  L.replaceChildren(...[...S.options].filter(o=>o.value).map(o=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=o.textContent;b.onclick=()=>{S.value=o.value;S.dispatchEvent(new Event('change',{bubbles:true}));S.dispatchEvent(new Event('input',{bubbles:true}));L.hidden=true;S.focus({preventScroll:true})};li.append(b);return li}))};
S.addEventListener('change',arata);new MutationObserver(arata).observe(S,{childList:true});addEventListener('pagina',arata);arata();
}
