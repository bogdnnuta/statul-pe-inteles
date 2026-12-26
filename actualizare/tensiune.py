"""„Starea Guvernului”: alege titlul zilei despre statul român și calculează tensiunea din titlurile publice.
Reguli scrise de noi, fără AI. O regulă citește doar titlul. Punctele cresc cu numărul de publicații și se înjumătățesc la fiecare 3 zile.
Rulare: python tensiune.py   (citește stiri.json și tensiune.json, scrie tensiune.json)"""
import json, re, sys, os, unicodedata
from datetime import datetime, timedelta, timezone

BAZA = [20, 'Guvernul nu are majoritate în Parlament']
INJUM = 72                                  # ore în care un punct ajunge la jumătate
SCARA = {1: .35, 2: .6, 3: .8}              # o singură publicație mișcă acul puțin; de la patru în sus, punctaj întreg
REPET = [1, .6, .4, .25]                    # același fel de întâmplare, din nou în 7 zile, contează mai puțin
LEAGA = 40                                  # ore în care titlurile de același fel sunt aceeași întâmplare
fara = lambda s: unicodedata.normalize('NFD', s.replace('‑', '-')).encode('ascii', 'ignore').decode().lower()
F = '%Y-%m-%dT%H:%MZ'; ora = lambda s: datetime.strptime(s, F).replace(tzinfo=timezone.utc)

# Cine vorbește: partidele și oamenii lor cunoscuți
OAMENI = {'PSD': r'psd|grindeanu', 'PNL': r'pnl|liberalii|bolojan|ciucu|abrudean', 'USR': r'usr|tiou|toiu|mosteanu|miruta|fritz', 'UDMR': r'udmr|kelemen|hunor',
          'AUR': r'aur|simion|peiu|dungaciu', 'SOS RO': r's\.?o\.?s\.? romania|sosoaca|sos ro', 'UPR': r'upr', 'Minorități': r'minoritatil\w*'}
