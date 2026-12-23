// Ghidul instituțiilor, dicționarul și navigarea între pagini. Textele se editează direct aici.
{
const $=i=>document.getElementById(i);

// ---------- Instituțiile ----------
// n: nume, f: într-o frază, da: ce face, nu: ce NU face, cine: cum ajung acolo, tu: când ai nevoie, s: sursa
const I={
tu:{n:'Tu, cetățeanul',f:'Puterea pornește de la tine. Restul lucrează în numele tău.',da:['Votezi parlamentarii, Președintele, primarul și consilierii.','Ceri informații și răspunsuri de la orice instituție publică.','Poți propune o lege, împreună cu încă 99.999 de oameni.'],nu:['Nu votezi direct premierul sau miniștrii.','Nu alegi judecătorii sau procurorii.'],cine:'Drept de vot ai de la 18 ani.',tu:'La fiecare 4 ani pentru Parlament și primării, la 5 ani pentru Președinte și ori de câte ori o instituție te nedreptățește.',s:'art. 2, 36, 74'},
parlament:{n:'Parlamentul',f:'Face regulile țării, adică legile.',da:['Votează, schimbă sau respinge legi.','Acceptă un guvern nou și îl poate da jos.','Verifică ce face Guvernul.'],nu:['Nu conduce ministere și nu repară drumuri.','Nu judecă oameni și nu dă condamnări.'],cine:'Îl votezi tu, o dată la 4 ani. Are două părți: Camera Deputaților și Senatul.',tu:'Când vrei să se schimbe o lege: poți scrie deputatului sau senatorului din județul tău.',s:'art. 61-63, 113'},
guvern:{n:'Guvernul',f:'Conduce țara zi de zi și pune legile în practică.',da:['Conduce ministerele: sănătate, educație, transporturi și altele.','Propune bugetul, adică pe ce se duc banii.','Poate da ordonanțe, un fel de legi rapide, dar Parlamentul le verifică.'],nu:['Nu poate rămâne în funcție dacă Parlamentul îl dă jos.','Nu poate spune unui judecător ce să hotărască.'],cine:'Președintele propune un premier, iar Parlamentul votează toată echipa.',tu:'Când ai treabă cu servicii ale statului: pașaport, pensie, ANAF, spitale ale ministerului.',s:'art. 102, 103, 115'},
instante:{n:'Judecătorii (instanțele)',f:'Decid cine are dreptate și cine e vinovat.',da:['Rezolvă certuri: bani, divorț, muncă, moșteniri, amenzi.','Hotărăsc dacă un acuzat e vinovat și ce pedeapsă primește.','Pot anula o decizie nedreaptă a unei primării sau a unui minister.'],nu:['Nu fac legi, doar le aplică.','Nu pornesc singuri după infractori: asta face procurorul.'],cine:'Nu sunt aleși prin vot. Dau examene, sunt propuși de CSM și numiți de Președinte.',tu:'Când nu te poți înțelege cu cineva sau când o instituție îți încalcă un drept.',plus:'De jos în sus: judecătorie, tribunal, curte de apel, Înalta Curte. Dacă pierzi, de obicei poți cere unei instanțe mai mari să verifice.',s:'art. 124-126, 134'},
presedinte:{n:'Președintele',f:'Reprezintă țara și are grijă ca instituțiile să lucreze împreună.',da:['Propune un premier.','Semnează legile sau le trimite o dată înapoi la Parlament.','Este șeful armatei și reprezintă România în lume.'],nu:['Nu îl poate da afară pe premier.','Nu face legi și nu stabilește singur taxe sau pensii.','Nu poate schimba hotărârea unui judecător, dar poate ierta de pedeapsă un condamnat.'],cine:'Îl votezi tu, o dată la 5 ani.',tu:'Rareori direct. Contează mai ales când cade un guvern sau când o lege e disputată.',s:'art. 77, 80, 83, 92, 94, 107'},
ccr:{n:'Curtea Constituțională (CCR)',f:'Verifică dacă legile respectă Constituția, legea cea mai importantă.',da:['Poate opri o lege care încalcă Constituția.','Rezolvă certurile de putere dintre instituții.','Confirmă rezultatul alegerilor pentru Președinte.'],nu:['Nu judecă hoți, divorțuri sau dosare de corupție.','Nu e „instanța cea mai mare”: aceea este Înalta Curte.','Nu poți merge direct la ea cu o plângere.'],cine:'9 judecători, pentru 9 ani: 3 aleși de Cameră, 3 de Senat, 3 de Președinte.',tu:'Dacă ai deja un proces, poți cere ca legea folosită împotriva ta să fie verificată de CCR.',s:'art. 142, 146, 147'},
iccj:{n:'Înalta Curte',f:'Este instanța cea mai înaltă din țară.',da:['Judecă anumite cazuri importante.','Are grijă ca aceeași lege să fie înțeleasă la fel de toți judecătorii.'],nu:['Nu verifică dacă legile respectă Constituția: asta face CCR.'],cine:'Judecători cu experiență.',tu:'Doar dacă procesul tău ajunge până acolo.',plus:'Numele complet: Înalta Curte de Casație și Justiție, pe scurt ÎCCJ.',s:'art. 126'},
politie:{n:'Poliția',f:'Vine când ești în pericol și strânge probe.',da:['Răspunde la 112.','Primește plângeri și caută făptașii.','Dă amenzi.'],nu:['Nu hotărăște cine e vinovat de o infracțiune.','Nu dă pedepse cu închisoarea.'],cine:'Angajați ai statului, în subordinea Ministerului de Interne.',tu:'Furt, bătaie, amenințări, accident. În pericol suni la 112.'},
parchet:{n:'Parchetul (procurorii)',f:'Conduce ancheta și îl acuză pe suspect în fața judecătorului.',da:['Conduce munca poliției într-un dosar penal.','Hotărăște dacă trimite cazul la judecător sau îl închide.'],nu:['Nu condamnă pe nimeni.','Nu rezolvă certuri între vecini, chiriași sau soți, dacă nu e infracțiune.'],cine:'Procurori care dau examene și sunt numiți de Președinte, la propunerea CSM.',tu:'Când ești victima unei infracțiuni. Poți depune plângerea la poliție sau direct la parchet.',s:'art. 131, 132, 134'},
dna:{n:'DNA',f:'Procurorii care se ocupă de corupția mare și medie.',da:['Anchetează mită și alte fapte de corupție, mai ales la oameni cu funcții importante.','Trimite cazurile la judecător.'],nu:['Nu condamnă. „Trimis în judecată de DNA” nu înseamnă „vinovat”.','Nu se ocupă de orice furt sau înșelăciune.'],cine:'Procurori specializați. DNA face parte din parchetul de pe lângă Înalta Curte.',tu:'Când știi de o mită sau de bani publici furați. Dacă nu e cazul lor, îl trimit mai departe.',plus:'Numele complet: Direcția Națională Anticorupție.'},
diicot:{n:'DIICOT',f:'Procurorii care se ocupă de crimă organizată și terorism.',da:['Anchetează rețele de droguri, trafic de persoane, grupări și atacuri informatice.'],nu:['Nu condamnă: și aici decide judecătorul.','Nu se ocupă de corupția politicienilor: asta face mai ales DNA.'],cine:'Procurori specializați, tot în parchetul de pe lângă Înalta Curte.',tu:'Când știi de trafic de droguri sau de persoane. Dacă e urgent, 112.'},
avp:{n:'Avocatul Poporului',f:'Îți ia apărarea când o instituție publică îți încalcă drepturile.',da:['Primește plângeri fără taxă de timbru.','Cere explicații instituțiilor.','Poate cere CCR să verifice o lege.'],nu:['Nu este avocatul tău în proces.','Nu poate schimba hotărârea unui judecător.','Nu te ajută împotriva unui vecin sau a unei firme private.'],cine:'Numit de Parlament pentru 5 ani.',tu:'Când primăria sau altă instituție nu-ți răspunde ori te nedreptățește. Ai un an la dispoziție să te plângi.',s:'art. 58-60, 146'},
conturi:{n:'Curtea de Conturi',f:'Verifică dacă banii publici sunt cheltuiți corect.',da:['Controlează ministere, primării și companii ale statului.','Spune Parlamentului ce nereguli a găsit.'],nu:['Nu e o instanță: nu trimite oameni la închisoare.','Nu verifică banii tăi sau ai firmei tale. Pentru taxe există ANAF.'],cine:'Consilieri numiți de Parlament pentru 9 ani.',tu:'Rapoartele ei îți arată cum s-au cheltuit banii.',s:'art. 140'},
ani:{n:'ANI',f:'Verifică averile și interesele celor cu funcții publice.',da:['Verifică declarațiile de avere și de interese.','Caută conflicte de interese și funcții care nu pot fi ținute împreună.'],nu:['Nu anchetează infracțiuni și nu condamnă.'],cine:'Agenție independentă a statului.',tu:'Când bănuiești că un ales are avere pe care nu o poate explica.',plus:'Numele complet: Agenția Națională de Integritate.'},
csm:{n:'CSM',f:'Apără independența judecătorilor și îi sancționează pe cei care greșesc.',da:['Propune numirea judecătorilor și procurorilor.','Îi poate pedepsi pentru abateri.'],nu:['Nu judecă procesul tău.','Nu schimbă o hotărâre care nu-ți convine: pentru asta există apelul.'],cine:'19 membri, majoritatea judecători și procurori aleși de colegii lor.',tu:'Când un judecător sau procuror se poartă nepotrivit, nu când doar ai pierdut procesul.',plus:'Numele complet: Consiliul Superior al Magistraturii.',s:'art. 133, 134'},
sri:{n:'SRI',f:'Adună informații despre pericole din interiorul țării.',da:['Se ocupă de spionaj, terorism și atacuri informatice.','Îi avertizează pe cei care conduc statul.'],nu:['Nu conduce anchete penale și nu poate aresta oameni ca poliția.','Nu dă condamnări.'],cine:'Directorul este numit de Parlament, la propunerea Președintelui.',tu:'Aproape niciodată direct. Pentru o urgență suni la 112.',plus:'Numele complet: Serviciul Român de Informații.'},
sie:{n:'SIE',f:'Adună informații din afara țării.',da:['Caută din timp pericole externe pentru România.'],nu:['Nu te anchetează și nu arestează.'],cine:'Directorul este numit de Parlament, la propunerea Președintelui.',tu:'Practic niciodată.',plus:'Pe scurt: SRI se uită în interior, SIE în exterior.'},
primar:{n:'Primarul',f:'Conduce primăria și rezolvă treburile localității.',da:['Se ocupă de străzi, curățenie, parcuri, autorizații și taxe locale.','Pune în practică ce votează consiliul local.'],nu:['Nu face legi pentru țară.','Nu este șeful poliției și nici al judecătorilor.','Nu este subordonat prefectului.'],cine:'Îl votezi tu, o dată la 4 ani.',tu:'Groapă în stradă, gunoi neridicat, certificat de urbanism, taxe pe casă.',s:'art. 121, 123'},
consiliu:{n:'Consiliul local și județean',f:'Votează regulile și bugetul localității sau ale județului.',da:['Consiliul local decide pentru oraș sau comună.','Consiliul județean se ocupă de lucruri comune: drumuri județene, unele spitale.'],nu:['Nu poate încălca legile țării.'],cine:'Consilierii sunt votați de tine, o dată la 4 ani.',tu:'Ședințele sunt publice: poți merge să vezi ce votează.',s:'art. 121, 122'},
prefect:{n:'Prefectul',f:'Este omul Guvernului în județ.',da:['Verifică dacă primăriile și consiliile respectă legea.','Poate cere judecătorului să anuleze o decizie ilegală a lor.'],nu:['Nu este șeful primarului.','Nu este ales prin vot.'],cine:'Numit de Guvern, câte unul în fiecare județ și în București.',tu:'Când crezi că primăria a luat o decizie ilegală.',s:'art. 123'}};
const G=[['Cine anchetează',['politie','parchet','dna','diicot']],['Cine verifică',['avp','conturi','ani','csm']],['Aproape de tine',['primar','consiliu','prefect']],['Alte instituții',['iccj','sri','sie']]];

const STAT=window.STAT={I,pagina:'acasa',curent:'parlament',deVerificat:undefined};
function arata(k,mut){const x=I[k];if(!x)return;
document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==k));
STAT.curent=k;dispatchEvent(new CustomEvent('institutie',{detail:k}));
$('card').innerHTML=`<h2>${x.n}</h2><p class="fr">${x.f}</p><h3>Ce face</h3><ul class="da">${x.da.map(t=>`<li>${t}</li>`).join('')}</ul><h3>Ce nu face</h3><ul class="nu">${x.nu.map(t=>`<li>${t}</li>`).join('')}</ul><h3>Cum ajung acolo</h3><p>${x.cine}</p><h3>Când te interesează pe tine</h3><p>${x.tu}</p>${x.plus?`<p class="note">${x.plus}</p>`:''}${x.s?`<p class="art">Constituția, ${x.s}</p>`:''}`;
cuvinte($('card'));
if(mut&&$('card').getBoundingClientRect().top>innerHeight*.6)$('card').scrollIntoView({block:'start'})}
$('alte').innerHTML=G.map(([t,l])=>`<div><span>${t}</span>${l.map(k=>`<button data-i="${k}">${I[k].n.replace(/ \(.*/,'')}</button>`).join('')}</div>`).join('');
$('stat').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)arata(b.dataset.i,1)});

