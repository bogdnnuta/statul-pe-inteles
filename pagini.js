// Pagina din Monitorul Oficial, așa cum a fost publicată, cu explicațiile puse direct pe ea. Datele: pagini.json (coordonate în procente din pagină).
{
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),leg=t=>esc(t).replace(/\{(\d+)\}/g,(_,n)=>`<a href="#art-${n}">art. ${n}</a>`);
const W=595,H=842,telefon=matchMedia('(max-width:860px)');let date=null,cerut=null;
const ia=()=>cerut??=fetch('pagini.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>date=d).catch(e=>{cerut=null;throw e});
const loc=(x,y,l,h)=>`left:${x}%;top:${y}%;width:${l}%;height:${h}%`;
/* O pagină întreagă, cu marcaj. e: datele articolului; p: numărul paginii */
const foaie=(k,p,e,note,seg)=>{const aici=s=>s[0]==p&&(!seg||s[1]>=seg[1]-1&&s[1]<seg[1]+seg[3]+1);return`<div class="pg-f"><img src="pagini/${k}-${p}.webp" width="1700" height="2406" alt="Pagina ${p} din Monitorul Oficial">`
 +e.s.filter(aici).map(s=>`<i class="pg-l" style="${loc(s[1]-1.6,s[2],.45,s[4])}"></i>`).join('')
 +(e.t??[]).filter(aici).map(s=>`<i class="pg-t" style="${loc(...s.slice(1))}"></i>`).join('')
 +e.n.map((n,i)=>n?n.map((s,j)=>!aici(s)?'':j?`<span data-i="${i}" style="${loc(...s.slice(1))}"></span>`:`<button data-i="${i}" aria-expanded="false" aria-label="${esc(note[i][0])}" style="${loc(...s.slice(1))};--i:${i}"></button>`).join(''):'').join('')+'</div>'};
/* Explicația, sub cuvintele apăsate */
const leaga=(w,note)=>{let act=-1;const c=w.querySelector('.pg-n');
  const inchide=()=>{act=-1;c.hidden=true;w.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));w.querySelectorAll('[aria-expanded=true]').forEach(x=>x.setAttribute('aria-expanded',false))};
  const arata=i=>{inchide();act=i;const L=[...w.querySelectorAll(`[data-i="${i}"]`)];L.forEach(x=>x.classList.add('on'));L[0].setAttribute('aria-expanded',true);
    c.innerHTML=`${leg(note[i][1])}${note[i][2]?`<small>${leg(note[i][2])}</small>`:''}`;c.hidden=false;
    const b=w.getBoundingClientRect(),r=L.at(-1).getBoundingClientRect(),st=w.scrollLeft,lat=w.clientWidth;
    c.style.left=Math.max(st+8,Math.min(r.left-b.left+st,st+lat-c.offsetWidth-8))+'px';c.style.top=r.bottom-b.top+w.scrollTop+8+'px';
    if(c.getBoundingClientRect().bottom>innerHeight-(telefon.matches?84:16))c.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
  w.addEventListener('click',e=>{const i=e.target.dataset?.i;if(i!=null)+i==act?inchide():arata(+i);else if(!e.target.closest('.pg-n'))inchide()});
  w.addEventListener('keydown',e=>{if(e.key=='Escape'&&act>=0){e.preventDefault();e.stopPropagation();inchide()}})};
const dlg=document.createElement('dialog');dlg.className='pg-d';document.body.append(dlg);
const deschide=(k,e,note,titlu)=>{const d=date.d[k],P=[...new Set(e.s.map(s=>s[0]))];
  dlg.setAttribute('aria-label','Pagina originală: '+titlu);
  dlg.innerHTML=`<div class="pg-h"><p><b>${esc(titlu)}</b><span>Monitorul Oficial nr. ${d.n} din ${d.z}</span></p><button data-z aria-pressed="false">Mărește</button><button data-x>Închide</button></div><div class="pg-w" tabindex="0"><div class="pg-z">${P.map(p=>foaie(k,p,e,note)).join('')}</div><div class="pg-n" role="status" hidden></div></div>`;
  const w=dlg.querySelector('.pg-w'),z=dlg.querySelector('[data-z]'),s=e.s[0];
  const la=()=>{const f=dlg.querySelector('.pg-f');w.scrollTo(f.offsetLeft+f.offsetWidth*(s[1]-3)/100,f.offsetTop+f.offsetHeight*s[2]/100-w.clientHeight*.15)};
  const mare=v=>{dlg.classList.toggle('mare',v);z.setAttribute('aria-pressed',v);z.textContent=v?'Micșorează':'Mărește';w.querySelector('.pg-n').hidden=true;la()};
  leaga(w,note);dlg.showModal();mare(false);z.onclick=()=>mare(!dlg.classList.contains('mare'));dlg.querySelector('[data-x]').onclick=()=>dlg.close()};
dlg.addEventListener('click',e=>{if(e.target==dlg||e.target.closest('a[href^="#"]'))dlg.close()});
/* o: unde; id: art-16 sau cod-munca-81; note: [cuvintele, explicația, detaliu] */
window.PAGINA=(o,id,note,titlu)=>ia().then(()=>{if(!o.isConnected)return null;
  const e=date.a[id],k=id.startsWith('art-')?'constitutie':id.split('-')[1],d=date.d[k];if(!e)return null;const p0=e.s[0][0],an=d.z.split(' ').at(-1);
  // Decupajul ține doar coloana articolului; litera are aceeași mărime la toate documentele
  const doua=k=='munca'||k=='rutier',decupaj=s=>{const l=Math.max(s[3]+3.2,doua?49:telefon.matches?0:64),x=doua||telefon.matches?s[1]-2.2:Math.max(0,Math.min(s[1]-(l-s[3])/2,100-l)),y=s[2]-.1,h=s[4]+.4;
    return`<div class="pg-c" style="max-width:${Math.round(l*11.2)}px"><div style="position:relative;overflow:hidden;aspect-ratio:${(l*W).toFixed()}/${(h*H).toFixed()}"><div style="position:absolute;width:${1e4/l}%;left:${-x/l*100}%;top:${-y/h*100}%">${foaie(k,s[0],e,note,s)}</div></div></div>`};
  o.innerHTML=`<div class="pg-o"><button class="pg-m" aria-label="Deschide toată pagina"><img src="pagini/${k}-${p0}.webp" alt="" width="1700" height="2406">${e.s.filter(s=>s[0]==p0).map(s=>`<i style="${loc(...s.slice(1))}"></i>`).join('')}</button><p><b>Monitorul Oficial nr. ${d.n}</b><span>${d.z}, pagina ${p0}</span><button class="pg-a">Deschide toată pagina</button></p></div>
${e.m?`<p class="pg-v">${e.r?`Pagina e din ${an}. De atunci articolul a fost rescris. `:`Articolul s-a schimbat după ${an}. ${e.t?'Ce e tăiat nu mai e valabil. ':''}`}<button data-azi>Vezi textul de azi</button></p>`:''}
<div class="pg-w pg-i">${e.s.map(decupaj).join('')}<div class="pg-n" role="status" hidden></div></div>`;
  leaga(o.querySelector('.pg-i'),note);const f=()=>deschide(k,e,note,titlu);o.querySelector('.pg-m').onclick=f;o.querySelector('.pg-a').onclick=f;return{e,d,an}})}
