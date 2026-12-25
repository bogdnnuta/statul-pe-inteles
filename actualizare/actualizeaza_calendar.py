"""Ce urmează în Parlament: ordinea de zi a Camerei, programul Senatului, comisiile, termenele de vot și consultările -> calendar.json

Folosire: python -X utf8 actualizeaza_calendar.py
Doar biblioteca standard. Dacă o sursă pică, partea ei rămâne ca data trecută, cu data la care a mers ultima oară.
"""
import datetime as D, html, http.cookiejar, json, os, re, sys, time, urllib.parse as P, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
AICI=os.path.dirname(os.path.abspath(__file__));FISIER=os.path.join(AICI,'calendar.json')
CD='https://www.cdep.ro';SE='https://www.senat.ro/';AZI=D.datetime.now(D.timezone(D.timedelta(hours=2)))
LUNI={l:i for i,l in enumerate('ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie'.split(),1)}
def web():
    w=U.build_opener(U.HTTPCookieProcessor(http.cookiejar.CookieJar()));w.addheaders=[('User-Agent','Mozilla/5.0 (compatible; civic-reader/1.0)')];return w
def ia(u,w=None,date=None):
    for k in range(3):
        try: return (w or web()).open(u,date and P.urlencode(date).encode(),timeout=40).read().decode('utf-8','replace')
        except OSError:
            if k==2: raise
            time.sleep(3*(k+1))
def text(s):
    s=html.unescape(re.sub(r'<[^>]+>',' ',s)).translate(str.maketrans('şţŞŢ','șțȘȚ'));return re.sub(r'\s+',' ',s).strip()
def zi(s):
    m=re.search(r'(\d{1,2})[.-](\d{1,2})[.-](\d{4})',s)
    return f'{m[3]}-{int(m[2]):02}-{int(m[1]):02}' if m else ''
def mare(s): return s[:1].upper()+s[1:]
NUMIT=[('codul fiscal','Codul fiscal'),('codul muncii','Codul muncii'),('codul penal','Codul penal'),('codul de procedură penală','Codul de procedură penală'),('codul civil','Codul civil'),('codul administrativ','Codul administrativ'),('codul rutier','Codul rutier')]
def scurt(t):
    """Titlul oficial, pe scurt, după reguli fixe: fără formule, cu legea numită. Nu adaugă nimic."""
    t=re.sub(r'\s*\((?:PL|Pl|BP)-?x?[^)]*\)','',t);t=re.sub(r'(?i)\s*-\s*APS\s*\d+','',t)
    t=re.sub(r'(?i),?\s*(republicat[ăe]?|cu modificările (și completările )?ulterioare)','',t);t=re.sub(r',(\s*,)+',',',t).strip(' ,.-')
    s=re.sub(r'(?i)^(proiect(ul)? de lege|propunere(a)? legislativă)\s*','',t)
    m=re.match(r'(?i)(?:pentru|privind) (aprobarea|respingerea) (Ordonanței de urgență a Guvernului|Ordonanței Guvernului) nr\.?\s*([\d/]+)\s*(.*)',s)
    if m:
        r=re.sub(r'(?i)^(pentru|privind)\s+','',m[4]);return (f"Ordonanța {'de urgență ' if 'urgen' in m[2] else ''}{m[3]}"+(f': {r}' if r else '')).strip()
    m=re.match(r'(?i)(?:pentru|privind) (modificarea și completarea|completarea și modificarea|modificarea|completarea|abrogarea)\s+(.*)',s)
    if m:
        r=m[2];c={'modificarea':'Se modifică','completarea':'Se completează','abrogarea':'Se abrogă'}.get(m[1].lower(),'Se modifică')
        r=re.sub(r'^Legii nr\.?\s*',"Legea ",r);r=re.sub(r'(?i)^(?:unor |unele )acte normative','mai multe legi',r)
        r=re.sub(r'(?i)^Ordonanței de urgență( a Guvernului)?,? nr\.?\s*','Ordonanța de urgență ',r);r=re.sub(r'(?i)^Ordonanței Guvernului nr\.?\s*','Ordonanța ',r);r=re.sub(r'(?i)^(articol|alineat)ului',r'\1ul',r);r=re.sub(r'(?i)^(articolul|alineatul)(\s*\(?\d+\)?) al articolului',r'\1\2 al art.',r)
        r=re.sub(r'^Legii (\w+)',r'Legea \1',r);return f'{c} {r}'
    return mare(re.sub(r'(?i)^(privind|pentru)\s+','',s)) or t
