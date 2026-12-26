// Structura aplicației, într-un singur loc: meniul, filele și căutarea pornesc de aici.
// c: [numele filei, descriere, pagini]; o pagină: [id, nume, nume vechi și cuvinte pentru căutare]
window.NAV=[
{id:'stiri',t:'Știri'},
{id:'parl',t:'Politica',alt:'parlament monitor legi',c:[
 ['Guvernul','Ce se decide acum și ce poate urma.',[['acum','Poate cădea Guvernul?','politica azi feed buget moțiune simulator criză'],['saptamana','Săptămâna în 2 minute','rezumat pe scurt'],['grupe','Patru câte patru','joc zilnic cuvinte grupe puzzle'],['ordonante','Ordonanțe de urgență','oug ordonanța guvernul dă legi fără parlament contor ordonanțe'],['quiz','Quizul săptămânii','test întrebări joc cât știi']]],
 ['Cine ce face','Președinte, Guvern, Parlament, CCR, ÎCCJ, DNA.',[['stat','Cine ce face','instituțiile schema harta statului cum devine o idee lege plângere penală cade guvernul suspendare președinte']]],
 ['Voturi și legi','Ce s-a votat și ce te privește pe tine.',[['voturi','Voturi recente','monitor legi ce s-a votat voturi la limită strânse cine a lipsit'],['urmeaza','Ce urmează în Parlament','calendar ordinea de zi săptămâna viitoare ședință plen comisii termen adoptare tacită'],['drum','Unde e legea acum?','urmărește legea stadiu promulgare drumul unei legi'],['pentrumine','Legi care te privesc','ce se schimbă pentru mine chiriaș părinte pensionar șofer'],['variante','Ce s-a schimbat','ce s-a schimbat într-o lege înainte și după'],['faravot','Trecute fără vot','legi trecute fără vot adoptate tacit'],['urmarite','Ce urmărești','urmărește legi parlamentari subiecte']]],
 ['Parlamentarii','Cei din județul tău și toți cei 464, pe hartă.',[['mei','Din județul tău','parlamentarii mei parlamentarii tăi scrie'],['fisa','Fișa parlamentarului','prezență deputat senator cât vine la vot'],['apropiati','Cine votează cu cine','hartă voturi la fel apropiați alianțe'],['parlament','Harta locurilor','hemiciclu coaliție']]],
 ['Partidele','Ce au promis și cum au votat.',[['promisiuni','A promis, a votat','promisiuni electorale program'],['unite','Cât de unite sunt','coeziune partid unit împărțit'],['altfel','Voturi diferite de partid','altfel decât partidul'],['absenti','Dacă veneau toți','absenți prezență simulare'],['nevazute','Votează tu','votează pe nevăzute']]]]},
{id:'statul',t:'Legea',alt:'cum funcționează statul constituție drept',big:'Constituția, codurile și cuvintele grele, traduse în română normală.',c:[
 ['Constituția și codurile','Alegi un subiect și vezi ce spune legea.',[['biblioteca','Constituția și codurile','legea pe întrebări biblioteca de legi codul muncii civil penal rutier']]],
 ['Cuvinte grele','Ce înseamnă apel, prescripție, moțiune.',[['concepte','Cuvinte grele','concepte juridice dicționar termeni juridici drept apel arvună cuvintele din politică']]],
 ['Are voie sau nu?','Ce pot face Președintele, Guvernul și Parlamentul.',[['dictionar','Are voie sau nu?','întrebări cine are voie ce președinte guvern']]]]},
{id:'publici',t:'Economie',alt:'economie buget bani publici cheltuieli contracte licitații primării partide',c:[
 ['Pe înțeles','Ce înseamnă inflație, deficit, datorie și PIB.',[['economie','Economia, pe înțeles','inflație inflația prețuri scumpiri pib deficit datorie dobândă bnr recesiune șomaj ircc robor salarii economie']]],
 ['Bugetul țării','Cât adună, cât cheltuie și cât împrumută statul.',[['buget','Bugetul României','venituri cheltuieli deficit datorie dobânzi eurostat'],['banii','Unde se duc banii tăi','buget 2027 taxe bon pe ce se cheltuie salariu']]],
 ['Orașul tău','Cheltuielile, contractele și licitațiile fiecărui municipiu.',[['oras','Orașul tău','primărie municipiu cheltuieli buget local licitații contracte sector']]],
 ['Contractele statului','Cele mai mari cumpărături publice și licitațiile deschise.',[['contracte','Contractele statului','licitații seap achiziții autostrăzi firme tranzacții'],['comert','Comerțul României','importuri exporturi tranzacții țări cumpără vinde']]],
 ['Banii partidelor','De unde fac bani și pe ce îi cheltuie.',[['bpartide','Banii partidelor','subvenții donații împrumuturi cotizații presă finanțarea partidelor']]]]},
{id:'origini',t:'Istorie și cifre',alt:'istorie filosofie istoria dreptului de unde vine legea statistici date',c:[
 ['Istoria legii','Cum s-a schimbat același drept și ce legi au fost înainte.',[['epoci','Același drept, altă epocă','constituția 1866 1923 1938 1948 1952 1965 1991 comunism cenzură naționalizare'],['istoria','Istoria dreptului românesc','pravila cuza calimach caragea regulamentul organic robie romi'],['pastile','Pastile de istorie','interbelic interbelică hitler nazism nürnberg antonescu legionari holocaust evrei romi legi rasiale carol goga cuza']]],
 ['Filosofie politică','Cinci întrebări și cine a răspuns la ele.',[['idei','Filosofie politică','idei politice stânga dreapta burke paine bobbio montesquieu hobbes locke rousseau beccaria mill']]],
 ['Alegeri','Toate votările din 1864 încoace.',[['alegeri','Toate alegerile din România','istoria alegerilor rezultate prezidențiale parlamentare locale referendum prezență la vot'],['exitpoll','Exit-polluri','alegeri sondaje']]],
 ['Parlamentul în cifre','Vârste, prezență și puterea reală a partidelor.',[['cifre','Parlamentul în cifre'],['putere','Puterea partidelor','matematica puterii banzhaf prag']]],
 ['În 3D','464 de figurine care se așază după partid sau vot.',[['hemi3d','Parlamentul în 3D']]]]},
{id:'ajutor',t:'Am o problemă',alt:'rezolvă o problemă ajutor practic',big:'Alege ce ți s-a întâmplat și vezi ce ai de făcut.',c:[
 ['Situația ta','Alegi ce ți s-a întâmplat și vezi ce ai de făcut.',[['ajutor','Situația ta']]],
 ['Scrisori','Alegi ce ai primit și vezi cât timp ai.',[['hartie','Explică-mi o scrisoare','am primit o hârtie act somație']]],
 ['Cereri','Modele gata de trimis.',[['cereri','Cereri și contestații','fă o cerere plângere amendă anpc']]],
 ['Termene','Până în ce zi poți acționa.',[['termene','Termene','cât timp mai am termen limită']]],
 ['Drepturi','Poliție, audieri, executor, concediere.',[['drepturi','Drepturile tale','ce drepturi am acum']]],
 ['Ajutoare','Ce bani poți cere de la stat.',[['ajutoare','Ajutoare de la stat','ce ajutoare pot primi alocație']]],
 ['Salariu','Cât ajunge la tine și cât la stat.',[['salariu','Calculator de salariu','brut net taxe']]],
 ['Acte','Ce acte îți trebuie.',[['acte','Acte necesare','ce acte îmi trebuie buletin pașaport']]],
 ['Instituții','La ce ghișeu mergi.',[['institutii','Instituții din zona ta','unde e instituția mea localitate judecătorie primărie']]]]}
];
// Politica, Legea și Istorie și cifre se deschid direct pe prima filă, fără o pagină intermediară
// Răspunsul mare al unei pagini: [numărul în culoare, restul], apoi o propoziție
// O listă și un singur lucru ales: g cuprinde lista l și articolul c; fa(ce) desenează articolul. Pe telefon se vede pe rând.
window.LISTA=(g,l,c,fa)=>{const $=i=>document.getElementById(i),G=$(g),larg=matchMedia('(min-width:1000px)'),sus=()=>{if(!larg.matches)G.scrollIntoView({behavior:'instant',block:'start'})};
  const alege=k=>{fa(k);for(const b of $(l).querySelectorAll('button'))b.dataset.u==k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')};
  $(l).addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(!b)return;alege(b.dataset.u);G.classList.add('lg-des');sus();$(c).querySelector('h2').focus({preventScroll:true})});
  $(c).addEventListener('click',e=>{if(!e.target.closest('[data-inapoi]'))return;G.classList.remove('lg-des');$(l).querySelector('[aria-current]')?.focus({preventScroll:true});sus()});return alege};
