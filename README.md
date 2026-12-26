# Statul pe Înțeles

Constituția, legile, Parlamentul și știrile politice din România, explicate simplu.

**[Deschide aplicația](https://bogdnnuta.github.io/statul-pe-inteles/)**

## Ce găsești
- **Legea:** Constituția și codurile pe subiecte, cuvintele grele și jocul „Are voie sau nu?”
- **Politica:** instituțiile, voturile, cei 464 de parlamentari și ce urmează în Parlament
- **Știri:** titluri din presa română și din cea străină, așezate la stânga, la centru și la dreapta, și subiecte mari, ca războiul din Ucraina
- **Am o problemă:** cereri, termene, drepturi, ajutoare
- **Banii publici:** bugetul țării, cheltuielile și licitațiile fiecărui municipiu, contractele mari ale statului, comerțul și banii partidelor
- **Istorie și cifre**: toate alegerile din 1864 încoace, istoria dreptului românesc, filosofie politică și statistici despre Parlament

## De știut
- Informare civică, nu consultanță juridică.
- Explicațiile sunt scrise de AI și nu au fost verificate de un jurist sau de un istoric.
- Titlurile de știri se actualizează singure, cam la un sfert de oră. Datele de la Senat și licitațiile deschise se actualizează de două ori pe zi. Site-ul Camerei Deputaților nu răspunde mașinilor GitHub, așa că datele Camerei se actualizează de pe un calculator din România, când e pornit. Celelalte date sunt de la ultima actualizare făcută manual.
- Sursele sunt în aplicație, la „Surse și limite”. Paginile de lege sunt din Monitorul Oficial al României, preluate de pe Wikimedia Commons (domeniu public). Fotografiile vin de acolo și de la NASA; autorii și licențele sunt în `foto/foto.json`. Harta lumii și harta județelor sunt desenate după Natural Earth (domeniu public).
- „Despre ce citesc românii” folosește numărul public de citiri al paginilor de pe Wikipedia în română, publicat de [Wikimedia](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/), fără date despre cititori. Lista paginilor politice e în `actualizare/cautari_lista.json`.
- „Starea Guvernului” este experimentală. Regulile și punctajele sunt în `actualizare/tensiune.py`, alese de noi. Citesc doar titlurile, fără AI, și pot greși. Nu este o prognoză.
- „Fila zilei” folosește texte scurtate de pe [Wikipedia în română](https://ro.wikipedia.org/), licența [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ro), păstrată și pentru fișierele din `zile/`. Evenimentele nu au fost verificate unul câte unul. Portretele sunt de pe Wikimedia Commons, decupate în jurul feței; autorul și licența fiecăruia apar sub ziua lui, la „Sursa și autorii portretelor”. Sursele pentru „Fila statului” sunt lângă fiecare moment.
- Banii: [Eurostat](https://ec.europa.eu/eurostat) (buget, datorie, comerț), [Ministerul Dezvoltării](https://dpfbl.mdlpa.ro/) (bugetele orașelor), [SEAP, prin data.gov.ro](https://data.gov.ro/) (contracte, licența CC BY 4.0), [TED](https://ted.europa.eu/) (licitații deschise) și [Expert Forum](https://expertforum.ro/) (banii partidelor). Rezultatele alegerilor sunt adunate de pe [Wikipedia](https://en.wikipedia.org/wiki/Elections_in_Romania), licența [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ro), păstrată și pentru `alegeri.json`.
- Titlurile de știri aparțin publicațiilor. Cele din presa străină sunt traduse automat, cu modelul MADLAD-400 3B al Google (Apache 2.0), și pot avea greșeli.
- Articolele din presa română primesc nota de la un model propriu, experimental, care citește textul și poate greși. Textul articolelor nu se păstrează. Sunt sărite publicațiile care nu permit citirea automată. Notele publicațiilor străine vin de la [Ground News](https://ground.news/rating-system) și [Media Bias/Fact Check](https://mediabiasfactcheck.com/). Fonturile au licența din `font/LICENSE.txt`.
