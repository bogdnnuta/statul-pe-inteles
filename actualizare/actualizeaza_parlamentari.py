"""Preia parlamentarii în funcție și votul fiecăruia, de pe cdep.ro și senat.ro, în parlamentari.json.

Folosire: python actualizeaza_voturi.py, apoi python actualizeaza_parlamentari.py
Votul nominal se citește pentru fiecare vot din voturi.json; cele deja citite nu se mai cer.
Dacă ceva nu se potrivește cu totalurile oficiale, fișierul vechi rămâne neatins.
"""
import collections, datetime as D, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor

from actualizeaza_voturi import AICI, CD, FISIER as VOTURI, SE, celule, fara_cod, ia, text

FISIER = os.path.join(AICI, "parlamentari.json")
PARTID = {"SOS RO": "S.O.S. România", "Minoritati": "Minorități naționale", "Neafiliați": "Neafiliați",
          "Neafiliati": "Neafiliați"}
SENAT = (("Social Democrat", "PSD"), ("Unirea Românilor", "AUR"), ("Liberal", "PNL"), ("Salvați România", "USR"),
         ("Maghiar", "UDMR"), ("neafiliați", "Neafiliați"))
JUDET = {"Satu-Mare": "Satu Mare", "Dîmbovița": "Dâmbovița"}


def frumos(s):
    """„CARAȘ-SEVERIN” -> „Caraș-Severin”, „POP ȘTEFAN-IOAN” -> „Pop Ștefan-Ioan”"""
    return re.sub(r"[^\W\d_]+", lambda m: m[0][0].upper() + m[0][1:].lower(), s)


def judet(s):
    s = frumos(s.strip())
    return JUDET.get(s, s)


def randuri(s):
    return re.findall(r"(?s)<tr\b.*?</tr>", s)


def deputati():
    lista = []
    for r in randuri(fara_cod(ia(f"{CD}parlam/structura2015.de?leg=2024&idl=1"))):
        m = re.search(r"structura2015\.mp\?idm=(\d+)", r)
        if not m:
            continue
        c = celule(r)
        if c[0] == "1." and lista:  # al doilea tabel: cei al căror mandat a încetat
            break
        grup = c[3].replace(" afiliat", "").strip() if not c[3].startswith("Neafil") else "Neafiliați"
        circ = c[2].split("/")[-1].strip()
        lista.append({"id": "cd" + m[1], "nume": c[1], "partid": PARTID.get(grup, grup), "camera": "Camera Deputaților",
                      "judet": judet(circ) if circ else "La nivel național",
                      "url": f"{CD}parlam/structura2015.mp?idm={m[1]}&cam=2&leg=2024"})
    return lista


def senatori():
    s = fara_cod(ia(SE + "FisaSenatori.aspx"))
    lista = {}
    for i, nume, rest in re.findall(r"(?s)ParlamentarID=([\w-]+)'>(.*?)</a>(.*?)</div>", s):
        p = [text(x) for x in re.findall(r"(?s)<p>(.*?)</p>", rest)]
        if len(p) < 3 or p[2].startswith("Partid:"):  # aceeași persoană apare și în lista pe partide
            continue
        circ = re.sub(r"^.*?nr\.\d+\s*", "", p[1])
        lista[i] = {"id": "se" + i.lower(), "nume": frumos(text(nume)),
                    "partid": next(v for k, v in SENAT if k in p[2]), "camera": "Senat",
                    "judet": "Diaspora" if "afara" in circ else judet(circ), "url": f"{SE}FisaSenator.aspx?ParlamentarID={i}"}
    return list(lista.values())


def comisie(s):
    """Numele comisiei, sau "" dacă apartenența s-a încheiat."""
    s = re.sub(r"\s*(Alte comisii|Comisii).*$", "", s)
    if re.search(r"(?i)p[aâ]n[aă] [iî]n|\(\w+\. \d{4} - \w+\. \d{4}\)|\(\w+\. - \w+\. \d{4}\)", s) and not re.search(r"(?i)[Pp]re[sș]edinte|[Ss]ecretar", s):
        return ""
    if re.match(r"[^-]*\((?:p[aâ]n[aă]|\w+\. (?:\d{4} )?- )", s, re.I):  # paranteza de după nume, nu cea de după funcție
        return ""
    return re.sub(r"\s*\((?:din|p[aâ]n[aă]|\w+\.).*|\s+-\s+(?:Secretar|Pre|Vicepre|Membru).*", "", s, flags=re.I).strip()


