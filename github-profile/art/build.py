"""Draws every picture in the README except farm.svg. Edit the text below, then:
    pip install fonttools brotli && python art/build.py
Text becomes outlines, because GitHub does not load web fonts inside images."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ART = Path(__file__).parent
FONTS = {k: TTFont(ART / 'fonts' / f'{f}-normal.woff2') for k, f in
         {'pixel': 'jersey-15-latin-400', 'body': 'host-grotesk-latin-400', 'bold': 'host-grotesk-latin-600'}.items()}
AMBER, CREAM = '#ffba19', '#edece7'

PROJECTS = [  # file, icon, title, stack, lines
    ('stadiumpulse', 'stadium', 'StadiumPulse', 'Next.js, Gemini, Groq', ['One assistant for a World Cup stadium.', 'Still answers when the AI is down.']),
    ('dumpling', 'dumpling', 'Dumpling', 'Lives on Windows', ['A fluffy helper that listens, and uses', 'your mouse and keyboard when asked.']),
    ('clarus', 'policy', 'Clarus', 'React, TypeScript, ONNX', ['Ask your insurance policy a question,', 'and see the clause that answers it.']),
    ('hunch', 'lens', 'Hunch', 'JavaScript, ONNX', ['Checks what an AI wrote against the', 'document it came from.']),
    ('linnet', 'bird', 'Linnet', 'Python, PyTorch', ['A small GPT built by hand. It writes', 'children’s stories in your browser.']),
    ('foreshock', 'server', 'Foreshock', 'Python, PyTorch', ['Servers tremble before they fail.', 'This feels it first.']),
    ('shoal', 'fish', 'Shoal', 'FastAPI, LightGBM', ['Card fraud you can see. Payments are', 'fish, and fraud swims the other way.']),
    ('signalbox', 'train', 'Signalbox', 'Node.js, Claude API', ['AI agents drive little trains, and stop', 'when a person has to decide.']),
]
MILESTONES = [
    ('top2', 'trophy', 'Top 2% of about 42,000', 'GenAI Exchange Hackathon, solo'),
    ('intern', 'chest', 'Interned at InAmigos Foundation', 'Data analytics and web development'),
    ('icpc', 'sword', 'ICPC Huawei Challenge', 'Solo, on Codeforces'),
    ('svh', 'wheat', 'Smart VIT Hackathon', 'Crop evidence for insurance claims'),
]
TOOLS = [
    ('languages', 'Languages', ['Python', 'Java', 'C', 'C++', 'JavaScript', 'TypeScript', 'SQL']),
    ('ai', 'AI and ML', ['PyTorch', 'TensorFlow', 'LightGBM', 'LangGraph', 'LlamaIndex', 'Gemini', 'Groq', 'OpenAI']),
    ('web', 'Web', ['React', 'Next.js', 'Tailwind CSS', 'Framer Motion', 'HTML', 'CSS']),
    ('backend', 'Backend and tools', ['Node.js', 'Express', 'FastAPI', 'MySQL', 'Redis', 'Docker', 'Git', 'Vercel']),
]
SCREEN = ['> hi, i’m jay', '> i build AI web apps that', '  work when the model doesn’t', '> now building: dumpling', '> open to internships']

INK = {'k': '#2a2320', 'K': '#4a403a', 'w': '#f4efe4', 'W': '#cfc6b6', 'a': '#ffba19', 'A': '#d98e0b', 'o': '#e9793a', 'r': '#d9483b',
       'R': '#a5322b', 'g': '#7fb24a', 'G': '#557f33', 'b': '#5fa8d3', 'B': '#3b7199', 'n': '#8a6238', 'N': '#664626', 's': '#9a948c', 'S': '#6d6862', 'p': '#e8a08c'}
ICONS = {
    'stadium': '''
................
...a........a...
...k........k...
...k.ssssss.k...
..sskrbwarbsks..
.ssrbwarbwarbss.
.sbwggggggggwbs.
.srggwggggwggrs.
.saggwgwwgwggas.
.sbggwggggwggbs.
.srwggggggggwrs.
.SsbwarbwarbwsS.
.SSssssssssssSS.
.SkSSkSSSSkSSkS.
.SkSSkSSSSkSSkS.
................''',
    'dumpling': '''
................
.......aa.......
......aaaa......
....aaaaaaaa....
...aaaaaaaaaa...
..aaaaaaaaaaaa..
.aaakkaaaakkaaa.
aaaakwaaaakwaaaa
aaaakkaaaakkaaaa
aAappaakkaappaAa
.AaaaaaaaaaaaaA.
..aaaaaaaaaaaa..
..AaaaaaaaaaaA..
...AAaaaaaaAA...
....AA....AA....
................''',
    'policy': '''
................
...wwwwwwww.....
...wwwwwwwwW....
...wSSSSwwwWW...
...wwwwwwwwwww..
...wSSSSSSSSww..
...wwwwwwwwwww..
...waaaaaaaaww..
...waaaaaaawww..
...wwwwwwwwwww..
...wSSSSSSSSww..
...wSSSSSSwwww..
...wwwwwwwwwww..
...wSSSSSwrrww..
...wwwwwwwrrww..
...WWWWWWWWWWW..''',
    'lens': '''
................
....SSSSS.......
...SwbbbbS......
..SwbbbbbbS.....
..SbbbbbgbS.....
..SbbbbgbbS.....
..SbgbgbbbS.....
..SbbgbbbbS.....
...SbbbbbS......
....SSSSSnn.....
.........nnn....
..........nnn...
...........nnn..
............nnN.
.............NN.
................''',
    'bird': '''
................
......rrr.......
.....rrnnn......
....nnnnnnn.....
...Annknnnn.....
..AAnnnnnnnn....
....nWWnnnnnn...
....pppnNNNnnn..
....ppppNNNNnnn.
....WpppnNNNNnn.
.....WpppnnnNNNN
......WWWWn..NNN
.......k.k....N.
.......k.k......
GGGGGGGGGGGGGGGG
..NN...NN...NN..''',
    'server': '''
................
..SSSSSSSSSSSS..
..SkkkkkkkkkgS..
..SkkkkkkkkkkS..
..SSSSSSSSSSSS..
..SkkkkakkkkgS..
..SkkkkaakkkkS..
..SaaakaakaaaS..
..SkkaakkaakkS..
..SkkkakkkkkkS..
..SSSSSSSSSSSS..
..SkkkkkkkkkrS..
..SkkkkkkkkkkS..
..SSSSSSSSSSSS..
...kk......kk...
................''',
    'fish': '''
................
.........bb.....
..b.....bbbbb...
..bb...bbbbbkb..
..bbb.bbbbbbbbb.
..bb...bbbbbbb..
..b.....BBBBB...
................
................
.....rr.....r...
...rrrrr...rr...
..rkrrrrr.rrr...
.rrrrrrrrrrrr...
..rrrrrrr.rrr...
...RRRRR...rr...
............r...''',
    'train': '''
......w.w.......
.....w.w........
....ww..........
....kk...rrrrrr.
....kk...RRRRRR.
....kk...rbbbbr.
.kkkkkkkkrbbbbr.
.kaggggggrbbbbr.
.kaggggggrrrrrr.
.kaggggggrrrrrr.
.kGGGGGGGRRRRRR.
kkkkkkkkkkkkkkk.
..kSk.kSk.kSSk..
..kkk.kkk.kkkk..
sssssssssssssssS
.N..N..N..N..N..''',
    'trophy': '''
................
...aaaaaaaaaa...
.AAawaaaaaaaAAA.
.A.awaaaaaaA..A.
.A.awaaaaaaA..A.
.AAawaaaaaaAAA..
...aaaaaaaaA....
....aaaaaaA.....
.....aaaaA......
......aaA.......
......aaA.......
......aaA.......
.....aaaaA......
....NNNNNNN.....
....NNNNNNN.....
................''',
    'chest': '''
................
................
..NNNNNNNNNNNN..
.NnnnnnnnnnnnnN.
.NnnnnnnnnnnnnN.
.NnnnnnnnnnnnnN.
.NNNNNNssNNNNNN.
.NnnnnnssnnnnnN.
.NnnnnnSSnnnnnN.
.NnnnnnnnnnnnnN.
.NnnnnnnnnnnnnN.
.NnnnnnnnnnnnnN.
.NnnnnnnnnnnnnN.
.NNNNNNNNNNNNNN.
................
................''',
    'sword': '''
.............bbb
............bwbb
...........bwbB.
..........bwbB..
.........bwbB...
........bwbB....
.......bwbB.....
..BB..bwbB......
..BbBbwbB.......
...BbbbB........
...BBbB.........
..nNBbBB........
.nnN.BBB........
bnN.............
bb..............
................''',
    'wheat': '''
......a....a....
..a..aAa..aAa...
.aAa.aAa..aAa.a.
.aAa.aAa..aAaaAa
.aAa.aAa.aaAaaAa
.aAa..A.aAaA.aAa
..A..aA.aAaA..A.
..A...A.aAaAa.A.
..Aa..A..A.A..A.
...A..A..A.A.A..
...A..A..A.A.A..
....G.G..G.GG...
....G.G.GG.G....
.NNNNNNNNNNNNNN.
.NnNNnNNNnNNnNN.
................''',
}


def text(s, x, y, size, fill, font='body'):
    f = FONTS[font]
    glyphs, cmap, k = f.getGlyphSet(), f.getBestCmap(), size / f['head'].unitsPerEm
    pen = SVGPathPen(glyphs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for ch in s:
        g = glyphs[cmap[ord(ch)]]  # KeyError here means the font lacks that character
        g.draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
        x += g.width * k
    return f'<path fill="{fill}" d="{pen.getCommands()}"/>', x


def fit(s, x, y, size, fill, font='body'):
    path, end = text(s, x, y, size, fill, font)
    assert end <= 390, f'too long for its card: {s}'
    return path


def width(s, size, font='body'):
    return text(s, 0, 0, size, '', font)[1]


def rect(x, y, w, h, c, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"{extra}/>'


def icon(name, x, y, px):
    out = []
    for j, row in enumerate(ICONS[name].strip('\n').split('\n')):
        assert len(row) == 16, (name, j, len(row))
        i = 0
        while i < 16:
            n = 1
            while i + n < 16 and row[i + n] == row[i]:
                n += 1
            if row[i] != '.':
                out.append(rect(x + i * px, y + j * px, n * px, px, INK[row[i]]))
            i += n
    return ''.join(out)


def panel(w, h):
    """Dark block with cut corners and a bevel, readable on GitHub's light and dark pages."""
    return (rect(4, 0, w - 8, h, '#141110') + rect(0, 4, w, h - 8, '#141110') + rect(4, 4, w - 8, h - 8, '#26211e')
            + rect(4, 4, w - 8, 3, '#40372f') + rect(4, 4, 3, h - 8, '#40372f'))


