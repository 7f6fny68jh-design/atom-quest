"""Web版と同じ Google Fontsの うち、アプリに出る文字の分だけを assets-src/fonts に入れる。文字が増えたら やり直す。"""
import concurrent.futures as cf, glob, hashlib, os, re, urllib.request
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'android/app/src/main/assets-src/fonts')
read = lambda f: open(os.path.join(ROOT, f), encoding='utf8').read()
chars = {ord(c) for f in ('index.html', 'battle.js', 'privacy.html') for c in read(f)}
url = re.search(r'https://fonts\.googleapis\.com/css2[^"]+', read('index.html')).group(0).replace('&amp;', '&')
UA = {'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Safari/537.36'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA)).read()
def used(block):
    for p in re.search(r'unicode-range: (.*?);', block).group(1).split(','):
        a, _, z = p.strip()[2:].partition('-')
        if any(int(a, 16) <= c <= int(z or a, 16) for c in chars): return True
css, jobs = [], {}
for b in re.findall(r'@font-face \{.*?\}', get(url).decode(), re.S):
    if used(b):
        u = re.search(r'url\((.*?)\)', b).group(1)
        jobs[u] = hashlib.md5(u.encode()).hexdigest()[:12] + '.woff2'
        css.append(b.replace(u, jobs[u]))
def save(j):
    d = get(j[0]); assert d[:4] == b'wOF2'
    open(os.path.join(OUT, j[1]), 'wb').write(d); return len(d)
with cf.ThreadPoolExecutor(12) as e: size = sum(e.map(save, jobs.items()))
for f in glob.glob(OUT + '/*.woff2'):
    if os.path.basename(f) not in jobs.values(): os.remove(f)
open(os.path.join(OUT, 'fonts.css'), 'w').write('\n'.join(css) + '\n')
print(len(jobs), 'ファイル', round(size / 1e6, 1), 'MB')