def cu_fisa(p):
    for _ in range(4):  # serverul răspunde uneori cu o pagină incompletă
        t = text(fara_cod(ia(p["url"])))
        if re.search(r"(?:Ini[tț]iative legislative \(|Propuneri legislative ini[tț]iate:)", t):
            break
    if p["camera"] == "Senat":
        m = re.search(r"Comisii permanente:(.*?)Comisii comune:", t)
        p["comisii"] = [x.strip() for x in re.findall(r"(Comisia .*?) (?:Membru|Pre[sș]edinte|Vicepre[sș]edinte|Secretar)\b", m[1] if m else "")]
        m = re.search(r"Ini[tț]iative legislative \((\d+)(?: din care (\d+))?", t)
    else:
        i = t.find("Formațiunea politică:")
        corp = t[max(0, i - 400):]
        m = re.search(r"Comisii permanente (.*?)(?:Comisii (?!permanente)|Alte comisii|Delega[tț]ii|Grupuri de prietenie|Activitatea parlamentar)", corp)
        p["comisii"] = [c for c in map(comisie, re.findall(r"Comisia .*?(?=Comisia |$)", m[1] if m else "")) if c]
        m = re.search(r"Propuneri legislative ini[tț]iate:\s*(\d+)(?:\s*, din care (\d+))?", t)
    p["initiative"], p["legi"] = (int(m[1]), int(m[2] or 0)) if m else (None, None)
    return p


def nominal(v):
    """{id parlamentar: P (pentru) / C (contra) / A (abținere) / N (prezent, nu a votat)}"""
    s, r = fara_cod(ia(v["url"])), {}
    for x in randuri(s):
        c = celule(x)
        if v["camera"] == "Senat":
            m = re.search(r"ParlamentarID=([\w-]+)", x)
            if m and len(c) >= 7:
                r["se" + m[1].lower()] = next((o for o, k in zip("PCAN", c[3:7]) if k), "N")
        else:
            m = re.search(r"structura2015\.mp\?idm=(\d+)", x)
            if m:
                r["cd" + m[1]] = {"DA": "P", "NU": "C", "AB": "A"}.get(c[-1], "N")
    n = collections.Counter(r.values())
    if (n["P"], n["C"], n["A"]) != (v["pentru"], v["contra"], v["abtineri"]):
        raise ValueError(f"{v['id']}: {dict(n)} nu dă totalul oficial {v['pentru']}/{v['contra']}/{v['abtineri']}")
    return r


def main():
    with open(VOTURI, encoding="utf-8") as f:
        voturi = json.load(f)["voturi"]
    vechi = {}
    if os.path.exists(FISIER):
        with open(FISIER, encoding="utf-8") as f:
            vechi = json.load(f)
    cunoscute = vechi.get("nominal", {})
    noi = [v for v in voturi if v["id"] not in cunoscute]
    def citeste(camera, lista):
        with ThreadPoolExecutor(5) as ex:  # câte 5 cereri deodată la fiecare site
            try:
                a = list(ex.map(cu_fisa, lista()))
                f = {v["id"]: ex.submit(nominal, v) for v in noi if (v["camera"] == "Senat") == (camera == "Senat")}
                return a, {k: x.result() for k, x in f.items()}, 0
            except OSError as e:  # site-ul nu răspunde: rămân datele lui de până acum
                ex.shutdown(cancel_futures=True)
                print(f"EROARE {camera}: {type(e).__name__}: {e}; păstrez datele vechi", file=sys.stderr)
                return [p for p in vechi.get("parlamentari", []) if p["camera"] == camera], {}, 1
    with ThreadPoolExecutor(2) as ex:
        (d, n1, l1), (s, n2, l2) = ex.map(citeste, ("Camera Deputaților", "Senat"), (deputati, senatori))
    activi, citite, lipsa = d + s, {**n1, **n2}, l1 + l2
    acum, vechi_la = D.datetime.now().astimezone().isoformat(timespec="minutes"), vechi.get("la", {})
    la = {c: vechi_la.get(c, vechi.get("actualizat", acum)) if l else acum for c, l in (("Camera Deputaților", l1), ("Senat", l2))}
    if lipsa == 2:
        return 1
    fara = [v["id"] for v in voturi if v["id"] not in citite and v["id"] not in cunoscute]
    if fara:
        print("EROARE: nu știm cine a votat la", ", ".join(fara), file=sys.stderr)
        return 1
    for v in voturi:
        if v["id"] not in citite:
            citite[v["id"]] = cunoscute[v["id"]]
    for c in ("Camera Deputaților", "Senat"):
        g = collections.Counter(p["partid"] for p in activi if p["camera"] == c)
        print(c, sum(g.values()), dict(g))
    print("Fără comisie:", sum(not p["comisii"] for p in activi), "| fără inițiative publicate:", sum(p["initiative"] is None for p in activi))
    ids = {p["id"] for p in activi}
    straini = {i for r in citite.values() for i in r} - ids
    print(f"Voturi nominale: {len(citite)}, toate cu totalul oficial; votanți care nu mai sunt în funcție: {len(straini)}")
    if not 300 <= sum(p["camera"] != "Senat" for p in activi) <= 331 or not 120 <= sum(p["camera"] == "Senat" for p in activi) <= 136:
        print("EROARE: număr neașteptat de parlamentari; păstrez fișierul vechi", file=sys.stderr)
        return 1
    with open(FISIER + ".tmp", "w", encoding="utf-8") as f:
        json.dump({"actualizat": min(la.values(), key=D.datetime.fromisoformat), "la": la,  # pe site apare data cea mai veche
                   "parlamentari": activi, "nominal": citite}, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(FISIER + ".tmp", FISIER)
    return 0


if __name__ == "__main__":
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    sys.exit(main())