def slot(x, y, s):
    return rect(x, y, s, s, '#46403a') + rect(x, y, s - 3, s - 3, '#100e0d') + rect(x + 3, y + 3, s - 6, s - 6, '#322c28')


def save(name, w, h, title, body, css=''):
    motion = f'<style>@media (prefers-reduced-motion:no-preference){{{css}}}</style>' if css else ''
    (ART / f'{name}.svg').write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}">'
        f'<title>{title}</title>{motion}<g shape-rendering="crispEdges">{body}</g></svg>\n', encoding='utf-8')


def smooth(s):
    return f'<g shape-rendering="geometricPrecision">{s}</g>'


def cards():
    bob = '.i{animation:b 3s steps(2,jump-none) infinite alternate}@keyframes b{to{transform:translateY(-3px)}}'
    for name, ic, title, stack, lines in PROJECTS:
        t = fit(title, 116, 41, 30, CREAM, 'pixel')
        t += ''.join(fit(l, 116, 64 + 19 * i, 14.5, '#d8d3ca') for i, l in enumerate(lines))
        t += fit(stack, 116, 110, 13, AMBER)
        save(name, 404, 128, f'{title}: {" ".join(lines)}', panel(404, 128) + slot(20, 24, 80) + f'<g class="i">{icon(ic, 28, 33, 4)}</g>' + smooth(t), bob)
    for name, ic, title, sub in MILESTONES:
        t = fit(title, 82, 35, 24, AMBER, 'pixel') + fit(sub, 82, 57, 14.5, '#d8d3ca')
        save(name, 404, 76, f'{title}. {sub}', panel(404, 76) + slot(16, 14, 48) + icon(ic, 24, 22, 2) + smooth(t))
    for name, title, items in TOOLS:
        body, x, y = '', 20, 50
        for it in items:
            w = round(width(it, 14)) + 20
            if x + w > 388:
                x, y = 20, y + 36
            body += rect(x, y, w, 28, '#46403a') + rect(x, y, w - 2, 26, '#100e0d') + rect(x + 2, y + 2, w - 4, 24, '#322c28')
            body += smooth(text(it, x + 10, y + 19, 14, CREAM)[0])
            x += w + 8
        assert y <= 86, f'{title}: too many tools for the card'
        save('tools-' + name, 404, 130, f'{title}: {", ".join(items)}', panel(404, 130) + smooth(text(title, 20, 37, 25, AMBER, 'pixel')[0]) + body)


