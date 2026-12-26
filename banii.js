// Unde se duc banii tăi: taxele din salariu, împărțite după proiectul de buget pe 2027.
{
const $=i=>document.getElementById(i),TOT=859.2,DEF=121.9; // miliarde de lei
// Ministerul Finanțelor, comunicatul din 21 decembrie 2026; „restul” e calculat prin scădere
const FEL=[['Pensii, alocații și ajutoare',262.4,'Pensii, alocații pentru copii, indemnizații, sprijin la facturi.'],['Salariile angajaților la stat',166.3,'Profesori, medici, polițiști, funcționari.'],['Investiții',130.5,'Autostrăzi, căi ferate, spitale. O parte vine din fonduri europene.'],['Dobânzi la datorii',69.5,'Costul banilor împrumutați de stat. Nu scade datoria.']];
FEL.push(['Restul',Math.round((TOT-FEL.reduce((s,x)=>s+x[1],0))*10)/10,'Ce rămâne după primele patru, de exemplu medicamente, întreținere și subvenții.']);
const DOM=[['Sănătate',108.33,'Ministerul Sănătății și Casa de Asigurări'],['Școli și universități',63.9,'Ministerul Educației și bani dați primăriilor'],['Armată',47.28,'Ministerul Apărării'],['Poliție, pompieri, frontiere',39.62,'Ministerul de Interne'],['Agricultură',37.79,'Ministerul Agriculturii'],['Drumuri și căi ferate',30.19,'Ministerul Transporturilor'],['Cultură',3.22,'Ministerul Culturii'],['Parlament',.838,'Camera Deputaților și Senatul'],['Administrația Prezidențială',.1459,'Președintele și echipa lui']];
const nr=(x,z=0)=>x.toLocaleString('ro-RO',{minimumFractionDigits:z,maximumFractionDigits:z}),lei=x=>x>0&&x<10?(x<.01?'sub 0,01':nr(x,2)):nr(Math.round(x));
const ceLei=x=>{const n=Math.round(x)%100;return x<10?'lei':n==0||n>19?'de lei':'lei'};
let per=1,mod='brut',ult='';
// Rotunjim la leu astfel încât rândurile să dea exact totalul
function imparte(t,l){const x=l.map(f=>t*f[1]/TOT),r=x.map(Math.floor);let d=t-r.reduce((a,b)=>a+b,0);x.map((v,i)=>[v-r[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(d>0){r[i]++;d--}});return r}
function calc(){const v=parseFloat($('bv').value.replace(/[.\s]/g,'').replace(',','.')),o={luna:'dec',intr:0,elevi:0,tanar:false,baza:true,min:false};if(!(v>=1000&&v<=1e5))return null;const r=BANI.net(mod=='net'?BANI.brut(v,o):v,o);return{...r,t:r.cas+r.cass+r.imp+r.cam}}
function arata(){document.querySelectorAll('#bm button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==mod));document.querySelectorAll('#bp button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==per));window.aluneca?.($('bm'));window.aluneca?.($('bp'));
  const r=calc();$('bx').hidden=!r;$('be').textContent=r?'':'Scrie o sumă între 1.000 și 100.000 de lei.';if(!r)return;
  $('br').value=Math.min(30000,Math.max(3000,+$('bv').value.replace(/\D/g,'')||0));
  const t=r.t*per,p=imparte(t,FEL),cat=per==1?'pe lună':'pe an';
  $('bnt').textContent=nr(t);$('btl').textContent=`${ceLei(t)} ${cat} ajung la stat din munca ta`;
  $('bs').innerHTML=FEL.map((f,i)=>`<i class="kb${i}" style="flex:${f[1]} 0 0"></i>`).join('');
  $('bnl').innerHTML=FEL.map((f,i)=>`<li><i class="kb${i}"></i><div><b>${f[0]}</b><span>${f[2]}</span></div><strong>${nr(p[i])} lei</strong></li>`).join('');
  $('bd').innerHTML=DOM.map(f=>`<li><div><b>${f[0]}</b><span>${f[2]}</span></div><i><u style="width:${Math.max(.6,f[1]/DOM[0][1]*100)}%"></u></i><strong>${lei(t*f[1]/TOT)} lei</strong></li>`).join('');
  const lin=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  $('bb').innerHTML=`<p class="bo-t">Bonul tău de la stat</p><p class="bo-s">${per==1?'O lună':'Un an'} de muncă, buget 2027</p><hr>${lin('Pensii (CAS)',nr(r.cas*per))}${lin('Sănătate (CASS)',nr(r.cass*per))}${lin('Impozit pe venit',nr(r.imp*per))}${lin('Plătit de firmă (CAM)',nr(r.cam*per))}<hr><div class="bo-m"><span>Total lei</span><b>${nr(t)}</b></div><hr>${FEL.map((f,i)=>lin(f[0],nr(p[i]))).join('')}<hr>${lin('Îți rămân în mână',nr(r.net*per))}<p class="bo-s">Estimare, nu document oficial</p>`;
  const k=mod+per;if(k!=ult){ult=k;$('bb').classList.remove('tip');void $('bb').offsetWidth;$('bb').classList.add('tip')}
  $('btx').value=[`Din munca mea ajung la stat ${nr(t)} ${ceLei(t)} ${cat}.`,'','Împărțiți ca bugetul pe 2027, merg pe:',...FEL.map((f,i)=>`- ${f[0]}: ${nr(p[i])} lei`),'','Estimare după proiectul de buget publicat de Ministerul Finanțelor pe 21 decembrie 2026.','Statul, pe înțeles'].join('\n');$('bcs').textContent=''}
$('bm').onclick=e=>{const m=e.target.dataset.m;if(!m||m==mod)return;const r=calc();mod=m;if(r)$('bv').value=nr(m=='net'?r.net:r.b);arata()};
$('bp').onclick=e=>{if(e.target.dataset.p){per=+e.target.dataset.p;arata()}};
$('bv').oninput=arata;$('br').oninput=()=>{$('bv').value=nr(+$('br').value);arata()};
$('bcop').onclick=async()=>{const a=$('btx');let ok=false;try{await navigator.clipboard.writeText(a.value);ok=true}catch{$('bcd').open=true;a.focus();a.select();try{ok=document.execCommand('copy')}catch{}}$('bcs').textContent=ok?'Bonul a fost copiat ca text.':'Textul e selectat. Copiază-l cu Ctrl C.'};
$('bimp').textContent=nr(DEF/TOT*100);$('bsuta').innerHTML=Array.from({length:100},(_,i)=>`<i${i>=100-Math.round(DEF/TOT*100)?' class="im"':''}></i>`).join('');
arata();
}
