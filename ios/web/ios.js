/* iPhone・iPad版だけに入れる部分。Web版(index.html)は変えない。 */
(()=>{
 const native=m=>{try{return window.webkit.messageHandlers.native.postMessage(m)}catch(e){return Promise.reject(e)}};
 const KEY='sansu-drill-v1';

 /* 記録の控え: 画面側の記録が無い・古いときは、控えから戻す */
 try{const saved=window.__savedRecord;if(saved){const upd=t=>{try{return JSON.parse(t).upd||0}catch(e){return -1}};
  if(upd(saved)>upd(localStorage.getItem(KEY)||''))localStorage.setItem(KEY,saved)}}catch(e){}
 delete window.__savedRecord;
 const set=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(k===KEY)native({type:'save',text:String(v)}).catch(()=>{});return set.apply(this,arguments)};

 /* 書き出し（ファイル1つ）と、報告（文章だけ）: iOSの共有画面を開く */
 navigator.canShare=d=>!!(d&&(d.files&&d.files.length?d.files.length===1:d.text));
 navigator.share=async d=>{const f=d.files&&d.files[0];const ok=await native(f?{type:'share',name:f.name,text:await f.text()}:{type:'shareText',text:String(d.text||'')});
  if(!ok)throw new DOMException('cancelled','AbortError')};

 const POLICY=`<div class="set" id="iosPolicy"><h2>プライバシーポリシー</h2>
 <p class="note">このアプリは、氏名、メールアドレス、位置情報、端末の識別番号などの情報を集めません。広告、アクセス解析、アプリ内の課金はありません。</p>
 <p class="note">学習の記録と設定は、この端末の中だけに保存します。開発者にも、ほかの会社にも送りません。アプリは外部と通信しません。</p>
 <p class="note">端末のバックアップ（iCloudなど）を使っている場合は、記録もその中に入ります。「書き出す」で保存したファイルと、「報告を送る」で作った文章は、使う方が選んだ保存先や相手にだけ渡ります。</p>
 <p class="note">記録は、上の「記録をすべて消す」か、アプリの削除で消せます。</p></div>`;
 const onReady=()=>{const app=document.getElementById('app');let last='';
  new MutationObserver(()=>{
   if(document.getElementById('sReset')&&!document.getElementById('iosPolicy'))app.insertAdjacentHTML('beforeend',POLICY);
   /* 丸つけが出たときに、軽くふるえて知らせる(iPhoneだけ) */
   const mk=app.querySelector('svg.mk'),now=mk?app.querySelectorAll('svg.mk').length+'':'';
   if(now&&!last)native({type:'haptic',good:!app.querySelector('svg.mk path')}).catch(()=>{});last=now;
  }).observe(app,{childList:true,subtree:true})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReady);else onReady();
})();
