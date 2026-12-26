// Cifre estompate, care se deschid cu un cont gratuit. Datele sunt oricum publice, la sursele oficiale: lacătul e o invitație, nu o protecție.
{
const L=new Set();
const deschis=()=>{const C=window.CONT;if(!C?.on||C.u)return true;try{return!!localStorage.getItem('cont-sesiune')}catch{return false}};
function pune(z){const o=z.o,d=deschis(),v=o.querySelector(':scope>.lac-v');o.classList.toggle('lac',!d);v.inert=!d;let b=o.querySelector(':scope>.lac-b');
  if(d){b?.remove();return}
  if(b)return;b=document.createElement('div');b.className='lac-b';
  b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.2"/><path d="M8.2 11V7.8a3.8 3.8 0 0 1 7.6 0V11"/></svg><h3></h3><p></p><button class="da2" type="button">Deblochează cu cont gratuit</button>';
  b.querySelector('h3').textContent=z.t;b.querySelector('p').textContent=z.x;b.querySelector('button').onclick=()=>{window.MASOR?.('apas','lacat-'+z.k);window.CONT.cere(z.t+'. Cu un cont gratuit vezi toate cifrele.')};o.append(b)}
// LACAT(element,{k:'nume pentru statistici',t:'titlu',x:'ce găsești dincolo'}): estompează tot ce e în .lac-v
window.LACAT=(o,q)=>{const z={o,...q};L.add(z);pune(z)};window.LACAT.deschis=deschis;
addEventListener('cont',()=>L.forEach(pune));
}
