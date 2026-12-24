"""Algoritmul nostru: spre ce parte înclină un titlu. Doar reguli scrise, fără AI: același titlu primește mereu aceeași notă.
S = titlul redă doar poziția stângii, D = doar poziția dreptei, C = fapte, mai multe poziții sau alt subiect.
Partidele sunt așezate după sondajul Chapel Hill 2024 (lrgen, 0 = extrema stângă, 10 = extrema dreaptă), nu după părerea noastră:
PSD 4,2 | UDMR 5,6 | USR 5,8 | PNL 6,3 | AUR 9,1 | S.O.S. 9,6 | POT 9,9. Sub 4,5 e stânga, peste 6 e dreapta, între ele centrul.
Publicațiile nu primesc notă de la noi, doar titlurile. Notele publicațiilor vin din afară și stau în orientare.json."""
import re, json, unicodedata
from datetime import datetime, timedelta, timezone
VERSIUNE = 2
ZILE = 30        # câte zile ținem minte
fara = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
def norm(t):
    t = re.sub(r'[„“”«»]', '"', t).replace('–', '-')
    t = re.sub(r'\s+', ' ', fara(t)).strip()
    return re.sub(r'^((comunicat de presa|exclusiv|video|update|breaking|grafic|infografic)\b[ .:|]*)+', '', t)

# Cine vorbește. Partidul fiecărui om: listele Parlamentului și lista miniștrilor din octombrie 2026.
STG = r'\b(?:psd|social-?democrat\w*|pesedist\w*|grindeanu|ciolacu|rogobete|marian neacsu|vicepremierul neacsu|manole|olguta vasilescu|olguta lia vasilescu|paul stanescu|titus corlatean|florin barbu|radu marinescu|radu oprea|stefan radu oprea|zamfir|intotero|ghigiu)\b'
DRP = r'\b(?:pnl|liberalii|bolojan|abrudean|alexandru muraru|raluca turcan|predoiu|ciucu|aur|suveranistii|simion|peiu|lavric|dan tanasa|dungaciu|sos romania|sosoaca|anamaria gavrila|calin georgescu)\b'
# Centru, fără partid sau fără scor în sondaj: contează doar ca „a doua parte”
ALT = r'\b(?:usr|fritz|miruta|mosteanu|buzoianu|drula|udmr|kelemen|sens|ponta|nicusor dan|presedintele (?:romaniei|dan)|niculescu|nazare|ioana ciocan|ministr(?:ul|a) (?:de |al |ai )?(?:finantelor|finante|muncii|energiei|economiei|sanatatii|educatiei|culturii|transporturilor|apararii|mediului|justitiei|agriculturii)|ministerul (?:de |al )?(?:finantelor|muncii|energiei|economiei|sanatatii|educatiei|culturii|transporturilor|apararii|mediului|justitiei|agriculturii)|guvern(?:ul|ului)?)\b'
CIV_S = r'\b(?:sindicat\w*|sindicalist\w*|drumarii|grefierii)\b'
CIV_D = r'\b(?:patronat\w*|antreprenori\w*|mediul de afaceri|oamenii de afaceri|consiliul investitorilor\w*|confederatia (?:patronala )?concordia|firmele)\b'
# Cuvinte pe care le folosește mai ales o tabără
VS = r'\b(?:marile averi|marile corporatii|justitie sociala|dreptate sociala|lacomia|exploatat\w*|cei vulnerabili)\b'
VD = r'\b(?:globalist\w*|sorosist\w*|neomarxis\w*|progresist\w*|woke|ideologi\w* (?:de gen|lgbt\w*)|familia traditionala|asistati\w* social\w*|valori\w* crestine|politruc\w*|statul paralel)\b'
AFARA = r'polon|varsovi|belgrad|\bsarb(?!ato)|serbia|israel|netanyahu|trump|estoni|itali|ungar|orban|britanic|groenland|spani|belgia|ucrain|zelenski|\brus|germani|maia sandu|moldov|franta|francez|macron'
# Cum recunoaștem că titlul îi redă poziția
SPUNE = r'(?:"|:|\bdespre\b|\banunt\w*|\bspune\b|\bexplic\w*|\bpromit\w*|\bsustin(?:e|ut|and)?\b|\basigur\w*|\braspun\w*|\bexclude\b|\brespinge\b|\bapara\b|\bdeschis\b|\bmesaj\w*|\bavertiz\w*|\bpropun\w*|\bcer(?:e|e?a)?\b|\bvor\b|\bvrea\b|\bsolicit\w*|\bia in calcul\b|\bdepus\w*(?! de)|\bprezint\w*|\bconcluzi\w*|\batrage atentia\b)'
CRITICA = r'\b(?:acuz\w*|atac\w*|critic\w*|reclam\w*|denunt\w*|condamna(?!t)\w*|ameninta?\w*|se teme|nu sustine|nemultumi\w*|revolt\w*|imputa|nelamurire\w*|impotriva|cer(?:e|erea)? (?:guvern\w*|revizuirea|salarii|atacarea)|aviz negativ|protest\w*)\b'
# Titluri despre calcule politice, nu despre o poziție
CALCUL = r'nu (?:mai )?are (?:inca )?(?:suficiente )?semnatur|n-are semnatur|renunta la motiun|sa nu voteze|nu va sustine o motiun|nu semneaza|a depus denunt|candideaza|candidatur|demisie in|sondaj|contractele .{0,14}presa|cu presa|publicitate|presa online|promovare in pres|scandalul? (?:in|din) (?:pnl|usr|aur)|\bthuma\b|revolutie|revolutiei|mineriad|din 1989|decembrie .?89|ora guvernului|editie speciala'
# Limbaj încărcat
INCARCAT = r'\b(?:dezlantuit\w*|scandal\w*|gafa|cutremur\w*|soc(?:ant)?|bomba|umilit\w*|distrus\w*|dezastru\w*|halucinant\w*|huiduit\w*|cuvinte grele|rahat|carpa|concubinaj\w*|clientela|hotii|minte in fata|bataie de joc|sabotat|dur|spagii|razbunare\w*|cadou nesperat|rasturnare de situatie|nebunie|incompeten\w*|de proportii|fata in fata|se precipita)\b|!'

