"""Oprește urcarea dacă preluarea a mers prost. Rulare: python verifica.py nou.json vechi.json"""
import json, sys
n, v = (json.load(open(f, encoding='utf-8')) for f in sys.argv[1:3])
nr = sum(map(len, n['grupuri'])); ok = sum(s['ok'] for s in n['surse'])
print(nr, 'știri,', ok, 'publicații; nu au răspuns:', [s['n'] for s in n['surse'] if not s['ok']])
rele = [x['u'] for g in n['grupuri'] for x in g if not x['u'].startswith('https://')]
if ok < 10 or nr < 40 or rele or n['la'] < v['la'] or 'bias' not in n: sys.exit('NU URC: preluarea nu e bună, rămân știrile vechi.')
