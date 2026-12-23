"""Algoritmul nostru: ce poziție redă un titlu și cât de încărcat e limbajul. Doar reguli scrise, fără AI: același titlu primește mereu aceeași notă.
G = redă doar poziția Guvernului sau a PSD (partidul care îi dă miniștrii)
C = redă doar poziția celor care îl critică sau a partidelor din afara lui
N = fapte, ambele părți sau alt subiect
Nota e a titlului. Publicația primește o notă abia când are destule titluri, comparată cu toate celelalte."""
import re, json, math, unicodedata
from datetime import datetime, timedelta, timezone
VERSIUNE = 1
PRAG = 30        # câte titluri G sau C trebuie să aibă o publicație ca să primească notă
ZILE_MIN = 7     # din câte zile diferite, ca o singură zi agitată să nu decidă
ZILE = 30        # câte zile ținem minte
fara = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
def norm(t):
    t = re.sub(r'[„“”«»]', '"', t).replace('–', '-')
    t = re.sub(r'\s+', ' ', fara(t)).strip()
    return re.sub(r'^((comunicat de presa|exclusiv|video|update|breaking|grafic|infografic)\b[ .:|]*)+', '', t)

# Cine vorbește
GUV = r'\b(?:psd|grindeanu|nazare|manole|rogobete|busoi|zamfir|neacsu|niculescu|ioana ciocan|ministr(?:ul|a) (?:de |al |ai )?(?:finantelor|finante|muncii|energiei|economiei|sanatatii|educatiei|culturii|transporturilor|apararii|mediului|justitiei|agriculturii)|ministerul (?:de |al )?(?:finantelor|muncii|energiei|economiei|sanatatii|educatiei|culturii|transporturilor|apararii|mediului|justitiei|agriculturii)|guvern(?:ul|ului)?)\b'
CRI = r'\b(?:pnl|usr|aur|udmr|sos romania|sens|bolojan|peiu|simion|mosteanu|abrudean|ciucu|kelemen|fritz|sosoaca|liberalii|opozitie)\b'
CIV = r'\b(?:sindicat\w*|sindicalist\w*|studenti\w*|angajati\w*|drumarii|grefierii|magistratii|consiliul economic si social)\b'
AFARA = r'polon|varsovi|belgrad|\bsarb(?!ato)|serbia|israel|netanyahu|trump|estoni|itali|ungar|orban|britanic|groenland|spani|belgia|ucrain|zelenski|\brus|germani|maia sandu|moldov'
# Cum recunoaștem că titlul îi redă poziția
SPUNE = r'(?:"|:|\bdespre\b|\banunt\w*|\bspune\b|\bexplic\w*|\bpromit\w*|\bsustin\w*|\basigur\w*|\braspun\w*|\bexclude\b|\brespinge\b|\bapara\b|\bdeschis\b|\bmesaj\w*|\bavertiz\w*|\bpropun\w*|\bcer(?:e|e?a)?\b|\bvor\b|\bvrea\b|\bsolicit\w*|\bia in calcul\b|\bdepus\w*|\bsustine\b|\bprezint\w*|\bconcluzi\w*)'
CRITICA = r'\b(?:acuz\w*|atac\w*|critic\w*|reclam\w*|denunt\w*|condamn\w*|ameninta?\w*|se teme|nu sustine|nemultumi\w*|revolt\w*|imputa|nelamurire\w*|impotriva|cer(?:e|erea)? (?:guvern\w*|revizuirea|salarii|atacarea)|aviz negativ|protest\w*)\b'
RAU = r'\b(?:taie|taieri|sacrific\w*|incompeten\w*|mediocru|prost|insuficient\w*|subfinant\w*|stagnar\w*|razbun\w*|minte|tradati|bataie de joc|promisiuni\w* .{0,20}realitate)\b'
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
    r = [(m.start(), m.end(), p, m.group()) for p, x in (('G', GUV), ('C', CRI), ('V', CIV)) for m in re.finditer(x, t)]
    # „la Ministerul…”, „de Ministerul…” e un loc, nu un vorbitor
    r = [x for x in r if not (x[3].startswith('minister') and re.search(r'\b(?:la|de|fata)\s$', t[:x[0]]))]
    if not re.search(r'guvern|\bpsd\b|nazare|buget', t): r = [x for x in r if x[3] != 'ciucu']
    if not re.search(r'guvern|\bpsd\b|minister|ministr|buget|cnair|ordonant', t): r = [x for x in r if x[2] != 'V']
    return sorted(r)