P = {k: re.compile(rf'\b(?:{v})\b') for k, v in OAMENI.items()}
GUV = r'(?:guvern\w*|cabinet\w*|executiv\w*|premier\w*|niculescu)'
RO = re.compile(r'\b(?:psd|pnl|usr|udmr|sos romania|grindeanu|bolojan|niculescu|kelemen|simion|nicusor dan|ccr|iccj|cotroceni|palatul victoria|bucuresti|romaniei|dna|diicot|csm)\b')
STRAIN = re.compile(r'\b(?:israel\w*|netanyahu|iran\w*|teheran\w*|liban\w*|beirut\w*|hezbollah|hamas|gaza|serbi\w*|vucic|belgrad\w*|ungari\w*|ungar\w*|budapest\w*|magyar|poloni\w*|polonez\w*|tusk|nawrocki|german\w*|afd|merz|berlin\w*|greci\w*|coree\w*|japon\w*|tokyo|trump|sua|american\w*|washington\w*|ucrain\w*|zelenski|kiev\w*|rus\w*|putin|kremlin\w*|moscov\w*|moldov\w*|sandu|chisinau\w*|finland\w*|groenland\w*|britanic\w*|londra|downing|marea britanie|spani\w*|sanchez|frant\w*|francez\w*|macron|paris|itali\w*|meloni|bulgar\w*|sofia|turci\w*|erdogan|chin\w*|beijing\w*|australi\w*|austri\w*|cipr\w*|africa\w*|venezuel\w*|maduro|brazili\w*|canad\w*|oland\w*|belgi\w*|suedi\w*|slovac\w*|slovaci\w*|cehi\w*|croati\w*|sloveni\w*|albani\w*|kosovo|gruzi\w*|armeni\w*|azerbaidjan\w*|siri\w*|irak\w*|afgan\w*|pakistan\w*|indi[ae]\w*|cub\w*|mexic\w*|argentin\w*|syri\w*|taiwan\w*|nato)\b')
# Presupuneri, istorie, reclame și texte de opinie: nu mișcă acul
NU = re.compile(r'\b(?:ar putea|ar fi putut|ce sanse|sondaj\w*|comunicat de presa|editorial|opini\w*|cum ar fi|ipotez\w*|scenari\w*|acum \d+ (?:de )?ani|ziua in care|revoluti\w*|ceausescu|1[89]\d\d|20[01]\d|202[0-4])\b|\?$')
S = r'.{0,90}?'
PART = r'(?:pnl|liberalii|usr|udmr|kelemen\w*|bolojan|upr|sos romania|s\.o\.s\. romania|minoritatile)'
# fel, puncte, ce spunem, regula (prima care se potrivește câștigă), cine e mișcat și încotro (1 = spre demitere)
REG = [
 ('demis', 60, 'Guvernul a pierdut votul', rf'motiun\w* de cenzura{S}\b(?:a trecut|a fost adoptata|adoptata)|\bguvern\w*{S}\b(?:a fost demis|demis prin motiune|a cazut)\b', None),
 ('premier', 50, 'Premierul pleacă', rf'\b(?:premierul|prim-ministrul|niculescu)\b{S}\b(?:demisioneaza|a demisionat|si-a (?:dat|anuntat|depus) demisia)|\bdemisia (?:premierului|guvernului)\b(?!.*\bcer)', None),
 ('picat', -14, 'Moțiunea de cenzură nu a trecut', rf'motiun\w*{S}\b(?:a picat|a fost respinsa|respinsa|nu a trecut|a cazut)\b', None),
 ('simpla', 3, 'Moțiune simplă în Parlament', r'motiun\w* simpl', None),
 ('fara', -10, 'Moțiunea de cenzură nu mai are semnături', rf'\b(?:renunta|a renuntat|abandoneaza|nu (?:mai )?(?:are|avem|au|sunt|a strans|a semnat)|n-are|fara)\b{S}(?:semnatur\w*{S}motiun|motiun)|motiun\w*{S}\b(?:fara semnaturi|nu avem semnatur\w*|nu (?:mai )?are semnatur\w*|sos nu a semnat)', None),
 ('refuz', -5, '{p} nu susține moțiunea', rf'^(?!.*\bia in calcul\b).*?\b{PART}\b{S}\b(?:nu (?:va |vor )?(?:sustin\w*|vota\w*|voteaza|semn\w*)|sa nu voteze|refuza|exclude)\b{S}motiun|^(?!.*\bia in calcul\b).*?motiun\w*{S}\b{PART}\b (?:nu semneaza|refuza|nu voteaza|nu o sustine)', -1),
 ('depusa', 16, 'Moțiune de cenzură depusă', rf'\b(?:a depus|au depus|a fost depusa|depusa la parlament|a inregistrat)\b{S}motiun\w* de cenzura|motiun\w* de cenzura{S}\b(?:a fost depusa|a fost citita|depusa oficial|citita in plen)', None),
 ('sustine', 12, '{p} susține moțiunea', rf'\b{PART}\b{S}\b(?:va vota|vor vota|voteaza|votam|va sustine|sustine|semneaza|a semnat|va semna)\b{S}motiun\w*', 1),
 ('strange', 8, 'Se strâng semnături pentru moțiune', rf'\b(?:strange|strang|anunta|pregateste|ameninta|initiaza|vrea|sustine ca are)\b{S}motiun\w*(?! simpl)|motiun\w* de cenzura{S}\b(?:are sprijinul|sustine ca are)', None),
 ('rupe', 18, '{p} se desparte de Guvern', rf'\b(?:{PART}|minoritatile nationale)\b{S}\b(?:iese|ies|a iesit|se retrage|s-a retras|retrage|isi retrage|paraseste|rupe|a rupt|nu mai sustin\w*)\b{S}\b(?:{GUV}|coalit\w*|acord\w*|sprijin\w*|ministri\w*)', 1),
 ('intra', -10, '{p} intră la guvernare', rf'\b{PART}\b{S}\b(?:intra|a intrat|revine|accepta sa intre)\b{S}\b(?:la guvernare|in guvern|in coalitie)', -1),
 ('acord', -6, 'Acord nou de susținere', rf'\b(?:a semnat|au semnat|semneaza|au ajuns la)\b{S}\bacord\w*{S}\b(?:sustinere|sprijin|coalit\w*|guvernare)', None),
 ('penal', 10, 'Un ministru are probleme cu legea', r'(?<!fost )(?<!fostul )(?<!foste )\b(?:ministrul|ministra|premierul|vicepremierul)\b(?!.{0,40}\bfost)' + S + r'\b(?:trimis[a]? in judecata|urmarit[a]? penal|urmarire penala|retinut[a]?|arestat[a]?|inculpat[a]?|audiat[a]? la dna|suspect[a]?)\b', None),
 ('cere', 4, 'Se cere demisia unui ministru', rf'\b(?:cer|cere|solicita)\b.{{0,30}}\b(?:demisia|demiterea)\b.{{0,20}}\b(?:premierului|ministrului|ministrei|guvernului|lui niculescu)', None),
 ('ministru', 8, 'Un ministru pleacă', rf'\b(?:ministrul|ministra|vicepremierul)\b{S}\b(?:demisioneaza|a demisionat|si-a (?:dat|anuntat|depus) demisia|a fost demis[a]?|demis[a]?)\b|\bdemisia (?:ministrului|ministrei)\b|\bremaniere\w*\b', None),
 ('ccrnu', 8, 'Curtea Constituțională respinge o lege', rf'^(?!.*\b(?:ataca|atacat|sesizat|sesizeaza|contest\w*)\b).*?\b(?:ccr|curtea constitutionala)\b{S}\b(?:neconstitutional\w*|a admis|anuleaza|a anulat|blocheaza|a blocat)\b|\b(?:declarat\w*) neconstitutional', None),
 ('ccrda', -4, 'Curtea Constituțională lasă legea în vigoare', rf'\b(?:ccr|curtea constitutionala)\b{S}\b(?:a respins|respinge)\b{S}\b(?:sesizar\w*|contestati\w*|lege\w*|buget\w*)', None),
 ('ccr', 4, '{p} duce o lege la Curtea Constituțională', rf'^(?!.*\b(?:a refuzat|refuza|cere avocatului)\b).*?(?:\b(?:ataca|atacat|atace|sesizat|sesizeaza|contesta|a contestat|va contesta|blocheze)\b{S}\b(?:ccr|curtea constitutionala)\b|\b(?:ccr|curtea constitutionala)\b{S}\b(?:contesta|atacat|sesizat)\b)', 0),
 ('trimite', 5, 'Președintele trimite legea înapoi', rf'^(?:breaking |video |ultima ora |presedintele )*(?:romaniei )?(?:nicusor dan|presedintele)\b.{{0,45}}\b(?:retrimite|a retrimis|a trimis inapoi|trimite inapoi|a cerut reexaminarea|cere reexaminarea|refuza sa promulge)\b', None),
 ('buget', -5, 'Bugetul este adoptat', rf'\bbugetul\b{S}\b(?:a fost adoptat|adoptat|a trecut de parlament|a fost promulgat)\b|\bpromulgat\b{S}\b(?:legea bugetului|bugetul)\b', None),
 ('asuma', 5, 'Guvernul își leagă soarta de o lege', rf'\b(?:asuma\w*|angaja\w*|angajeze)\b.{{0,25}}\braspunderea\b|\b(?:angajarea|angajarii|asumarea|asumarii) raspunderii\b', None),
 ('cearta', 4, '{p} se ceartă cu Guvernul', rf'\b(?:pnl|liberalii|bolojan|ciucu|udmr|kelemen\w*)\b{S}\b(?:acuza|ataca|atac|critica|reclama|ultimatum\w*|denunta)\b{S}\b(?:psd|{GUV}|buget\w*)', .5),
 ('usr', 2, 'USR atacă Guvernul', rf'\b(?:usr|toiu|miruta|mosteanu|fritz)\b{S}\b(?:acuza|ataca|atac|critica|denunta)\b{S}\b(?:psd|{GUV}|buget\w*)', None),
 ('greva', 6, 'Grevă', r'\bgrev[aei]\w*\b(?=.*\b(?:sindica\w*|profesor\w*|medic\w*|angajat\w*|feroviar\w*|cfr|metrou\w*|stb|magistrat\w*|judecator\w*|functionar\w*|bugetar\w*|general\w*)\b)', None),
 ('strada', 3, 'Oameni în stradă', r'\b(?:protest\w*|picheteaza|pichetat\w*|manifestati\w*|miting\w*)\b(?=.*\b(?:minister\w*|guvern\w*|sindica\w*|angajat\w*|drumar\w*|profesor\w*|student\w*|medic\w*|fermier\w*|transportator\w*|piata victoriei|bucuresti|capital\w*|prefectur\w*)\b)|\b(?:minister\w*|guvern\w*|sindica\w*|angajat\w*|drumar\w*|profesor\w*|student\w*|medic\w*|fermier\w*|transportator\w*)\b.*\bprotest(?:eaza|ele|e|ul|ul|atari\w*)?\b', None),
 ('scandal', 2, 'Scandal în Parlament', r'\b(?:scandal|imbranceli|schimb de replici)\b.*\bparlament|\bparlament\w*\b.*\b(?:scandal|imbranceli)\b', None),
]
REG = [(k, p, x, re.compile(r), e) for k, p, x, r, e in REG]

