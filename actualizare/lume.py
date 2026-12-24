"""Știrile din lume: titluri din fluxurile publice ale unor publicații mari, grupate pe subiecte și traduse automat în română.
Se păstrează doar titlul, publicația, ora și linkul, plus titlul original. Subiectele mari (Ucraina, Orientul Mijlociu…) stau în teme.json.
Traducerea o face MADLAD-400 3B (Google, licență Apache 2.0), rulat pe serverul GitHub de traduce.py. Fără el, rămâne titlul în engleză."""
import re, json, math
from collections import Counter
LUME = {'BBC':'https://feeds.bbci.co.uk/news/world/rss.xml','The Guardian':'https://www.theguardian.com/world/rss','Sky News':'https://feeds.skynews.com/feeds/rss/world.xml',
'Financial Times':'https://www.ft.com/world?format=rss','New York Times':'https://rss.nytimes.com/services/xml/rss/nyt/World.xml','Wall Street Journal':'https://feeds.content.dowjones.io/public/rss/RSSWorldNews',
'NPR':'https://feeds.npr.org/1004/rss.xml','NBC News':'https://feeds.nbcnews.com/nbcnews/public/world','CBS News':'https://www.cbsnews.com/latest/rss/world','Bloomberg':'https://feeds.bloomberg.com/politics/news.rss',
'Fox News':'https://moxie.foxnews.com/google-publisher/world.xml','New York Post':'https://nypost.com/world-news/feed/','Washington Times':'https://www.washingtontimes.com/rss/headlines/news/world/','National Review':'https://www.nationalreview.com/feed/',
'Jerusalem Post':'https://www.jpost.com/rss/rssfeedsfrontpage.aspx','GB News':'https://www.gbnews.com/feeds/news/world.rss',
'Al Jazeera':'https://www.aljazeera.com/xml/rss/all.xml','DW':'https://rss.dw.com/xml/rss-en-world','France 24':'https://www.france24.com/en/rss','Le Monde':'https://www.lemonde.fr/en/international/rss_full.xml',
'El País':'https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada','Euronews':'https://www.euronews.com/rss?level=theme&name=news','Kyiv Independent':'https://kyivindependent.com/news-archive/rss/'}
ORE = 40          # atâtea ore păstrăm un titlu din lume
MINIM = 3         # de câte publicații străine e nevoie ca știrea să intre
PE_GRUP = 9       # câte titluri arătăm la o știre, câte unul de publicație
MAXIM = 45        # câte știri din lume păstrăm
PRAG = .15        # cât de asemănătoare trebuie să fie, în medie, titlurile dintr-o grupă
TEME = [(t['k'], re.compile(t['x']), re.compile(t['m']) if t.get('m') else None) for t in json.load(open('teme.json', encoding='utf-8'))]
STOP = set('the and for with from that this his her its are was were has have had been but not you they them who what when why how after before over into amid about says say said new more than out off could would will may year years day days week two three first last one all as at by on in of to is it he she be an or if up us uk eu world news live updates update video watch analysis opinion people man men woman women'.split())
LA_FEL = re.compile(r'\b(?:cease-?fires?|truces?|christmas|holidays?)\b')
NU = re.compile(r'\b(?:horoscope|recipe|crossword|quiz|podcast|football|premier league|nba|nfl|tennis|cricket|box office|celebrity|royal family|in photos|in pictures|morning briefing|newsletter|opinion|review)\b', re.I)

def teme(fara, *texte):
    """Subiectele mari despre care vorbește un titlu."""
    b = ' '.join(texte); a = fara(b)
    return [k for k, x, m in TEME if x.search(a) or (m and m.search(b))]
def vectori(art, cuv, camp='_x'):
    for a in art: a['_w'] = Counter(cuv(a['t']) * 3 + cuv(a.get(camp, '')))
    df = Counter(w for a in art for w in a['_w'])
    for a in art:
        v = {w: (1 + math.log(c)) * math.log((len(art) + 1) / df[w]) for w, c in a['_w'].items()}
        n = math.sqrt(sum(x * x for x in v.values())) or 1; a['_v'] = {w: x / n for w, x in v.items()}