// ---------- Unde mă duc ----------
const U=[
['Nu mi se răspunde la o cerere','primar','Mergi din nou la instituție și cere număr de înregistrare. În mod normal, răspunsul vine în 30 de zile.','Dacă tot nu răspund: Avocatul Poporului sau judecătorul.'],
['Am primit o amendă nedreaptă','instante','Faci plângere la judecătorie, în 15 zile de când ai primit procesul-verbal.','Nu lăsa să treacă cele 15 zile: după aceea e foarte greu.'],
['Mi s-a cerut mită','dna','Anunți DNA sau cea mai apropiată secție de poliție ori parchet.','Notează când, unde, cine și ce ți-a cerut.'],
['Mi s-a furat ceva','politie','Suni la 112 dacă se întâmplă acum. Altfel, depui plângere la poliție.','Poliția caută, procurorul acuză, judecătorul decide.'],
['Sunt lovit sau amenințat acasă','politie','Suni la 112. Poliția poate da pe loc un ordin de protecție provizoriu, care îl ține pe agresor departe.','Apoi judecătorul poate da un ordin pe o perioadă mai lungă.'],
['Magazinul refuză să rezolve un produs stricat',0,'Ceri în scris magazinului, apoi faci reclamație la ANPC, Protecția Consumatorilor.','Păstrează bonul și mesajele.'],
['Șeful nu îmi plătește salariul',0,'Faci sesizare la Inspecția Muncii (ITM) din județul tău.','Pentru banii pierduți poți merge și la tribunal.'],
['Proprietarul nu-mi dă garanția înapoi','instante','Ceri banii în scris. Dacă refuză, mergi la judecătorie.','Poliția nu rezolvă, de obicei, astfel de certuri despre bani.'],
['E o groapă mare în stradă','primar','Anunți primăria. Pentru drumuri județene, consiliul județean.','Fă o poză și cere număr de înregistrare.'],
['Un politician are avere inexplicabilă','ani','Trimiți o sesizare la ANI, care verifică averile celor cu funcții.','Declarațiile de avere pot fi căutate pe site-ul ANI.'],
['O lege mi se pare nedreaptă','parlament','Scrii deputatului sau senatorului din județul tău.','La CCR nu poți merge direct. Avocatul Poporului sau judecătorul din procesul tău pot trimite legea acolo.'],
['Am pierdut un proces și cred că e greșit','instante','Faci apel, adică ceri unei instanțe mai mari să verifice.','Termenul e scurt și e scris în hotărâre. Vorbește repede cu un avocat.']];
const FA={"Nu mi se răspunde la o cerere": "<a href=\"#termene\" data-termen=\"petitie\">Vezi cât mai au la dispoziție</a>", "Am primit o amendă nedreaptă": "<button data-cerere=\"amenda\">Fă contestația</button><a href=\"#termene\" data-termen=\"amenda\">Cât timp mai am?</a>", "Magazinul refuză să rezolve un produs stricat": "<button data-cerere=\"anpc\">Fă reclamația</button>", "Șeful nu îmi plătește salariul": "<button data-cerere=\"salariu\">Fă sesizarea</button>", "E o groapă mare în stradă": "<button data-cerere=\"primarie\">Fă sesizarea</button>", "O lege mi se pare nedreaptă": "<a href=\"#mei\">Vezi parlamentarii tăi</a>", "Am pierdut un proces și cred că e greșit": "<a href=\"#termene\" data-termen=\"apel\">Cât timp mai am?</a>"};
$('pb').innerHTML=U.map((u,i)=>`<button data-u="${i}">${u[0]}</button>`).join('');
function merg(i){const u=U[i];document.querySelectorAll('#pb button').forEach((b,j)=>b.setAttribute('aria-pressed',i==j));
$('pr').innerHTML=`<h3>${u[0]}</h3><p class="fr">${u[2]}</p><p>${u[3]}</p><div class="ctl">${FA[u[0]]||''}${u[1]?`<button data-i="${u[1]}">Ce este: ${I[u[1]].n}</button>`:''}</div>`;cuvinte($('pr'))}
$('pb').onclick=e=>{if(e.target.dataset.u){merg(+e.target.dataset.u);if($('pr').getBoundingClientRect().top>innerHeight*.7)$('pr').scrollIntoView({block:'center'})}};