window.RASP=(id,a,b,c)=>{const o=document.querySelector(`#${id} .nu-r`);if(!o)return;const i=document.createElement('i');i.textContent=a??'';o.firstElementChild.replaceChildren(...(a==null||a===''?[b]:[i,b?' '+b:'']));o.lastElementChild.textContent=c??''};
window.DIRECT={parl:'acum',statul:'biblioteca',statistici:'cifre',origini:'epoci',publici:'economie',drumuri:'harta-lege',plangere:'harta-plangere'};
// Paginile cu clasa „nou” nu au fotografie și nici al treilea rând de meniu: vecinele lor vin la final, din ux.js.
// Fotografia stinsă din capul fiecărei secțiuni (autorii: foto/foto.json).
const FO={publici:'foto/bani-mare.jpg',origini:'foto/parlament-fata.jpg'};
for(const s of NAV)if(s.c){
 // Pe fiecare pagină: filele secțiunii și, unde e cazul, paginile din aceeași filă
 for(const [n,,p] of s.c)for(const [id] of p)document.getElementById(id).insertAdjacentHTML('afterbegin',
  `<nav class="file" aria-label="${s.t}"><div class="in">${s.c.map(([t,d,q])=>`<a href="#${q[0][0]}" title="${d}"${t==n?' aria-current="page"':''}>${t}</a>`).join('')}</div></nav>`+
  (p.length>1&&!document.getElementById(id).matches('.nou')?`<nav class="sfile" aria-label="${n}"><div class="in">${p.map(([x,t])=>`<a href="#${x}"${x==id?' aria-current="page"':''}>${t}</a>`).join('')}</div></nav>`:'')+'');
 if(FO[s.id])for(const [,,p] of s.c)for(const [id] of p)if(!document.getElementById(id).matches('.nou'))document.getElementById(id).insertAdjacentHTML('afterbegin',`<div class="pg-fo pg-${s.id}" aria-hidden="true"><img src="${FO[s.id]}" alt="" loading="lazy" decoding="async"></div>`)}
// Pe telefon, fila deschisă se vede mereu
addEventListener('pagina',e=>requestAnimationFrame(()=>document.querySelectorAll(`#${e.detail} :is(.file,.sfile) [aria-current]`).forEach(a=>{const o=a.parentElement;o.scrollLeft=a.offsetLeft-o.offsetLeft-24})));
