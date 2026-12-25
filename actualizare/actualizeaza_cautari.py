"""„Despre ce citesc românii”: cele mai citite pagini politice de pe Wikipedia în română, pe ultimele șapte zile, în cautari.json.
Datele sunt publice (Wikimedia, numărători pe zi, fără date despre cititori). Ce pagini sunt politice scrie în cautari_lista.json.
Rulare: python -X utf8 actualizeaza_cautari.py   Dacă nu se pot citi, fișierul vechi rămâne neatins."""
import datetime as D, json, os, sys, time, urllib.error, urllib.parse, urllib.request
AICI = os.path.dirname(os.path.abspath(__file__)); UA = {'User-Agent': 'civic-reader/1.0'}; T0 = time.time()
API = 'https://wikimedia.org/api/rest_v1/metrics/pageviews/'; W = 'https://ro.wikipedia.org/wiki/'
def ia(u):
    for i in range(5):  # o singură cerere odată; dacă ni se cere să așteptăm, așteptăm
        if time.time() - T0 > 200: break
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503): raise
            time.sleep(min(60, int(e.headers.get('Retry-After') or 5) + 2 * i))
        except (urllib.error.URLError, TimeoutError): time.sleep(3 + 2 * i)
    raise TimeoutError(u[:90])
def main():
    L = json.load(open(os.path.join(AICI, 'cautari_lista.json'), encoding='utf-8')); zile = []; top = []
    azi = D.datetime.now(D.timezone.utc).date()
    for i in range(1, 11):  # ultima zi apare cu întârziere
        z = azi - D.timedelta(i)
        try: a = ia(f'{API}top/ro.wikipedia/all-access/{z:%Y/%m/%d}')['items'][0]['articles']
        except urllib.error.HTTPError as e:
            if e.code == 404: continue
            raise
        zile.append(z.isoformat()); top.append({x['article'].replace('_', ' '): x['views'] for x in a}); time.sleep(.3)
        if len(zile) == 7: break
    if len(zile) < 7: sys.exit('EROARE: nu sunt șapte zile de date')
    zile.reverse(); top.reverse(); ales = set()
    for t in top: ales |= set(sorted((a for a in L if a in t), key=lambda a: -t[a])[:8])
    if len(ales) < 7: sys.exit('EROARE: prea puține pagini politice')
    p = []; z0, z1 = zile[0].replace('-', ''), zile[-1].replace('-', '')
    for a in ales:  # numărătoarea exactă pe fiecare zi, și când pagina nu e în primele 1000
        c = urllib.parse.quote(a.replace(' ', '_'), safe='')
        s = {x['timestamp'][:8]: x['views'] for x in ia(f'{API}per-article/ro.wikipedia/all-access/user/{c}/daily/{z0}00/{z1}00')['items']}
        p.append({'t': a, 'd': L[a], 'u': W + c, 'v': [s.get(z.replace('-', ''), 0) for z in zile]}); time.sleep(.3)
    p.sort(key=lambda x: (-max(x['v']), x['t']))
    json.dump({'la': D.datetime.now().astimezone().isoformat(timespec='minutes'), 'zile': zile, 'p': p}, open(os.path.join(AICI, 'cautari.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(p), 'pagini,', zile[0], '-', zile[-1], f'{time.time() - T0:.0f} s')
if __name__ == '__main__': main()