FAPTE = {'demis', 'premier', 'depusa', 'sustine', 'rupe', 'intra', 'acord', 'penal', 'ministru', 'ccrnu', 'trimite', 'buget'}
NEAGA = re.compile(r'\b(?:neaga|dezminte|exclude|daca|risca|ameninta)\b')

def citeste(titlu):
    """Ce fel de întâmplare e în titlu: (fel, puncte, text, efect pe partide) sau None."""
    t = fara(titlu).replace('"', '')
    if NU.search(t) or (STRAIN.search(t) and not RO.search(t)): return None
    for k, p, x, r, e in REG:
        m = r.search(t)
        if not m: continue
        # „nu demisionează”, „neagă că iese”, „ce se întâmplă dacă pleacă”: nu s-a întâmplat
        if k in FAPTE and (re.search(r'\b(?:nu|n-a|niciun\w*)\b', m.group(0).replace('nu mai sustin', '')) or NEAGA.search(t[:m.end()])): return None
        ef = {}
        if '{p}' in x:
            # partidul care face ceva este primul numit în bucata potrivită
            g = sorted((q.start(), n) for n, c in P.items() if (q := c.search(m.group(0)) or c.search(t)) and not (k in ('cearta', 'rupe', 'intra', 'refuz', 'sustine') and n in ('PSD', 'AUR')))
            if not g: return None
            n = g[0][1]; x = x.format(p={'SOS RO': 'S.O.S. România', 'Minorități': 'Grupul minorităților'}.get(n, n)); k += ':' + n
            if e: ef = {n: e}
        return k, p, x, ef
    return None

