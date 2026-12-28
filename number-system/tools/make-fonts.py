#!/usr/bin/env python3
"""Make the small web fonts in fonts/. Only needed when a font or the letters used change.

  <python with fonttools + brotli> tools/make-fonts.py YatraOne.ttf Mukta-Regular.ttf Kalam-Bold.ttf

Needs hb-shape (brew install harfbuzz). Hindi letters are kept with every joined form that Hindi uses:
all words of the script, plus every pair in CLUSTERS with every vowel sign. The result is shaped again
and compared with the full font, so no join can be lost silently.
"""
import glob, itertools, os, re, subprocess, sys
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
yatra, mukta, kalam = sys.argv[1:4]
LATIN = 'U+20-7E,U+A0,U+A9,U+B0,U+B2,U+B3,U+B7,U+B9,U+BC-BE,U+D7,U+F7,U+3C0,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026,U+2070,U+2074-2079,U+207F,U+2212,U+221A,U+2248,U+2260,U+2264,U+2265,U+20B9'
CHALK = 'U+20-7E,U+B2,U+B7,U+BD,U+D7,U+F7,U+2026,U+2212,U+221A,U+2260,U+20B9'
C = list('कखगघचछजझञटठडढणतथदधनपफबभमयरलवशषसह') + ['क़', 'ख़', 'ग़', 'ज़', 'ड़', 'ढ़', 'फ़']
SIGNS = ['', 'ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ॉ', 'ो', 'ौ', '्']
MARKS = ['', 'ं', 'ँ']
CLUSTERS = '''क्क क्ख क्त क्न क्म क्य क्र क्ल क्व क्श क्ष क्स क्ट क्ड ख्त ख्य ख्व ग्ग ग्द ग्ध ग्न ग्म ग्य ग्र ग्ल ग्व घ्न घ्य घ्र ङ्क ङ्ग च्च च्छ च्य
ज्ज ज्ञ ज्य ज्व ज्र ञ्च ञ्ज ट्ट ट्ठ ट्य ट्र ठ्य ड्ड ड्ढ ड्य ड्र ढ्य ण्ट ण्ठ ण्ड ण्य ण्ण त्क त्त त्थ त्न त्प त्म त्य त्र त्व त्स थ्य थ्व द्ग द्घ द्द द्ध द्भ द्म द्य द्र द्व
ध्य ध्र ध्व ध्न न्त न्थ न्द न्ध न्न न्म न्य न्ह न्स न्ट न्ड न्ज न्च न्क न्ग न्र न्व प्त प्न प्प प्म प्य प्र प्ल प्स प्ट फ्र फ्ल फ्त फ्ट ब्ज ब्द ब्ध ब्ब ब्य ब्र ब्ल भ्य भ्र म्न म्प म्ब म्भ म्म म्य म्र म्ल म्ह
य्य र्र ल्क ल्ट ल्ड ल्द ल्प ल्फ ल्ब ल्म ल्य ल्ल ल्ह ल्ग ल्ज ल्स ल्व व्य व्र व्व श्क श्च श्न श्म श्य श्र श्ल श्व श्त ष्क ष्ट ष्ठ ष्ण ष्प ष्म ष्य स्क स्ख स्ट स्ठ स्त स्थ स्न स्प स्फ स्म स्य स्र स्ल स्व स्स स्ज स्द स्ब
ह्न ह्म ह्य ह्र ह्ल ह्व ह्ण क़्त ज़्य ज़्म ख़्त ख़्य फ़्त ज़्ब ड़्य
स्त्र ष्ट्र न्त्र न्द्र म्प्र क्ष्य क्ष्म त्त्व त्स्य न्ध्य न्त्य स्थ्य प्त्य ज्ज्व द्ध्य द्व्य र्त्य न्ट्र म्ब्र क्ट्र स्ट्र ल्ट्र न्स्ट न्ड्र म्प्य ण्ड्र क्स्प क्स्ट'''.split()
FEATURES = 'locl,nukt,akhn,rphf,rkrf,pref,blwf,half,pstf,vatu,cjct,pres,abvs,blws,psts,haln,calt,liga,ccmp,kern,mark,mkmk,abvm,blwm,dist'

