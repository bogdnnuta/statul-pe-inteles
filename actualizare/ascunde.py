"""Ascunde partidele, politicienii, locurile și anii: modelul judecă ideea, nu cine o spune. Aceleași reguli ca la antrenare."""
import re, os, json
D = os.path.dirname(os.path.abspath(__file__)) + '/'
_T = dict(zip('ăâîșțşţĂÂÎȘȚŞŢ', 'aaiststAAISTST')); fara = lambda s: ''.join(_T.get(c, c) for c in s)
# Partidele și taberele: modelul nu are voie să vadă despre cine e vorba, doar ce se spune
PART = r"P\.?S\.?D\.?|P\.?N\.?L\.?|U\.?S\.?R\.?(?:[- ]?PLUS)?|A\.?U\.?R\.?|U\.?D\.?M\.?R\.?|P\.?D\.?L\.?|PD-L|P\.?M\.?P\.?|S\.?O\.?S\.?(?: Rom[âa]nia)?|P\.?O\.?T\.?|ALDE|UNPR|PP-?DD|USL|PRM|PC|PLUS|REPER|SENS|PRO ?Rom[âa]nia|Forța Dreptei|Partidul\w*(?: (?:Social[- ]Democrat\w*|Național Liberal\w*|Oamenilor Tineri|Democrat[- ]Liberal\w*|Mișcarea Populară|Conservator\w*|Poporului|S\.?O\.?S\.? România|România Mare))|Uniun\w+ (?:Salvați România|Democrat\w+ Maghiar\w+(?: din România)?|Național\w+ pentru Progresul României|Social[- ]Liberal\w+)|Alianț\w+ (?:pentru Unirea Românilor|Liberalilor și Democraților)|Salvați România|Aur(?=ul\b)"
RP = re.compile(r'(?<!\w)(?:' + PART + r')(?!\w)(?:-(?:ul|ului|iști|istul|iștii|iste))?')
RC = re.compile(r'(?<!\w)(?:pesed\w+|social[- ]?democra[tț]\w*|liberali(?:i|lor)?|penel\w+|peneli[sș]t\w*|userist\w*|userișt\w*|aurist\w*|aurișt\w*|suveraniști\w*|suveranist\w*|pedeli\w+|uselist\w*|fesenist\w*)(?!\w)', re.I)
OM = "Băsescu Iohannis Ponta Dragnea Dăncilă Orban Cîțu Ciucă Ciolacu Bolojan Grindeanu Simion Georgescu Șoșoacă Gavrilă Nicușor Lasconi Drulă Fritz Tudose Cioloș Boc Antonescu Predoiu Gorghiu Abrudean Rogobete Manole Nazare Niculescu Moșteanu Miruță Buzoianu Kelemen Hunor Tăriceanu Oprea Iliescu Năstase Geoană Firea Vasilescu Stănescu Iordache Nicolicea Toader Kovesi Lazăr Barna Ghinea Năsui Turcan Voiculescu Vîlcov Teodorovici Olteanu Vlădescu Isărescu Udrea Blaga Macovei Peiu Târziu Veștea Mureșan Ciucu Piedone Vela Bode Budăi Câciu Rafila Burduja Tánczos Cseke Novák Arafat Streinu-Cercel Pîslaru Tomac Diaconescu Vadim Becali Ghiță Udroiu Thuma Neacșu Zamfir Lavric Tănasă Dungaciu".split()
def nume():
    """Numele de familie ale politicienilor: vorbitorii din stenograme plus lista de mai sus."""
    try: N = set(json.load(open(D + 'nume.json', encoding='utf-8')))
    except FileNotFoundError: N = set()
    return N | set(OM)