# Un partid din afara Guvernului care vine cu o propunere
PROPUNE = r'\bamendament\w*|\bdepus\w*|\bpropu[ns]\w*|\bvor sa\b'

def incarcate(titlu):
    """Cuvintele încărcate, scrise ca în titlu."""
    plan = ''.join((fara(c) or ' ')[0] for c in titlu)
    return sorted({titlu[m.start():m.end()].lower() for m in re.finditer(INCARCAT, plan)})

def parti(t):
    """Întoarce lista (început, sfârșit, parte, cuvânt) pentru fiecare actor din titlu, în ordine."""
    r = [(m.start(), m.end(), p, m.group()) for p, x in (('S', STG), ('D', DRP), ('X', ALT), ('s', CIV_S), ('d', CIV_D)) for m in re.finditer(x, t)]
    # „la Ministerul…”, „de Ministerul…” e un loc, nu un vorbitor
    r = [x for x in r if not (x[3].startswith('minister') and re.search(r'\b(?:la|de|fata)\s$', t[:x[0]]))]
    # „ministrul muncii, Florin Manole”: același om, îl numărăm o dată, cu partidul lui
    return sorted(x for x in r if not (x[2] == 'X' and x[3].startswith('minist') and any(y[2] in 'SD' and 0 <= y[0] - x[1] <= 22 for y in r)))