def plen():
    s=ia(CD+'/ords/pls/caseta/ecaseta2015.OrdineZi');t=text(s)
    m=re.search(r'Ordinea de zi pentru ședin[tț]a? ?Camerei Deputaților din (.{4,60}?\d{4})',t) or re.search(r'Ordinea de zi pentru .{0,40}?Camerei Deputaților din (.{4,60}?\d{4})',t)
    cand=m[1] if m else '';z=re.findall(r'\d{1,2}(?= *[-,și ]|\s+[a-z])',cand);l=re.findall(r'([a-z]+)',cand);an=re.search(r'\d{4}',cand)
    luni=[LUNI[x] for x in l if x in LUNI];zile=[]
    if an and luni and z:
        a,b=D.date(int(an[0]),luni[0],int(z[0])),D.date(int(an[0]),luni[-1],int(z[-1]));zile=[str(a+D.timedelta(i)) for i in range((b-a).days+1)] if a<=b and (b-a).days<8 else [str(a)]
    ap=re.search(r'Aprobata:?\s*([\d.]+)',t);O=[]
    for r in re.findall(r'(?s)<tr[^>]*>\s*<td nowrap><a name="PCT\d+">.*?</tr>',s):
        c=re.findall(r'(?s)<td\b[^>]*>(.*?)</td>',r);d=text(c[2]);u=re.search(r'href="([^"]*idp=\d+)',c[1])
        tit=re.split(r'\s-\s*(?=lege (?:organică|ordinară)|Adoptat|hotărâre)|\s*\((?:PL|Pl|BP)-?x',d)[0]
        O.append({'nr':text(c[1]),'t':scurt(tit),'o':tit,'u':CD+u[1] if u else '','final':'Cameră decizională' in d,'rezerva':'sub rezerva' in d,'urgenta':'rocedură de urgență' in d,'org':'lege organică' in d})
    assert len(O)>0;return {'zile':zile,'cand':cand,'aprobata':zi(ap[1]) if ap else '','url':CD+'/ords/pls/caseta/ecaseta2015.OrdineZi','puncte':O}
def comisii():
    s=ia(CD+'/ords/co/sedinte2015.lista');O=[]
    s=s[s.find('olddiv start'):]
    for b in re.split(r'(?=<div class="gradient_gray")',s)[1:]:
        t=text(b);m=re.search(r'(\d{1,2}) ([a-z]+) (\d{4})',t);c=re.search(r'(?s)<a href="([^"]*structura2015\.co[^"]*)">(.*?)</a>',b);p=re.search(r'href="([^"]*\.pdf)"',b)
        if m and c and m[2] in LUNI: O.append({'data':f'{m[3]}-{LUNI[m[2]]:02}-{int(m[1]):02}','c':text(c[2]).replace('Comisia pentru ',''),'doc':P.urljoin(CD+'/ords/co/',p[1]) if p else ''})
    return O
def termene():
    s=ia(CD+'/ords/pls/proiecte/upl_pck2015.termene_camera1');O=[]
    for r in re.findall(r'(?s)<tr valign="top".*?</tr>',s):
        c=re.findall(r'(?s)<td\b[^>]*>(.*?)</td>',r)
        if len(c)<6: continue
        u=re.search(r'href="([^"]*idp=\d+)',c[1]);t=text(c[2]);O.append({'nr':'PL-x '+re.sub(r'/\d\d\.\d\d\.','/',text(c[1])),'t':scurt(t),'o':t,'u':CD+u[1] if u else '','data':zi(text(c[5])),'zile':text(c[4])})
    assert O;return sorted(O,key=lambda x:x['data'])
