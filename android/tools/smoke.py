"""仮のAndroidで アプリを動かし、起動・保護者ページ・記録の保存・書き出し画面・戻る操作を 確かめる。"""
import os, re, subprocess, sys, time
import xml.etree.ElementTree as ET
ADB = os.environ['ANDROID_HOME'] + '/platform-tools/adb'
PKG = 'com.nzlab.elementia'
APK = 'android/app/build/outputs/apk/debug/app-debug.apk'
os.makedirs('shots', exist_ok=True)

def sh(*a): return subprocess.run([ADB, 'shell', *a], capture_output=True, text=True, timeout=90).stdout
def shot(n): open(f'shots/{n}.png', 'wb').write(subprocess.run([ADB, 'exec-out', 'screencap', '-p'], capture_output=True).stdout)
def nodes():
    sh('uiautomator', 'dump', '/sdcard/u.xml'); x = sh('cat', '/sdcard/u.xml')
    try: return [n.attrib for n in ET.fromstring(x[x.index('<?xml'):]).iter('node')]
    except (ValueError, ET.ParseError): return []
def label(n): return (n.get('text') or '') + (n.get('content-desc') or '')
def box(n): return [int(v) for v in re.findall(r'\d+', n['bounds'])]
def wait(test, what, sec=60):
    end = time.time() + sec
    while time.time() < end:
        for n in nodes():
            if test(n): return n
        time.sleep(1)
    shot('fail'); print(sh('logcat', '-d', '-b', 'crash')[-3000:]); print([label(n) for n in nodes()][:60]); sys.exit('NG: ' + what)
def has(t): return lambda n: t in label(n)
def at_home(n): return label(n).strip() == '考え方'  # 単元ごとの ボタン。ホームにだけ ある
W, H = map(int, re.findall(r'(\d+)x(\d+)', sh('wm', 'size'))[-1])
def seek(test, what):
    """見える所まで 下へ送って 見つける"""
    last = None
    for _ in range(60):
        for n in nodes():
            if test(n):
                a, b, c, d = box(n)
                if last != (last := n['bounds']) and b < H: break  # 画面が 止まるまで 待つ
                if H * .14 < (b + d) / 2 < H * .95 and d > b: return n
        else: sh('input', 'swipe', str(W // 2), str(H * 78 // 100), str(W // 2), str(H * 28 // 100), '400')
        time.sleep(1)
    shot('fail'); print([label(n) for n in nodes()][:80]); sys.exit('NG: ' + what)
def tap(n, ms=0):
    a, b, c, d = box(n); x, y = str((a + c) // 2), str((b + d) // 2)
    sh('input', *(('swipe', x, y, x, y, str(ms)) if ms else ('tap', x, y))); time.sleep(1.5)
def top(): return sh('dumpsys', 'activity', 'activities')
def front(): return re.search(r'topResumedActivity=.*? (\S+/\S+)', top()).group(1)
def start(): sh('am', 'start', '-W', '-n', PKG + '/.MainActivity'); wait(at_home, 'ホームが出ない')
def ok(m): print('OK:', m, flush=True)
def parent():
    tap(seek(lambda n: has('おうちの')(n) and n.get('clickable') == 'true', 'おうちのかたへ が ない'))
    tap(wait(has('長押しで開く'), '長押しの画面'), 2600); wait(has('学習の記録'), '保護者ページ')
switch = lambda: seek(lambda n: n.get('class') == 'android.widget.CheckBox' and 'すべての' in label(n), 'すべてのステージの チェック')

subprocess.run([ADB, 'install', '-r', APK], check=True)
start(); LOCKED = nodes(); shot('1_home'); ok('起動してホームが出る')
parent(); shot('2_parent'); ok('保護者ページが開く')
assert any(has('ひらくよ')(n) for n in LOCKED), 'はじめは 先のステージが 閉じているはず'
tap(switch()); shot('2b_switch')  # 入ったかどうかは、開き直した ホームで 確かめる
tap(seek(lambda n: label(n).strip() == '書き出す', '書き出すボタン')); time.sleep(3); shot('3_export')
assert PKG not in front(), front(); ok('書き出すと 保存先を選ぶ画面が出る')
for _ in range(3):
    if PKG in front(): break
    sh('input', 'keyevent', 'BACK'); time.sleep(2)
assert PKG in front(); ok('書き出しを やめると アプリにもどる')
tap(seek(lambda n: label(n).strip() == '読む', 'ポリシーのボタン')); wait(has('集める情報'), 'ポリシー'); shot('4_policy')
sh('input', 'keyevent', 'BACK'); wait(at_home, 'ポリシーから もどれない'); ok('ポリシーを読んで もどれる')
time.sleep(2); sh('am', 'force-stop', PKG); start(); time.sleep(2)
assert not any(has('ひらくよ')(n) for n in nodes()), '設定が 残っていない'; ok('アプリを閉じても 設定が残る'); parent()
sh('input', 'keyevent', 'BACK'); wait(at_home, '戻るで ホームへ'); assert PKG in front()
sh('settings', 'put', 'system', 'accelerometer_rotation', '0'); sh('settings', 'put', 'system', 'user_rotation', '1'); time.sleep(4)
wait(at_home, '横向き'); shot('5_landscape'); sh('settings', 'put', 'system', 'user_rotation', '0'); time.sleep(3)
sh('input', 'keyevent', 'BACK'); time.sleep(2); assert PKG not in front(), front(); ok('戻るで ホーム、もう一度で アプリの外へ')
crash = sh('logcat', '-d', '-b', 'crash'); assert PKG not in crash, crash; ok('落ちた記録なし')
