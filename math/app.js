{
const $=(s,r=document)=>r.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 保存 ---------- */
const KEY='elementia-math-v1',N=10,PASS=8;
const norm=j=>{const s=Object.assign({v:1,upd:0,el:{},rec:{},cmp:{},st:{},rev:[],hist:[],old:0,feat:'',input:'pen'},j||{});s.el.H=s.el.H||1;s.el.O=s.el.O||1;s.rec.h2o=1;return s};
let S=(()=>{try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===1)return norm(j)}catch(e){}return norm()})();
let doc=null,ready=false,busy=false,again=false;
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
function save(){S.upd=Date.now();local();push()}
async function push(){if(!doc||!ready)return;if(busy){again=true;return}busy=true;try{await doc.set(JSON.parse(JSON.stringify(S)))}catch(e){}busy=false;if(again){again=false;push()}}
/* 小学生版の記録（同じ端末・同じサイトならそのまま、ちがえば書き出しファイルから） */
function takeOld(d){let n=0;const ec=(d&&d.ec)||{};for(const k in ELM)if(ec[k]){if(S.el[k]!==2)n++;S.el[k]=2}S.old=Object.keys(ec).filter(k=>ec[k]).length;return n}
try{const o=JSON.parse(localStorage.getItem('sansu-drill-v1'));if(o&&o.v===1&&takeOld(o))save()}catch(e){}

