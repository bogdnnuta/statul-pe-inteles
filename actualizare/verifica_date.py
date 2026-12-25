"""Compară datele abia citite cu cele de pe site. Ce arată greșit rămâne ca înainte. Folosire: python verifica_date.py <folder nou> <folder site>"""
import json,os,re,shutil,sys
N,S=sys.argv[1:3]
def ia(d,f):
    with open(os.path.join(d,f),encoding='utf-8') as h: return json.load(h)
CAM=re.compile(r'^https?://www\.(cdep|senat)\.ro/');ZI=re.compile(r'^20\d\d-\d\d-\d\d$');rau=lambda c,m:(_ for _ in ()).throw(ValueError(m)) if not c else None
def voturi(n,v):
    rau(len(n['voturi'])>=len(v['voturi']),'mai puține voturi decât înainte');rau(len({x['id'] for x in n['voturi']})==len(n['voturi']),'voturi dublate')
    for x in n['voturi']:
        rau(ZI.match(x['data']) and CAM.match(x['url']),x['id'])
        for k in('pentru','contra','abtineri'): rau(0<=int(x[k])<=470,x['id'])
def parlamentari(n,v):
    rau(430<=len(n['parlamentari'])<=470,'număr de parlamentari');rau(len(n['nominal'])>=len(v['nominal']),'mai puține voturi nominale');rau(set(n['nominal'])=={x['id'] for x in ia(N,'voturi.json')['voturi']},'voturi nepotrivite')
    for p in n['parlamentari']: rau(CAM.match(p['url']),p['id'])
def calendar(n,v):
    rau(set(v)<=set(n),'lipsesc părți');rau(n['la'],'fără dată')
    for x in n['plen']['puncte']+n['termene']: rau(not x['u'] or CAM.match(x['u']),x['nr'])
def licitatii(n,v):
    rau(len(n['l'])>=100,'prea puține licitații')
    for x in n['l']: rau(re.fullmatch(r'\d+-20\d\d',x['nr']) and ZI.match(x['d']),x['nr'])
ok={}
for f,t in(('voturi',voturi),('parlamentari',parlamentari),('calendar',calendar),('licitatii',licitatii)):
    try: t(ia(N,f+'.json'),ia(S,f+'.json'));ok[f]=1
    except Exception as e: print(f,'rămâne ca înainte:',type(e).__name__,str(e)[:200]);ok[f]=0
# voturile și cine le-a dat merg împreună
if not(ok['voturi'] and ok['parlamentari']): ok['voturi']=ok['parlamentari']=0
for f,k in ok.items():
    if k: shutil.copy(os.path.join(N,f+'.json'),os.path.join(S,f+'.json'));print(f,'actualizat')
sys.exit(0 if any(ok.values()) else 1)