# ---------- Titlul zilei ----------
INST = [('Guvern', r'\bguvernul(?:ui)?\b|\bpremierul(?:ui)?\b|\bniculescu\b|\bministr(?:ul|a|ului|ii)\b|\bministerul(?:ui)?\b|\bordonant\w*|\bbugetul(?:ui)? (?:pe|de stat|romaniei|pentru)\b'),
        ('Parlament', r'\bparlament(?:ul|ului|arii|arilor)?\b|\bsenatul(?:ui)?\b|\bcamera deputatilor\b|\bmotiun\w*|\bdeputati\w*|\blegea\b'),
        ('Curtea Constituțională', r'\bccr\b|\bcurtea constitutionala\b'), ('Președinte', r'\bnicusor dan\b|\bcotroceni\b|\bpresedintele romaniei\b'),
        ('Justiție', r'\bdna\b|\bdiicot\b|\bcsm\b|\biccj\b|\binalta curte\b|\bparchetul general\b|\bmagistrati\w*'), ('Partide', r'\b(?:psd|pnl|usr|udmr|aur)\b')]
INST = [(n, re.compile(r)) for n, r in INST]
USOR = re.compile(r'\bcraciun\w*|\bcolind\w*|\bmesaj\w*\b.*\b(?:sarbator\w*|anul nou|paste\w*)|\burari\w*|\bpartener[aei]\b|\bmirabela\b|\bastro\w*|\bhoroscop|\bglum\w*|\bironi\w*|\burech\w*|\blocuint\w*|\bcasa\b|\bvacant\w*|\bpoza\b|\bfotografi\w*|\bsondaj|\bgest\w*\b|\binterviu\b|\bcomunicat de presa\b|\bemotionat|\blacrimi|\bpensionare\b|\bgram\w*\b|\btezaur\w*|\bfidelis\b|\bprogramul de subscriere\b|\bcomoara\b')
FAPT = re.compile(r'\b(?:a aprobat|a adoptat|adoptat|au votat|a votat|a promulgat|promulgat\w*|a decis|decizia|a respins|a sesizat|a atacat|ataca|si-a asumat|a alocat|aloca|suplimenteaza|scoate|a semnat|a demis|demisi\w*|a renuntat|renunta|abandoneaza|a depus|prelung\w*|a extins|extinde|ordonant\w*|a anulat|a modificat|modifica|trimis\w* in judecata|retinut|intra in vigoare|blocheaza|a blocat)\b')
def institutie(t):
    if STRAIN.search(t) and not RO.search(t): return None
    # instituția numită prima; partidele doar dacă nu apare alta
    g = sorted((m.start(), n) for n, r in INST if n != 'Partide' and (m := r.search(t)))
    return g[0][1] if g else 'Partide' if INST[-1][1].search(t) else None
