// „Voturi la limită”: cât de strâns a fost votul, câți au lipsit și cine. Folosit de lista din pagina „Voturi recente”.
CIF.pagina('voturi',['parlamentari.json'],P=>{
const{el,deLa,nr}=CIF,$=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),cam=v=>v.camera=='Senat'?'Senat':'Camera Deputaților';
const absent=v=>{const n=P.nominal[v.id];return n&&Object.keys(n).length?P.parlamentari.filter(p=>p.camera==cam(v)&&!(p.id in n)):null},dif=v=>Math.abs(v.pentru-v.contra),cin=(v,n)=>v.camera=='Senat'?deLa(n,n==1?'senator':'senatori'):deLa(n,n==1?'deputat':'deputați'),vt=n=>n==1?'un vot':deLa(n,'voturi');
window.LIMITA={
rand(v){const a=absent(v);return`Diferență de ${vt(dif(v))}${a?`, au lipsit ${a.length}`:''}`},
antet(l){const o=$('lim');o.hidden=!l?.length;if(!l?.length)return;const v=l[0],a=absent(v),e=VOT.ex(v),h=el('div','cf-3'),c=(t,b,s)=>{const d=el('div');d.append(el('span','',t),el('b','',b),el('small','',s));return d};
 h.append(c('Cel mai strâns vot',`${v.pentru} la ${v.contra}`,`${v.camera=='Senat'?'Senat':'Camera Deputaților'}, ${VOT.zi(v.data)}`),c('Diferența',nr(dif(v)),dif(v)==1?'vot':'voturi'));if(a)h.append(c('Au lipsit',nr(a.length),v.camera=='Senat'?'senatori':'deputați'));
 const p=el('p','lead'),n=l.filter(x=>(absent(x)?.length??0)>dif(x)).length,k=el('a','','Vezi ce se schimba dacă veneau');k.href='#absenti';p.append(`Cel mai strâns: „${e?e[0]:v.titlu}”. ${n==l.length&&n>1?`La toate cele ${deLa(n,'voturi')} de mai jos`:n==1?'La un vot':`La ${n} din ${deLa(l.length,'voturi')}`} de mai jos au lipsit mai mulți decât diferența. `,k);o.replaceChildren(h,p)},
lipsa(v){const a=absent(v);if(!a)return'';const G={};for(const p of a)(G[p.partid]??=[]).push(p.nume);const T={};for(const p of P.parlamentari)if(p.camera==cam(v))T[p.partid]=(T[p.partid]??0)+1;
 return`<h4 class="lm-h">Cine a lipsit: ${cin(v,a.length)}</h4>${Object.entries(G).sort((x,y)=>y[1].length-x[1].length).map(([g,n])=>`<details class="lm"><summary>${esc(g)}<span>${n.length} din ${T[g]}</span></summary><p>${n.map(esc).join(', ')}</p></details>`).join('')}<p class="note">Lista oficială nu spune de ce au lipsit.</p>`}};
VOT.D&&VOT.vot()});
