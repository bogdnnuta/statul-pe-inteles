// Meniul de sus, pe calculator. Pe telefon rămân bara de jos și meniul lateral. Secțiunile vin din nav.js.
{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const n=el('nav','mn'),b=el('a','mn-b');n.setAttribute('aria-label','Secțiuni');b.href='#acasa';b.setAttribute('aria-label','Statul, pe înțeles, prima pagină');
const c=el('button','ic mn-c');c.setAttribute('aria-label','Caută');c.title='Ctrl K';c.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';c.onclick=()=>dispatchEvent(new Event('cauta'));
for(const s of NAV){const a=el('a','',s.t);a.href='#'+(DIRECT[s.id]??s.id);a.dataset.s=s.id;n.append(a)}
const unde=p=>{for(const a of n.querySelectorAll('[data-s]')){const s=NAV.find(x=>x.id==a.dataset.s);p==s.id||s.c?.some(k=>k[2].some(q=>q[0]==p))?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}};
addEventListener('pagina',e=>unde(e.detail));
// Bara de sus e desenată de portal: așteptăm să apară
const pune=()=>{const t=document.querySelector('.tb'),l=document.querySelector('.lat .brand svg');if(!t||!l)return requestAnimationFrame(pune);
  b.append(l.cloneNode(true),el('span'));b.lastChild.append('Statul',el('em','vg',','),' pe înțeles');n.prepend(b);t.prepend(n,c);unde(window.STAT.pagina)};pune();
}