GREU = {'Justiție': .75, 'Partide': .6}
def titlul(grupuri, acum, vechi):
    C = []
    for g in grupuri:
        T = [(a, fara(a['t'])) for a in g]; bune = [(a, t) for a, t in T if institutie(t) and not USOR.search(t) and not NU.search(t)]
        if len(bune) * 2 < len(T): continue
        s = len({a['s'] for a in g}); h = (acum - max(ora(a['d']) for a in g)).total_seconds() / 3600; ev = max((abs(e[1]) for a, _ in bune if (e := citeste(a['t']))), default=0)
        fapt = sum(bool(FAPT.search(t)) for _, t in bune) / len(bune)
        nota = (min(s, 8) ** .7 * 3 + min(ev, 20) * .5 + fapt * 5) * GREU.get(institutie(bune[0][1]), 1) * 2 ** (-max(0, h) / 18)
        # titlul arătat: cel care seamănă cel mai mult cu celelalte; la egalitate, cel mai scurt
        W = [set(re.findall(r'[a-z0-9]{4,}', t)) for _, t in bune]
        i = max(range(len(bune)), key=lambda i: (round(sum(len(W[i] & w) / (len(W[i] | w) or 1) for w in W), 2), bool(FAPT.search(bune[i][1])), -len(bune[i][1])))
        a, t = bune[i]; ids = [x['id'] for x in g]
        if vechi and vechi['id'] in ids: nota *= 1.2     # nu schimbă titlul la fiecare rulare pentru o diferență mică
        C.append((nota, {'id': a['id'], 't': a['t'], 'u': a['u'], 's': a['s'], 'd': max(x['d'] for x in g), 'n': s, 'inst': institutie(t), 'fapt': fapt >= .5}))
    return [x for _, x in sorted(C, key=lambda c: -c[0])[:4]]