NUME = {'S': 'stângii', 'D': 'dreptei'}
# Cum scriem în pagină cuvântul găsit (textul căutat nu are diacritice)
SCRIS = {'vicepremierul neacsu': 'Marian Neacșu', 'marian neacsu': 'Marian Neacșu', 'sosoaca': 'Șoșoacă', 'sos romania': 'S.O.S. România', 'calin georgescu': 'Călin Georgescu', 'dan tanasa': 'Dan Tănasă', 'suveranistii': 'suveraniștii', 'anamaria gavrila': 'Anamaria Gavrilă', 'olguta vasilescu': 'Olguța Vasilescu', 'olguta lia vasilescu': 'Olguța Vasilescu', 'paul stanescu': 'Paul Stănescu', 'titus corlatean': 'Titus Corlățean'}
ARATA = lambda c: SCRIS.get(c) or (c.upper() if c in ('psd', 'pnl', 'aur') else c if c.startswith(('sindic', 'liberal', 'social', 'pesed', 'angaj', 'salar', 'drum', 'gref', 'profes', 'patron', 'antrep', 'mediul', 'oamenii', 'firmele')) else c.title())
def nota(titlu):
    """[literă, motivul, cuvintele încărcate]"""
    t = norm(titlu); inc = incarcate(titlu); C = lambda m='Fapte sau alt subiect': ['C', m, inc]
    a = parti(t); cin = lambda p: next((x[3] for x in a if x[2].upper() == p), '')
    da = lambda p, m=None: [p, m or f'Vorbește doar cineva din partea {NUME[p]}: {ARATA(cin(p))}', inc]
    afara = re.search(AFARA, t) and not re.search(r'\b(?:psd|pnl|usr|aur|grindeanu|bolojan|nazare)\b', t)
    if afara or re.search(CALCUL, t): return C()
    # „Tănasă (AUR): … Gorghiu: …”: vorbesc doi oameni
    if len(set(re.findall(r'([A-ZȘȚĂÎÂ][\w-]+)(?: ?\([^)]{2,25}\))?: ', titlu)) - {'VIDEO', 'UPDATE', 'EXCLUSIV', 'PRESĂ', 'presă', 'BREAKING'}) > 1: return C('Apar mai multe poziții')
    vs, vd = re.search(VS, t), re.search(VD, t)
    if not a: return da('S', f'Folosește expresia „{vs.group()}”') if vs and not vd else da('D', f'Folosește expresia „{vd.group()}”') if vd and not vs else C()
    if re.search(r'\b(?:dna|diicot|parchet\w*|perchezit\w*|retinut\w*|arestat\w*|sub acuzare|trimis\w* in judecata|condamnat\w*)\b', t) and not re.search(r'[:"]', t): return C()
    if re.search(r'dar cifrele', t): return C('Pune declarația lângă cifre')
    # „Nume: …” sau „Nume, despre …” la început: titlul are un singur vorbitor
    if a[0][0] <= 32 and a[0][2] in 'SDX' and not re.search(r'\b(?:la|lui|pe|impotriva|pentru|catre|contra|din|de|despre)\s(?:[a-z-]+\s)?$', t[:a[0][0]]) and re.match(r' ?(?:\([^)]*\) ?)?(?:[:,]|despre\b)', t[a[0][1]:]) and re.search(r':|despre|dupa ce', t[a[0][1]:]) and not re.match(r', (?:usr|aur|pnl|udmr|psd)', t[a[0][1]:]):
        return da(a[0][2]) if a[0][2] in 'SD' else C('Vorbește cineva din centru sau fără partid')
    vorb, tinta = {}, set()
    for i, (s, e, p, c) in enumerate(a):
        pana = a[i+1][0] if i+1 < len(a) else len(t)
        urm = re.split(r'[.!?/|] (?!")', t[e:min(pana, e + 70)])[0]; inainte = t[max(0, s - 32):s]; P = p.upper()
        # după „acuză” sau „împotriva” actorul e ținta, nu vorbitorul
        if re.search(CRITICA + r'[^:".]{0,30}$', inainte) or re.search(r'\b(?:pentru|catre)\s(?:[a-z-]+\s)?$', inainte): tinta.add(P); continue
        if p not in 'sd' and re.search(r'(?:raspuns|explic\w*|anunt\w*|mesaj\w*|avertism\w*|reactia|spune|spus)[^:"]{0,30}$', inainte): vorb.setdefault(P, c); continue
        if (i and re.search(r'\bca (?:[a-z-]+ )?$', inainte)) or re.search(r'\b(?:dintre|intre)\s[a-z]+ si $', inainte): continue
        if re.search(r'\b(?:pe|lui|din|dintre|intre|la|in|cu|de|catre|contra|despre|privind|asupra|langa|fostul|fosta|fost|vs\.?|versus)\s(?:[a-z-]+\s)?$', inainte):
            if re.search(r'\bvs\.? $|versus $', inainte): vorb[P] = c
            continue
        k = re.search(CRITICA, urm)
        # „PSD, acuzat de…”: e ținta
        if k and re.match(r'(?:acuzat|criticat|condamnat|reclamat|atacat|amenintat)\w* (?:de|ca|pentru|in|cu)\b', k.group() + urm[k.end():]): tinta.add(P); continue
        if re.match(r' vs\.? | versus ', urm): vorb[P] = c; continue
        if k: vorb[P] = c; continue
        if p in 'sd': continue          # angajații și firmele contează doar când cer sau protestează
        # „Guvernul” ca instituție care decide (a aprobat, s-a reunit) nu e o poziție
        if re.search(SPUNE if c[:6] != 'guvern' else r'^ ?(?:anunta|spune|promite|sustine|explica|asigura)', urm): vorb.setdefault(P, c)
    v = set(vorb)
    if v & {'S', 'D'} and len(v) == 1: return da(v.pop())
    if len(v) > 1:
        # dacă unul îl atacă pe celălalt, doar cel care atacă își spune poziția
        if a[0][2] in 'SD' and tinta and a[0][2] not in tinta and tinta >= v - {a[0][2]}: return da(a[0][2], f'Redă critica venită din partea {NUME[a[0][2]]}: {ARATA(a[0][3])}')
        return C('Apar mai multe poziții')
    if v == {'X'}: return C('Vorbește cineva din centru sau fără partid')
    prim = {x[2] for x in a}
    if len(prim) == 1 and prim <= {'S', 'D'} and re.search(PROPUNE, t): return da(prim.pop())
    return C()