// ---------- Drumuri pas cu pas ----------
const D1=[['Cineva are o idee','Guvernul, un parlamentar sau cel puțin 100.000 de cetățeni propun o lege.'],['Prima Cameră votează','Unele legi încep la Camera Deputaților, altele la Senat. Dacă trece termenul de 45 sau 60 de zile fără vot, propunerea merge mai departe ca adoptată.'],['A doua Cameră decide','Ea are, de regulă, ultimul cuvânt: o adoptă sau o respinge.'],['Se poate cere o verificare','CCR se uită dacă legea respectă Constituția, dar doar dacă cineva îndreptățit cere asta.'],['Președintele semnează','Are cel mult 20 de zile. O poate trimite înapoi la Parlament, dar o singură dată.'],['Legea se publică','Apare în Monitorul Oficial și se aplică după 3 zile sau de la data scrisă în ea.']];
const D2=[['Cineva anunță fapta','Victima sau altcineva merge la poliție ori la parchet.'],['Se strâng probe','Poliția caută dovezi, iar procurorul conduce ancheta.'],['Procurorul alege','Închide dosarul sau trimite omul în judecată. Asta înseamnă acuzație, nu condamnare.'],['Judecătorul decide','Ascultă ambele părți și hotărăște: vinovat sau nevinovat.'],['Se poate face apel','O instanță mai mare verifică. Omul este considerat nevinovat până la hotărârea definitivă.']];
const pasi=l=>l.map(([t,d])=>`<li><h3>${t}</h3><p>${d}</p></li>`).join('');
$('d1').innerHTML=pasi(D1);$('d2').innerHTML=pasi(D2);