text = ''.join(open(f, encoding='utf8').read() for f in
               glob.glob(here + '/../docs/number-system/**/*.md', recursive=True) + glob.glob(here + '/../docs/number-system/practice/*.json')
               + glob.glob(here + '/js/**/*.js', recursive=True))
words = set(re.findall('[\u0900-\u097f\u200c\u200d]+', text))
ONE = '[\u0915-\u0939\u0958-\u095f]\u093c?'
seen = set(m for w in words for m in re.findall(f'(?:{ONE}\\u094d)+{ONE}', w))
tests = sorted(words | {('र्' if r else '') + c + s + m for r in (0, 1) for c in {*C, *CLUSTERS, *seen} for s in SIGNS for m in MARKS}
               | {v + m for v in 'अआइईउऊऋएऐऑओऔ' for m in MARKS + ['ः']} | set('।॰') | {'दुः', 'छः'})

def shape(font, extra=()):
    r = subprocess.run(['hb-shape', *extra, '--script=deva', '--language=hi', font], input='\n'.join(tests), text=True, capture_output=True, check=True, env={**os.environ, 'LC_ALL': 'en_US.UTF-8'})
    return r.stdout + (r.stderr if extra else '')   # -V writes its steps to stderr

def subset(src, out, unicodes, more=()):
    subprocess.run([os.path.join(os.path.dirname(sys.executable), 'pyftsubset'), src, '--unicodes=' + unicodes, '--no-hinting', '--desubroutinize',
                    '--flavor=woff2', '--output-file=' + out, *more], check=True)
    print(f'{os.path.getsize(out):7d}  {os.path.relpath(out, here)}')

def hindi(src, out):
    used = set(re.findall(r'[\[|<]([A-Za-z0-9_.\-]+)[=:@+|]', shape(src)))
    trace = shape(src, ['-V'])
    used |= set(re.findall(r'[\[|<]([A-Za-z0-9_.\-]+)=', trace))
    chars = ','.join('U+%04X' % ord(ch) for ch in sorted(set(''.join(tests)) | set(' \u200c\u200d\u25cc')))
    tmp = out + '.txt'
    open(tmp, 'w').write('\n'.join(sorted(used)))
    subset(src, out, chars, ['--glyphs-file=' + tmp, '--no-layout-closure', '--glyph-names', '--layout-features=' + FEATURES])
    from fontTools.ttLib import TTFont
    ttf = TTFont(out); ttf.flavor = None; ttf.save(tmp)
    a, b = shape(src).split('\n'), shape(tmp).split('\n')
    bad = [t for t, x, y in zip(tests, a, b) if x != y]
    os.remove(tmp)
    print(f'         {len(tests)} Hindi forms shaped, {len(bad)} differ {bad[:12]}')
    subprocess.run([sys.executable, '-c', f"from fontTools.ttLib import TTFont as F; f=F({out!r}); f['post'].formatType=3.0; f.save({out!r})"], check=True)
    print(f'{os.path.getsize(out):7d}  after dropping glyph names')

def plain_z(src, out):
    # Yatra One draws a small z like a 3. On a maths page that misleads, so it gets a small capital Z.
    from fontTools.ttLib import TTFont
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    f = TTFont(src); pen = TTGlyphPen(None)
    for i, pt in enumerate([(85, 390), (30, 478), (445, 478), (500, 398), (214, 88), (466, 88), (520, 0), (100, 0), (46, 80), (335, 390)]):
        (pen.lineTo if i else pen.moveTo)(pt)
    pen.closePath(); f['glyf']['z'] = pen.glyph(); f['hmtx']['z'] = (545, 30)
    c = f.getBestCmap(); f['hmtx'][c[0xA0]] = f['hmtx'][c[0x20]]      # its no-break space had no width
    f.save(out); return out

F = here + '/fonts/'
yatra = plain_z(yatra, F + 'tmp.ttf')
subset(yatra, F + 'yatra-latin.woff2', LATIN, ['--layout-features=kern,liga,ccmp'])
subset(mukta, F + 'mukta-latin.woff2', LATIN, ['--layout-features=kern,liga,ccmp'])
subset(kalam, F + 'kalam-latin.woff2', CHALK, ['--layout-features=kern'])
hindi(yatra, F + 'yatra-deva.woff2')
hindi(mukta, F + 'mukta-deva.woff2')
os.remove(F + 'tmp.ttf')