def nota(titlu):
    """[literă, motivul, cuvintele încărcate]"""
    t = norm(titlu); inc = incarcate(titlu)
    a = parti(t); afara = re.search(AFARA, t) and not re.search(r'\b(?:psd|pnl|usr|aur|grindeanu|bolojan|nazare|busoi|manole)\b', t)
    if not a or afara or re.search(CALCUL, t): return ['N', 'Fapte sau alt subiect', inc]
    G, C = ['G', 'Redă doar poziția Guvernului sau a PSD', inc], ['C', 'Redă doar poziția unui critic sau a unui partid din afara Guvernului', inc]
    if re.search(r'dar cifrele', t): return ['N', 'Pune declarația lângă cifre', inc]
    if re.search(r'aviz negativ.{0,20}|promisiuni\w* .{0,20}realitate', t) and re.search(r'buget|guvern|psd', t): return ['C', 'Cuvinte critice despre Guvern sau PSD, fără răspunsul lor', inc]
    # „Nume: …” sau „Nume, despre …” la început: titlul are un singur vorbitor
    if a[0][0] <= 32 and a[0][2] != 'V' and re.match(r' ?(?:\([^)]*\) ?)?(?:[:,]|despre\b)', t[a[0][1]:]) and re.search(r':|despre|dupa ce', t[a[0][1]:]) and not re.match(r', (?:usr|aur|pnl|udmr)', t[a[0][1]:]):
        return G if a[0][2] == 'G' else C
    vorb, tinta = {}, set()
    for i, (s, e, p, c) in enumerate(a):
        pana = a[i+1][0] if i+1 < len(a) else len(t)
        urm = t[e:min(pana, e + 70)]
        inainte = t[max(0, s - 32):s]
        # după „acuză” sau „împotriva” actorul e ținta, nu vorbitorul
        if i and re.search(CRITICA + r'[^:"]{0,30}$', inainte): tinta.add(p); continue
        if re.search(r'(?:raspuns|explic\w*|anunt\w*|mesaj\w*|avertism\w*|reactia|spune|spus)[^:"]{0,30}$', inainte): vorb.setdefault(p, c); continue
        k = re.search(CRITICA, urm)
        if k and p != 'G': vorb[p] = c; tinta.add('G'); continue
        if p == 'V': continue
        # „Guvernul” ca instituție care decide (a aprobat, s-a reunit) nu e o poziție
        if re.search(SPUNE if c[:6] != 'guvern' else r'^ ?(?:anunta|spune|promite|sustine|explica|asigura)', urm): vorb.setdefault(p, c)
        elif k: vorb.setdefault(p, c)
    if 'V' in vorb: vorb.setdefault('C', vorb.pop('V'))
    if set(vorb) == {'G'}: return G
    if set(vorb) == {'C'}: return C
    if set(vorb) == {'G', 'C'}:
        # dacă unul îl acuză pe celălalt, doar cel care acuză își spune poziția
        if tinta == {'G'} and a[0][2] != 'G': return ['C', 'Redă o critică la adresa Guvernului sau a PSD', inc]
        if 'C' in tinta and a[0][2] == 'G': return ['G', 'Redă critica Guvernului sau a PSD la adresa altora', inc]
        return ['N', 'Apar ambele părți', inc]
    if not vorb and all(x[2] == 'C' for x in a) and re.search(PROPUNE, t): return C
    if re.search(RAU, t) and any(p == 'G' for _, _, p, _ in a): return ['C', 'Cuvinte critice despre Guvern sau PSD, fără răspunsul lor', inc]
    return ['N', 'Fapte sau alt subiect', inc]

def publicatii(ist):
    """Nota fiecărei publicații: cât de des redă critica față de media tuturor, ca ziua politică să nu conteze."""
    per = {}
    for x in ist.values():
        d = per.setdefault(x['s'], {'n': 0, 'G': 0, 'C': 0, 'N': 0, 'i': 0, 'z': set()}); d['n'] += 1; d[x['b']] += 1; d['i'] += x['i']
        if x['b'] != 'N': d['z'].add(x['d'][:10])
    out = {}
    for s, d in per.items():
        # media celorlalte publicații, fără cea judecată
        g = sum(v['G'] for k, v in per.items() if k != s); c = sum(v['C'] for k, v in per.items() if k != s)
        m = d['G'] + d['C']; baza = c / (g + c) if g + c else .5
        r = {**d, 'z': len(d['z'])}
        if m >= PRAG and r['z'] >= ZILE_MIN and g + c >= PRAG:
            p, z = d['C'] / m, 2.576; q = 1 + z*z/m; mij = (p + z*z/2/m) / q; h = z * math.sqrt(p*(1-p)/m + z*z/4/m/m) / q
            r['dif'] = round((p - baza) * 100); r['v'] = 'C' if mij - h > baza else 'G' if mij + h < baza else 'N'
        out[s] = r
    return out
def aplica(grupuri, fisier='bias_istoric.json'):
    """Notează titlurile, ține minte 30 de zile și întoarce ce intră în stiri.json."""
    try: ist = json.load(open(fisier, encoding='utf-8'))
    except FileNotFoundError: ist = {}
    note = {}
    for a in (x for g in grupuri for x in g):
        l, _, i = nota(a['t'])
        if l != 'N' or i: note[a['id']] = [l, i]   # ce lipsește e neutru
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
    return {'v': VERSIUNE, 'prag': PRAG, 'zmin': ZILE_MIN, 'zile': ZILE, 'din': min((v['d'] for v in ist.values()), default=''), 'note': note, 'pub': publicatii(unic)}
