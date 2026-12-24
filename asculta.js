// „Ascultă”: citește cu voce știrile, cu vocea românească din telefon sau calculator. Fără voce românească, butonul nu apare.
{
const S=window.speechSynthesis;let voce=null,acum=null,rand=0;
const cauta=()=>{const v=S?.getVoices().filter(v=>/^ro\b/i.test(v.lang))??[];const n=v.find(v=>/natural|online|google/i.test(v.name))??v[0]??null;if(n&&!voce){voce=n;dispatchEvent(new Event('voce:gata'))}};
if(S){cauta();S.addEventListener?.('voiceschanged',cauta)}
const opreste=()=>{rand++;S?.cancel();if(acum){acum.setAttribute('aria-pressed','false');acum.lastChild.textContent=acum.dataset.t;acum=null}};
// Propozițiile se citesc pe rând: unele browsere se opresc singure la texte lungi
const parti=t=>t.replace(/[„”«»]/g,'').match(/.+?[.!?]+(?=\s|$)|.+$/gs)?.map(x=>x.trim()).filter(Boolean)??[];
window.ASCULTA=(eticheta,texte,pas)=>{if(!voce)return null;const b=document.createElement('button');b.className='as-b';b.type='button';b.dataset.t=eticheta;b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg><span></span>';b.lastChild.textContent=eticheta;
  b.onclick=()=>{if(acum==b)return opreste();opreste();const id=rand,L=texte().flatMap((t,i)=>parti(t).map(x=>[x,i]));if(!L.length)return;acum=b;b.setAttribute('aria-pressed','true');b.lastChild.textContent='Oprește';let k=0,u0=-1;
    const zi=()=>{if(id!=rand)return;if(k>=L.length)return opreste();const[x,i]=L[k++];if(i!=u0){u0=i;pas?.(i)}const u=new SpeechSynthesisUtterance(x);u.voice=voce;u.lang=voce.lang;u.rate=.97;u.onend=zi;u.onerror=e=>{if(id==rand&&e.error!='interrupted'&&e.error!='canceled')opreste()};S.speak(u)};zi()};return b};
window.ASCULTA.opreste=opreste;addEventListener('pagina',opreste);addEventListener('pagehide',opreste);
}
