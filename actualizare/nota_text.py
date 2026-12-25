"""Citește articolele noi din stiri.json și le dă nota modelului nostru. Rulează pe GitHub, după preia_stiri.py.
python nota_text.py <folderul modelului>      Fără folder: doar pune în stiri.json notele deja date.
Textul articolelor nu se salvează nicăieri: rămân doar nota, scorurile și câte fraze au contat.
Respectă robots.txt și sare peste publicațiile care refuză programele AI."""
import gzip, hashlib, json, os, re, subprocess, sys, tempfile, time, urllib.request, urllib.robotparser
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse
from ascunde import ascunde, fara
STARE, MAXIM, TIMP, PEPUB = 'note_text.json', 90, 150, 12; UA = 'Mozilla/5.0 (compatible; civic-reader)'; AI = ('ClaudeBot', 'anthropic-ai', 'GPTBot', 'CCBot'); azi = datetime.now(timezone.utc); T0 = time.time()
# — aceleași reguli ca la antrenare (algoritm/11_text.py și 32_fraze.py) —
PUB = re.compile(r'(?i)\b(?:digi ?24(?:\.ro)?|hotnews(?:\.ro)?|g4media(?:\.ro)?|antena ?3(?: cnn)?|rom[âa]nia ?tv|libertatea|mediafax|agerpres|news\.ro|g[âa]ndul|adev[ăa]rul|realitatea(?: plus|\.net| tv)?|spotmedia|pressone|cotidianul|ziarul financiar|profit\.ro|economedia|b1 ?tv|euronews|știrile pro ?tv|pro ?tv)\b')
GUNOI = re.compile(r'(?i)^(?:citește și|citiți și|vezi și|foto:|sursa|video|articol|urmărește|abonează|te-ar putea|recomandări|cele mai|comentarii|editor|autor|publicat|distribuie)')
CIT = re.compile(r'[„“"«]([^„”"»«“]{60,1500})[”"»“]')
VB = r'(?:a|au|l-a|i-a|le-a)?\s?(?:mai )?(?:spus|declarat|afirmat|precizat|adaugat|transmis|scris|sustinut|explicat|subliniat|anuntat|mentionat|completat|acuzat|criticat|avertizat|reactionat|spune|sustine|afirma|adauga|explica|declara|precizeaza|considera|scrie|acuza)'
PROP = re.compile(r'(?<=[.!?…])["”»]?\s+(?=[A-ZȘȚĂÎÂ„"«–-])'); RELATAT = re.compile(r'\b(?:' + VB + r')\b')
cur = lambda z: ascunde(PUB.sub('publicația', z))
def scoate(s):
    """titlul și paragrafele articolului, fără meniuri"""
    import trafilatura
    f = lambda **k: (lambda x: x if isinstance(x, dict) or x is None else x.as_dict())(trafilatura.bare_extraction(s, include_comments=False, include_tables=False, with_metadata=True, **k)); x = f(favor_precision=True)
    if x and len((x.get('text') or '').split()) < 150: y = f(favor_recall=True); x = y if y and y.get('text') else x
    if not x or not x.get('text'): return None
    return re.sub(r'\s+[|–-]\s+[^|–-]{0,30}$', '', x.get('title') or ''), [p.strip() for p in x['text'].split('\n') if len(p.split()) > 6 and not GUNOI.match(p.strip())]
def fraze(brut):
    o = []
    for p in brut.split('\n'):
        sp, k = [(c.start(), c.end()) for c in CIT.finditer(p)], 0
        for s in PROP.split(p):
            a = p.find(s, k); k = a + len(s)
            if len(s.split()) >= 5: o.append((cur(s), 'citat' if max((min(k, f) - max(a, i) for i, f in sp), default=0) > .5 * len(s) else 'relatat' if RELATAT.search(fara(s)) else 'jurnalist'))
    return o
def articol(t, par):
    """ce primește modelul: (titlu, început) și frazele cu vocea lor; None dacă textul e prea scurt sau nu e în română"""
    if sum(len(p.split()) for p in par) < 80 or len(re.findall(r'\b(?:și|că|în|este|să|din|pentru|şi)\b', ' '.join(par[:12]))) <= 6: return None
    brut = '\n'.join(par)[:6000]; t = cur(t)[:170]; b = ' '.join(cur(brut).split()); return (t, (b[len(t):] if b.startswith(t[:60]) else b)[:900]), fraze(brut)
# — descărcarea —
def ia(u, n=6_000_000):
    b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=20).read(n); return (gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b).decode('utf-8', 'ignore')
def publicatie(L):
    """articolele unei publicații, cel mult două odată -> [(id, html sau None, motiv)]"""
    r = urllib.robotparser.RobotFileParser()
    try: r.parse(ia(f"https://{urlparse(L[0]['u']).netloc}/robots.txt").splitlines())
    except Exception as e:
        if getattr(e, 'code', 0) not in (404, 410): return [(a['id'], None, 'robots') for a in L]
        r.parse([])
    stop = []   # publicația a cerut o pauză (429 sau 503): nu mai cerem nimic până la rularea următoare
    def una(a):
        if any(not r.can_fetch(k, a['u']) for k in AI): return a['id'], None, 'refuz'
        if not r.can_fetch('civic-reader', a['u']): return a['id'], None, 'refuz'
        if stop or time.time() - T0 > TIMP: return a['id'], None, 'timp'
        try: s = ia(a['u']); time.sleep(.35); return a['id'], s, ''
        except Exception as e:
            c = getattr(e, 'code', 0)
            if c in (429, 503): stop.append(c); return a['id'], None, 'timp'
            return a['id'], None, str(c or type(e).__name__)
    with ThreadPoolExecutor(2) as p: return list(p.map(una, L))
