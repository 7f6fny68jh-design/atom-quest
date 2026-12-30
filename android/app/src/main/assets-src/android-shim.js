/* Android版だけで読みこむ つなぎ。Web版の コードは そのまま使う。 */
(()=>{
const A=window.ElementiaAndroid;if(!A)return;
history.scrollRestoration='manual'; /* ポリシーから もどった ホームを、途中からでなく 上から 見せる */
/* 記録の書き出し: WebViewには 共有が ないので、Androidの「保存先を選ぶ」画面に つなぐ */
let wait=null;
window.__saved=r=>{const w=wait;wait=null;if(!w)return;
 if(r==='ok')w.res();else if(r==='cancel')w.rej(new DOMException('cancel','AbortError'));else w.rej(new Error('save failed'))};
navigator.canShare=d=>!!(d&&d.files&&d.files.length===1);
navigator.share=async d=>{const f=d.files[0],t=await f.text();
 try{await new Promise((res,rej)=>{wait={res,rej};A.save(f.name,t)})}
 catch(e){if(e.name!=='AbortError')alert('ファイルに 保存できませんでした。');throw e.name==='AbortError'?e:new DOMException('failed','AbortError')}};
/* 保護者ページの いちばん下に プライバシーポリシーへの リンクを足す */
addEventListener('DOMContentLoaded',()=>{
 const app=document.getElementById('app');
 const add=()=>{const o=document.getElementById('bOut'),row=o&&o.closest('.r');if(!row||document.getElementById('ppLink'))return;
  const d=document.createElement('div');d.className='r';d.innerHTML='<span>プライバシーポリシー</span><button class="sec" id="ppLink">読む</button>';
  row.parentNode.appendChild(d);d.querySelector('button').onclick=()=>{location.href='privacy.html'}};
 new MutationObserver(add).observe(app,{childList:true,subtree:true});add()});
/* Androidの「戻る」: ホーム以外なら ホームへ。ホームなら アプリを閉じる */
window.__back=()=>{const b=document.getElementById('homeBtn');if(b&&!b.hidden){b.click();return 1}return 0};
})();