def room():
    o = []
    P = 4  # one art pixel is 4 units
    def r(x, y, w, h, c, extra=''):
        o.append(rect(x * P, y * P, w * P, h * P, c, extra))
    # wall and floor
    r(0, 0, 212, 104, '#4b3a3a')
    for j in range(0, 84, 12):
        for i in range(-12 + (j // 12 % 2) * 12, 212, 24):
            r(i, j, 23, 11, '#503f3d')
    r(0, 80, 212, 3, '#35292a')
    r(0, 83, 212, 21, '#8a6238')
    for j in range(83, 104, 7):
        r(0, j, 212, 1, '#6f4d2b')
        for i in range((j * 5) % 31, 212, 37):
            r(i, j, 1, 7, '#6f4d2b')
    # window: sky, sun, clouds, field
    r(8, 12, 60, 48, '#5b3c22'); r(8, 12, 60, 1, '#7b5532')
    o.append('<clipPath id="w"><rect x="40" y="56" width="224" height="176"/></clipPath><g clip-path="url(#w)">')
    for j, c in enumerate(['#6f6a94', '#93799a', '#bd8794', '#e09a80', '#f3b06d', '#fbc56b', '#ffd98a']):
        r(10, 14 + j * 5, 56, 5, c)
    r(44, 31, 10, 10, '#ffe9ad'); r(45, 32, 8, 8, '#fff6d8')
    o.append('<g class="c">')
    for dx in (0, 72):
        r(14 + dx, 20, 14, 3, '#f7d9c4'); r(17 + dx, 18, 8, 2, '#fbe7d8')
        r(42 + dx, 25, 11, 2, '#f7d9c4'); r(45 + dx, 23, 5, 2, '#fbe7d8')
    o.append('</g>')
    for i, h in enumerate([9, 11, 13, 13, 11, 9, 7, 7, 9, 11, 10, 9, 8, 8]):
        r(10 + i * 4, 49 - h, 4, h + 9, '#7c8f55')
    for i, h in enumerate([5, 5, 4, 4, 3, 3, 3, 4, 4, 5, 6, 6, 7, 7]):
        r(10 + i * 4, 52 - h, 4, 1, '#8fbf4f'); r(10 + i * 4, 53 - h, 4, 1, '#6c9a3c'); r(10 + i * 4, 54 - h, 4, 12, '#7a5530')
        r(11 + i * 4, 55 - h + i % 3, 1, 1, '#92693e')
    r(17, 39, 2, 9, '#5d4125'); r(13, 32, 10, 7, '#5f8a38'); r(15, 30, 6, 2, '#76a644'); r(14, 33, 3, 2, '#76a644'); r(19, 35, 2, 2, '#4c7030')
    for i in range(34, 66, 2):
        o.append(f'<g class="h" style="animation-delay:{(i % 5) * -.5}s">'); r(i, 45, 1, 4, '#c98f24'); r(i, 43, 1, 3, '#ffc63d'); o.append('</g>')
    o.append('</g>')
    r(37, 14, 2, 44, '#5b3c22'); r(10, 35, 56, 2, '#5b3c22'); r(6, 60, 64, 3, '#7b5532'); r(6, 62, 64, 1, '#5b3c22')
    # evening light on the floor
    r(20, 87, 70, 5, '#ffcf6b', ' opacity=".16"'); r(28, 92, 70, 6, '#ffcf6b', ' opacity=".16"')
    # name sign
    r(88, 0, 1, 6, '#2c2220'); r(150, 0, 1, 6, '#2c2220')
    r(78, 6, 83, 19, '#5b3c22'); r(79, 7, 81, 17, '#a87642'); r(79, 12, 81, 1, '#96673a'); r(79, 18, 81, 1, '#96673a'); r(79, 7, 81, 1, '#c08c53')
    # desk
    r(80, 66, 80, 3, '#a87642'); r(80, 66, 80, 1, '#c08c53'); r(80, 69, 80, 2, '#6b4727')
    r(83, 71, 4, 21, '#7b5532'); r(153, 71, 4, 21, '#7b5532'); r(135, 71, 18, 13, '#8a6238'); r(136, 72, 16, 5, '#7b5532'); r(136, 78, 16, 5, '#7b5532'); r(143, 74, 2, 1, '#ffba19'); r(143, 80, 2, 1, '#ffba19')
    # monitor
    r(90, 28, 58, 32, '#1d1a1a'); r(90, 28, 58, 1, '#3a3433'); r(92, 30, 54, 27, '#14201b'); r(116, 60, 6, 4, '#2c2726'); r(110, 64, 26, 2, '#1d1a1a')
    for i, l in enumerate(SCREEN):
        o.append(f'<g class="l l{i}">' + smooth(text(l, 376, 137 + i * 18, 18, AMBER if 'now' in l else '#a8d672', 'pixel')[0]) + '</g>')
    # mug, keyboard
    r(94, 61, 5, 5, '#edece7'); r(99, 62, 1, 3, '#edece7'); r(94, 61, 5, 1, '#5d4125')
    o.append('<g class="s">'); r(95, 57, 1, 2, '#edece7', ' opacity=".5"'); r(97, 55, 1, 2, '#edece7', ' opacity=".5"'); o.append('</g>')
    # Dumpling, blinking
    o.append('<g class="d">' + icon('dumpling', 580, 207, 4) + '</g>')
    # Jay, from behind
    o.append('<g class="j">')
    r(117, 54, 12, 11, '#241c1a'); r(117, 54, 12, 2, '#352a26'); r(116, 58, 1, 4, '#b97f58'); r(129, 58, 1, 4, '#b97f58'); r(120, 65, 6, 2, '#b97f58')
    o.append('</g>')
    r(113, 67, 20, 16, '#e0a016'); r(116, 66, 14, 2, '#c4880d'); r(113, 67, 20, 1, '#ffba19'); r(113, 72, 2, 11, '#c4880d'); r(131, 72, 2, 11, '#c4880d')
    r(110, 78, 26, 5, '#322c2b'); r(110, 78, 26, 1, '#4a4240'); r(121, 83, 4, 9, '#232020'); r(113, 92, 20, 2, '#232020'); r(113, 94, 2, 2, '#4a4240'); r(131, 94, 2, 2, '#4a4240')
    # shelf: a book for each language, a trophy
    r(168, 42, 38, 2, '#a87642'); r(168, 44, 38, 1, '#6b4727')
    x = 170
    for w, h, c, d in [(3, 13, '#4b86b4', '#ffd35c'), (4, 11, '#c8553d', '#f4efe4'), (3, 12, '#7d8b99', '#f4efe4'), (3, 14, '#3f6f9b', '#f4efe4'), (4, 12, '#ffba19', '#2a2320'), (3, 13, '#5fa8d3', '#f4efe4')]:
        r(x, 42 - h, w, h, c); r(x, 42 - h + 2, w, 1, d); r(x, 39, w, 1, d); x += w
    o.append(icon('trophy', 772, 108, 4))
    # clock
    r(181, 8, 13, 13, '#2c2220'); r(182, 9, 11, 11, '#edece7'); r(187, 11, 1, 4, '#2c2220'); r(188, 14, 3, 1, '#c8553d')
    # plant
    r(66, 84, 10, 10, '#b5613c'); r(65, 83, 12, 3, '#cf7449'); r(70, 70, 2, 13, '#4c7030')
    for a, b, w in [(66, 74, 4), (64, 71, 4), (72, 72, 5), (75, 69, 3), (67, 67, 4), (71, 64, 4), (72, 78, 4), (66, 79, 4)]:
        r(a, b, w, 3, '#6c9a3c'); r(a, b, w, 1, '#8fbf4f')
    # skateboard leaning on the wall
    for i in range(42):
        cut = {0: 3, 1: 2, 2: 1, 39: 1, 40: 2, 41: 3}.get(i, 0)
        x = 178 + i // 7
        r(x + cut, 53 + i, 11 - 2 * cut, 1, '#c8553d'); r(x + 10 - cut, 53 + i, 1, 1, '#8f3a2a')
        d = abs(i - 21)
        if d < 4:
            r(x + 2 + d, 53 + i, 7 - 2 * d, 1, '#ffba19')
    for i in (8, 31):
        x = 178 + i // 7
        r(x - 2, 54 + i, 15, 2, '#9a948c'); r(x - 2, 53 + i, 3, 4, '#edece7'); r(x + 10, 53 + i, 3, 4, '#edece7'); r(x + 4, 53 + i, 3, 4, '#6d6862')
    # sign lettering
    w = width('Jay Prajapati', 60, 'pixel')
    o.append(smooth(text('Jay Prajapati', 478 - w / 2, 80, 60, '#2c1c10', 'pixel')[0]))
    css = ('.c{animation:c 60s linear infinite}@keyframes c{to{transform:translateX(-288px)}}'
           '.h{animation:h 2.4s steps(2,jump-none) infinite alternate}@keyframes h{to{transform:translateX(2px)}}'
           '.s{animation:s 3s steps(4) infinite}@keyframes s{to{transform:translateY(-12px);opacity:0}}'
           '.d{animation:d 2.6s steps(2,jump-none) infinite alternate}@keyframes d{to{transform:translateY(-4px)}}'
           '.j{animation:j 1.8s steps(2,jump-none) infinite alternate}@keyframes j{to{transform:translateY(4px)}}')
    for i in range(len(SCREEN)):  # each line types itself in turn, holds, then the loop restarts
        a = 2 + i * 9
        css += f'.l{i}{{animation:l{i} 18s infinite}}@keyframes l{i}{{0%,{a}%{{clip-path:inset(0 100% 0 0);animation-timing-function:steps(24)}}{a + 8}%,97%{{clip-path:inset(0 0 0 0)}}100%{{clip-path:inset(0 0 0 0)}}}}'
    body = '<clipPath id="f"><path d="M8 0H840V4H844V8H848V408H844V412H840V416H8V412H4V408H0V8H4V4H8Z"/></clipPath><g clip-path="url(#f)">' + ''.join(o) + '</g>'
    save('room', 848, 416, 'A pixel-art room at golden hour. Jay sits at a desk typing, a yellow Dumpling beside the screen, a wheat field outside the window and a skateboard by the wall.', body, css)


cards()
room()
