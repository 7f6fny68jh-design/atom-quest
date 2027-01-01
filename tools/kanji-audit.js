// 学年別の漢字の点検（node tools/kanji-audit.js）
// 1〜6年それぞれで、ホーム・考え方（絵と動画の 字も）・テスト・図鑑・敵図鑑・バトル・まるつけ・解説・まちがいノート・問題（各レベル25問と、その 選択肢・図の中の字・解説・答え）を
// 実際の表示と同じ変換に通し、その学年でまだ習わない漢字が残っていないかを調べる。
// ふりがな付きの用語（《対称》など）は残ってよいものとして数えない。
// 残りがあれば一覧を出して終了コード1。結果の全文は tools/kanji-audit-out/ に書く。
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');
const hook="Object.assign(window,{LV,gen,tests,home,kangae,testView,zukan,monView,note,J,KG,KJG,kaiEx,ansText,lineHTML,jWalk,foeView,teamPick,startSet,mark,kaiV,result,kmGo,$});window.__t={km:KMV,kg:v=>{kjGr=v},hg:v=>{homeGr=v},D:()=>D,setS(f){f(S);save()}};\n";
const mark='/* ---------- account sync ---------- */';
(async()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(mark,hook+mark);
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:768}});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='kj.local')return r.abort();const f=u.pathname==='/'?'/index.html':u.pathname;
  if(f==='/index.html')return r.fulfill({body:html,contentType:'text/html'});const fp=path.join(root,decodeURIComponent(f));fs.existsSync(fp)?r.fulfill({path:fp}):r.fulfill({status:404,body:''})});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://kj.local/');await p.waitForTimeout(800);
 const r=await p.evaluate(async()=>{const res={},sleep=ms=>new Promise(r=>setTimeout(r,ms)),a0=document.getElementById('app');
  const txt=(el=a0)=>{const c=el.cloneNode(true);c.querySelectorAll('ruby').forEach(r=>r.replaceWith('《'+r.firstChild.textContent+'》'));c.querySelectorAll('[data-nokj],svg').forEach(e=>e.remove());return c.textContent};
  const R=t=>t.replace(/\u0001([^\u0002]*)\u0002[^\u0003]*\u0003/g,'《$1》');
  __t.setS(S=>{S.kg={};for(const k in KG)S.kg[k]=1;S.mon=S.mon||{};S.foes={e01:1,e09:1};for(const x of ['H','O','Fe','Cu','Ag','Au'])S.mon[x]=S.mon[x]||{lv:1,xp:0}});
  for(let g=1;g<=6;g++){const T=[],add=(s,t)=>T.push([s,t]);
   __t.hg(g);home();await sleep(20);add('ホーム',txt());
   for(const k in KG)if(k.startsWith(g+'|')){kangae(k);await sleep(5);add('考え方 '+k,txt());add('考え方の 絵 '+k,[...a0.querySelectorAll('.kpic svg')].map(x=>x.textContent).join(' '));
    __t.km.on=false;for(let i=0;i<__t.km.F.length;i++){kmGo(i);await sleep(5);add('考え方の 動画 '+k+' '+(i+1),txt($('.kmc'))+' '+$('.kmst svg').textContent)}}
   for(const t of tests(g)){testView(t.id);await sleep(5);add('テスト '+t.kind,txt())}
   LV.forEach(L=>{if(L.gr!==g)return;const seen=new Set();for(let k=0;k<80&&seen.size<25;k++){const q=gen(L,k*7919+13),x=(q.q?q.q+' ':'')+q.t;if(seen.has(x))continue;seen.add(x);add('問題 '+L.id,R(J(x,g)));
     /* 選択肢・図の中の字・解説・答えは、画面と 同じ jWalk に 通す */
     const d=document.createElement('div'),e=kaiEx(q,g)||[];d.innerHTML=(q.w&&q.w.ops||[]).map(o=>`<p>${o.replace(/</g,'&lt;')}</p>`).join('')+(q.fig||'')+(e.length?[...e].map(z=>`<p>${lineHTML(z,()=>'□')}</p>`).join(''):'')+(e.fig||'')+`<p>${ansText(q)}</p>`;
     __t.kg(g);jWalk(d);jWalk(d);d.querySelectorAll('ruby').forEach(r=>r.replaceWith('《'+r.firstChild.textContent+'》'));add('選択肢・図・解説 '+L.id,d.textContent)}add('単元 '+L.id,R(J(L.u+' '+L.t+' '+(L.ex||''),g)))});
   __t.hg(g);zukan();await sleep(5);add('図鑑',txt());note();await sleep(5);add('ノート',txt());
   for(const i of [0,7,25,28,46,78]){__t.hg(g);monView(i);await sleep(5);add('なかま '+i,txt())}
   /* 敵図鑑・敵の くわしい 画面・仲間えらび・バトル・ドリル・まるつけ・解説・けっか（画面に 出た 字を そのまま 読む） */
   const go=async(s,f)=>{try{f();await sleep(60);add(s,txt())}catch(e){add(s+'（開けない）','亜'+e.message)}};
   zukan();await sleep(20);await go('敵図鑑',()=>document.querySelector('[data-act=foes]').click());
   await go('敵',()=>foeView('e01'));const t0=tests(g)[0];
   __t.setS(S=>{S.set.grade=g;S.set.battle=true;S.party=['H','O']});__t.hg(g);await go('仲間えらび',()=>teamPick(t0.id,t0.us[0]));
   {document.querySelector('[data-act=tgo]').click();await sleep(1500);for(let i=0;i<4;i++){await sleep(400);add('バトル',txt())}}
   __t.setS(S=>{S.set.battle=false});__t.hg(g);await go('ドリル',()=>startSet(LV.findIndex(l=>l.gr===g)));
   __t.D().items.forEach((q,i)=>{q.ans=i<7?q.a.slice():q.a.map(()=>'1');q.opAns=q.w&&q.w.op});__t.D().t1=Date.now();
   await go('まるつけ',()=>mark());if(__t.D().fix.length)await go('まちがいの 解説',()=>kaiV(0));await go('けっか',()=>result());
   __t.setS(S=>{S.set.battle=true});
   res[g]=T}return res});
 const kj=await p.evaluate(()=>KJG);await b.close();
 const od=path.join(__dirname,'kanji-audit-out');fs.mkdirSync(od,{recursive:true});let n=0;
 for(let g=1;g<=6;g++){const bad={};
  for(const [src,t] of r[g])for(const ch of t.replace(/《[^》]*》/g,''))if(/[\u4e00-\u9fff]/.test(ch)&&!(kj[ch]<=g)){(bad[ch]=bad[ch]||[]).length<3&&bad[ch].push(src+'：…'+t.slice(Math.max(0,t.indexOf(ch)-10),t.indexOf(ch)+10)+'…')}
  const ks=Object.keys(bad);n+=ks.length;console.log(`${g}年：まだ習わない漢字 ${ks.length}字`);ks.forEach(c=>console.log('  ',c,bad[c].join(' ｜ ')));
  fs.writeFileSync(path.join(od,`grade${g}.txt`),r[g].map(([s,t])=>`[${s}] ${t.replace(/\s+/g,' ').trim()}`).join('\n'))}
 process.exit(n?1:0)})();