cos = lambda a, b: sum(x * b.get(w, 0) for w, x in a.items())
def grupeaza(art, prag):
    """Unește mereu cele mai apropiate două grupe, cât timp media asemănării trece de prag."""
    G = [[a] for a in art]; S = {}
    for i in range(len(G)):
        for j in range(i):
            c = cos(art[i]['_v'], art[j]['_v'])
            if c > .05: S[i, j] = c
    med = dict(S); viu = set(range(len(G))); mar = [1] * len(G)
    leg = {i: {} for i in viu}
    for (i, j), c in med.items(): leg[i][j] = leg[j][i] = c
    while True:
        b = max(((c, i, j) for i in viu for j, c in leg[i].items() if j < i), default=(0, 0, 0))
        if b[0] < prag: return [G[i] for i in viu]
        _, i, j = b; ni, nj = mar[i], mar[j]
        for k in (set(leg[i]) | set(leg[j])) - {i, j}:
            c = (ni * leg[i].get(k, 0) + nj * leg[j].get(k, 0)) / (ni + nj); leg[k].pop(i, None); leg[k].pop(j, None); leg[j][k] = leg[k][j] = c
        leg[j].pop(i, None); leg[j].pop(j, None); G[j] += G[i]; mar[j] += ni; viu.discard(i); leg.pop(i)
def aduna(rez, fara):
    """rez: [(publicație, articole, eroare)] din fluxurile străine. Întoarce grupele care contează, cea mai acoperită prima."""
    art, vaz = [], set()
    for n, r, _ in rez:
        for a in r:
            a['t'] = re.sub(r'\s+\|\s+[^|]{2,45}$', '', re.sub(r'^[^:]{0,30}\b(?:Report|Briefing|Newsletter): ', '', a['t']))
            a['t'] = re.sub(r'^(?:live(?: updates?)?|watch|video|exclusive|analysis|breaking)\s*[:|] *', '', a['t'], flags=re.I); a['t'] = a['t'][:1].upper() + a['t'][1:]
            c = (n, fara(a['t'])[:60])
            if c in vaz or len(a['t']) < 25 or NU.search(a['t']): continue
            a['k'] = teme(fara, a['t']) or teme(fara, a['_x'][:200])
            if a['k']: vaz.add(c); art.append(a)
    cuv = lambda s: [w[:6] for w in re.findall(r'[a-z0-9]{3,}', LA_FEL.sub(lambda m: 'truce' if m.group()[0] in 'ct' else 'holiday', fara(s))) if w not in STOP]
    vectori(art, cuv); out = []
    for g in grupeaza(art, PRAG):
        if len({a['s'] for a in g}) < MINIM: continue
        # articolul cel mai apropiat de toate dă titlul; de la fiecare publicație rămâne cel mai nou
        for a in g: a['_c'] = sum(cos(a['_v'], b['_v']) for b in g) / len(g)
        una = {}
        for a in sorted(g, key=lambda a: a['d']): una[a['s']] = a
        una = sorted(una.values(), key=lambda a: -a['_c'])[:PE_GRUP]
        tm = Counter(k for a in g for k in a['k']); tm = [k for k, c in tm.most_common(3) if c >= len(g) * .4]
        if not tm: continue
        for i, a in enumerate(una): a['l'] = 'en'; a['k'] = tm if not i else []
        out.append(una)
    out.sort(key=lambda g: (len(g), max(a['d'] for a in g)), reverse=True)
    return out[:MAXIM]
def uneste(lume, ro, fara, stop):
    """După traducere: titlurile din presa românească despre lume intră la știrea potrivită, iar cele rămase fac știri proprii."""
    cuv = lambda s: [w[:6] for w in re.findall(r'[a-z0-9]{3,}', fara(s)) if w not in stop]
    toate = [a for g in lume for a in g] + ro
    if not toate: return lume
    vectori(toate, cuv, '_'); rest = []
    for a in ro:
        c, g = max(((sum(cos(a['_v'], b['_v']) for b in g) / len(g), i) for i, g in enumerate(lume)), default=(0, 0))
        if c > .2 and not any(b['s'] == a['s'] for b in lume[g]): lume[g].append(a)
        elif c <= .2: rest.append(a)
    for g in grupeaza(rest, .22) if rest else []:
        una = {a['s']: a for a in sorted(g, key=lambda a: a['d'])}; g = sorted(una.values(), key=lambda a: a['d'], reverse=True)
        tm = [k for k, c in Counter(k for a in g for k in a['k']).most_common(3) if c >= len(g) * .4]
        if len(g) >= (2 if 'moldova' in tm else 3) and tm:
            for i, a in enumerate(g): a['k'] = tm if not i else []
            lume.append(g)
    for g in lume:
        tm = next((a['k'] for a in g if a.get('k')), [])
        # titlul știrii: întâi unul scris de un ziarist în română, apoi unul tradus
        g.sort(key=lambda a: a.get('l') == 'en')
        for i, a in enumerate(g):
            a.pop('k', None)
            if not i: a['k'] = tm
    lume.sort(key=lambda g: (any(a.get('l') == 'en' for a in g), len(g), max(a['d'] for a in g)), reverse=True)
    return lume[:MAXIM]
