"""Licitațiile deschise acum în România, din TED (jurnalul achizițiilor din UE) -> licitatii.json. Doar biblioteca standard.
Dacă TED nu răspunde, fișierul vechi rămâne. Folosire: python actualizeaza_licitatii.py"""
import json,re,sys,time,unicodedata,urllib.request
from datetime import datetime,timezone
API='https://api.ted.europa.eu/v3/notices/search'
CIMP=['publication-number','notice-title','buyer-name','buyer-city','publication-date','deadline-receipt-tender-date-lot','estimated-value-proc','estimated-value-cur-proc','estimated-value-lot','estimated-value-cur-lot','contract-nature','notice-type']
def cere(pag):
    q={'query':'buyer-country=ROU AND deadline-receipt-tender-date-lot>=today() SORT BY publication-date DESC','fields':CIMP,'limit':250,'page':pag}
    for i in range(3):
        try:
            r=urllib.request.Request(API,json.dumps(q).encode(),{'Content-Type':'application/json','User-Agent':'civic-reader/1.0'})
            with urllib.request.urlopen(r,timeout=60) as f: return json.load(f)
        except Exception as e:
            if i==2: raise
            time.sleep(4*(i+1))
def simplu(s): return re.sub(r'[^A-Z0-9]+',' ',unicodedata.normalize('NFKD',s.replace('ş','ș').replace('ţ','ț')).encode('ascii','ignore').decode().upper()).strip()
def unu(x,lb=('ron','ROU','rou','eng','ENG')):
    if isinstance(x,dict):
        for k in lb:
            if x.get(k): return unu(x[k])
        return unu(next(iter(x.values()),None))
    if isinstance(x,list): return unu(x[0]) if x else None
    return x
PROPRII={}
MICI={'de','al','ale','a','ai','si','și','pentru','din','in','în','la','cu','pe','prin','lui','of','the','and','for'}
def nume(s):
    """Numele cumpărătorului: „COMUNA CHIAJNA” -> „Comuna Chiajna”; siglele scurte rămân"""
    s=curat(s,False); f=lambda i,w: w.lower() if i and w.lower() in MICI else w if re.fullmatch(r'[A-Z]{2,4}|[IVX]+',w) and w.lower() not in ('spre','iasi','cluj','olt','arad','gorj','dolj','alba') and mici else w[:1].upper()+w[1:].lower() if w.isupper() or w.islower() else w
    mici=bool(re.search('[a-zăâîșț]',s)); s=' '.join(f(i,w) for i,w in enumerate(s.split(' ')))
    return re.sub(r'\b(Sa|Srl|Ra|Cfr|Cnair|Cnir|Uat|Mai)\b',lambda m:m[0].upper(),s)
def curat(s,taie=True):
    s=re.sub(r'\s+',' ',str(s or '')).strip(' "„”-–')
    s=s.replace('ş','ș').replace('ţ','ț').replace('Ş','Ș').replace('Ţ','Ț')
    if not taie: return s
    if len(re.findall('[A-ZĂÂÎȘȚ]',s))>.6*max(1,len(re.findall(r'[^\W\d_]',s))) and len(s)>12: s=' '.join(PROPRII.get(simplu(w),w) for w in s.capitalize().split(' '))
    return s[:1].upper()+s[1:]
def main():
    for n in 'Alba Arad Argeș Bacău Bihor Bistrița Botoșani Brăila Brașov București Bucureștiului Buzău Călărași Cluj Cluj-Napoca Constanța Covasna Dâmbovița Dolj Galați Giurgiu Gorj Harghita Hunedoara Ialomița Iași Ilfov Maramureș Mehedinți Mureș Neamț Olt Prahova Sălaj Sibiu Suceava Teleorman Timiș Timișoara Tulcea Vâlcea Vaslui Vrancea Craiova Ploiești Oradea Pitești România CFR SNCFR UAT SMIS PNRR DN DJ DC CT TVA IT'.split(): PROPRII[simplu(n)]=n
    orase={simplu(r[1]):r[0] for r in json.load(open('orase.json',encoding='utf-8'))['orase']}
    A=[]; p=1
    while p<=12:
        d=cere(p); A+=d.get('notices',[]); 
        if len(d.get('notices',[]))<250: break
        p+=1
    if not A: raise SystemExit('TED nu a întors nimic, păstrez fișierul vechi')
    L=[]; azi=datetime.now(timezone.utc).date().isoformat(); vazut=set()
    for n in A:
        if n.get('notice-type') and not str(unu(n['notice-type'])).startswith('cn'): continue
        nr=n['publication-number']; t=curat(unu(n.get('notice-title'))); m=re.match(r'^Rom[aâ]nia\s*[–-]\s*(.+?)\s*[–-]\s+(.+)$',t); fel,tit=(m[1],m[2]) if m else ('',t)
        c=nume(unu(n.get('buyer-name'))); tz=[str(x)[:10] for x in (n.get('deadline-receipt-tender-date-lot') or [])]; tz=min([x for x in tz if x>=azi],default=None)
        if not tz: continue
        v=unu(n.get('estimated-value-proc')); cur=unu(n.get('estimated-value-cur-proc')); 
        if v is None:
            l=n.get('estimated-value-lot') or []; l=l if isinstance(l,list) else [l]; v=sum(float(x) for x in l) if l else None; cur=unu(n.get('estimated-value-cur-lot'))
        s=simplu(c).replace('TIRGU','TARGU').replace('RM VALCEA','RAMNICU VALCEA'); o=None
        m=re.match(r'^(?:PRIMARIA |UAT |U A T |UNITATEA ADMINISTRATIV TERITORIALA )*(?:MUNICIPIUL(?:UI)?|MUN) (.+?)(?: PRIMARIA.*| CONSILIUL.*| DIRECTIA.*)?$',s)
        if m: o=orase.get(m[1])
        m=re.search(r'SECTOR(?:UL|ULUI)? ?([1-6])\b',s)
        if not o and m and re.match(r'^(PRIMARIA|SECTOR|MUNICIPIUL|UAT|CONSILIUL|U A T)',s): o=orase.get('SECTORUL '+m[1])
        tt=curat(tit); tt=tt if len(tt)<=200 else tt[:200].rsplit(' ',1)[0]+'…'
        k=(round(float(v)),simplu(c)) if v and float(v)>1e6 else (simplu(tit),simplu(c))
        k2=(round(float(v)),tz) if v and float(v)>1e7 else None  # aceeași licitație, anunțată de două ori
        if k in vazut or k2 in vazut: continue
        vazut|={k,k2}-{None}; L.append({'nr':nr,'t':tt,'c':c,'v':round(float(v)) if v else None,'m':cur if v else None,'p':str(unu(n.get('publication-date')) or '')[:10],'d':tz,'o':o})
    L.sort(key=lambda x:(x['d'],-(x['v'] or 0)))
    json.dump({'la':datetime.now().astimezone().isoformat(timespec='minutes'),'l':L},open('licitatii.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,separators=(',',':'))
    print(len(A),'anunțuri,',len(L),'licitații deschise,',sum(1 for x in L if x['o']),'ale municipiilor,',sum(1 for x in L if x['v']),'cu valoare')
if __name__=='__main__': main()
