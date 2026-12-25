// 学年別の漢字の点検（node tools/kanji-audit.js）
// 1〜6年それぞれで、ホーム・考え方・テスト・図鑑・まちがいノート・問題（各レベル25問）を
// 実際の表示と同じ変換に通し、その学年でまだ習わない漢字が残っていないかを調べる。
// ふりがな付きの用語（《対称》など）は残ってよいものとして数えない。
// 残りがあれば一覧を出して終了コード1。結果の全文は tools/kanji-audit-out/ に書く。
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');
const hook="Object.assign(window,{LV,gen,tests,home,kangae,testView,zukan,monView,note,J,KG,KJG});window.__t={hg:v=>{homeGr=v},setS(f){f(S);save()}};\n";
const mark='/* ---------- account sync ---------- */';
(async()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(mark,hook+mark);
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:768}});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='kj.local')return r.abort();const f=u.pathname==='/'?'/index.html':u.pathname;
  if(f==='/index.html')return r.fulfill({body:html,contentType:'text/html'});const fp=path.join(root,decodeURIComponent(f));fs.existsSync(fp)?r.fulfill({path:fp}):r.fulfill({status:404,body:''})});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://kj.local/');await p.waitForTimeout(800);
 const r=await p.evaluate(async()=>{const res={},sleep=ms=>new Promise(r=>setTimeout(r,ms)),a0=document.getElementById('app');
  const txt=()=>{const c=a0.cloneNode(true);c.querySelectorAll('ruby').forEach(r=>r.replaceWith('《'+r.firstChild.textContent+'》'));c.querySelectorAll('[data-nokj],svg').forEach(e=>e.remove());return c.textContent};
  const R=t=>t.replace(/\u0001([^\u0002]*)\u0002[^\u0003]*\u0003/g,'《$1》');
  __t.setS(S=>{S.kg={};for(const k in KG)S.kg[k]=1;S.mon=S.mon||{};for(const x of ['H','O','Fe','Cu','Ag','Au'])S.mon[x]=S.mon[x]||{lv:1,xp:0}});
  for(let g=1;g<=6;g++){const T=[],add=(s,t)=>T.push([s,t]);
   __t.hg(g);home();await sleep(20);add('ホーム',txt());
   for(const k in KG)if(k.startsWith(g+'|')){kangae(k);await sleep(5);add('考え方 '+k,txt())}
   for(const t of tests(g)){testView(t.id);await sleep(5);add('テスト '+t.kind,txt())}
   LV.forEach(L=>{if(L.gr!==g)return;const seen=new Set();for(let k=0;k<80&&seen.size<25;k++){const q=gen(L,k*7919+13),x=(q.q?q.q+' ':'')+q.t;if(seen.has(x))continue;seen.add(x);add('問題 '+L.id,R(J(x,g)))}add('単元 '+L.id,R(J(L.u+' '+L.t+' '+(L.ex||''),g)))});
   __t.hg(g);zukan();await sleep(5);add('図鑑',txt());note();await sleep(5);add('ノート',txt());
   for(const i of [0,7,25,28,46,78]){__t.hg(g);monView(i);await sleep(5);add('なかま '+i,txt())}
   res[g]=T}return res});
 const kj=await p.evaluate(()=>KJG);await b.close();
 const od=path.join(__dirname,'kanji-audit-out');fs.mkdirSync(od,{recursive:true});let n=0;
 for(let g=1;g<=6;g++){const bad={};
  for(const [src,t] of r[g])for(const ch of t.replace(/《[^》]*》/g,''))if(/[\u4e00-\u9fff]/.test(ch)&&!(kj[ch]<=g)){(bad[ch]=bad[ch]||[]).length<3&&bad[ch].push(src+'：…'+t.slice(Math.max(0,t.indexOf(ch)-10),t.indexOf(ch)+10)+'…')}
  const ks=Object.keys(bad);n+=ks.length;console.log(`${g}年：まだ習わない漢字 ${ks.length}字`);ks.forEach(c=>console.log('  ',c,bad[c].join(' ｜ ')));
  fs.writeFileSync(path.join(od,`grade${g}.txt`),r[g].map(([s,t])=>`[${s}] ${t.replace(/\s+/g,' ').trim()}`).join('\n'))}
 process.exit(n?1:0)})();