def pareri():
    s=ia(SE+'LegiProiect.aspx');O=[]
    for r in re.findall(r"(?s)<tr style=.*?</tr>",s):
        c=re.findall(r'(?s)<td\b[^>]*>(.*?)</td>',r)
        if len(c)<4: continue
        u=re.search(r"href='([^']*Legis/Lista[^']*)'",c[1]);t=text(re.split(r'<br',c[3])[0]);O.append({'nr':text(c[1]).replace(' ',''),'t':scurt(t),'o':t,'data':zi(text(c[2])),'u':SE+html.unescape(u[1]) if u else SE+'LegiProiect.aspx'})
    assert O;return sorted(O,key=lambda x:x['data'])
def program(s):
    t=re.sub(r'(?is)<(script|style|head|select)\b.*?</\1>',' ',s);t=re.sub(r'(?i)<(/p|/div|/tr|br|/td|/li)[^>]*>','\n',t);L=[text(x) for x in t.split('\n')];O=[];z='';o=''
    for x in filter(None,L):
        m=re.match(r'(?i)(?:luni|marți|miercuri|joi|vineri|sâmbătă|duminică),?\s*(\d{1,2}) ([a-z]+) (\d{4})',x)
        if m and m[2].lower() in LUNI: z=f'{m[3]}-{LUNI[m[2].lower()]:02}-{int(m[1]):02}';o='';continue
        if not z: continue
        m=re.match(r'(\d{1,2}[:.]\d\d(?:\s*-\s*\d{1,2}[:.]\d\d)?)\s*(.*)',x)
        if m: o=m[1].replace('.',':');x=m[2]
        x=x.strip(' -–');y=x.lower().replace('ş','ș').replace('ţ','ț')
        x=next((v for k,v in (('zi liberă',''),('interpel','Întrebări și interpelări'),('declarații pol','Declarații politice'),('comune','Ședință comună cu Camera Deputaților'),('birourilor permanente','Ședința Birourilor permanente ale celor două Camere'),('biroului permanent','Ședința Biroului permanent'),('liderilor','Ședința liderilor de grup'),('plen','Ședință în plen'),('dezbaterea inițiativ',''),('vot final','Vot final'),('comisii','Lucru în comisii'),('grupurile parl','Lucru în grupurile parlamentare')) if k in y),x)
        if len(x)>3 and not re.match(r'(?i)zi liberă|mențiune|proiect cofin|contact',x): O.append({'data':z,'ora':o,'ce':x if not x.isupper() else mare(x.lower())})
    return O
def senat():
    w=web();u=SE+'ProgramLucru.aspx';s=ia(u,w);O=program(s);lu=AZI.date()+D.timedelta(7-AZI.weekday())
    c=dict(re.findall(r'<input type="hidden" name="([^"]+)"[^>]*? value="([^"]*)"',s));c={k:html.unescape(v) for k,v in c.items()}
    c.update({'__EVENTTARGET':'calOrdineZi','__EVENTARGUMENT':str((lu-D.date(2000,1,1)).days)})
    try: O+=[x for x in program(ia(u,w,c)) if x not in O]
    except OSError as e: print('săptămâna viitoare, Senat:',e)
    assert O;V=[];
    for x in O:
        if x['data']>=str(AZI.date()) and x not in V: V.append(x)
    return V
def main():
    try: V=json.load(open(FISIER,encoding='utf-8'))
    except OSError: V={}
    N={'la':dict(V.get('la',{}))};acum=AZI.isoformat(timespec='minutes');gresit=[]
    with ThreadPoolExecutor(5) as p: J={k:p.submit(f) for k,f in dict(plen=plen,comisii=comisii,termene=termene,pareri=pareri,senat=senat).items()}
    for k,j in J.items():
        try: N[k]=j.result();N['la'][k]=acum
        except Exception as e: N[k]=V.get(k,{} if k=='plen' else []);gresit.append(k);print('nu a mers',k,type(e).__name__,e)
    if len(gresit)==5: sys.exit('nicio sursă nu a răspuns')
    json.dump(N,open(FISIER,'w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=0)
    print({k:len(N[k]['puncte'] if k=='plen' and N[k] else N[k]) for k in J},'plen',N['plen'].get('cand'),N['plen'].get('zile'),'fără',gresit)
if __name__=='__main__': main()