// ---------- Se confundă des ----------
const C=[['Parchet','Tribunal','Procurorii acuză.','Judecătorii decid.'],['CCR','Înalta Curte','Verifică legile.','Judecă oameni și cazuri.'],['Președinte','Premier','Reprezintă țara și propune premierul.','Conduce Guvernul zi de zi.'],['Primar','Prefect','Îl alegi tu.','Îl trimite Guvernul.'],['Reținut','Condamnat','Oprit de anchetatori pentru cel mult 24 de ore.','Găsit vinovat de judecător.'],['Lege','Ordonanță de urgență','O votează Parlamentul.','O dă Guvernul repede, apoi ajunge la Parlament.']];
$('cf').innerHTML=C.map(([a,b,x,y])=>`<div><p><b>${a}</b>${x}</p><p><b>${b}</b>${y}</p></div>`).join('');

// ---------- Test ----------
const Q=[['DNA poate trimite pe cineva la închisoare.',0,'DNA doar acuză. Judecătorul decide.'],['Președintele îl poate da afară pe premier.',0,'Constituția interzice. Doar Parlamentul poate da jos Guvernul.'],['Când cade Guvernul, avem automat alegeri.',0,'Întâi se încearcă formarea altui guvern.'],['Judecătorii de la CCR sunt numiți de Parlament și de Președinte.',1,'Câte 3 de la Cameră, Senat și Președinte.'],['Prefectul este șeful primarului.',0,'Prefectul verifică dacă deciziile sunt legale, dar nu îi dă ordine primarului.'],['Poți cere judecătorului să anuleze decizia unei primării.',1,'Dacă îți încalcă un drept, legea îți dă această cale.']];
let qi=0,bune=0;
function test(){if(qi>=Q.length){$('tq').innerHTML=`<p class="fr">Ai răspuns corect la ${bune} din ${Q.length}.</p><button data-r="iar">Încearcă din nou</button>`;return}
$('tq').innerHTML=`<p class="note">Întrebarea ${qi+1} din ${Q.length}</p><p class="fr">${Q[qi][0]}</p><button data-r="1">Adevărat</button> <button data-r="0">Fals</button>`}
$('tq').onclick=e=>{const r=e.target.dataset.r;if(r==null)return;if(r=='iar'){qi=bune=0;return test()}if(r=='mai'){qi++;return test()}
const ok=+r==Q[qi][1];bune+=ok;$('tq').innerHTML=`<p class="note">Întrebarea ${qi+1} din ${Q.length}</p><p class="fr">${ok?'Corect.':'Nu chiar.'} ${Q[qi][2]}</p><button data-r="mai">${qi+1<Q.length?'Următoarea':'Vezi rezultatul'}</button>`};