def scoate_toate(H):
    """scoaterea textului stă în alt proces: o pagină stricată nu oprește restul"""
    if not H: return {}
    with tempfile.TemporaryDirectory() as d:
        json.dump(H, open(d + '/i', 'w', encoding='utf-8'), ensure_ascii=False)
        try:
            if subprocess.run([sys.executable, os.path.abspath(__file__), 'scoate', d + '/i', d + '/o'], timeout=20 + 2 * len(H), capture_output=True).returncode == 0: return json.load(open(d + '/o', encoding='utf-8'))
        except subprocess.TimeoutExpired: pass
    if len(H) == 1: return {}
    k = list(H); m = len(k) // 2; return {**scoate_toate({q: H[q] for q in k[:m]}), **scoate_toate({q: H[q] for q in k[m:]})}
def main(model):
    out = json.load(open('stiri.json', encoding='utf-8')); A = {a['id']: a for g in out['grupuri'] for a in g}
    try: S = json.load(open(STARE, encoding='utf-8'))
    except (OSError, ValueError): S = {}
    N, X, Z, RR, ziua = S.get('n', {}), S.get('x', {}), S.get('zile', {}), S.get('r', {}), azi.strftime('%Y-%m-%d')
    noi = sorted((a for i, a in A.items() if i not in N and X.get(i, [0])[0] < 3), key=lambda a: a['d'], reverse=True) if model else []
    G = defaultdict(list)
    for a in noi:   # cel mult 12 articole de la o publicație la o rulare
        if len(G[a['s']]) < PEPUB and sum(map(len, G.values())) < MAXIM: G[a['s']].append(a)
    G = {s: L for s, L in G.items() if L}; H, gr = {}, defaultdict(int)
    if noi:
        with ThreadPoolExecutor(12) as p:
            for L in p.map(publicatie, G.values()):
                for i, s, m in L:
                    if s: H[i] = s
                    elif m == 'timp': gr[A[i]['s'] + ' amânat'] += 1
                    else: X[i] = [9 if m == 'refuz' else X.get(i, [0])[0] + 1, m, ziua]; gr[A[i]['s'] + ' ' + m] += 1
    t1 = time.time() - T0; P = scoate_toate(H); art = {}
    for i, (t, par) in ((i, v) for i, v in P.items() if v):
        r, bun = RR.setdefault(A[i]['s'], {}), []   # rândurile care se repetă la o publicație nu fac parte din articol
        for q in dict.fromkeys(par):
            h = hashlib.sha1(q.encode()).hexdigest()[:8]; r[h] = [r.get(h, [0])[0] + 1, ziua]
            if r[h][0] < 3: bun.append(q)
        art[i] = articol(t, bun)
    for i in H:
        if not art.get(i): X[i] = [9, 'scurt', ziua]; gr[A[i]['s'] + ' scurt'] += 1
    art = {i: v for i, v in art.items() if v}; t2 = time.time() - T0
    if art:
        from nota_model import Model, nota
        M = Model(model); K = list(art); m, c, w = [], [], []
        for i in K: v = [x for x, _ in art[i][1]]; m += v; c += [' '.join(v[max(0, j - 1):j + 2]) for j in range(len(v))]; w += [x for _, x in art[i][1]]
        F = M.fraze(m, c, w) if m else []; R = M.articole([art[i][0] for i in K]); j = 0
        for n, i in enumerate(K):
            p = F[j:j + len(art[i][1])]; j += len(art[i][1]); e, s, d = nota(R[n], p); nr = [int(sum(q[k] >= .35 for q in p)) for k in (1, 3, 2, 4)]   # bani și valori: stânga, apoi dreapta
            N[i] = [e, round(s * 100), round(d * 100), nr, len(p), A[i]['s'], ziua]; X.pop(i, None); q = Z.setdefault(ziua, {}).setdefault(A[i]['s'], [0, 0, 0, 0]); q[0] += 1
            if e in 'SD?': q['SD?'.index(e) + 1] += 1
        print(f"{len(K)} articole notate, {len(m)} fraze; descărcare {t1:.0f} s, text {t2 - t1:.0f} s, model {time.time() - T0 - t2:.0f} s")
    lim = lambda n: (azi - timedelta(days=n)).strftime('%Y-%m-%d'); N = {i: v for i, v in N.items() if i in A or v[6] >= lim(8)}; X = {i: v for i, v in X.items() if i in A}; Z = {z: v for z, v in Z.items() if z >= lim(30)}
    RR = {s: {h: v for h, v in r.items() if v[1] >= lim(30 if v[0] > 2 else 3)} for s, r in RR.items()}
    json.dump({'v': 1, 'n': N, 'x': X, 'zile': Z, 'r': RR}, open(STARE, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); pub = {}
    for z in Z.values():
        for s, q in z.items(): pub[s] = [a + b for a, b in zip(pub.get(s, [0] * 4), q)]
    refuza = sorted({A[i]['s'] for i, v in X.items() if v[1] == 'refuz'}); out['text'] = {'v': 1, 'note': {i: N[i][:5] for i in A if i in N}, 'refuza': refuza, 'pub': pub}
    json.dump(out, open('stiri.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); e = [v[0] for v in out['text']['note'].values()]
    print(len(e), 'din', len(A), 'articole au notă:', {k: e.count(k) for k in 'SD?C'}, '| refuză:', refuza, '| probleme:', dict(gr))
if __name__ == '__main__':
    if sys.argv[1:2] == ['scoate']:
        o = {}
        for i, s in json.load(open(sys.argv[2], encoding='utf-8')).items():
            try: o[i] = scoate(s)
            except Exception: o[i] = None
        json.dump(o, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False)
    else: main(sys.argv[1] if len(sys.argv) > 1 else '')
