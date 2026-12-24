"""Ia titlurile de știri din fluxurile RSS publice, păstrează politica, justiția și economia publică și grupează știrile
despre același subiect. Adaugă știrile mari din lume (lume.py). Scrie stiri.json (titlu, publicație, oră, link). Textul articolelor nu se copiază.
Rulare: python preia_stiri.py rezumate_stiri.json   (rezumatele sunt doar pentru analiză, nu se publică). Analizele deja scrise în analize_stiri.json se păstrează."""
import re, json, html, math, sys, time, hashlib, unicodedata, urllib.request, xml.etree.ElementTree as ET
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import lume

SURSE = {'Digi24':'https://www.digi24.ro/rss','HotNews':'https://hotnews.ro/feed','România TV':'https://www.romaniatv.net/feed',
'Recorder':'https://recorder.ro/feed/','G4Media':'https://www.g4media.ro/feed','Adevărul':'https://adevarul.ro/rss',
'Libertatea':'https://www.libertatea.ro/feed','Mediafax':'https://www.mediafax.ro/rss','Știrile ProTV':'https://stirileprotv.ro/rss',
'Antena 3 CNN':'https://www.antena3.ro/rss','Gândul':'https://www.gandul.ro/feed','Cotidianul':'https://www.cotidianul.ro/feed/',
'PressOne':'https://pressone.ro/feed','Economedia':'https://economedia.ro/feed','News.ro':'https://www.news.ro/rss',
'B1 TV':'https://www.b1tv.ro/feed','Realitatea':'https://www.realitatea.net/rss','Snoop':'https://snoop.ro/feed/',
'Context':'https://context.ro/feed/','Spotmedia':'https://spotmedia.ro/feed','Ziarul Financiar':'https://www.zf.ro/rss'}
RARE = {'Recorder','PressOne','Snoop','Context'}   # publică rar: păstrăm 7 zile, nu 30 de ore
TEME = re.compile(r'\b(guvern|parlament|senat|deputat|premier|prim-?ministr|ministr|minister|presedint|cotroceni|ccr|curtea constitutionala|coaliti|psd|pnl|usr|udmr|aur\b|sos romania|motiun|ordonant|buget|deficit|tva|impozit|taxe|pensi|salari|alegeri|partid|primar|consiliul judetean|dna|diicot|parchet|procuror|judecator|magistrat|iccj|instanta|csm|lege|legi|proiect de lege|bolojan|nicusor dan|ciolacu|simion|georgescu|grindeanu|nazare|plafon|austerit|sindicat|protest|anaf|cna|corupti|mita)', re.I)
AFARA = re.compile(r'\b(horoscop|fotbal|superliga|champions|vremea|reteta|vedet|meteo|loto|bancul|film|serial)', re.I)
fara = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
curat = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', html.unescape(s or '')))).strip()
acum = datetime.now(timezone.utc)

def ia(p):
    nume, url = p
    try:
        q = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; civic-reader)'})
        for i in (0, 1):   # unele servere cad o clipă: mai încercăm o dată
            try: b = urllib.request.urlopen(q, timeout=20).read(8_000_000); break
            except Exception as e:
                if i or getattr(e, 'code', 500) < 500: raise
                time.sleep(2)
        if b'<!ENTITY' in b[:4000]: raise ValueError('flux respins')
        r = []
        for it in ET.fromstring(b.strip()).iter('item'):
            t, u, d = curat(it.findtext('title')), (it.findtext('link') or '').strip().split('?at_medium')[0], it.findtext('pubDate')
            if not (t and u.startswith('https://') and d): continue
            d = parsedate_to_datetime(d); d = d if d.tzinfo else d.replace(tzinfo=timezone.utc)
            if d > acum + timedelta(minutes=10) or acum - d > timedelta(hours=168 if nume in RARE else lume.ORE if nume in lume.LUME else 30): continue
            r.append({'id': hashlib.sha1(u.encode()).hexdigest()[:10], 's': nume, 't': t, 'u': u, 'd': d.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), '_x': curat(it.findtext('description'))[:600]})
        return nume, r, None
    except Exception as e: return nume, [], type(e).__name__