// ---------- Dicționar: [termen, explicație, forme recunoscute în text] ----------
const W=[
['Abținere','Parlamentarul e prezent, dar nu votează nici „da”, nici „nu”. În practică ajută tabăra „nu”, pentru că lipsește un „da”.','abținer\\p{L}*'],
['Alegeri anticipate','Alegeri ținute mai devreme decât era programat, după ce Parlamentul este dizolvat.','alegeri anticipate'],
['Angajarea răspunderii','Guvernul spune: „Ori trece legea mea, ori mă dați jos.” Dacă nimeni nu îl dă jos, legea trece fără vot obișnuit.','angajarea răspunderii|își angajează răspunderea|asumarea răspunderii'],
['Apel','Ceri unei instanțe mai mari să verifice o hotărâre cu care nu ești de acord.','apel|apelul'],
['Buget','Planul de bani al statului pe un an: cât strânge și pe ce cheltuie.','buget|bugetul|bugetului'],
['Constituția','Legea cea mai importantă. Toate celelalte legi trebuie să o respecte.','constituți\\p{L}*'],
['Dizolvarea Parlamentului','Parlamentul este închis înainte de termen și se fac alegeri noi.','dizolv\\p{L}*'],
['Grup parlamentar','Parlamentarii din același partid sau care lucrează împreună.','grupuri parlamentare|grupuril\\p{L}*'],
['Învestire','Votul prin care Parlamentul acceptă un guvern nou.','învesti\\p{L}*|votul de încredere'],
['Lege organică','Lege pe teme importante. Are nevoie de votul a mai mult de jumătate din toți membrii Camerei, nu doar din cei prezenți.','leg\\p{L}* organic\\p{L}*'],
['Majoritate','Mai mult de jumătate.','majorit\\p{L}*'],
['Minoritar','Un guvern care nu are de partea lui mai mult de jumătate din Parlament. Poate fi dat jos mai ușor.','minoritar'],
['Monitorul Oficial','Ziarul statului. O lege se aplică abia după ce apare acolo.','monitorul oficial'],
['Moțiune de cenzură','Votul prin care Parlamentul poate da jos Guvernul.','moțiun\\p{L}* de cenzură'],
['Moțiune simplă','O critică oficială la adresa unui ministru. Nu îl dă afară.','moțiun\\p{L}* simpl\\p{L}*'],
['Ordonanță de urgență (OUG)','O regulă dată repede de Guvern, cu putere de lege. Parlamentul o verifică după aceea.','ordonanț\\p{L}* de urgență|OUG'],
['Plafoane fiscale','Limite pentru cât poate cheltui și cât se poate împrumuta statul.','plafoane\\p{L}*'],
['Proiect de lege','O propunere. Nu se aplică până nu trece toți pașii.','proiect\\p{L}* de lege'],
['Promulgare','Semnătura Președintelui pe o lege.','promulg\\p{L}*'],
['Raport de respingere','Comisia care a studiat propunerea recomandă să fie respinsă. La un astfel de vot, „pentru” înseamnă „da, respingeți-o”.','raport\\p{L}* de respingere'],
['Reexaminare','Președintele cere Parlamentului să se mai gândească la o lege. Poate cere asta o singură dată.','reexamin\\p{L}*'],
['Referendum','Un vot în care toți cetățenii răspund la o întrebare cu „da” sau „nu”.','referendum\\p{L}*'],
['Suspendare','Președintele este oprit temporar din funcție, până decid cetățenii la referendum.','suspend\\p{L}*'],
['Trimis în judecată','Procurorul a dus cazul la judecător. Omul e acuzat, nu condamnat.','trimi\\p{L}* (?:omul )?în judecată'],
['Vot final','Votul care decide soarta propunerii în acea Cameră, după discuții.','vot\\p{L}* final\\p{L}*']];
$('dic').innerHTML=W.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('');
const RX=W.map(w=>new RegExp('(?<!\\p{L})(?:'+w[2]+')(?!\\p{L})','iu'));
// Subliniază prima apariție a fiecărui termen într-un bloc.
function cuvinte(r){const gata=new Set(),T=document.createTreeWalker(r,4),n=[];while(T.nextNode())if(!T.currentNode.parentElement.closest('a,button,summary,.art,h4,h1,h2,h3,dl,label,svg'))n.push(T.currentNode);
for(let t of n)for(let k=0;k<W.length;k++){if(gata.has(k))continue;const m=RX[k].exec(t.data);if(!m)continue;gata.add(k);const rest=t.splitText(m.index);rest.splitText(m[0].length);const b=document.createElement('button');b.className='w';b.dataset.w=k;b.textContent=m[0];rest.replaceWith(b)}}
window.cuvinte=cuvinte;
let ultim;
document.addEventListener('click',e=>{const b=e.target.closest('.w');if(b){ultim=b;const[t,d]=W[b.dataset.w];$('pt').textContent=t;$('pd').textContent=d;$('pop').hidden=false;$('px').focus({preventScroll:true})}else if(e.target.id=='px'||!e.target.closest('#pop'))inchide()});
function inchide(){if($('pop').hidden)return;$('pop').hidden=true;ultim?.isConnected&&ultim.focus({preventScroll:true})}
addEventListener('keydown',e=>{if(e.key=='Escape')inchide()});

