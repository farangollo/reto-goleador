"""Genera src/data/clasico.json (top 100 goleadores de Real Madrid y Barcelona, todas las competiciones oficiales).

Fuente: BDFutbol (bdfutbol.com), listas de jugadores de cada club (campo `x` = goles oficiales).
Descarga previa (solo lectura):
  curl -A "Mozilla/5.0" https://www.bdfutbol.com/es/e/egols1.html -o bd_egols1.html   # Barcelona
  curl -A "Mozilla/5.0" https://www.bdfutbol.com/es/e/egols2.html -o bd_egols2.html   # Real Madrid
Uso: python3 -I scripts/build-clasico.py <carpeta-con-los-html>
Los datos de la web se tratan solo como datos (ast.literal_eval), nunca se ejecutan.
"""
import ast, json, re, sys, unicodedata

FLAGS = {
    'spain': '🇪🇸', 'españa': '🇪🇸', 'brazil': '🇧🇷', 'brasil': '🇧🇷', 'netherlands': '🇳🇱', 'países bajos': '🇳🇱',
    'argentina': '🇦🇷', 'france': '🇫🇷', 'francia': '🇫🇷', 'hungary': '🇭🇺', 'hungría': '🇭🇺', 'uruguay': '🇺🇾',
    'paraguay': '🇵🇾', 'denmark': '🇩🇰', 'united kingdom': '🇬🇧', 'reino unido': '🇬🇧', 'cameroon': '🇨🇲',
    'poland': '🇵🇱', 'bulgaria': '🇧🇬', 'germany': '🇩🇪', 'alemania': '🇩🇪', 'chile': '🇨🇱', 'portugal': '🇵🇹',
    'austria': '🇦🇹', 'philippines': '🇵🇭', 'switzerland': '🇨🇭', 'guinea bissau': '🇬🇼', 'croacia': '🇭🇷',
    'méxico': '🇲🇽', 'cuba': '🇨🇺', 'colombia': '🇨🇴', 'montenegro': '🇲🇪', 'turquía': '🇹🇷',
}
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip('-')
fold = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()


# Nombres con los que se conoce a cada jugador (la fuente trae el nombre civil).
BY_FULL = {
    'Luis Alberto Suárez Díaz': 'Luis Suárez', 'Luis Suárez Miramontes': 'Luis Suárez Miramontes',
    'Neymar da Silva Santos Júnior': 'Neymar', 'Evaristo de Macedo Filho': 'Evaristo',
    'Enrique de Castro González': 'Quini', 'Roberto Fernández Bonillo': 'Robert',
    'Ronaldo Luís Nazário de Lima': 'Ronaldo Nazário', 'Johann Krankl': 'Hans Krankl',
    'Johannes Jacobus Neeskens': 'Johan Neeskens', 'Francesc Fàbregas Soler': 'Cesc Fàbregas',
    'Tomás Hernández Burillo': 'Moreno', 'Masour Ousmane Dembélé': 'Ousmane Dembélé',
    'Romário de Souza Faria': 'Romário', 'Steven Archibald': 'Steve Archibald',
    'Mariano Gonzalvo Falcón': 'Gonzalvo III', 'Miguel Bernardo Bianquetti': 'Migueli',
    'Francisco Gento López': 'Paco Gento', 'José Martínez Sánchez': 'Pirri', 'Amancio Amaro Varela': 'Amancio',
    'José Miguel González Martín del Campo': 'Míchel', 'Vinícius José Paixão de Oliveira Júnior': 'Vinícius Júnior',
    'Manuel Joaquín Fernández Fernández': 'Pahiño', 'Juan Gómez González': 'Juanito',
    'Rodrygo Silva de Goes': 'Rodrygo', 'Marcelo Vieira da Silva Júnior': 'Marcelo',
    'Ulrich Stielike': 'Uli Stielike', 'Raymond Kopaszewski': 'Raymond Kopa',
    'Ángel Fabián Di María Hernández': 'Ángel Di María', 'Vicente del Bosque González': 'Vicente del Bosque',
    'Robson de Souza Santos': 'Robinho', 'Prudencio Sánchez Hernández': 'Pruden', 'José Iglesias Fernández': 'Joseíto',
    'Alfonso Pérez Muñoz': 'Alfonso Pérez', 'Roque Germán Olsen Fontana': 'Roque Olsen',
    'Luis del Sol Cascajares': 'Luis del Sol', 'Francisco García Hernández': 'Paco García Hernández',
    'Marcos Alonso Peña': 'Marcos Alonso Peña',
}
BY_SHORT = {'Di Stéfano': 'Alfredo Di Stéfano', 'Puskás': 'Ferenc Puskás', 'Van Nistelrooy': 'Ruud van Nistelrooy',
            'Cruyff': 'Johan Cruyff', 'Kubala': 'László Kubala', 'Hierro': 'Fernando Hierro'}


def display(d):
    if d['n'] in BY_FULL: return BY_FULL[d['n']]
    if d['m'].strip() in BY_SHORT: return BY_SHORT[d['m'].strip()]
    m, n = d['m'].strip(), d['n'].split()
    if ' ' in m:
        return m
    if fold(m) == fold(n[0]) and len(n) > 1:          # solo nombre de pila: añade primer apellido
        return f'{n[0]} {n[1]}'
    if fold(m) in [fold(t) for t in n]:                 # apellido: nombre de pila + apellido
        return f'{n[0]} {m}'
    return m                                            # apodo (Rivaldo, Santillana…)


def load(path):
    h = open(path, encoding='utf-8', errors='ignore').read()
    body = re.search(r'var LJ=\[(.*?)\n\]', h, re.S).group(1)
    return [ast.literal_eval(x) for x in re.findall(r'\{[^{}]*\}', body)]


out = {}
for club, f in [('barca', 'bd_egols1.html'), ('madrid', 'bd_egols2.html')]:
    rows = sorted(load(f'{sys.argv[1]}/{f}'), key=lambda d: (-d['x'], d['j']))[:100]
    out[club] = [{
        'id': f'{club}-{slug(display(d))}', 'name': display(d), 'goals': d['x'], 'club': club,
        'flag': FLAGS.get(d['pa'].lower()), 'years': f"{d.get('t1')}–{d.get('t2')}", 'rank': i + 1,
    } for i, d in enumerate(rows)]
    seen = {}
    for p in out[club]:                                  # nombres repetidos: id único con el puesto
        if p['id'] in seen:
            p['id'] += f"-{p['rank']}"
        seen[p['id']] = True
    assert len({p['id'] for p in out[club]}) == 100, club
json.dump(out, open('src/data/clasico.json', 'w'), ensure_ascii=False, indent=1)
print({k: (len(v), v[0]['name'], v[0]['goals'], v[-1]['goals']) for k, v in out.items()})