_N = None
SIR = re.compile(r'(?<!\w)[A-ZȘȚĂÎÂ][\w-]*\.?(?: [A-ZȘȚĂÎÂ][\w-]*\.?)*')
def _nume(m):
    """Într-un șir de cuvinte cu majusculă, tot ce ține de un nume de politician devine Y."""
    c = m[0].split(' '); este = []
    for w in c:
        f = fara(w.rstrip('.')); f0 = f.split('-')[-1]
        este.append(any(x in _N or (len(x) > 8 and re.sub(r'ului$', '', x) in _N) for x in (f, f0)))
    if not any(este): return m[0]
    a, b = este.index(True), len(c) - 1 - este[::-1].index(True); a = max(0, a - 2)
    if a == 0 and len(c) > 1 and c[0] in ('Domnul', 'Doamna', 'În', 'Pe', 'La', 'Cu', 'De', 'Și', 'Dar', 'Iar', 'Președintele', 'Premierul', 'Guvernul', 'Ministrul'): a = 1
    return ' '.join(c[:a] + ['Y'] + c[b + 1:])
# Județe, orașe, ani, date: ar trăda vorbitorul sau perioada, nu ideile lui
LOC = 'Alba Arad Argeș Bacău Bihor Bistrița Năsăud Botoșani Brașov Brăila Buzău Caraș Severin Călărași Cluj Constanța Covasna Dâmbovița Dolj Galați Giurgiu Gorj Harghita Hunedoara Ialomița Iași Ilfov Maramureș Mehedinți Mureș Neamț Olt Prahova Sălaj Satu Sibiu Suceava Teleorman Timiș Tulcea Vaslui Vâlcea Vrancea Craiova Timișoara Oradea Ploiești Pitești Napoca Deva Reșița Slatina Târgoviște Focșani Alexandria Slobozia Bârlad Roman Onești Mangalia Medgidia Turda Dej Zalău Miercurea Ciuc Gheorghe Petroșani Hațeg Jiului Jiu Moldovei Ardealului Olteniei Dobrogei Banatului'.split()
RL = re.compile(r'(?<!\w)(?:(?:[Jj]udețu\w+|[Mm]unicipiu\w+|[Oo]rașu\w+|[Cc]omuna|[Cc]omunei) )?(?:' + '|'.join(LOC) + r')(?:ului|ul|ei)?(?!\w)(?:[- ](?:' + '|'.join(LOC) + r'|Mare)(?!\w))*')
LUNI = 'ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie'
RAN = re.compile(r'(?i)(?<![\w.,])(?:\d{1,2} )?(?:(?:' + LUNI + r') )?(?:19|20)\d\d(?:\s?[-–/]\s?(?:20)?\d\d)?(?![\w%]|[.,]\d)|(?<!\w)\d{1,2} (?:' + LUNI + r')(?!\w)')
SEMN = re.compile(r'(?i)(?:deputat\w*|senator\w*|vicepreședinte|președinte|membru\w*|purtător\w* de cuvânt|circumscripți\w+ electoral\w+|colegiul)[^.!?;:]{0,60}?(?:partidul X|grupul X|nr\.? ?\d+|colegiul)(?:[^.!?;:]{0,25}?\bZ\b)?|colegiul (?:nr|uninominal)[^.!?;:]{0,20}')
SED = str.maketrans('ţşŢŞ', 'țșȚȘ')
def ascunde(t):
    t = _ascunde(t.translate(SED)); t = RL.sub('Z', t); t = RAN.sub('atunci', t); t = SEMN.sub('Y', t)
    t = re.sub(r'(?:partidul X[ ,și-]+)+partidul X', 'partidul X', t)
    return re.sub(r'(?:\b(Y|Z)[ ,.-]+)(?:\1[ ,.-]+)*\1\b', r'\1', t)
def _ascunde(t):
    global _N
    if _N is None: _N = {fara(x) for x in nume()} - {'Pana', 'Dan', 'Bine', 'Mare', 'Noi', 'Statul', 'Legea'}   # „Până” nu e un nume
    t = re.sub(r'(?:Nicu[sș]or(?:-| )(?:Daniel )?|(?<=[Pp]reședintele ))Dan(?!\w)|Eduard Novak|Gheorghe Piperea|Piperea|Patricia Mo[sș]', 'Y', t)
    t = RP.sub('partidul X', t); t = RC.sub('cei din partidul X', t); t = SIR.sub(_nume, t)
    t = re.sub(r'(?i)(?:grupu\w+ (?:nostru )?(?:parlamentar\w* )?(?:al |a )?)partidul X', 'grupul X', t)
    return re.sub(r'(?:Y[ ,]+)+Y\b', 'Y', t)
