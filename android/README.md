# Android版（Google Play用）

一番上のフォルダーの Web版（`index.html`・`battle.js`・`img`・`icons`）と `privacy.html` を、組み立てのときに そのまま取りこみます。ここに Web版の写しは置きません。

- 外との通信はしません（`INTERNET` の許可なし）。フォントも中に入れています。
- 記録は `https://appassets.androidplatform.net` に ひもづいて端末に残ります。公開後に `HOST` や `applicationId` を変えると、記録や更新が切れます。
- `app/src/main/assets-src/android-shim.js` が、記録の書き出し・戻るボタン・プライバシーポリシーを つなぎます。

## 組み立て

```
cd android
./gradlew :app:bundleRelease -PkeystoreProps=/リポジトリの外/upload-key.properties
```

できあがり: `app/build/outputs/bundle/release/app-release.aab`

出すたびに `gradle.properties` の `VERSION_CODE` を1ふやします。鍵とパスワードは このリポジトリに入れません（公開リポジトリです）。

Web版の文字が増えたら `python3 android/tools/fonts.py` で フォントを入れ直します。
