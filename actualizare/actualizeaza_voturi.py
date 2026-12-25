"""Preia voturile finale și moțiunile de pe cdep.ro și senat.ro în voturi.json.

Folosire:  python actualizeaza_voturi.py            (ultimele 10 zile)
           python actualizeaza_voturi.py 2026-12-01 (de la o dată anume)
Doar biblioteca standard. Dacă o sursă pică, datele vechi rămân neatinse.
"""
import datetime as D, html, http.cookiejar, json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import urllib.parse as P, urllib.request as U, xml.etree.ElementTree as X

AICI = os.path.dirname(os.path.abspath(__file__))
FISIER = os.path.join(AICI, "voturi.json")
CD = "https://www.cdep.ro/ords/pls/"
SE = "https://www.senat.ro/"
GR = {"Mino": "Minorități", "Neafil.": "Neafiliați", "Senatori neafiliați": "Neafiliați"}
web = U.build_opener(U.HTTPCookieProcessor(http.cookiejar.CookieJar()))
web.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; civic-vote-reader)")]


def ia(url, date=None):
    for k in range(3):
        try:
            time.sleep(0.4)
            b = web.open(url, date and P.urlencode(date).encode(), timeout=45).read()
            if b.lstrip().startswith(b"<?xml"):
                return b
            try:
                return b.decode("utf-8")
            except UnicodeDecodeError:
                return b.decode("iso-8859-2")
        except OSError:
            if k == 2:
                raise
            time.sleep(4 * (k + 1))


def fara_cod(s):
    return re.sub(r"(?s)<(script|style)\b.*?</\1>|<!--.*?-->", "", s)


def text(s):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s))
    s = s.translate(str.maketrans("şţŞŢ", "șțȘȚ"))
    return re.sub(r"\s+", " ", s).strip()


def celule(rand):
    return [text(c) for c in re.findall(r"(?s)<t[dh]\b[^>]*>(.*?)</t[dh]>", rand)]


def nr(s):
    return int(s) if s.isdigit() else 0


def verifica(v):
    """Suma pe grupuri trebuie să dea totalul oficial."""
    v["verificat"] = bool(v["grupuri"]) and all(
        sum(g[i] for g in v["grupuri"].values()) == v[k]
        for i, k in enumerate(("pentru", "contra", "abtineri")))
    return v


# ---------- Camera Deputaților ----------
def fisa_proiect(idp, zi):
    t = text(fara_cod(ia(f"{CD}proiecte/upl_pck2015.proiect?cam=2&idp={idp}")))
    def camp(a, b):
        m = re.search(a + r"\s*(.*?)\s*(?:" + b + ")", t)
        return m[1].strip() if m else ""
    ziua = zi.strftime("%d.%m.%Y")
    m = re.search(re.escape(ziua) + r" (?:proiectul de lege pentru aprobarea ordonan[tț]ei de urgen[tț][aă] )?(adoptat|respins)[aă]? de (?:c[aă]tre )?Camera", t)
    obiect = camp("Obiect de reglementare:", r"Expunere|Forma|Consultati|Derularea|Data Actiunea|Avize?|Documente")
    if len(obiect) > 700:
        obiect = obiect[:700].rsplit(" ", 1)[0] + "…"
    return {"rezultat": {"adoptat": "Adoptat", "respins": "Respins"}[m[1]] if m else "",
            "stadiu": camp("Stadiu:", "titlu votat:|Initiator:|Prioritate legislativa:")[:200],
            "obiect": obiect}


def camera(zi):
    brut = ia(f"{CD}steno/evot2015.xml?par1=1&par2={zi:%Y%m%d}")
    if not brut.strip():  # zi fără voturi
        return []
    randuri = [{e.tag: (e.text or "").strip() for e in r} for r in X.fromstring(brut).iter("ROW")]
    with ThreadPoolExecutor(3) as ex:  # puține cereri deodată, ca să nu încărcăm serverul
        return [v for v in ex.map(lambda c: vot_camera(c, zi), randuri) if v]