/* ---------- 共通 ---------- */
let view='home',D=null,LAB=null,leave=null,shown=null;
function show(v,h){if(leave){leave();leave=null}view=v;app.innerHTML=h;scrollTo(0,0)}
const cimg=(id,s)=>`img/${s?'s/':''}${id}.webp`,eimg=k=>`img/e/${k.toLowerCase()}.webp`;
const best=s=>(S.st[s.id]||{}).best||0,passed=s=>best(s)>=PASS,rank=b=>b>=10?3:b>=9?2:b>=8?1:0;
const stars=n=>`<span class="sr" role="img" aria-label="星 ${n} / 3">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
const nextSt=()=>STG.findIndex(s=>!passed(s));
const stOfC=c=>STG.findIndex(s=>s.cp===c.id);
const canMake=c=>S.rec[c.id]&&c.e.every(x=>S.el[x[0]]);
const brand=`<div class="brand"><small>N-z Lab</small><span>ELEMENTIA</span></div>`;
const back=(t='ホームへ',a='home')=>`<button class="back" data-a="${a}">‹ ${t}</button>`;
let AC=null;
function tone(fs,dur=.12,type='sine',vol=.09){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();let t=AC.currentTime;for(const f of fs){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur*2.4);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur*2.5);t+=dur}}catch(e){}}

/* ---------- ホーム ---------- */
const WARM=new Set(['fe2o3','al2o3','mgo']);
function home(){
 const have=CMP.filter(c=>S.cmp[c.id]),ft=cpBy(S.feat)&&S.cmp[S.feat]?cpBy(S.feat):have[0],ni=nextSt(),wait=CMP.find(c=>canMake(c)&&!S.cmp[c.id]);
 const s=ni<0?null:STG[ni];
 const nx=!have.length?{h:'水素と酸素を合成しよう',p:'小学生版でおなじみの2体から、新しいなかまが生まれます。まずは1回ためしてみましょう。',b:`<button class="btn w" data-lab="h2o">合成してみる</button><button class="btn g" data-st="0">問題から始める</button>`}
  :wait?{h:`${wait.n}（<span class="mth">${wait.f}</span>）を合成できます`,p:'レシピがそろいました。+ と − をつり合わせて、新しいなかまを生み出しましょう。',b:`<button class="btn w" data-lab="${wait.id}">合成する</button>${s?`<button class="btn g" data-st="${ni}">次のステージ</button>`:''}`}
  :s?{h:s.n,p:`ステージ ${ni+1}　${s.s}　／　${N}問中${PASS}問で合格`,b:`<button class="btn w" data-st="${ni}">スタート</button>${S.rev.length?`<button class="btn g" data-a="rev">まちがい直し ${S.rev.length}問</button>`:''}`}
  :{h:'正負の数、全ステージ合格',p:'★3つをめざして、もう一度ちょうせんしましょう。',b:`<button class="btn w" data-st="${Math.max(0,STG.findIndex(x=>best(x)<10))}">ちょうせんする</button>`};
 const tick=[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6];
 show('home',`<header class="hero${ft&&WARM.has(ft.id)?' flip':''}"><i class="edge"></i><i class="pm a" aria-hidden="true">−</i><i class="pm b" aria-hidden="true">+</i>
  <div class="bar"><div class="brand"><small>N-z Lab</small></div><div class="r"><button data-a="dexgo">なかま</button><button data-a="rec">記録</button></div></div>
  <div class="wrap"><div class="hg"><div><h1><small>数学ドリル</small><span>ELEMENTIA</span></h1><div class="next"><h2>${nx.h}</h2><p>${nx.p}</p><div class="acts">${nx.b}</div></div></div>
  <div class="star">${ft?`<button data-cv="${ft.id}" aria-label="${ft.m}のくわしい説明"><img class="ch" src="${cimg(ft.id)}" alt="${ft.m}"></button><div class="cap"><b>${ft.m}</b><span class="mth">${ft.f}　${ft.n}</span></div>`:`<div class="duo"><img src="${eimg('H')}" alt="ハイドロビー（水素）"><img src="${eimg('O')}" alt="オキシーグル（酸素）"></div>`}</div></div>
  <div class="path" role="img" aria-label="${STG.filter(passed).length} / 12 ステージ合格">${tick.map(t=>{const k=t<0?t+6:t+5,o=t===0?have.length>0:passed(STG[k]);return `<i class="${o?'ok':t!==0&&k===ni?'now':''}"><span>${t===0?'0':sg(t)}</span></i>`}).join('')}</div></div></header>
 <main><section class="sec wrap"><h2>正負の数　全12ステージ</h2><p class="lead">合格すると、化合物のレシピと材料の元素が手に入ります。どのステージからでも始められます。</p><div class="chs">${[...new Set(STG.map(x=>x.ch))].map(ch=>`<div><h3>${ch}</h3>${STG.map((x,i)=>x.ch!==ch?'':`<button class="st${i===ni?' now':''}" data-st="${i}"><span class="no">${i+1}</span><span><span class="t">${x.n}</span><br><span class="s">${x.s}</span></span>${S.st[x.id]?stars(rank(best(x))):`<span class="go">${i===ni?'次はここ':''}</span>`}<img class="im${S.cmp[x.cp]?'':' sil'}" src="${cimg(x.cp,1)}" alt="" loading="lazy"></button>`).join('')}</div>`).join('')}</div></section>
 <section class="dexband" id="dex"><div class="wrap sec"><h2>合成で生まれるなかま　<span class="nw">${have.length} / ${CMP.length}</span></h2><p class="lead">2つの元素を、+ と − の合計が 0 になる個数で組み合わせると、化合物のなかまが生まれます。</p>
 <div class="dex">${CMP.map(c=>{const g=S.cmp[c.id],r=!g&&canMake(c),k=stOfC(c);return `<button class="tile${g?'':r?' rdy off':' off'}" style="--c:${c.c}" ${g?`data-cv="${c.id}"`:r?`data-lab="${c.id}"`:`data-st="${k}"`}>${r?'<span class="tag">合成できる</span>':''}<img class="${g?'':'sil'}" src="${cimg(c.id,1)}" alt="" loading="lazy"><b>${g?c.m:r?c.n:'？？？'}</b><span>${g?`${c.f}　${c.n}`:r?c.f:`ステージ ${k+1} に合格`}</span></button>`}).join('')}</div>
 <h2 style="font-size:22px;margin-top:38px">材料の元素　${Object.keys(ELM).filter(k=>S.el[k]).length} / ${Object.keys(ELM).length}</h2><div class="els">${Object.entries(ELM).map(([k,[e,m]])=>`<div class="el${S.el[k]?'':' no'}"><img class="${S.el[k]?'':'sil'}" src="${eimg(k)}" alt="" loading="lazy"><span><span class="mth">${k}</span>　${e}<small>${S.el[k]===2?'小学生版から参加':S.el[k]?m:'まだいません'}</small></span></div>`).join('')}</div></div></section></main>`)}

/* ---------- ポイント ---------- */
function point(i){const s=STG[i],rv=S.rev.filter(r=>r.st===s.id).length;
 show('point',`<div class="sub"><div class="bar">${back()}</div><div class="wrap point"><div><p class="lead">ステージ ${i+1}　${s.ch}</p><h2 class="ser" style="font-size:clamp(30px,4vw,44px);line-height:1.25">${s.n}</h2><ol>${s.pt.map(p=>`<li>${p}</li>`).join('')}</ol></div>
 <div><div class="eg"><h3>例</h3><p class="q mth">${s.eg}</p>${s.fig?s.fig():''}</div><div class="acts" style="margin-top:24px"><button class="btn" data-go="${i}">${N}問 始める</button>${S.st[s.id]?stars(rank(best(s))):''}</div><p class="note" style="margin-top:12px">${PASS}問正解で合格です。${rv?`前にまちがえた ${rv} 問も、この中にもう一度出ます。`:'まちがえた問題は、次に開いたときにもう一度出ます。'}</p></div></div></div>`)}

/* ---------- 演習 ---------- */
const seed=()=>Math.floor(Math.random()*2147483647);
function start(i){const s=STG[i],due=S.rev.filter(r=>r.st===s.id).slice(0,3),items=[],used=new Set();
 for(let k=0;k<N;k++){const d=due.find(r=>r.i===k);let p;if(d)p=gen(s,d.seed,k);else{let t=0;do p=gen(s,seed(),k);while(used.has(p.q+(p.fig||''))&&t++<30)}p.rv=!!d;used.add(p.q+(p.fig||''));items.push(p)}
 begin({si:i,items})}
function review(){const items=S.rev.slice(0,N).map(r=>Object.assign(gen(stById(r.st),r.seed,r.i),{rv:true}));if(!items.length)return home();begin({si:-1,items})}
function begin(o){D=Object.assign({k:0,q:o.items.map((_,i)=>i),res:[],first:{},t0:Date.now(),vals:[],act:0,done:false},o);drill()}
const cur=()=>D.items[D.q[D.k]];
function sketch(cv,lw,onEnd,onStart){const st={cv,s:[],c:null,pen:false},x=cv.getContext('2d');let dpr=1;
 st.draw=()=>{x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,cv.width,cv.height);x.strokeStyle='#0f1838';x.fillStyle='#0f1838';x.lineWidth=lw;x.lineCap=x.lineJoin='round';
  for(const s of st.c?[...st.s,st.c]:st.s){x.beginPath();if(s.length<2){x.arc(s[0].x,s[0].y,lw/2,0,7);x.fill();continue}x.moveTo(s[0].x,s[0].y);for(let i=1;i<s.length-1;i++)x.quadraticCurveTo(s[i].x,s[i].y,(s[i].x+s[i+1].x)/2,(s[i].y+s[i+1].y)/2);x.lineTo(s[s.length-1].x,s[s.length-1].y);x.stroke()}};
 const fit=()=>{const r=cv.getBoundingClientRect();if(!r.width)return;dpr=devicePixelRatio||1;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);st.draw()};
 const pt=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};let id=null;
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='pen'){if(!st.pen){st.pen=true}}else if(st.pen||id!==null)return;e.preventDefault();id=e.pointerId;try{cv.setPointerCapture(id)}catch(_){ }st.c=[pt(e)];onStart&&onStart();st.draw()});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==id||!st.c)return;const es=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const v of es.length?es:[e])st.c.push(pt(v));st.draw()});
 const end=e=>{if(e.pointerId!==id)return;id=null;if(st.c){st.s.push(st.c);st.c=null}st.draw();onEnd&&onEnd()};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 st.clear=()=>{st.s=[];st.c=null;st.draw()};st.undo=()=>{st.s.pop();st.draw();onEnd&&onEnd()};st.ro=new ResizeObserver(fit);st.ro.observe(cv);fit();return st}
let PAD=null,MEMO=null,recT=0;
const nice=v=>{v=String(v).replace(/^-/,'−');const m=/^([−+]?)(\d+)\/(\d+)$/.exec(v);return m?m[1]+fr(m[2],m[3]):esc(v)};
const nb=p=>p.ch?0:p.a.length;
function drill(){const p=cur(),s=stById(p.st),again=D.k>=D.items.length;D.vals=Array(nb(p)).fill('');D.act=0;D.fb=null;D.hint='';
 show('drill',`<div class="dr"><div class="bar">${back('やめる','quit')}<div class="dots" role="img" aria-label="${Math.min(D.k+1,D.items.length)}問目">${D.items.map((_,i)=>`<i class="${D.first[i]===1?'o':D.first[i]===0?'x':D.q[D.k]===i?'c':''}"></i>`).join('')}</div><div class="r"><span class="mth" style="font-size:20px">${again?'直し':`${D.k+1} / ${D.items.length}`}</span></div></div>
 <div class="dg"><section class="paper"><div class="qs"><p class="kind"><span>${s.n}</span>${p.rv&&!again?'<span class="p">前にまちがえた問題</span>':again?'<span class="p">もう一度</span>':''}</p><div class="q${p.m?' f':''}">${p.m?p.q+' =':p.q}</div>${p.fig||''}</div><div class="memo"><span>途中の計算</span><button class="mini" data-a="mclr">消す</button><canvas id="mc"></canvas></div></section><section class="paper" id="ap"></section></div></div>`);
 MEMO=sketch($('#mc'),2.6,null,()=>{const x=$('.memo>span');if(x)x.hidden=true});leave=()=>{clearTimeout(recT);MEMO&&MEMO.ro.disconnect();PAD&&PAD.ro.disconnect();MEMO=PAD=null};side()}
function side(){const p=cur(),a=$('#ap');if(PAD){PAD.ro.disconnect();PAD=null}
 if(D.fb)return fb();
 if(p.ch){a.innerHTML=`<div class="chz">${p.ch.map(c=>`<button class="mth" data-ch="${c}" aria-label="${c==='＜'?'小なり':'大なり'}">${c}</button>`).join('')}</div>`;return}
 const pen=S.input==='pen';
 a.innerHTML=`<div class="ansb" id="bx"></div>${pen?`<div class="pad"><span>ここに答えを書く${p.frac?'（分数も書けます）':''}</span><canvas id="pc"></canvas></div>`:`<div class="keys">${['7','8','9','del','4','5','6','clr','1','2','3','−','0','.','／',''].map(k=>k===''?'<span></span>':`<button data-k="${k}" class="${k==='−'?'sgn':/[a-z]/.test(k)?'o':''}">${k==='del'?'1字消す':k==='clr'?'全部消す':k}</button>`).join('')}</div>`}<p class="hint" id="hn"></p><div class="row">${pen?'<button class="t" data-a="undo">もどす</button><button class="t" data-a="clr">消す</button>':''}<button class="t" data-a="mode">${pen?'キー入力':'手書き'}</button><button class="btn" data-a="ok" id="ok">答え合わせ</button></div>`;
 if(pen)PAD=sketch($('#pc'),6,()=>{clearTimeout(recT);recT=setTimeout(readPad,420)},()=>{clearTimeout(recT);const x=$('.pad>span');if(x)x.hidden=true});
 paint()}
function readPad(){if(!PAD||view!=='drill'||D.fb)return;const p=cur();D.vals[D.act]=readAnswer(PAD.s,{frac:!p.fig&&p.a.length===1&&(p.frac||['p6','p7','p8'].includes(p.st)),dec:p.dec});D.hint='';paint()}
function paint(){const p=cur(),b=$('#bx');if(!b)return;
 b.innerHTML=D.vals.map((v,i)=>`<button class="box${i===D.act&&D.vals.length>1?' on':''}" data-b="${i}">${p.lab?`<small>${p.lab[i]}</small>`:''}${v?nice(v):`<em>${S.input==='pen'?'読み取り':'答え'}</em>`}${v&&p.u?`<small>${p.u}</small>`:''}</button>`).join('');
 $('#hn').textContent=D.hint||'';$('#ok').disabled=D.vals.some(v=>!v||v==='−'||v==='+'||v.endsWith('/'))&&!(PAD&&PAD.s.length)}
function key(k){let v=D.vals[D.act]||'';if(k==='del')v=v.slice(0,-1);else if(k==='clr')v='';else if(k==='−')v=v.startsWith('−')?v.slice(1):'−'+v;else if(k==='／'){if(/\d$/.test(v)&&!/[\/.]/.test(v))v+='/'}else if(k==='.'){if(/\d$/.test(v)&&!/[\/.]/.test(v))v+='.'}else if(v.replace(/\D/g,'').length<7)v+=k;D.vals[D.act]=v;D.hint='';paint()}
function answer(v){const p=cur(),i=D.q[D.k];
 if(!v){if(PAD){clearTimeout(recT);readPad()}const e=D.vals.findIndex(x=>!x||!val(x));if(e>=0){D.act=e;if(PAD&&D.vals.length>1)PAD.clear();D.hint=D.vals.length>1?'まだ書いていない答えがあります。':'読み取れませんでした。もう一度書いてみてください。';paint();return}v=D.vals}
 const j=judge(p,v);if(j==='red'){D.hint='値は合っています。もっと約分できます。';paint();return}
 const ok=j==='ok';if(D.first[i]===undefined){D.first[i]=ok?1:0;
  const ix=S.rev.findIndex(r=>r.st===p.st&&r.seed===p.seed&&r.i===p.i);if(ok){if(ix>=0)S.rev.splice(ix,1)}else if(ix<0)S.rev.push({st:p.st,seed:p.seed,i:p.i,at:Date.now()});if(S.rev.length>200)S.rev.shift();save()}
 if(!ok)D.q.push(i);
 D.fb={ok,v:v.slice()};tone(ok?[880,1175,1568]:[330,247],ok?.08:.14,ok?'sine':'triangle');side()}
function fb(){const p=cur(),f=D.fb,A=x=>x.map(y=>nice(y)).join('，　'),last=D.k>=D.q.length-1;const d=$('.dots').children[D.q[D.k]];d.className=D.first[D.q[D.k]]?'o':'x';
 $('#ap').innerHTML=`<div class="res"><div class="mk"><svg class="k" viewBox="0 0 60 60" fill="none" stroke-width="6" stroke-linecap="round">${f.ok?'<circle cx="30" cy="30" r="23" stroke="#d8390f"/>':'<path d="M12 12L48 48M48 12L12 48" stroke="#1646dc"/>'}</svg><h2>${f.ok?'正解':'おしい'}</h2></div>${f.ok?`<p class="an">${A(p.a)}${p.u?' '+p.u:''}</p>`:`<p class="an">正しい答え　<b class="p">${A(p.a)}</b><br><span style="font-size:.72em">あなたの答え　${A(f.v)}</span></p>`}<div class="ex">${p.ex}</div>${f.ok?'':'<p class="note">このセットの最後に、もう一度出ます。</p>'}</div><div class="row"><button class="btn" data-a="nx" id="ok">${last?'結果を見る':'次へ'}</button></div>`;$('#ok').focus({preventScroll:true})}
function next(){D.k++;if(D.k<D.q.length)drill();else finish()}
function finish(){if(D.done)return;D.done=true;const sc=Object.values(D.first).filter(x=>x).length,sec=Math.min(5400,Math.round((Date.now()-D.t0)/1000));
 S.hist.push({at:Date.now(),st:D.si<0?'rev':STG[D.si].id,sc,n:D.items.length,sec});if(S.hist.length>400)S.hist.shift();
 let neu=null,els=[];if(D.si>=0){const s=STG[D.si],o=S.st[s.id]||{best:0,n:0};o.n++;o.best=Math.max(o.best,sc);S.st[s.id]=o;const c=cpBy(s.cp);
  if(sc>=PASS&&!S.rec[c.id]){S.rec[c.id]=1;for(const [k] of c.e)if(!S.el[k]){S.el[k]=1;els.push(k)}}if(sc>=PASS&&!S.cmp[c.id])neu=c}
 save();const ok=D.si<0||sc>=PASS,miss=D.items.filter((_,i)=>!D.first[i]),s=STG[D.si];if(ok)tone([523,659,784,1047],.13);
 const m=Math.floor(sec/60);
 show('fin',`<div class="sub"><div class="bar">${back()}</div><div class="wrap fin" style="width:100%"><div><h2 class="ser">${D.si<0?'まちがい直し、終わり':ok?(sc===N?'全問正解！':'合格！'):'もう少し！'}</h2><p class="big">${sc}<small> / ${D.items.length}</small></p><p>${D.si<0?'':stars(rank(sc))+'　'}${m?m+'分':''}${sec%60}秒</p>${miss.length?`<ul class="miss">${miss.slice(0,3).map(p=>`<li><span class="${p.m?'mth':''}" style="${p.m?'font-size:21px':''}">${p.q}</span>${p.m?' = ':'　答え '}<b>${p.a.map(nice).join('，')}</b></li>`).join('')}</ul><p class="note" style="margin-top:10px">まちがえた問題は、次に開いたときにもう一度出ます。</p>`:''}</div>
 ${neu?`<div class="rcp" style="--c:${neu.c}"><img class="un" src="${cimg(neu.id,1)}" alt=""><h3>${neu.n}（<span class="mth">${neu.f}</span>）のレシピを手に入れた</h3><p>${els.length?`元素 ${els.map(k=>`<b>${ELM[k][0]}</b>`).join('と')} もなかまになりました。`:'材料の元素は、もうそろっています。'}</p><button class="btn w" data-lab="${neu.id}">合成する</button></div>`
 :`<div class="acts" style="justify-content:center">${D.si<0?'':ok?(nextSt()>=0?`<button class="btn" data-st="${nextSt()}">次のステージへ</button>`:''):`<button class="btn" data-go="${D.si}">もう一度ちょうせん</button><button class="btn g" data-st="${D.si}">ポイントを見る</button>`}<button class="btn g" data-a="home">ホームへ</button></div>`}</div></div>`)}

/* ---------- 合成 ---------- */
function lab(id){const c=cpBy(id);if(!c||!canMake(c))return home();LAB={c,n:[0,0]};
 show('lab',`<div class="lab"><div class="bar">${back()}<h2>${c.n}を合成する</h2></div><div class="body"><div class="two">${c.e.map(([k,o],i)=>`<div class="sd"><div class="crew" id="cr${i}">${[0,1,2,3].map(()=>`<img src="${eimg(k)}" alt="" style="opacity:0">`).join('')}</div><p class="nm">${ELM[k][1]}<br>${ELM[k][0]} <span class="mth">${k}</span></p><span class="ox" style="color:${o>0?'#d8390f':'#1238c8'}">${sg(o)}</span><div class="stp"><button data-n="${i},-1" aria-label="${ELM[k][0]}をへらす">−</button><b id="n${i}">0</b><button data-n="${i},1" aria-label="${ELM[k][0]}をふやす">+</button></div></div>`).join('')}</div><div class="bal" id="bal"></div></div></div>`);labPaint()}
const CREW=[[],[[0,0,1]],[[-27,-9,.7],[27,7,.7]],[[-30,13,.54],[30,13,.54],[0,-17,.54]],[[-28,-17,.5],[28,-17,.5],[-28,15,.5],[28,15,.5]]];
function labPaint(){const {c,n}=LAB,[A,B]=c.e,t=A[1]*n[0]+B[1]*n[1],both=n[0]&&n[1],g=gcd(n[0],n[1]),ok=both&&t===0&&g===1;
 [0,1].forEach(i=>{$('#n'+i).textContent=n[i];const im=$('#cr'+i).children,L=CREW[n[i]]||CREW[4];[...im].forEach((e,j)=>{const q=L[j]||(n[i]===0&&j===0?[0,0,.9]:[0,0,.3]);e.style.cssText=`--x:${q[0]}%;--y:${q[1]*1.5}%;--s:${q[2]};opacity:${L[j]?1:n[i]===0&&j===0?.28:0}`})});
 const a=A[1]*n[0],b=B[1]*n[1],ar=[];if(a)ar.push([0,a]);if(b)ar.push([a,a+b]);
 $('#bal').innerHTML=`<p class="eq">${ps(A[1])} × ${n[0]} + ${ps(B[1])} × ${n[1]} = <b class="${t>0?'p':t<0?'m':''}" style="${t>0?'color:#d8390f':t<0?'color:#1646dc':''}">${sg(t).replace('+0','0')}</b></p><div>${nline(-8,8,{arrows:ar})}</div><button class="btn" data-a="fuse" ${ok?'':'disabled'} style="background:#0f1838;color:#fff">合成する</button><p class="ms" style="grid-column:1/-1;text-align:center" role="status">${!both?'+ と − の合計が 0 になるように、それぞれの個数を決めよう。':ok?'つり合った！　合成できます。':t===0?'つり合っています。もっと少ない個数でも 0 にできます。':t>0?`+ が ${t} 多い。− をふやすか、+ をへらそう。`:`− が ${-t} 多い。+ をふやすか、− をへらそう。`}</p>`}
function fuse(){const {c,n}=LAB,fst=!S.cmp[c.id];S.cmp[c.id]=S.cmp[c.id]||Date.now();S.feat=c.id;save();
 const w=document.createElement('div');w.className='fx';w.style.setProperty('--c',c.c);
 const mem=[];c.e.forEach(([k],i)=>{for(let j=0;j<n[i];j++)mem.push([k,i,j,n[i]])});
 w.innerHTML=`<div class="h1"></div><div class="h2"></div><div class="fld"></div>${mem.map(m=>`<img class="a" src="${eimg(m[0])}" alt="">`).join('')}<canvas></canvas><img class="new" src="${cimg(c.id)}" alt="${c.m}"><div class="fl"></div><div class="ttl"><p>${c.f}　${c.n}</p><h2>${c.m}</h2><button class="btn w" data-cv="${c.id}">くわしく見る</button></div>`;
 document.body.append(w);const q=s=>$(s,w),end=()=>{q('.fld').style.opacity=q('.new').style.opacity=q('.ttl').style.opacity=1};
 w.addEventListener('click',e=>{if(e.target.closest('[data-cv]')){stop=true;w.remove();card(c.id,fst)}});
 let stop=false;if(calm){end();return}
 const W=innerWidth,H=innerHeight,cv=q('canvas'),x=cv.getContext('2d'),dp=Math.min(2,devicePixelRatio||1);cv.width=W*dp;cv.height=H*dp;x.scale(dp,dp);
 const T1=2300,im=[...w.querySelectorAll('.a')],P=[];let t0=null,boom=false,tl=0;
 const sp=(px,py,vx,vy,l,r,col)=>P.push({x:px,y:py,vx,vy,l,m:l,r,col});
 tone([196,220,262,294,349,392,466,523],.27,'triangle',.05);
 const fr_=t=>{if(stop||!w.isConnected)return;if(t0===null)t0=tl=t;const e=t-t0,dt=Math.min(40,t-tl)/16.7;tl=t;const k=Math.min(1,e/T1),cx=W/2,cy=H*.45;
  if(!boom){im.forEach((g,i)=>{const [,sd,j,cnt]=mem[i],base=(sd?0:Math.PI)+(j-(cnt-1)/2)*.62,ease=1-Math.pow(1-Math.min(1,k*2.6),3),spin=Math.pow(Math.max(0,k-.28)/.72,2.2)*Math.PI*5.4,rad=(1-Math.pow(Math.max(0,k-.35)/.65,2.4))*Math.min(W*.3,400)+(1-ease)*W*.6,an=base+spin,X=Math.cos(an)*rad,Y=Math.sin(an)*rad*.52,s=(cnt>2?.62:cnt>1?.75:1)*(1-.55*Math.pow(k,3));
    g.style.transform=`translate(-50%,-50%) translate(${X}px,${Y}px) scale(${s})`;g.style.filter=`brightness(${1+Math.pow(k,4)*3})`;
    if(k>.3&&Math.random()<.7)sp(cx+X,cy+Y,(Math.random()-.5)*2,(Math.random()-.5)*2,38,2+Math.random()*3,sd?'#bcd2ff':'#ffd9b0')});
   if(k>=1){boom=true;im.forEach(g=>g.remove());tone([1047,1319,1568,2093],.1,'sine',.1);q('.h1').remove();q('.h2').remove();
    for(let i=0;i<150;i++){const a=Math.random()*6.28,v=3+Math.random()*15;sp(cx,cy,Math.cos(a)*v,Math.sin(a)*v,50+Math.random()*50,1.5+Math.random()*4,i%3?'#ffffff':'#ffd769')}
    const o={fill:'forwards'};q('.fl').animate([{opacity:1},{opacity:1,offset:.25},{opacity:0}],{duration:1100,...o});q('.fld').animate([{opacity:1},{opacity:1}],{duration:1,...o});
    q('.new').animate([{opacity:1,scale:.35,filter:'brightness(0) invert(1)'},{opacity:1,scale:1.1,filter:'brightness(0) invert(1)',offset:.42},{opacity:1,scale:1,filter:'brightness(0) invert(1)',offset:.6},{opacity:1,scale:1,filter:'none'}],{duration:2100,easing:'cubic-bezier(.2,.8,.2,1)',...o});
    q('.ttl').animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:600,delay:1900,...o})}}
  else if(e<T1+5000&&Math.random()<.5)sp(cx+(Math.random()-.5)*W*.6,H*.85,(Math.random()-.5)*.6,-1-Math.random()*2,120,1+Math.random()*2.5,'#ffffff');
  x.clearRect(0,0,W,H);if(boom){const r=(e-T1)/900;if(r<1){x.strokeStyle='#ffffff';x.globalAlpha=1-r;x.lineWidth=14*(1-r)+1;x.beginPath();x.ellipse(cx,cy,r*W*.7,r*W*.7*.52,0,0,7);x.stroke()}}
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.975;p.vy*=.975;p.l-=dt;if(p.l<=0){P.splice(i,1);continue}x.globalAlpha=Math.min(1,p.l/p.m*1.4);x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}x.globalAlpha=1;
  if(e<T1+9000)requestAnimationFrame(fr_)};requestAnimationFrame(fr_)}

/* ---------- なかまの詳細 ---------- */
function card(id,fst){const c=cpBy(id),si=stOfC(c),b=si<0?null:best(STG[si]);
 show('card',`<div class="cv" style="--c:${c.c}"><span class="fm" aria-hidden="true">${c.f}</span><div class="bar">${back()}</div><div class="wrap cvg" style="width:100%"><img class="pic" src="${cimg(id)}" alt="${c.m}"><div><p class="k">${c.f}　${c.n}</p><h2>${c.m}</h2><p style="margin-top:10px">${c.d}</p>
 <dl><div><dt>材料</dt><dd class="mat">${c.e.map(([k,o,n])=>`<span class="mi1"><img src="${eimg(k)}" alt="">${ELM[k][0]} × ${n}</span>`).join('')}</dd></div><div><dt>つり合いの式</dt><dd class="mth" style="font-size:20px">${c.e.map(([,o,n])=>n>1?`${ps(o)}×${n}`:ps(o)).join(' + ')} = 0</dd></div><div><dt>化学反応式</dt><dd class="mth" style="font-size:20px">${c.eq}</dd></div><div><dt>温度のひみつ</dt><dd>${c.t}</dd></div>${b===null?'':`<div><dt>ステージ ${si+1}</dt><dd>${stars(rank(b))}</dd></div>`}</dl>
 <div class="acts">${fst&&nextSt()>=0?`<button class="btn w" data-st="${nextSt()}">次のステージへ</button>`:''}<button class="btn ${fst?'g':'w'}" data-lab="${id}">もう一度合成する</button></div></div></div></div>`)}

/* ---------- 記録 ---------- */
function record(msg){const h=S.hist,q=h.reduce((a,x)=>a+x.n,0),k=h.reduce((a,x)=>a+x.sc,0),mn=Math.round(h.reduce((a,x)=>a+x.sec,0)/60),days=new Set(h.map(x=>new Date(x.at).toDateString())).size,inC=!!(self.claude&&self.claude.use);
 show('rec',`<div class="sub"><div class="bar">${back()}</div><div class="wrap sec" style="width:100%;padding-top:10px"><h2>学習の記録</h2><div class="kp"><div><b>${days}</b>学習した日数</div><div><b>${q}</b>解いた問題</div><div><b>${q?Math.round(k/q*100):0}%</b>1回目の正答率</div><div><b>${mn}</b>分</div></div>
 <table class="rt">${STG.map((s,i)=>{const L=h.filter(x=>x.st===s.id),a=L.length?L.reduce((t,x)=>t+x.sc/x.n,0)/L.length:0;return `<tr><td style="width:2em" class="mth">${i+1}</td><td>${s.n}</td><td style="width:34%">${L.length?`<div class="meter"><i style="width:${a*100}%"></i></div>`:'<span class="note">まだ</span>'}</td><td style="width:5em;text-align:right" class="mth">${L.length?Math.round(a*100)+'%':''}</td></tr>`}).join('')}</table>
 <div class="acts" style="margin-top:26px">${S.rev.length?`<button class="btn" data-a="rev">まちがい直し ${S.rev.length}問</button>`:''}</div>
 <h2 style="font-size:23px;margin-top:40px">小学生版のなかまを連れてくる</h2><p class="lead">${S.old?`小学生版で集めた元素 ${S.old} 種を読みこみました。`:'小学生版「算数ドリル エレメンティア」のアプリで書き出したファイルを選ぶと、集めた元素が材料に加わります。'}</p>
 <div class="acts" style="margin-top:14px"><label class="btn g">ファイルを選ぶ<input type="file" id="imp" accept=".json,application/json,text/plain"></label>${inC?'':'<button class="btn g" data-a="exp">この記録を書き出す</button>'}</div><p class="note" role="status" style="margin-top:10px">${msg?esc(msg):''}</p></div></div>`);
 $('#imp').onchange=async e=>{const f=e.target.files[0];if(!f)return;let j;try{j=JSON.parse(await f.text())}catch(_){return record('このファイルは読みこめませんでした。')}
  if(j&&j.app==='elementia-math'&&j.data&&j.data.v===1){S=norm(j.data);save();return record('中学生版の記録をもどしました。')}
  const d=j&&(j.data||j);if(d&&d.v===1&&d.ec){const n=takeOld(d);save();return record(n?`合成に使える元素が ${n} 種、小学生版から参加しました。`:'合成に使える新しい元素はありませんでした。')}record('エレメンティアで書き出したファイルを選んでください。')}}
function exportS(){const u=URL.createObjectURL(new Blob([JSON.stringify({app:'elementia-math',at:Date.now(),data:S})],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='elementia-math.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)}

/* ---------- 操作 ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||b.closest('.fx'))return;const d=b.dataset;
 if(d.st!==undefined)return point(+d.st);if(d.go!==undefined)return start(+d.go);if(d.lab)return lab(d.lab);if(d.cv)return card(d.cv);
 if(d.k!==undefined)return key(d.k);if(d.ch)return answer([d.ch]);
 if(d.b!==undefined){if(PAD&&PAD.s.length){clearTimeout(recT);readPad();if(+d.b!==D.act)PAD.clear()}D.act=+d.b;return paint()}
 if(d.n){const [i,v]=d.n.split(',').map(Number);LAB.n[i]=Math.max(0,Math.min(4,LAB.n[i]+v));tone([v>0?587:440],.05);return labPaint()}
 ({home,quit:home,rev:review,rec:()=>record(),exp:exportS,ok:()=>answer(),nx:next,fuse,mclr:()=>MEMO.clear(),undo:()=>PAD.undo(),clr:()=>{clearTimeout(recT);PAD.clear();D.vals[D.act]='';paint()},mode:()=>{S.input=S.input==='pen'?'key':'pen';save();side()},dexgo:()=>$('#dex').scrollIntoView({behavior:calm?'auto':'smooth'})}[d.a]||(()=>{}))()});
document.addEventListener('keydown',e=>{if(view!=='drill'||e.metaKey||e.ctrlKey)return;const k=e.key;if(D.fb){return}
 if(cur().ch){if(k==='<'||k==='>')answer([k==='<'?'＜':'＞']);return}
 if(/^[0-9.\/-]$/.test(k)||k==='Backspace'){e.preventDefault();if(S.input==='pen'){S.input='key';side()}key(k==='-'?'−':k==='/'?'／':k==='Backspace'?'del':k)}
 else if(k==='Enter'&&!$('#ok').disabled){e.preventDefault();answer()}else if(k==='Tab'&&D.vals.length>1){e.preventDefault();D.act=(D.act+1)%D.vals.length;paint()}});
home();
self.ELM_DEBUG={state:()=>S,cur:()=>D&&cur()};

/* ---------- Claude版：アカウントに保存 ---------- */
(async()=>{try{const c=window.claude;if(!c||!c.use)return;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
 doc=db.doc('data/users/'+id+'/state');
 const take=r=>{if(r&&r.v===1&&(r.upd||0)>(S.upd||0)){S=norm(JSON.parse(JSON.stringify(r)));local();if(view==='home')home();else if(view==='rec')record()}};
 const sn=await Promise.race([doc.get(),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),10000))]),r=sn.exists?sn.data():null;take(r);ready=true;
 const ca=sn.metadata&&sn.metadata.fromCache;if((!r&&!ca&&S.upd)||(r&&(S.upd||0)>(r.upd||0)))push();
 if(doc.onSnapshot)doc.onSnapshot(s=>{try{if(s&&s.exists&&view!=='drill')take(s.data())}catch(e){}});
}catch(e){}})();
}
