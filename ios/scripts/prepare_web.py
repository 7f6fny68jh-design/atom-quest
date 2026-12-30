#!/usr/bin/env python3
"""Web版のファイルから、アプリに入れる ios/build/www を作る。元のファイルは変えない。
使い方: python3 ios/scripts/prepare_web.py   (要: pip install fonttools brotli)"""
import re, shutil, sys, urllib.request
from pathlib import Path
from fontTools import subset

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'ios/build/www'
CACHE = ROOT / 'ios/build/fonts'
GF = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
FONTS = [  # family, weight, path (どれも SIL Open Font License 1.1)
    ('Dela Gothic One', 400, 'delagothicone/DelaGothicOne-Regular.ttf'),
    ('Zen Kaku Gothic New', 500, 'zenkakugothicnew/ZenKakuGothicNew-Medium.ttf'),
    ('Zen Kaku Gothic New', 700, 'zenkakugothicnew/ZenKakuGothicNew-Bold.ttf'),
    ('Zen Kaku Gothic New', 900, 'zenkakugothicnew/ZenKakuGothicNew-Black.ttf'),
    ('Shippori Mincho B1', 800, 'shipporiminchob1/ShipporiMinchoB1-ExtraBold.ttf'),
]

def get(path):
    f = CACHE / path.replace('/', '_')
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(urllib.request.urlopen(GF + path, timeout=60).read())
    return f

def must(pattern, repl, text, what, flags=0):
    new, n = re.subn(pattern, lambda _: repl, text, flags=flags)
    if not n:
        sys.exit(f'index.html に「{what}」が見つかりません。Web版の書き方が変わったので、このスクリプトを直してください。')
    return new

shutil.rmtree(OUT, ignore_errors=True)
(OUT / 'fonts').mkdir(parents=True)
for d in ('img', 'icons'):
    shutil.copytree(ROOT / d, OUT / d)
for f in ('battle.js',):
    shutil.copy(ROOT / f, OUT / f)
for f in ('ios.js', 'ios.css'):
    shutil.copy(ROOT / 'ios/web' / f, OUT / f)

html = (ROOT / 'index.html').read_text(encoding='utf-8')
html = must(r'<link rel="preconnect" href="https://fonts[^>]*>\s*', '', html, 'フォントの読み込み(preconnect)')
html = must(r'<link href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="fonts/fonts.css">', html, 'フォントの読み込み')
html = must(r'<link rel="manifest"[^>]*>\s*', '', html, 'manifest')
html = must(r'<meta name="claude:search"[^>]*>\s*', '', html, 'claude:search')
html = must(r"<script>if\('serviceWorker'.*?</script>\s*", '', html, 'serviceWorkerの登録', re.S)
html = must(r'この端末のブラウザ', 'この端末のアプリの中', html, '保存先の説明')
html = must(r'このタブレットの中に保存', 'この端末の中に保存', html, '記録の説明')
html = must(r'</head>', '<link rel="stylesheet" href="ios.css">\n<script src="ios.js"></script>\n</head>', html, '</head>')
left = set(re.findall(r'https?://[^\s"\'`)<]+', html + (OUT / 'battle.js').read_text(encoding='utf-8')))
left -= {u for u in left if u.startswith('http://www.w3.org/')}
if left:
    sys.exit(f'外部のURLが残っています: {sorted(left)}')
(OUT / 'index.html').write_text(html, encoding='utf-8')

# 使っている文字だけのフォントにする。よく使う記号と英数字・かなは、いつも入れる
chars = set(html) | set((OUT / 'battle.js').read_text(encoding='utf-8')) | set((OUT / 'ios.js').read_text(encoding='utf-8'))
chars |= {chr(c) for r in ((0x20, 0x7f), (0x3000, 0x3100), (0xff00, 0xfff0)) for c in range(*r)}
css = []
for fam, wt, path in FONTS:
    opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']; opt.name_IDs = ['*']; opt.name_languages = ['*']
    font = subset.load_font(str(get(path)), opt)
    s = subset.Subsetter(opt); s.populate(unicodes=[ord(c) for c in chars]); s.subset(font)
    name = Path(path).stem + '.woff2'
    subset.save_font(font, str(OUT / 'fonts' / name), opt)
    css.append(f'@font-face{{font-family:"{fam}";font-weight:{wt};font-display:block;src:url({name}) format("woff2")}}')
    lic = path.split('/')[0]
    shutil.copy(get(f'{lic}/OFL.txt'), OUT / 'fonts' / f'{lic}-OFL.txt')
(OUT / 'fonts/fonts.css').write_text('\n'.join(css), encoding='utf-8')
size = sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())
print(f'できました: {OUT} ({size/1e6:.1f} MB)')