def vot_camera(c, zi):
    d = c["DESCRIERE"]
    motiune = re.search(r"(?i)mo[tţț]iun", d)
    if not (motiune or re.search(r"(?i)vot final (adoptare|respingere)", d)):
        return None
    url = f"{CD}steno/evot2015.nominal?idv={c['VOTID']}&idl=1"
    s = fara_cod(ia(url))
    randuri = [celule(x) for x in re.findall(r"(?s)<tr\b.*?</tr>", s)]
    grup, val = [], {}
    for x in randuri:
        if x and x[0].startswith("Optiune"):
            grup = [GR.get(g, g) for g in x[2:]]
        for cheie in ("Pentru (DA)", "Contra (NU)", "Abtineri (AB)"):
            if len(x) > 2 and cheie in x[0]:
                val[cheie] = [nr(n) for n in x[2:]]
    v = {"id": "cd" + c["VOTID"], "camera": "Cameră", "data": f"{zi}", "ora": c["TIME_VOT"][-5:],
         "pentru": int(c["AU_VOTAT_DA"]), "contra": int(c["AU_VOTAT_NU"]),
         "abtineri": int(c["AU_VOTAT_AB"]), "url": url,
         "grupuri": {g: [a, b, z] for g, a, b, z in zip(grup, *val.values()) if a + b + z} if len(val) == 3 else {},
         "rezultat": "", "stadiu": "", "obiect": ""}
    m = re.search(r'(?s)proiect\?idp=(\d+)"[^>]*>(.*?)</a>(.*?)(?:<br>|</td>)', s)
    if motiune:
        v.update(tip="moțiune", numar=(re.search(r"MS \d+/\d+|MC \d+/\d+", d) or [""])[0], titlu=text(d))
    else:
        v.update(tip="respingere" if re.search(r"(?i)resping", d) else "adoptare",
                 numar=text(m[2]) if m else d.split(" - ")[0], titlu=text(m[3]) if m else text(d))
        if m and text(m[2]).upper().startswith("PL "):  # hotărârile interne au legătura greșită pe cdep.ro
            v.update(fisa_proiect(m[1], zi))
            v["fisa"] = f"{CD}proiecte/upl_pck2015.proiect?cam=2&idp={m[1]}"
    return verifica(v)


