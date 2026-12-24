"""Trimite pastila săptămânii celor abonați. Se poate relua: cine a primit-o săptămâna asta nu o mai primește.
Rulare: python pastila.py cont-config.js [--arata]"""
import html, json, os, re, smtplib, sys, time, urllib.request
from datetime import date
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid
SITE = 'https://bogdnnuta.github.io/statul-pe-inteles/'
cfg = open(sys.argv[1], encoding='utf-8').read(); C = lambda k: re.search(rf"\b{k}:'([^']*)'", cfg)[1]
an, sapt, _ = date.today().isocalendar(); cheie = f'{an}-{sapt:02d}'
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pastile.json'), encoding='utf-8'))
P = L[(date.today().toordinal() - date.today().weekday()) // 7 * 23 % len(L)]; e = html.escape
def corp(jeton):
    dez = f'{SITE}?dez={jeton}#dezabonare'; leg = f"{SITE}#{P['h']}"; x, rest = '', P['x']
    for c, _ in P['n']:
        i = rest.index(c); x += e(rest[:i]) + f'<b style="background:#d5efeb;color:#0c1a2b">{e(c)}</b>'; rest = rest[i + len(c):]
    x += e(rest); note = ''.join(f'<p style="margin:0 0 12px;padding-left:12px;border-left:3px solid #0f766e"><b>{e(c)}</b><br>{e(t)}</p>' for c, t in P['n'])
    h = f'''<!doctype html><html lang="ro"><meta charset="utf-8"><body style="margin:0;background:#eef3f5;color:#0c1a2b;font:16px/1.5 Arial,sans-serif"><div style="max-width:560px;margin:0 auto;padding:24px 16px"><p style="margin:0 0 12px;font-weight:bold">Statul pe Înțeles</p><div style="background:#fff;border-radius:12px;padding:24px"><p style="margin:0;color:#0f766e">Pastila săptămânii</p><h1 style="font:bold 24px/1.3 Georgia,serif;margin:4px 0">{e(P['t'])}</h1><p style="margin:0 0 16px;color:#51606f;font-size:14px">{e(P['s'])}</p><p style="font:18px/1.6 Georgia,serif;margin:0 0 20px">{x}</p>{note}<p style="margin:20px 0 0"><a href="{leg}" style="color:#0f766e">Citește tot articolul</a></p></div><p style="margin:16px 0 0;padding:16px 24px;background:#fff;border-radius:12px"><b>Quizul săptămânii</b><br>5 întrebări din știri și din Constituție. <a href="{SITE}#quiz" style="color:#0f766e">Răspunde la quiz</a></p><p style="font-size:13px;color:#51606f;margin:16px 0">Explicațiile sunt scrise de AI și nu au fost verificate de un jurist. Primești emailul pentru că te-ai abonat pe site.<br><a href="{e(dez)}" style="color:#51606f">Dezabonează-mă</a></p></div></body></html>'''
    t = f"Pastila săptămânii: {P['t']}\n{P['s']}\n\n{P['x']}\n\n" + ''.join(f'- {c}: {d}\n' for c, d in P['n']) + f"\nTot articolul: {leg}\n\nQuizul săptămânii, 5 întrebări: {SITE}#quiz\n\nExplicațiile sunt scrise de AI și nu au fost verificate de un jurist. Primești emailul pentru că te-ai abonat pe site.\nDezabonare: {dez}\n"
    return t, h, dez
def rpc(n, **o):
    q = urllib.request.Request(f"{C('url')}/rest/v1/rpc/{n}", json.dumps(o).encode(), {'apikey': C('cheie'), 'Content-Type': 'application/json'})
    b = urllib.request.urlopen(q, timeout=20).read(); return json.loads(b) if b else None
def mesaj(om, de_la):
    t, h, dez = corp(om['jeton']); m = EmailMessage(); m['From'] = formataddr(('Statul pe Înțeles', de_la)); m['To'] = om['email']; m['Subject'] = f"Pastila săptămânii: {P['t']}"
    m['Date'] = formatdate(); m['Message-ID'] = make_msgid(domain='statul-pe-inteles.local'); m['List-Unsubscribe'] = f'<{dez}>'; m.set_content(t); m.add_alternative(h, subtype='html'); return m
def main():
    if '--arata' in sys.argv: open('email.html', 'w', encoding='utf-8').write(corp('00000000-0000-0000-0000-000000000000')[1]); return
    K, u, p = (os.environ.get(x, '').strip() for x in ('ROBOT', 'SMTP_USER', 'SMTP_PASS')); p = p.replace(' ', '')
    if 'anunturi:true' not in cfg or not (K and u and p): print('Emailul săptămânal nu e pornit încă.'); return
    oameni = rpc('robot_email', k=K, sapt=cheie); print(len(oameni), 'de trimis'); bune = 0
    with smtplib.SMTP(os.environ.get('SMTP_HOST', 'smtp.gmail.com'), int(os.environ.get('SMTP_PORT', 587)), timeout=30) as s:
        if 'SMTP_HOST' not in os.environ: s.starttls(); s.login(u, p); print('Căsuța Gmail răspunde.')  # SMTP_HOST: doar la probe
        for om in oameni:
            try: s.send_message(mesaj(om, u))
            except smtplib.SMTPRecipientsRefused: pass  # adresa nu există: nu mai încercăm săptămâna asta
            rpc('robot_trimis', k=K, j=om['jeton'], sapt=cheie); bune += 1; time.sleep(float(os.environ.get('PAUZA', 1)))
    print(bune, 'trimise')
main()
