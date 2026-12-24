"""Traduce titlurile din lume în română și le unește cu cele din presa noastră. Rulează după preia_stiri.py.
Modelul: MADLAD-400 3B, de la Google (Apache 2.0), varianta comprimată pentru procesor. Rulează gratuit pe serverul GitHub.
python traduce.py <folderul modelului>   Fără model, folosește doar traducerile deja făcute (tradus.json), iar restul rămâne în engleză."""
import json, re, sys, time, unicodedata
from datetime import datetime, timedelta, timezone
import lume
BUGET = 270      # secunde de tradus la o rulare; ce nu încape rămâne pentru data viitoare
fara = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
def cit(f, gol):
    try: return json.load(open(f, encoding='utf-8'))
    except FileNotFoundError: return gol
def curat(orig, ro):
    """Ghilimele românești, fără punct la final. O traducere ciudată se aruncă."""
    ro = re.sub(r'\s+', ' ', ro).strip(); ro = re.sub(r'(?<![.…])\.$', '', ro)
    ro = re.sub(r'(^|[\s(])["\'“‘](?=\S)', r'\1„', ro); ro = re.sub(r'(?<=\S)["\'”’](?=$|[\s,.:;!?)])', '”', ro)
    ro = ro.replace('ş', 'ș').replace('ţ', 'ț').replace('Ş', 'Ș').replace('Ţ', 'Ț')
    return ro if .4 < len(ro) / len(orig) < 2.6 and not re.search(r'(\b\w+\b)(?: \1){2}|<2ro>|<unk>', ro) else ''
S = cit('stiri.json', None); T = cit('tradus.json', {}); R = cit('lume_ro.json', {'ro': [], 'stop': []})
en = [a for g in S['lume'] for a in g if a.get('l') == 'en']
lipsa = [a for a in en if T.get(a['id'], [''])[0] != a['t']]
if lipsa and len(sys.argv) > 1:
    import ctranslate2, sentencepiece
    d = sys.argv[1]; t0 = time.time(); M = ctranslate2.Translator(d, compute_type='int8'); P = sentencepiece.SentencePieceProcessor(d + '/spiece.model'); n = 0
    for i in range(0, len(lipsa), 8):
        if time.time() - t0 > BUGET: break
        b = lipsa[i:i + 8]
        for a, o in zip(b, M.translate_batch([P.encode('<2ro> ' + a['t'], out_type=str) for a in b], beam_size=4, max_decoding_length=110, repetition_penalty=1.1)):
            T[a['id']] = [a['t'], curat(a['t'], P.decode(o.hypotheses[0]))]; n += 1
    print(n, 'titluri traduse în', round(time.time() - t0), 'secunde; rămase:', len(lipsa) - n)
for a in en:
    v = T.get(a['id'])
    if v and v[0] == a['t'] and v[1]: a['o'], a['t'] = a['t'], v[1]
S['lume'] = [[{k: v for k, v in a.items() if k[0] != '_'} for a in g] for g in lume.uneste(S['lume'], R['ro'], fara, set(R['stop']))]
# pe zile, cea mai scrisă știre din fiecare subiect mare: din asta se face „Zi cu zi”
Z = cit('teme_zile.json', {}); azi = (datetime.now(timezone.utc) + timedelta(hours=2)).strftime('%Y-%m-%d'); lim = (datetime.now(timezone.utc) - timedelta(days=14)).strftime('%Y-%m-%d')
for g in S['lume'] + S['grupuri']:
    g0 = next((a for a in g if a.get('k')), None)
    if not g0 or max(a['d'] for a in g)[:10] != azi: continue
    for k in g0['k']:
        v = Z.setdefault(k, {}).get(azi)
        if not v or v[0] <= len({a['s'] for a in g}): Z[k][azi] = [len({a['s'] for a in g}), g[0]['t'], g[0]['s'], g[0]['u']]
Z = {k: {z: x for z, x in v.items() if z >= lim} for k, v in Z.items()}; S['zile'] = Z
viu = {a['id'] for a in en}; T = {k: v for k, v in T.items() if k in viu}
for f, x in (('stiri.json', S), ('tradus.json', T), ('teme_zile.json', Z)): json.dump(x, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(S['lume']), 'știri din lume;', sum(1 for g in S['lume'] for a in g if a.get('l') == 'en' and 'o' not in a), 'titluri încă în engleză')