def publicatii(ist):
    """Câte titluri de fiecare fel are o publicație. Nu tragem de aici o notă a publicației: cine citează un ministru nu ține neapărat cu el."""
    out = {}
    for x in ist.values():
        d = out.setdefault(x['s'], {'n': 0, 'S': 0, 'C': 0, 'D': 0, 'i': 0}); d['n'] += 1; d[x['b']] += 1; d['i'] += x['i']
    return out
def aplica(grupuri, fisier='bias_istoric.json'):
    """Notează titlurile, ține minte 30 de zile și întoarce ce intră în stiri.json."""
    try: ist = json.load(open(fisier, encoding='utf-8'))
    except FileNotFoundError: ist = {}
    note = {}
    for a in (x for g in grupuri for x in g):
        l, m, i = nota(a['t'])
        if l != 'C' or i: note[a['id']] = [l, i] + ([m] if l != 'C' else [])   # ce lipsește e la centru
        ist[a['id']] = {'s': a['s'], 'd': a['d'], 't': a['t'], 'b': l, 'i': int(bool(i))}
    lim = (datetime.now(timezone.utc) - timedelta(days=ZILE)).strftime('%Y-%m-%dT%H:%MZ')
    ist = {k: v for k, v in ist.items() if v['d'] >= lim}
    # regulile se pot schimba: istoricul se renotează cu versiunea curentă; același titlu preluat identic se numără o dată pe publicație
    vaz, unic = set(), {}
    for k, v in ist.items():
        l, _, i = nota(v['t']); v['b'], v['i'] = l, int(bool(i)); c = (v['s'], norm(v['t']))
        # comunicatele de presă sunt scrise de partide, nu de publicație
        if c not in vaz and not fara(v['t']).startswith('comunicat'): vaz.add(c); unic[k] = v
    json.dump(ist, open(fisier, 'w', encoding='utf-8'), ensure_ascii=False)
    return {'v': VERSIUNE, 'zile': ZILE, 'din': min((v['d'] for v in ist.values()), default=''), 'note': note, 'pub': publicatii(unic)}