# ---------- Tensiunea ----------
puncte = lambda e: e['p'] * SCARA.get(len(e['s']), 1) * e['w']
def valoare(ev, la): return max(0, min(100, BAZA[0] + sum(puncte(e) * 2 ** (-(la - ora(e['d'])).total_seconds() / 3600 / INJUM) for e in ev if ora(e['d']) <= la)))
def pas(st, D):
    la = ora(D['la']); E = [e for e in st.get('ev', []) if la - ora(e['d']) < timedelta(days=30)]
    A = sorted(({**a} for g in D['grupuri'] for a in g if la - ora(a['d']) < timedelta(hours=60)), key=lambda a: a['d'])
    for a in A:
        r = citeste(a['t'])
        if not r: continue
        k, p, x, ef = r; d = ora(a['d'])
        e = next((e for e in reversed(E) if e['k'] == k and ora(e['d']) - timedelta(hours=LEAGA) < d < ora(e['u']) + timedelta(hours=LEAGA) and d - ora(e['d']) < timedelta(hours=72)), None)
        if not e:
            n = sum(y['k'] == k and abs((d - ora(y['d'])).days) < 7 for y in E)
            e = {'k': k, 'd': a['d'], 'u': a['d'], 'p': p, 'w': REPET[min(n, 3)], 'x': x, 'ef': ef, 's': [], 'a': []}; E.append(e)
        e['u'] = max(e['u'], a['d'])
        if a['s'] not in e['s']:
            e['s'].append(a['s'])
            if len(e['a']) < 4: e['a'].append({'id': a['id'], 's': a['s'], 't': a['t'], 'l': a['u'], 'd': a['d']})
    E.sort(key=lambda e: e['d'])
    for e in E:
        e['v'] = round(puncte(e), 1)
        if la - ora(e['d']) > timedelta(days=8): e['a'] = e['a'][:1]
    v = round(valoare(E, la), 1); L = st.get('linie', [])
    if not L or la - ora(L[-1][0]) >= timedelta(minutes=55): L = L + [[D['la'], v]]
    # ultimele trei zile din oră în oră, mai vechi câte un punct la șase ore, cel mult 60 de zile
    T, ult = [], None
    for z, y in L:
        t = ora(z)
        if la - t > timedelta(days=60): continue
        if la - t > timedelta(days=3) and ult and t - ult < timedelta(hours=6): continue
        T.append([z, y]); ult = t
    tt = titlul(D['grupuri'], la, (st.get('titlu') or [None])[0])
    return {'la': D['la'], 'v': v, 'baza': BAZA, 'injum': INJUM, 'reguli': [[x.replace('{p}', 'Un partid'), p] for _, p, x, _, _ in REG], 'titlu': tt or st.get('titlu', []), 'ev': E, 'linie': T}

def verifica(n, v):
    """Fișierul vine dintr-un program care citește internetul: îl primim doar dacă arată cum trebuie."""
    L = [a['l'] for e in n['ev'] for a in e['a']] + [t['u'] for t in n['titlu']]
    return (0 <= n['v'] <= 100 and len(json.dumps(n)) < 900_000 and len(n['ev']) < 600 and all(isinstance(u, str) and u.startswith('https://') for u in L)
            and all(isinstance(e['v'], (int, float)) and abs(e['v']) <= 60 for e in n['ev']) and all(len(x) == 2 and 0 <= x[1] <= 100 for x in n['linie']) and (not v or n['la'] >= v['la']))
if __name__ == '__main__':
    if sys.argv[1:2] == ['verifica']:
        n, v = (json.load(open(f, encoding='utf-8')) if os.path.exists(f) else None for f in sys.argv[2:4])
        try: ok = verifica(n, v)
        except (KeyError, TypeError, IndexError): ok = False
        sys.exit(0 if ok else 'Starea Guvernului nu arată bine. Rămâne cea veche.')
    st = json.load(open('tensiune.json', encoding='utf-8')) if os.path.exists('tensiune.json') else {}
    D = json.load(open('stiri.json', encoding='utf-8'))
    if st and D['la'] < st['la']: sys.exit('Știrile sunt mai vechi decât starea. Nu schimb nimic.')
    r = pas(st, D); json.dump(r, open('tensiune.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('tensiune', r['v'], '|', len(r['ev']), 'întâmplări |', r['titlu'][0]['t'] if r['titlu'] else 'fără titlu')