with ThreadPoolExecutor(12) as ex: tot = list(ex.map(ia, [*SURSE.items(), *lume.LUME.items()]))
rez, straine = tot[:len(SURSE)], tot[len(SURSE):]
art, vazut, ro = [], set(), []   # ro: titlurile din presa noastră despre alte țări
for n, r, e in rez:
    for a in r:
        if a['u'] in vazut or AFARA.search(fara(a['t'])): continue
        if not TEME.search(fara(a['t'] + (' ' + a['_x'] if n in RARE else ''))):
            k = lume.teme(fara, a['t'])
            if k: vazut.add(a['u']); ro.append({**{x: v for x, v in a.items() if x != '_x'}, 'k': k})
            continue
        vazut.add(a['u']); art.append(a)
STOP = set('care este sunt pentru dupa despre din prin sau mai fost fara intr intre cum cand unde catre asupra acest aceasta foarte doar video foto live update exclusiv romania romaniei roman romani anul spus spune spre pana inca decembrie 2026 ce cat ani lei noi noua noul zile azi marti luni'.split())
cuv = lambda s: [w[:6] for w in re.findall(r'[a-z0-9]{3,}', fara(s)) if w not in STOP]
for a in art: a['_w'] = Counter(cuv(a['t']) * 3 + cuv(a['_x']))
df = Counter(w for a in art for w in a['_w'])
for a in art:
    v = {w: (1 + math.log(c)) * math.log(len(art) / df[w]) for w, c in a['_w'].items()}
    n = math.sqrt(sum(x * x for x in v.values())) or 1; a['_v'] = {w: x / n for w, x in v.items()}
cos = lambda a, b: sum(x * b.get(w, 0) for w, x in a.items())
gr = []
for a in sorted(art, key=lambda a: a['d']):
    best = max(((sum(cos(a['_v'], b['_v']) for b in g) / len(g), i) for i, g in enumerate(gr)), default=(0, 0))
    if best[0] > .3: gr[best[1]].append(a)
    else: gr.append([a])
gr.sort(key=lambda g: (len({a['s'] for a in g}), max(a['d'] for a in g)), reverse=True)
out = {'la': acum.strftime('%Y-%m-%dT%H:%MZ'), 'surse': [{'n': n, 'ok': not e, 'nr': sum(a['s'] == n for a in art)} for n, _, e in rez],
       'grupuri': [[{k: v for k, v in a.items() if k[0] != '_'} for a in sorted(g, key=lambda a: a['d'], reverse=True)] for g in gr]}
# subiectul mare al fiecărei știri interne (Ucraina, Uniunea Europeană…), pus pe primul titlu
for g in out['grupuri']:
    k = [x for x, c in Counter(x for a in g for x in lume.teme(fara, a['t'])).most_common(2) if c >= len(g) / 2]
    if k: g[0]['k'] = k
out['lume'] = [[{k: v for k, v in a.items() if k[0] != '_'} for a in g] for g in lume.aduna(straine, fara)]
out['straine'] = [{'n': n, 'ok': not e} for n, _, e in straine]
from bias import aplica
out['bias'] = aplica(out['grupuri'])   # nota fiecărui titlu și a fiecărei publicații, din bias.py
json.dump({'ro': ro, 'stop': sorted(STOP)}, open('lume_ro.json', 'w', encoding='utf-8'), ensure_ascii=False)   # pentru traduce.py
json.dump(out, open('stiri.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if len(sys.argv) > 1: json.dump({a['id']: a['_x'] for a in art}, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
print(len(art), 'știri,', len(gr), 'subiecte;', 'probleme:', [(n, e) for n, _, e in tot if e])
print(len(out['lume']), 'știri din lume,', sum(map(len, out['lume'])), 'titluri;', len(ro), 'titluri românești despre lume')
# Pe GitHub, traducerea e un pas separat. Pe calculator, luăm traducerile deja făcute acolo.
import os
if not os.environ.get('GITHUB_ACTIONS'):
    import subprocess
    for f in ('tradus.json', 'teme_zile.json'):
        try: b = urllib.request.urlopen('https://raw.githubusercontent.com/bogdnnuta/statul-pe-inteles/date/' + f, timeout=15).read(); json.loads(b); open(f, 'wb').write(b)
        except Exception as e: print('fără', f, 'de pe GitHub:', e)
    subprocess.run([sys.executable, '-X', 'utf8', 'traduce.py'], check=True)
