// Structura aplicației, într-un singur loc: meniul, filele și căutarea pornesc de aici.
// c: [numele filei, descriere, pagini]; o pagină: [id, nume, nume vechi și cuvinte pentru căutare]
window.NAV=[
{id:'statul',t:'Legea',alt:'cum funcționează statul constituție drept',big:'Constituția, codurile și cuvintele grele, traduse în română normală.',c:[
 ['Pe întrebări','Pornești de la o întrebare și ajungi la articol.',[['statul','Legea pe întrebări']]],
 ['Constituția și codurile','96 de articole explicate cuvânt cu cuvânt.',[['biblioteca','Constituția și codurile','biblioteca de legi']]],
 ['Concepte juridice','Ce înseamnă apel, prescripție, inculpat.',[['concepte','Concepte juridice','termeni juridici drept recunoaște conceptul apel arvună']]],
 ['Dicționar','Cuvintele din politică și cine are voie ce.',[['dictionar','Întrebări și dicționar','cuvintele din politică cine are voie ce']]]]},
{id:'parl',t:'Politica',alt:'parlament monitor legi',c:[
 ['Azi','Ce se decide acum și ce poate urma.',[['acum','Politica azi','feed buget moțiune simulator criză'],['saptamana','Săptămâna în 2 minute','rezumat pe scurt'],['quiz','Quizul săptămânii','test întrebări joc cât știi']]],
 ['Cine ce face','Președinte, Guvern, Parlament, CCR, ÎCCJ, DNA.',[['stat','Cine ce face','instituțiile schema statului']]],
 ['Voturi și legi','Ce s-a votat și ce te privește pe tine.',[['voturi','Voturi recente','monitor legi ce s-a votat'],['pentrumine','Legi care te privesc','ce se schimbă pentru mine chiriaș părinte pensionar șofer'],['variante','Ce s-a schimbat','ce s-a schimbat într-o lege înainte și după'],['faravot','Trecute fără vot','legi trecute fără vot adoptate tacit'],['urmarite','Ce urmărești','urmărește legi parlamentari subiecte']]],
 ['Parlamentarii','Cei din județul tău și toți cei 464, pe hartă.',[['mei','Din județul tău','parlamentarii mei parlamentarii tăi scrie'],['parlament','Harta locurilor','hemiciclu coaliție']]],
 ['Partidele','Ce au promis și cum au votat.',[['promisiuni','A promis, a votat','promisiuni electorale program'],['altfel','Voturi diferite de partid','altfel decât partidul'],['absenti','Dacă veneau toți','absenți prezență simulare'],['nevazute','Votează tu','votează pe nevăzute']]]]},
{id:'stiri',t:'Știri'},
{id:'ajutor',t:'Am o problemă',alt:'rezolvă o problemă ajutor practic',big:'Alege ce ți s-a întâmplat și vezi ce ai de făcut.',c:[
 ['Situația ta','Alegi ce ți s-a întâmplat și vezi ce ai de făcut.',[['ajutor','Situația ta']]],
 ['Cereri și termene','Modele gata de trimis și până când le poți trimite.',[['cereri','Cereri și contestații','fă o cerere plângere amendă anpc'],['termene','Termene','cât timp mai am termen limită']]],
 ['Drepturile tale','Poliție, audieri, executor, concediere.',[['drepturi','Drepturile tale','ce drepturi am acum']]],
 ['Bani','Ajutoare, salariu și taxe.',[['ajutoare','Ajutoare de la stat','ce ajutoare pot primi alocație'],['salariu','Calculator de salariu','brut net taxe'],['banii','Unde se duc banii tăi','buget 2027 taxe bon pe ce se cheltuie']]],
 ['Acte și instituții','Ce acte îți trebuie și la ce ghișeu mergi.',[['acte','Acte necesare','ce acte îmi trebuie buletin pașaport'],['institutii','Instituții din zona ta','unde e instituția mea localitate judecătorie primărie']]]]},
{id:'statistici',t:'Statistici',alt:'laborator de date',c:[
 ['În cifre','Vârste, femei în politică, prezență.',[['cifre','Parlamentul în cifre']]],
 ['În 3D','464 de figurine care se așază după partid sau vot.',[['hemi3d','Parlamentul în 3D']]],
 ['Exit-polluri','Cât de aproape au fost de rezultat.',[['exitpoll','Exit-polluri','alegeri sondaje']]],
 ['Puterea partidelor','De ce 10% din locuri nu înseamnă 10% din putere.',[['putere','Puterea partidelor','matematica puterii banzhaf prag']]]]},
{id:'origini',t:'De unde vine legea',alt:'istorie filosofie istoria dreptului',c:[
 ['Același drept, altă epocă','Casa, votul și presa, în opt constituții.',[['epoci','Același drept, altă epocă','constituția 1866 1923 1938 1948 1952 1965 1991 comunism cenzură naționalizare']]],
 ['Linia timpului','De la obiceiul pământului la Constituția de azi.',[['istoria','Istoria dreptului românesc','pravila cuza calimach caragea regulamentul organic robie romi']]],
 ['Pastile de istorie','Povești scurte despre perioada interbelică și legile rasiale.',[['pastile','Pastile de istorie','interbelic interbelică hitler nazism nürnberg antonescu legionari holocaust evrei romi legi rasiale carol goga cuza']]],
 ['Idei politice','Patru întrebări și cine a răspuns la ele.',[['idei','Idei politice','filosofie politică montesquieu hobbes locke rousseau beccaria mill']]]]}
];
// Politica, Statistici și De unde vine legea se deschid direct pe prima filă, fără o pagină intermediară
window.DIRECT={parl:'acum',statistici:'cifre',origini:'epoci'};
const CAP={ajutor:'judecator-1',statul:'justitie-0'};
for(const s of NAV)if(s.c){
 if(CAP[s.id])document.getElementById(s.id).insertAdjacentHTML('afterbegin',`<section class="band cap"><div class="in"><div class="cap-c"><h1>${s.t}</h1><p class="big">${s.big}</p><div class="cap-f"><img src="foto/${CAP[s.id]}.jpg" alt="" loading="lazy" decoding="async"></div></div></div></section>`);
 // Pe fiecare pagină: filele secțiunii și, unde e cazul, paginile din aceeași filă
 for(const [n,,p] of s.c)for(const [id] of p)document.getElementById(id).insertAdjacentHTML('afterbegin',
  `<nav class="file" aria-label="${s.t}"><div class="in">${s.c.map(([t,d,q])=>`<a href="#${q[0][0]}" title="${d}"${t==n?' aria-current="page"':''}>${t}</a>`).join('')}</div></nav>`+
  (p.length>1?`<nav class="sfile" aria-label="${n}"><div class="in">${p.map(([x,t])=>`<a href="#${x}"${x==id?' aria-current="page"':''}>${t}</a>`).join('')}</div></nav>`:''))}
// Pe telefon, fila deschisă se vede mereu
addEventListener('pagina',e=>requestAnimationFrame(()=>document.querySelectorAll(`#${e.detail} :is(.file,.sfile) [aria-current]`).forEach(a=>{const o=a.parentElement;o.scrollLeft=a.offsetLeft-o.offsetLeft-24})));