// ---------- Pagini ----------
// #pagina, #element dintr-o pagină sau #i-<instituție>
function ruta(){const h=location.hash.slice(1),id=DIRECT[h]??h,inst=I[id.replace(/^i-/,'')]&&id.startsWith('i-')?id.slice(2):null;
let el=inst||!id?null:$(id);if(!el?.closest('[data-v]'))el=null;
const lege=/^(art-\d|cod-)/.test(id);const con=id.startsWith('con-');const v=lege?$('biblioteca'):con?$('concepte'):inst?$('stat'):el?el.closest('[data-v]'):$('acasa');STAT.pagina=v.id;
const comuta=()=>{document.querySelectorAll('[data-v]').forEach(x=>x.hidden=x!=v);
if(el?.matches('details'))el.open=true;
el&&el!=v?el.scrollIntoView():scrollTo({top:0,behavior:'instant'});if(inst)arata(inst,1);
dispatchEvent(new CustomEvent('pagina',{detail:v.id}));if(lege||con)dispatchEvent(new CustomEvent(con?'concept':'articol',{detail:id}))};
window.tranzitie?tranzitie(v,comuta):comuta()}
STAT.ruta=ruta;
addEventListener('hashchange',ruta);

STAT.W=W;arata('parlament');merg(0);test();
document.querySelectorAll('[data-g]').forEach(cuvinte);
ruta();
}
