"""Modelul nostru, pe procesor: ce idee susține fiecare frază și articolul întreg. Are nevoie doar de ctranslate2, tokenizers și numpy."""
import math, os, numpy as np
REGULA = {'w': .3, 'prag_s': .65, 'prag_d': .55, 'amestec': .6, 'jos': .2}   # fixată înainte de examenul pe 360 de articole
CLASE = ('0', 'E-', 'E+', 'V-', 'V+', 'U-', 'U+'); SED = str.maketrans('ţşŢŞ', 'țșȚȘ')
lsm = lambda x: x - np.logaddexp.reduce(x, 1, keepdims=True)
class Model:
    def __init__(s, folder, fire=0):
        import ctranslate2; from tokenizers import Tokenizer
        s.e = ctranslate2.Encoder(folder, device='cpu', compute_type='int8', intra_threads=fire or os.cpu_count() or 4); s.c = dict(np.load(folder + '/cap.npz')); s.t = Tokenizer.from_file(folder + '/tokenizer.json'); s.t.enable_truncation(192, strategy='longest_first'); s.t.no_padding()
    def _citeste(s, A, B, lot):
        """media pe partea întâi, media pe tot și ideea, pentru fiecare pereche de texte"""
        E = s.t.encode_batch([(a.translate(SED), b.translate(SED)) for a, b in zip(A, B)]); r = sorted(range(len(E)), key=lambda i: len(E[i].ids)); f = np.zeros((len(E), 768), np.float32); g = np.zeros_like(f)
        for k in range(0, len(r), lot):
            j = r[k:k + lot]; h = np.array(s.e.forward_batch([E[i].ids for i in j], token_type_ids=[E[i].type_ids for i in j]).last_hidden_state, dtype=np.float32)
            for n, i in enumerate(j): v = h[n, :len(E[i].ids)]; u = np.array(E[i].type_ids) == 0; f[i] = v[u].mean(0); g[i] = v.mean(0)
        return f, g, np.maximum(lsm(g @ s.c['idW'].T + s.c['idb']), -7) / 4
    def fraze(s, m, ctx, voce, lot=16):
        """probabilitățile celor 7 răspunsuri pentru fiecare frază; voce: jurnalist, relatat sau citat"""
        f, g, p = s._citeste(m, ctx, lot); w = np.array([[v == u for u in ('jurnalist', 'relatat', 'citat')] for v in voce], np.float32); return np.exp(lsm(np.concatenate([f, g, p, w], 1) @ s.c['frW'].T + s.c['frb']))
    def articole(s, T, lot=8):
        f, g, p = s._citeste([t for t, _ in T], [b for _, b in T], lot); return np.exp(lsm(np.concatenate([f, g, p], 1) @ s.c['arW'].T + s.c['arb']))
def nota(art, fraze, r=REGULA):
    """S, D, C sau „?”, plus scorurile pentru stânga și dreapta. Aceeași formulă ca la examen."""
    st = sum(p[k] for p in fraze for k in (1, 3) if p[k] >= .35); dr = sum(p[k] for p in fraze for k in (2, 4) if p[k] >= .35); n = max(len(fraze), 10) ** .5
    s, d = [float((1 - r['w']) * art[1 + i] + r['w'] * (1 - math.exp(-1.2 * v / n))) for i, v in enumerate((st, dr))]; mare, mic = max(s, d), min(s, d)
    if mare < r['prag_s' if s > d else 'prag_d']: return '?' if mare >= r['jos'] else 'C', s, d
    return '?' if mic >= r['amestec'] * mare else 'S' if s > d else 'D', s, d
