// „Unde e legea acum?”: drumul legilor votate, din fișele oficiale (legi_drum.json, făcut de actualizeaza_drum.py).
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const LUNI='ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie'.split(' '),zi=d=>{const[a,l,z]=d.split('-');return`${+z} ${LUNI[l-1]} ${a}`},nz=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const de=(n,m,u)=>n==1&&u?u:`${n}${n%100>19||n&&n%100==0?' de':''} ${m}`,zile=(a,b)=>Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/864e5));
const cat=n=>{if(n<60)return de(n,'zile','o zi');const l=Math.round(n/30.44);if(l<24)return de(l,'luni','o lună');const a=Math.floor(l/12),r=l%12;return de(a,'ani','un an')+(r?` și ${de(r,'luni','o lună')}`:'')};
const ST=[['c3','A doua Cameră','Mai are nevoie de un vot'],['c4','Verificare și semnătură','Curtea Constituțională sau Președintele'],['gata','E lege','A primit număr'],['oprita','S-a oprit','A fost respinsă']],SG=['Prima Cameră','A doua Cameră','Verificare','Lege'];
let L=[],la='',st='c4',q='',nr=6,desc=null;const grupa=x=>x.st!='merge'?x.st:x.n<4?'c3':x.n<5?'c4':'gata',azi=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(new Date());
const vot=x=>window.VOT?.D?.voturi.find(v=>v.id==x.id),titlu=x=>{const v=vot(x);return v?window.VOT.ex(v)?.[0]||v.titlu:x.nr};
function linia(x){const d=el('ol','dm-s'),k=x.st=='gata'?4:Math.min(3,x.n-2);SG.forEach((t,i)=>{const l=el('li',i<k?'da':i>k?'':x.st=='oprita'?'nu':'aici',t);if(i==k)l.setAttribute('aria-current','step');d.append(l)});return d}
function card(x){const a=el('article','dm-c'),b=el('button','dm-b'),v=vot(x),h=x.st=='merge';b.append(el('b','',titlu(x)),el('span','',h?`Acum: ${x.cine}, de ${cat(zile(x.d,azi()))}`:x.st=='gata'?`E lege. A durat ${cat(zile(x.p[0][0],x.d))}`:`S-a oprit pe ${zi(x.d)}`));b.setAttribute('aria-expanded',desc==x.id);b.onclick=()=>{desc=desc==x.id?null:x.id;arata()};a.append(b,linia(x));
  if(desc==x.id){const c=el('div','dm-d'),e=v&&window.VOT.ex(v)?.[1];if(e)c.append(el('p','dm-e',e));const u=el('p','dm-u');u.append(el('strong','','Ce urmează: '),x.urm);c.append(u);
    if(x.p.some(p=>p[1]=='s'&&p[2].includes('respins-o'))&&x.st=='merge')c.append(el('p','note','Senatul a respins-o, dar legea merge mai departe. Când Senatul votează primul, Camera Deputaților are ultimul cuvânt.'));
    const l=el('ol','dm-p');for(const[d,k,t]of[...x.p].reverse()){const i=el('li','k'+k);i.append(el('time','',zi(d)),el('span','',t));l.append(i)}c.append(el('h3','','Tot drumul'),l);
    if(x.av[0]+x.av[1])c.append(el('p','note',`Pe drum a primit ${de(x.av[0]+x.av[1],'avize sau puncte de vedere','un aviz')}${x.av[1]?`, din care ${x.av[1]} negative`:''}. Ele sunt sfaturi, nu hotărăsc.`));
    const f=el('div','ctl');if(v){const z=el('button','','Cine cum a votat');z.onclick=()=>window.VOT.deschide(v);f.append(z)}if(window.URMB&&v){const s=el('span');s.innerHTML=window.URMB('lege',v.numar);f.append(s.firstChild)}const o=el('a','bt1',`Fișa oficială, ${x.nr}`);o.href=x.u;o.target='_blank';o.rel='noopener noreferrer';f.append(o);c.append(f);window.cuvinte?.(u);a.append(c)}
  return a}
function arata(){const n=k=>L.filter(x=>grupa(x)==k).length;$('dm-g').replaceChildren(...ST.map(([k,t,x])=>{const b=el('button','dm-k '+k);b.setAttribute('aria-pressed',!q&&k==st);b.append(el('strong','',n(k)),el('b','',t),el('span','',x));b.onclick=()=>{st=k;q=$('dm-q').value='';nr=6;desc=null;arata()};return b}));
  const w=nz(q).split(/\s+/).filter(Boolean),R=(q?L.filter(x=>{const t=nz(titlu(x)+' '+x.nr+' '+(vot(x)?.titlu??''));return w.every(z=>t.includes(z))}):L.filter(x=>grupa(x)==st)).sort((a,b)=>b.d.localeCompare(a.d));
  $('dm-l').replaceChildren(...(R.length?R.slice(0,nr).map(card):[el('p','','Nu am găsit nicio lege cu aceste cuvinte.')]));$('dm-m').hidden=R.length<=nr}
$('dm-m').onclick=()=>{nr+=12;arata()};$('dm-q').oninput=e=>{q=e.target.value.trim();nr=6;desc=null;arata()};
fetch('legi_drum.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{L=d.legi;la=d.la;$('dm-la').textContent=`Situația din fișele oficiale, citite pe ${zi(la)}. Sunt ${de(L.length,'legi')} votate în decembrie. Pentru ce s-a schimbat după această dată, deschide fișa oficială.`;arata()}).catch(()=>{$('dm-l').textContent='Datele nu s-au putut încărca. Reîncarcă pagina.'});
addEventListener('voturi:gata',()=>L.length&&arata());
}