# ---------- Senat ----------
class Senat:
    """Calendarul Senatului e un formular ASP.NET: fiecare zi se cere prin postback."""
    U, C = SE + "voturiplen.aspx", "ctl00$B_Center$VoturiPlen1$"

    def __init__(self):
        self.s = ia(self.U)

    def cere(self, tinta, arg, luna, an):
        f = {}
        for t in re.findall(r"<input[^>]*type=\"hidden\"[^>]*>", self.s):
            n, v = re.search(r'name="([^"]*)"', t), re.search(r'value="([^"]*)"', t)
            if n:
                f[n[1]] = html.unescape(v[1]) if v else ""
        f.update({"__EVENTTARGET": self.C + tinta, "__EVENTARGUMENT": arg,
                  self.C + "drpMonthCal": luna, self.C + "drpYearCal": an})
        self.s = ia(self.U, f)

    def ales(self, camp):
        b = re.search(rf"(?s)id=\"[^\"]*{camp}\".*?</select>", self.s)[0]
        return re.search(r'selected="selected" value="(\d+)"', b)[1]

    def zi(self, zi):
        for camp, vrut in (("drpYearCal", str(zi.year)), ("drpMonthCal", str(zi.month))):
            if self.ales(camp) != vrut:
                val = {"drpYearCal": self.ales("drpYearCal"), "drpMonthCal": self.ales("drpMonthCal"), camp: vrut}
                self.cere(camp, "", val["drpMonthCal"], val["drpYearCal"])
        self.cere("calVOT", str((zi - D.date(2000, 1, 1)).days), zi.month, zi.year)
        s = fara_cod(self.s)
        if "GridVoturi" not in s:
            return
        if f"{zi:%d.%m.%Y}" not in s[s.find("GridVoturi"):][:600]:
            raise RuntimeError(f"Senatul a răspuns cu altă zi decât {zi}")
        for rand in re.findall(r'(?s)<tr class="voturi-plen-agenda-tr".*?</tr>', s):
            c = celule(rand)
            a = re.search(r"AppID=([0-9A-Fa-f-]+)", rand)
            if not a or len(c) < 8 or not re.search(r"(?i)vot final|raport de respingere|mo[tţț]iun", c[1] + c[2][:80]):
                continue
            url = f"{SE}VoturiPlenDetaliu.aspx?AppID={a[1]}"
            det = fara_cod(ia(url))
            grup = {}
            for t in re.findall(r"(?s)<table\b.*?</table>", det)[:1]:
                for r in re.findall(r"(?s)<tr\b.*?</tr>", t)[1:]:
                    x = celule(r)
                    n = [nr(q) for q in x[1:4]]
                    if sum(n):
                        grup[GR.get(x[0], x[0])] = n
            tit = re.search(r"(?s)<h5>(.*?)</h5>", det)
            fisa = re.search(r'href="(Legis/Lista[^"]*)"', rand)
            yield verifica({
                "id": "se" + a[1].lower(), "camera": "Senat", "data": f"{zi}", "ora": "",
                "tip": "respingere" if "respingere" in c[1].lower() else "moțiune" if re.search(r"(?i)mo[tţț]iun", c[1]) else "adoptare",
                "numar": (re.search(r"L\d+/\d+", c[1]) or [c[1]])[0],
                "titlu": text(tit[1]) if tit else c[2].split("|")[-1].strip(),
                "pentru": nr(c[5]), "contra": nr(c[6]), "abtineri": nr(c[7]),
                "rezultat": c[3], "stadiu": "", "obiect": "", "grupuri": grup, "url": url,
                **({"fisa": SE + html.unescape(fisa[1])} if fisa else {})})


def main():
    azi = D.date.today()
    start = D.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else azi - D.timedelta(10)
    vechi = {"voturi": [], "surse": {}}
    if os.path.exists(FISIER):
        with open(FISIER, encoding="utf-8") as f:
            vechi = json.load(f)
    toate = {v["id"]: v for v in vechi["voturi"]}
    zile = [start + D.timedelta(i) for i in range((azi - start).days + 1)]
    erori = 0
    def citeste(nume):
        cit = Senat().zi if nume == "Senat" else camera
        return {v["id"]: v for z in zile for v in cit(z)}
    ex = ThreadPoolExecutor(2)
    lucru = {n: ex.submit(citeste, n) for n in ("Cameră", "Senat")}
    for nume in lucru:
        try:
            noi = lucru[nume].result()
            # înlocuim doar zilele pentru care am primit voturi; un răspuns gol nu șterge nimic
            pline = {v["data"] for v in noi.values()}
            toate = {k: v for k, v in toate.items() if v["camera"] != nume or v["data"] not in pline}
            toate.update(noi)
            vechi["surse"][nume] = D.datetime.now().astimezone().isoformat(timespec="minutes")
            print(f"{nume}: {len(noi)} voturi, {sum(not v['verificat'] for v in noi.values())} cu sume care nu se potrivesc")
        except Exception as e:  # o sursă căzută nu le strică pe celelalte
            erori += 1
            print(f"EROARE {nume}: {type(e).__name__}: {e}; păstrez datele vechi", file=sys.stderr)
    voturi = sorted(toate.values(), key=lambda v: (v["data"], v["ora"], v["id"]), reverse=True)
    if erori < 2:
        with open(FISIER + ".tmp", "w", encoding="utf-8") as f:
            json.dump({"surse": vechi["surse"], "voturi": voturi}, f, ensure_ascii=False, indent=1)
        os.replace(FISIER + ".tmp", FISIER)
    print(f"Total în fișier: {len(voturi)}")
    return 1 if erori else 0


if __name__ == "__main__":
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    sys.exit(main())
