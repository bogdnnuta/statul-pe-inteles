"""Oprește urcarea dacă preluarea a mers prost. Rulare: python verifica.py nou.json vechi.json"""
import json, sys
n, v = (json.load(open(f, encoding='utf-8')) for f in sys.argv[1:3])
nr = sum(map(len, n['grupuri'])); ok = sum(s['ok'] for s in n['surse']); L = n.get('lume')
print(nr, 'știri,', ok, 'publicații; nu au răspuns:', [s['n'] for s in n['surse'] + n.get('straine', []) if not s['ok']])
T = n.get('text', {}).get('note', {}); print('au notă după text:', len(T))
strambe = [k for k, v in T.items() if not (isinstance(v, list) and len(v) == 5 and v[0] in list('SDC?') and all(isinstance(x, int) for x in [*v[1:3], *v[3], v[4]]) and len(v[3]) == 4)]
rele = strambe + [x['u'] for g in n['grupuri'] + (L or []) for x in g if not x['u'].startswith('https://')]
if ok < 10 or nr < 40 or rele or n['la'] < v['la'] or n.get('bias', {}).get('v') != 2 or not isinstance(L, list): sys.exit('NU URC: preluarea nu e bună, rămân știrile vechi.')
