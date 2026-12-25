/* 中1「正負の数」12ステージ。f(i) は i 問目（0〜9）の問題を返す。乱数は RNG を使い、種から同じ問題を作り直せる。 */
let RNG=Math.random;
const R=(a,b)=>a+Math.floor(RNG()*(b-a+1));
const pick=a=>a[R(0,a.length-1)];
const nz=(a,b)=>{let x;do x=R(a,b);while(!x);return x};
const mb=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const cop=d=>{let n;do n=R(1,d-1);while(gcd(n,d)>1);return n};  /* 約分ずみの分子 */
const rd=x=>Math.round(x*1e6)/1e6;
const nn=x=>(x<0?'−':'')+rd(Math.abs(x));                       /* −5 / 5 */
const sg=x=>(x<0?'−':'+')+rd(Math.abs(x));                      /* −5 / +5 */
const ps=x=>`(${sg(x)})`;                                       /* (−5) / (+5) */
const pn=x=>x<0?`(${nn(x)})`:nn(x);                             /* (−5) / 5 */
const fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const frv=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?nn(n):(n<0?'−':'')+fr(Math.abs(n),d)};
const frs=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?nn(n):(n<0?'−':'')+Math.abs(n)+'/'+d}; /* 答えの文字列 */
const pw=(b,e)=>`${b}<sup>${e}</sup>`;
const Q=(q,a,ex,o)=>Object.assign({q,a:(Array.isArray(a)?a:[a]).map(String),ex},o||{});
const step=(...l)=>l.map(x=>`<p>${x}</p>`).join('');

/* 数直線。arrows:[from,to,色] pts:[x,名前] */
function nline(lo,hi,o={}){
 const W=560,H=o.arrows?104:78,x=v=>28+(v-lo)/(hi-lo)*(W-56),y=H-32,big=hi-lo>14?5:1;let s='';
 s+=`<line x1="8" x2="${W-8}" y1="${y}" y2="${y}" class="ax"/><path d="M${W-14} ${y-5}l9 5-9 5" class="ax"/>`;
 for(let v=lo;v<=hi;v++){const m=v%5===0;s+=`<line x1="${x(v)}" x2="${x(v)}" y1="${y-(m?8:5)}" y2="${y+(m?8:5)}" class="ax${v===0?' z':''}"/>`;
  if((o.labels?o.labels.includes(v):v%big===0||v===0))s+=`<text x="${x(v)}" y="${y+25}" class="tk">${v>0?'+'+v:nn(v)}</text>`}
 (o.arrows||[]).forEach(([a,b],i)=>{const h=y-20-i*22,d=Math.sign(b-a)||1,c=d>0?'pl':'mi';
  s+=`<path d="M${x(a)} ${h}H${x(b)-d*7}" class="ar ${c}"/><path d="M${x(b)-d*11} ${h-6}L${x(b)} ${h}L${x(b)-d*11} ${h+6}Z" class="hd ${c}"/><circle cx="${x(a)}" cy="${h}" r="3.5" class="hd ${c}"/>`});
 (o.pts||[]).forEach(([v,n])=>{s+=`<circle cx="${x(v)}" cy="${y}" r="7" class="pt"/><text x="${x(v)}" y="${y-16}" class="pn">${n||''}</text>`});
 return `<svg class="nl" viewBox="0 0 ${W} ${H}" role="img" aria-label="数直線">${s}</svg>`}
const walk=(a,b)=>{const c=a+b;if(![a,b,c].every(v=>Number.isInteger(v)&&Math.abs(v)<=20))return '';const m=Math.max(5,Math.abs(a),Math.abs(c));return nline(-m,m,{arrows:[[0,a],[a,c]]})};

/* 加法の考え方 */
const addWhy=(a,b)=>{const A=Math.abs(a),B=Math.abs(b),c=rd(a+b);
 if(!a||!b)return `0 をたしても、数は変わりません。`;
 if(a*b>0)return `<b>同じ符号</b>なので、絶対値の和 ${nn(A)}+${nn(B)}=${nn(A+B)} に、共通の符号「${a<0?'−':'+'}」をつけます。`;
 if(!c)return `絶対値が等しく符号が反対なので、和は 0 です。`;
 return `<b>ちがう符号</b>なので、絶対値の差 ${nn(Math.max(A,B))}−${nn(Math.min(A,B))}=${nn(Math.abs(c))} に、絶対値の大きいほうの符号「${c<0?'−':'+'}」をつけます。`};
const signWhy=k=>`負の数が ${k} 個（${k%2?'奇数':'偶数'}個）なので、答えの符号は「${k%2?'−':'+'}」です。`;

const STG=[
{id:'p1',ch:'正負の数',n:'符号のついた数',s:'−3℃、+500円',cp:'nacl',
 pt:['0 より大きい数を<b class="p">正の数</b>、0 より小さい数を<b class="m">負の数</b>といいます。','反対の性質をもつ量は、一方を<b class="p">+</b>、もう一方を<b class="m">−</b>で表せます。','数直線では、0（原点）より右が正の数、左が負の数です。'],
 eg:'500円の収入を +500円 と表すとき、300円の支出は <b class="m">−300円</b>',fig:()=>nline(-6,6,{pts:[[-4,'A'],[3,'B']]}),
 f(i){
  const k=[0,1,2,1,0,3,2,1,2,3][i];
  if(k===0){const t=R(2,18),lo=RNG()<.6;return Q(`0℃ より ${t}℃ ${lo?'低い':'高い'}温度を、符号をつけて表すと何℃ですか。`,lo?-t:t,step(`0℃ より低い温度は「−」、高い温度は「+」をつけて表します。`,`答えは <b>${sg(lo?-t:t)}℃</b> です。`),{u:'℃'})}
  if(k===1){const [p,m,u,st,mn,mx]=pick([[x=>`${x}円の収入`,x=>`${x}円の支出`,'円',100,2,9],[x=>`東へ ${x}m 進むこと`,x=>`西へ ${x}m 進むこと`,'m',1,3,40],[x=>`いまから ${x}分後`,x=>`いまから ${x}分前`,'分',5,1,9],[x=>`海面より ${x}m 高いこと`,x=>`海面より ${x}m 低いこと`,'m',10,3,30],[x=>`${x}円の利益`,x=>`${x}円の損失`,'円',100,3,9]]);const a=R(mn,mx)*st,b=R(mn,mx)*st;
   return Q(`${p(a)}を +${a}${u} と表すとき、${m(b)}はどう表せますか。`,-b,step(`反対の性質をもつ量なので、「−」をつけて表します。`,`答えは <b>−${b}${u}</b> です。`),{u})}
  if(k===2){const v=nz(-9,9);return Q('数直線の点 A が表す数を答えましょう。',v,step(`0 から${v<0?'左':'右'}へ ${Math.abs(v)} 目もり進んだところなので、<b>${sg(v)}</b> です。`),{fig:nline(-10,10,{labels:[-10,-5,0,5,10],pts:[[v,'A']]})})}
  const v=R(2,30),[x,y,u]=pick([['多い','少ない','個'],['高い','低い','cm'],['重い','軽い','kg'],['長い','短い','m']]);
  return Q(`「−${v}${u} ${x}」を、負の数を使わないで表すと「□${u} ${y}」です。□にあてはまる数を答えましょう。`,v,step(`「−」は反対の性質を表すので、「−${v}${u} ${x}」は「<b>${v}${u} ${y}</b>」と同じ意味です。`))}},
{id:'p2',ch:'正負の数',n:'絶対値と大小',s:'|−7| と 5',cp:'hcl',
 pt:['数直線で、0 からその数までの距離を<b>絶対値</b>といいます。','(負の数) &lt; 0 &lt; (正の数) です。','<b class="m">負の数</b>どうしでは、絶対値が大きいほど小さくなります。'],
 eg:'−7 の絶対値は 7。　大きさは −7 &lt; −3',fig:()=>nline(-8,8,{arrows:[[0,-7]],pts:[[-7,'−7'],[-3,'−3']]}),
 f(i){
  const k=[0,1,1,2,1,3,4,1,4,3][i];
  if(k===0){const v=nz(-15,15);return Q(`${sg(v)} の絶対値を答えましょう。`,Math.abs(v),step(`0 からの距離は ${Math.abs(v)} です。絶対値は、数から符号をとったものと考えられます。`))}
  if(k===1){let a,b,A,B;const t=R(0,3);
   if(t===0){a=-R(2,12);do b=-R(2,12);while(a===b);A=nn(a);B=nn(b)}
   else if(t===1){a=-R(2,12);b=pick([0,R(1,9)]);A=nn(a);B=b?sg(b):'0';if(R(0,1)){[a,b,A,B]=[b,a,B,A]}}
   else if(t===2){a=-R(11,49)/10;do b=-R(11,49)/10;while(a===b);A=nn(a);B=nn(b)}
   else{const d=R(3,7),n=R(1,d-1);let m;do m=R(1,d+2);while(m===n);a=-n/d;b=-m/d;A='−'+fr(n,d);B='−'+fr(m,d)}
   return Q(`□にあてはまる不等号を選びましょう。<span class="ln">${A} <i class="bx">□</i> ${B}</span>`,a<b?'＜':'＞',step(a<0&&b<0?`どちらも負の数です。絶対値が大きいほうが、小さい数です。`:`負の数は 0 や正の数より小さい数です。`,`<b>${A} ${a<b?'＜':'＞'} ${B}</b>`),{ch:['＜','＞']})}
  if(k===2){const v=R(2,12);return Q(`絶対値が ${v} である数を、2つとも答えましょう。`,[v,-v],step(`0 からの距離が ${v} の点は、右と左に 1 つずつあります。`,`答えは <b>+${v} と −${v}</b> です。`),{any:true})}
  if(k===3){const v=R(3,6);return Q(`絶対値が ${v} より小さい整数は、全部で何個ありますか。`,2*v-1,step(`−${v-1} から +${v-1} までの整数です（${v} と −${v} はふくみません）。`,`負の数が ${v-1} 個、0 が 1 個、正の数が ${v-1} 個で、<b>${2*v-1} 個</b>です。`),{u:'個'})}
  const L=[];while(L.length<4){const v=R(-12,9);if(!L.includes(v))L.push(v)}if(!L.some(v=>v<0))L[0]=-R(3,12);const mn=RNG()<.65,an=mn?Math.min(...L):Math.max(...L);
  return Q(`次の数の中で、いちばん${mn?'小さい':'大きい'}数を答えましょう。<span class="ln">${L.map(nn).join('，　')}</span>`,an,step(`小さい順に並べると ${L.slice().sort((a,b)=>a-b).map(nn).join(' ＜ ')} です。`,`答えは <b>${nn(an)}</b> です。`))}},
{id:'p3',ch:'加法と減法',n:'加法',s:'(−5) + (+8)',cp:'mgo',
 pt:['<b>同じ符号</b>の和 … 絶対値の和に、共通の符号をつけます。','<b>ちがう符号</b>の和 … 絶対値の差に、絶対値の大きいほうの符号をつけます。','数直線では、正の数をたすと右へ、負の数をたすと左へ進みます。'],
 eg:'(−5) + (+8) = +(8−5) = <b>3</b>',fig:()=>walk(-5,8),
 f(i){let a,b;
  if(i<2){a=nz(-9,9);b=Math.sign(a)*R(1,9)}
  else if(i<6){a=nz(-12,12);do b=-Math.sign(a)*R(1,12);while(a+b===0&&i!==4)}
  else if(i===6){a=R(-39,39)/10||1.2;b=-Math.sign(a)*R(5,39)/10}
  else if(i===7){const d=pick([[2,3],[3,4],[2,5],[3,5],[4,6]]),p=cop(d[0])*pick([1,-1]),q=-Math.sign(p)*cop(d[1]),l=d[0]*d[1]/gcd(d[0],d[1]),P=p*l/d[0],T=q*l/d[1],f=(n,m)=>`(${n<0?'−':'+'}${fr(Math.abs(n),m)})`;
   return Q(`${f(p,d[0])} + ${f(q,d[1])}`,frs(P+T,l),step(`通分すると ${f(P,l)} + ${f(T,l)} です。`,`分子の計算は ${ps(P)} + ${ps(T)} = ${nn(P+T)} だから、答えは <b>${frv(P+T,l)}</b> です。`),{m:1,frac:1})}
  else if(i===8){a=nz(-45,45);b=-Math.sign(a)*R(11,59)}
  else{const x=R(3,15),y=-R(3,15),z=nz(-9,9),t=x+y+z;return Q(`${ps(y)} + ${ps(x)} + ${ps(z)}`,t,step(`左から順に計算します。${ps(y)} + ${ps(x)} = ${nn(x+y)}`,`${pn(x+y)} + ${ps(z)} = <b>${nn(t)}</b>`,`（正の数どうし、負の数どうしを先にまとめてもかまいません）`),{m:1})}
  a=rd(a);b=rd(b);const c=rd(a+b);return Q(`${ps(a)} + ${ps(b)}`,c,step(addWhy(a,b),`${ps(a)} + ${ps(b)} = <b>${nn(c)}</b>`)+walk(a,b),{m:1,dec:!Number.isInteger(a)||!Number.isInteger(b)})}},
{id:'p4',ch:'加法と減法',n:'減法',s:'(+3) − (−6)',cp:'caf2',
 pt:['ひく数の<b>符号を変えて</b>、加法になおします。','(+3) − (<b class="m">−6</b>) = (+3) + (<b class="p">+6</b>)','「負の数をひく」ことは「正の数をたす」ことと同じです。'],
 eg:'(+3) − (−6) = (+3) + (+6) = <b>9</b>',fig:()=>walk(3,6),
 f(i){let a,b;
  if(i<2){a=R(1,9);b=R(a+1,14)}else if(i<4){a=nz(-9,9);b=-R(1,9)}else if(i<6){a=-R(1,12);b=nz(-12,12)}
  else if(i===6){a=0;b=nz(-15,15)}
  else if(i===7){a=R(-39,39)/10||-1.4;b=R(-39,39)/10||2.3}
  else if(i===8){const d=pick([[2,3],[3,4],[2,5],[4,6]]),p=cop(d[0])*pick([1,-1]),q=cop(d[1])*pick([1,-1]),l=d[0]*d[1]/gcd(d[0],d[1]),P=p*l/d[0],T=q*l/d[1],f=(n,m)=>`(${n<0?'−':'+'}${fr(Math.abs(n),m)})`;
   return Q(`${f(p,d[0])} − ${f(q,d[1])}`,frs(P-T,l),step(`ひく数の符号を変えて加法にします。${f(p,d[0])} + ${f(-q,d[1])}`,`通分すると ${f(P,l)} + ${f(-T,l)} = <b>${frv(P-T,l)}</b>`),{m:1,frac:1})}
  else{a=nz(-60,60);b=nz(-60,60)}
  a=rd(a);b=rd(b);const c=rd(a-b),A=a?ps(a):'0';return Q(`${A} − ${ps(b)}`,c,step(`ひく数の符号を変えて加法にします。${A} + ${ps(-b)}`,addWhy(a,-b),`答えは <b>${nn(c)}</b> です。`)+walk(a,-b),{m:1,dec:!Number.isInteger(a)||!Number.isInteger(b)})}},
{id:'p5',ch:'加法と減法',n:'加法と減法の混じった計算',s:'−7 + 12 − 5',cp:'nh3',
 pt:['かっこのない式は、<b>項</b>の和とみます。　−7 + 12 − 5 の項は −7，+12，−5','<b class="p">正の項</b>どうし、<b class="m">負の項</b>どうしを先にまとめると楽です。','かっこは　+(−5) → −5，　−(−5) → +5　のようにはずします。'],
 eg:'−7 + 12 − 5 = 12 − 7 − 5 = 12 − 12 = <b>0</b>',
 f(i){
  const n=i<3?3:i<8?R(3,4):4;let T;do{T=[];for(let k=0;k<n;k++)T.push(nz(-15,15))}while(T.every(t=>t>0)||T.every(t=>t<0));
  const t=T.reduce((a,b)=>a+b,0),P=T.filter(x=>x>0),M=T.filter(x=>x<0),sp=P.reduce((a,b)=>a+b,0),sm=M.reduce((a,b)=>a+b,0);
  const flat=T.map((x,k)=>k?(x<0?' − ':' + ')+Math.abs(x):nn(x)).join('');
  let q=flat;if(i>=5)q=T.map((x,k)=>{if(!k)return nn(x);const r=R(0,2);return r===0?(x<0?' − ':' + ')+Math.abs(x):r===1?` + ${pn(x)}`:x>0?` − (−${x})`:` − ${ps(-x)}`}).join('');
  return Q(q,t,step(...(q!==flat?[`かっこをはずすと ${flat}`]:[]),`正の項の和は ${sp}、負の項の和は ${nn(sm)} です。`,`${sp} − ${-sm} = <b>${nn(t)}</b>`),{m:1})}},
{id:'p6',ch:'乗法と除法',n:'乗法',s:'(−4) × (−7)',cp:'co2',
 pt:['<b>同じ符号</b>の積は <b class="p">+</b>、<b>ちがう符号</b>の積は <b class="m">−</b> です。','3つ以上の積は、負の数の<b>個数</b>で符号が決まります。','負の数が偶数個なら +、奇数個なら − です。'],
 eg:'(−4) × (−7) = <b>28</b>　　(−2) × 3 × 5 = <b>−30</b>',
 f(i){
  if(i<5){const a=nz(-9,9),b=(i===0?-1:i===1?1:pick([1,-1]))*(a<0?-1:1)*R(2,9);return Q(`${ps(a)} × ${ps(b)}`,a*b,step(`${a*b>0?'同じ符号の積なので「+」':'ちがう符号の積なので「−」'}です。`,`絶対値の積は ${Math.abs(a)}×${Math.abs(b)}=${Math.abs(a*b)} だから、答えは <b>${nn(a*b)}</b> です。`),{m:1})}
  if(i===5){const a=-R(12,25),b=nz(-6,6);const B=Math.abs(b)<2?-3:b;return Q(`${pn(a)} × ${pn(B)}`,a*B,step(signWhy([a,B].filter(x=>x<0).length),`${-a}×${Math.abs(B)}=${Math.abs(a*B)} だから、<b>${nn(a*B)}</b>`),{m:1})}
  if(i===6){const d=pick([3,4,5,6]),n=R(1,d-1),g=gcd(n,d),N=n/g,D=d/g,a=nz(-6,6)*D;return Q(`${pn(a)} × (−${fr(N,D)})`,-a*N/D,step(signWhy(a<0?2:1),`${Math.abs(a)}×${fr(N,D)} = ${Math.abs(a*N/D)} だから、<b>${nn(-a*N/D)}</b>`),{m:1})}
  const n=i===9?4:3,V=[];for(let k=0;k<n;k++)V.push((R(0,1)?1:-1)*R(k?2:1,n===4?5:6));if(!V.some(x=>x<0))V[0]=-V[0];const p=V.reduce((a,b)=>a*b,1),A=V.map(Math.abs);
  return Q(V.map((x,k)=>k?pn(x):x<0?`(${nn(x)})`:nn(x)).join(' × '),p,step(signWhy(V.filter(x=>x<0).length),`${A.join('×')}=${Math.abs(p)} だから、<b>${nn(p)}</b>`),{m:1})}},
{id:'p7',ch:'乗法と除法',n:'累乗',s:'(−3)² と −3²',cp:'ch4',
 pt:['同じ数をいくつかかけたものを<b>累乗</b>といい、右上の小さい数を<b>指数</b>といいます。',`${pw('(−3)',2)} = (−3)×(−3) = <b class="p">9</b>`,`${pw('−3',2)} = −(3×3) = <b class="m">−9</b>　（2 がかかるのは 3 だけ）`],
 eg:`${pw('(−2)',3)} = (−2)×(−2)×(−2) = <b>−8</b>`,
 f(i){
  const one=(b,e,t)=>t?[pw(`(−${b})`,e),(-b)**e,`(−${b}) を ${e} 個かけます。${signWhy(e)}`]:[pw(`−${b}`,e),-(b**e),`指数がかかるのは ${b} だけです。−(${Array(e).fill(b).join('×')}) と考えます。`];
  if(i<6){const [b,e]=[[R(3,9),2],[R(3,9),2],[R(2,4),3],[R(2,4),3],[1,R(5,10)],[2,R(4,5)]][i],o=one(b,e,i===1||i===3?false:i<5?true:R(0,1));return Q(o[0],o[1],step(o[2],`絶対値は ${b**e} だから、答えは <b>${nn(o[1])}</b> です。`),{m:1})}
  if(i===6){const n=R(1,3),d=n+pick([1,2]),g=gcd(n,d);return Q(`(−${fr(n/g,d/g)})<sup>2</sup>`,frs(n*n,d*d),step(`(−${fr(n/g,d/g)}) × (−${fr(n/g,d/g)}) です。`,`分母も分子も 2 乗して、<b>${frv(n*n,d*d)}</b>`),{m:1,frac:1})}
  const x=one(R(2,4),2,R(0,1)),y=one(R(1,3),pick([2,3]),true),j=x[1]*y[1];
  return Q(`${x[0]} × ${y[0]}`,j,step(`先に累乗を計算します。${x[0]} = ${nn(x[1])}，${y[0]} = ${nn(y[1])}`,`${pn(x[1])} × ${pn(y[1])} = <b>${nn(j)}</b>`),{m:1})}},
{id:'p8',ch:'乗法と除法',n:'除法',s:'(−6) ÷ 4',cp:'agcl',
 pt:['商の符号は、乗法と同じです。<b>同じ符号</b>なら <b class="p">+</b>、<b>ちがう符号</b>なら <b class="m">−</b>','わりきれないときは分数で答えます。必ず<b>約分</b>しましょう。',`分数でわるときは、<b>逆数</b>をかけます。−${fr(2,3)} の逆数は −${fr(3,2)}`],
 eg:`(−6) ÷ 4 = −${fr(6,4)} = <b>−${fr(3,2)}</b>`,
 f(i){
  if(i<4){const b=nz(-9,9),c=nz(-9,9),B=Math.abs(b)<2?-4:b,a=B*c;return Q(`${ps(a)} ÷ ${ps(B)}`,c,step(`${c>0?'同じ符号の商なので「+」':'ちがう符号の商なので「−」'}です。`,`${Math.abs(a)}÷${Math.abs(B)}=${Math.abs(c)} だから、<b>${nn(c)}</b>`),{m:1})}
  if(i<7){let a,b;do{a=nz(-14,14);b=nz(-12,12)}while(a%b===0||gcd(a,b)===1&&i<6||a>0&&b>0);return Q(`${pn(a)} ÷ ${pn(b)}`,frs(a,b),step(`分数の形にすると ${a*b<0?'−':''}${fr(Math.abs(a),Math.abs(b))} です。`,gcd(a,b)>1?`${gcd(a,b)} で約分して、<b>${frv(a,b)}</b>`:`これ以上約分できないので、<b>${frv(a,b)}</b>`),{m:1,frac:1})}
  if(i<9){let n,d;do{n=R(2,5);d=R(2,7)}while(gcd(n,d)>1);const a=nz(-4,4)*n,r=-a*d/n;return Q(`${pn(a)} ÷ (−${fr(n,d)})`,r,step(`逆数をかけます。${pn(a)} × (−${fr(d,n)})`,`${signWhy(a<0?2:1)} 答えは <b>${nn(r)}</b> です。`),{m:1})}
  const b=R(2,5),c=R(2,4),k=nz(-4,4),a=b*k,r=-a*c/b;return Q(`${pn(a)} ÷ (−${b}) × ${c}`,r,step(`左から順に計算します。${pn(a)} ÷ (−${b}) = ${nn(-k)}`,`${pn(-k)} × ${c} = <b>${nn(r)}</b>（× を先にしないように注意）`),{m:1})}},
{id:'p9',ch:'四則と利用',n:'四則の混じった計算',s:'5 + (−3) × 4',cp:'sio2',
 pt:['計算の順は　<b>かっこ・累乗</b> → <b>乗法・除法</b> → <b>加法・減法</b>','同じ順位のものは、左から順に計算します。','式を1行ずつ書きかえると、まちがいが減ります。'],
 eg:'5 + (−3) × 4 = 5 + (−12) = <b>−7</b>',
 f(i){const k=[0,0,1,2,2,3,3,4,5,4][i];
  if(k===0){const a=nz(-12,12),b=-R(2,9),c=nz(-7,7),t=a+b*c;return Q(`${nn(a)} + ${pn(b)} × ${pn(c)}`,t,step(`乗法が先です。${pn(b)} × ${pn(c)} = ${nn(b*c)}`,`${nn(a)} + ${pn(b*c)} = <b>${nn(t)}</b>`),{m:1})}
  if(k===1){const a=nz(-12,12),b=-R(2,7),c=nz(-6,6),t=a-c;return Q(`${nn(a)} − ${pn(b*c)} ÷ ${pn(b)}`,t,step(`除法が先です。${pn(b*c)} ÷ ${pn(b)} = ${nn(c)}`,`${nn(a)} − ${pn(c)} = <b>${nn(t)}</b>`),{m:1})}
  if(k===2){const a=R(1,6),b=R(a+1,12),c=nz(-8,8),C=Math.abs(c)<2?-3:c,t=C*(a-b);return Q(`${pn(C)} × (${a} − ${b})`,t,step(`かっこの中が先です。${a} − ${b} = ${nn(a-b)}`,`${pn(C)} × (${nn(a-b)}) = <b>${nn(t)}</b>`),{m:1})}
  if(k===3){const b=R(2,5),a=nz(-20,20),c=R(2,4),neg=R(0,1),s=neg?-(b*b):b*b,t=a+s*c;return Q(`${nn(a)} + ${neg?pw(`(−${b*b})`,1).replace(/<sup>1<\/sup>/,''):pw(`(−${b})`,2)} × ${c}`,t,step(neg?`乗法が先です。(−${b*b}) × ${c} = ${nn(s*c)}`:`累乗が先です。${pw(`(−${b})`,2)} = ${s}`,neg?`${nn(a)} + (${nn(s*c)}) = <b>${nn(t)}</b>`:`${nn(a)} + ${s} × ${c} = ${nn(a)} + ${s*c} = <b>${nn(t)}</b>`),{m:1})}
  if(k===4){const a=nz(-6,6),b=-R(2,6),c=-R(2,5),d=nz(-5,5),t=a*b-c*d;return Q(`${pn(a)} × ${pn(b)} − ${pn(c)} × ${pn(d)}`,t,step(`乗法を2つとも先に計算します。${nn(a*b)} と ${nn(c*d)}`,`${nn(a*b)} − ${pn(c*d)} = <b>${nn(t)}</b>`),{m:1})}
  const a=R(2,4),b=R(a+1,8),c=R(2,4),s=(a-b),t=-(c*c)+s*3;return Q(`${pw(`−${c}`,2)} + (${a} − ${b}) × 3`,t,step(`累乗とかっこを先に。${pw(`−${c}`,2)} = −${c*c}，${a} − ${b} = ${nn(s)}`,`−${c*c} + (${nn(s)}) × 3 = −${c*c} − ${-s*3} = <b>${nn(t)}</b>`),{m:1})}},
{id:'p10',ch:'四則と利用',n:'分配法則',s:'98 × (−7)',cp:'tio2',
 pt:['(a + b) × c = a × c + b × c','逆に、<b>同じ数</b>がかかっていたら、まとめられます。','98 = 100 − 2 のように、計算しやすい形に変えましょう。'],
 eg:'98 × (−7) = 100×(−7) − 2×(−7) = −700 + 14 = <b>−686</b>',
 f(i){const k=[0,0,1,1,2,2,0,1,2,2][i];
  if(k===0){const [p,q]=pick([[2,3],[3,4],[2,5],[4,6]]),l=p*q/gcd(p,q),m=-l*R(1,3),x=R(1,p-1),y=R(1,q-1),g1=gcd(x,p),g2=gcd(y,q),u=x*m/p,v=y*m/q;return Q(`(${fr(x/g1,p/g1)} − ${fr(y/g2,q/g2)}) × (${nn(m)})`,u-v,step(`それぞれにかけます。${fr(x/g1,p/g1)}×(${nn(m)}) = ${nn(u)}，${fr(y/g2,q/g2)}×(${nn(m)}) = ${nn(v)}`,`${nn(u)} − (${nn(v)}) = <b>${nn(u-v)}</b>`),{m:1})}
  if(k===1){const d=pick([-3,-2,-1,1,2,3]),a=100+d,b=-R(3,15),t=a*b;return Q(`${a} × (${nn(b)})`,t,step(`${a} = 100 ${d<0?'−':'+'} ${Math.abs(d)} と考えます。`,`100×(${nn(b)}) = ${nn(100*b)}，${Math.abs(d)}×(${nn(b)}) = ${nn(Math.abs(d)*b)}`,`${nn(100*b)} ${d<0?'−':'+'} (${nn(Math.abs(d)*b)}) = <b>${nn(t)}</b>`),{m:1})}
  const a=R(11,89),s=pick([100,-100,100,50]),b=s-a,c=pick([-1,1])*R(3,29),t=s*c;return Q(`${a} × ${pn(c)} + ${pn(b)} × ${pn(c)}`,t,step(`${pn(c)} が共通なので、まとめます。(${a} ${b<0?'−':'+'} ${Math.abs(b)}) × ${pn(c)}`,`${pn(s)} × ${pn(c)} = <b>${nn(t)}</b>`),{m:1})}},
{id:'p11',ch:'四則と利用',n:'素因数分解',s:'60 = 2² × 3 × 5',cp:'al2o3',
 pt:['1 とその数のほかに約数がない自然数を<b>素数</b>といいます。1 は素数ではありません。','自然数を素数だけの積で表すことを<b>素因数分解</b>といいます。','小さい素数 2，3，5，7… で順にわっていきます。'],
 eg:`60 = 2 × 2 × 3 × 5 = <b>${pw('2',2)} × 3 × 5</b>`,
 f(i){const k=[0,1,1,1,2,1,2,1,2,3][i];
  const fac=n=>{const o={};for(let p=2;n>1;p++)while(n%p===0){o[p]=(o[p]||0)+1;n/=p}return o},wr=o=>Object.entries(o).map(([p,e])=>e>1?pw(p,e):p).join(' × ');
  if(k===0){const lo=pick([1,10,20,30,40]),L=[];for(let n=lo;n<lo+(lo===1?10:10);n++)if(n>1&&Object.values(fac(n)).reduce((a,b)=>a+b,0)===1)L.push(n);return Q(`${lo} から ${lo+9} までの整数の中に、素数は何個ありますか。`,L.length,step(`素数は ${L.join('，')} です。`,`答えは <b>${L.length} 個</b>です。`),{u:'個'})}
  if(k===1){const ps_=pick([[2,3],[2,5],[2,3,5],[2,7],[3,5],[2,3,7]]);let e,n;do{e=ps_.map(()=>R(1,ps_.length>2?2:4));n=ps_.reduce((a,p,j)=>a*p**e[j],1)}while(n>400||n<12||e.every(x=>x===1));return Q(`${n} を素因数分解します。□にあてはまる指数を答えましょう。<span class="ln">${n} = ${ps_.map(p=>`${p}<sup class="bx">□</sup>`).join(' × ')}</span>`,e,step(`小さい素数から順にわります。${n} = ${ps_.map((p,j)=>Array(e[j]).fill(p).join('×')).join('×')}`,`${n} = <b>${ps_.map((p,j)=>e[j]>1?pw(p,e[j]):p).join(' × ')}</b>（指数の 1 はふつう書きません）`),{lab:ps_.map(p=>`${p} の指数`)})}
  if(k===2){const m=pick([2,3,5,6,10,14,15]),t=R(2,4),n=m*t*t;return Q(`${n} に、できるだけ小さい自然数をかけて、ある自然数の 2 乗にします。どんな数をかければよいですか。`,m,step(`${n} を素因数分解すると ${wr(fac(n))} です。`,`すべての指数を偶数にするには、<b>${m}</b> をかけます。`,`${n} × ${m} = ${n*m} = ${pw(String(m*t),2)}`))}
  const t=pick([12,15,18,21,24]);return Q(`${pw('□',2)} = ${t*t} となる自然数 □ を答えましょう。`,t,step(`${t*t} を素因数分解すると ${wr(fac(t*t))} です。`,`指数を半分にすると ${wr(fac(t))} だから、<b>${t}</b> です。`))}},
{id:'p12',ch:'四則と利用',n:'正負の数の利用',s:'仮平均で平均を求める',cp:'fe2o3',
 pt:['<b>基準</b>を決めて、ちがいを正負の数で表すと、計算が楽になります。','平均 = 基準 + (基準とのちがいの平均)','いちばん大きい値と小さい値の差も、「ちがい」だけで求められます。'],
 eg:'基準 60 点、ちがい +5，−3，+4　→　60 + (5−3+4)÷3 = <b>62 点</b>',
 f(i){const [th,u,b,sc]=pick([['小テスト','点',R(5,8)*10,9],['図書館の来館者','人',R(8,20)*10,15],['走り高とび','cm',R(10,13)*10,9],['最高気温','℃',R(4,8),6]]),D=th==='小テスト'?['A','B','C','D','E']:['月','火','水','木','金'];
  const nmed=th==='走り高とび'?['A','B','C','D','E']:D;let V;do V=nmed.map(()=>R(-sc,sc));while(V.reduce((a,b)=>a+b,0)%5||new Set(V).size<4||!V.some(x=>x<0));
  const S=V.reduce((a,b)=>a+b,0),av=b+S/5,mx=Math.max(...V),mi=Math.min(...V),tb=`<table class="tb"><tr><th></th>${nmed.map(x=>`<th>${x}</th>`).join('')}</tr><tr><th>ちがい</th>${V.map(v=>`<td>${v?sg(v):0}</td>`).join('')}</tr></table>`;
  const k=[0,1,2,1,2,0,2,1,2,2][i],hd=`${th}の記録を、${b}${u}を基準にして、ちがいを表にしました。`;
  if(k===0){const j=V.indexOf(mi);return Q(`${hd}${nmed[j]}の記録は何${u}ですか。`,b+V[j],step(`基準とのちがいが ${sg(V[j])} だから、${b} ${V[j]<0?'−':'+'} ${Math.abs(V[j])} = <b>${nn(b+V[j])}${u}</b>`),{fig:tb,u})}
  if(k===1)return Q(`${hd}いちばん大きい値と小さい値の差は何${u}ですか。`,mx-mi,step(`いちばん大きいのは ${sg(mx)}、小さいのは ${sg(mi)} です。`,`${ps(mx)} − ${ps(mi)} = <b>${mx-mi}${u}</b>`),{fig:tb,u});
  return Q(`${hd}5つの平均は何${u}ですか。`,av,step(`ちがいの合計は ${nn(S)}、平均は ${nn(S)} ÷ 5 = ${nn(S/5)} です。`,`基準にたして、${b} + (${nn(S/5)}) = <b>${nn(av)}${u}</b>`),{fig:tb,u})}},
];
const stById=id=>STG.find(s=>s.id===id);
function gen(st,seed,i){RNG=mb(seed);try{return Object.assign(st.f(i),{st:st.id,seed,i})}finally{RNG=Math.random}}

/* 答えくらべ。'ok' | 'ng' | 'red'（値は合っているが約分がまだ） */
const val=s=>{s=String(s).replace(/^\+/,'').replace(/−/g,'-');const m=/^(-?)(\d+)\/(\d+)$/.exec(s);if(m)return +m[3]?{n:(m[1]?-1:1)*m[2],d:+m[3]}:null;if(!/^-?\d+(\.\d+)?$/.test(s))return null;const k=(s.split('.')[1]||'').length;return{n:Math.round(s*10**k),d:10**k}};
function judge(p,v){
 if(p.ch)return v[0]===p.a[0]?'ok':'ng';
 const A=p.a.map(val),V=v.map(val);if(V.some(x=>!x))return 'ng';
 const eq=(x,y)=>x.n*y.d===y.n*x.d;
 const ok=p.any?(eq(V[0],A[0])&&eq(V[1],A[1]))||(eq(V[0],A[1])&&eq(V[1],A[0])):V.every((x,i)=>eq(x,A[i]));
 if(!ok)return 'ng';
 return v.some(x=>{const m=/(\d+)\/(\d+)/.exec(x);return m&&(gcd(+m[1],+m[2])>1||+m[2]===1)})?'red':'ok'}

/* ---------- 元素と化合物 ---------- */
const ELM={H:['水素','ハイドロビー'],O:['酸素','オキシーグル'],Na:['ナトリウム','ソディフォックス'],Cl:['塩素','クロワニ'],C:['炭素','カーボモール'],N:['窒素','ナイトロスタッグ'],Mg:['マグネシウム','マグヤギ'],Fe:['鉄','アイアンライノ'],Al:['アルミニウム','アルミバード'],Ca:['カルシウム','カルシカ'],F:['フッ素','フルオフェネ'],Si:['ケイ素','シリカメ'],Ti:['チタン','チタパンツァー'],Ag:['銀','ギンフクロウ']};
/* e:[元素, ＋−の数（酸化数）, 個数] を ＋ → − の順で */
const CMP=[
{id:'h2o',f:'H₂O',n:'水',m:'アクアラビス',c:'#0f7fe0',e:[['H',1,2],['O',-2,1]],eq:'2H₂ + O₂ → 2H₂O',t:'こおる温度 0℃',d:'水素と酸素が結びついた水の化身。わたしたちの体の半分以上は水でできている。'},
{id:'nacl',f:'NaCl',n:'塩化ナトリウム',m:'ソルフォクス',c:'#3c8fc9',e:[['Na',1,1],['Cl',-1,1]],eq:'2Na + Cl₂ → 2NaCl',t:'とける温度 約 +801℃',d:'食塩のこと。はげしい金属と毒のある気体が結びつくと、しょっぱい白い結晶に変わる。'},
{id:'hcl',f:'HCl',n:'塩化水素',m:'アシッドゲーター',c:'#5c9a12',e:[['H',1,1],['Cl',-1,1]],eq:'H₂ + Cl₂ → 2HCl',t:'液体になる温度 約 −85℃',d:'水にとけると塩酸になる気体。胃液にも塩酸がふくまれている。'},
{id:'mgo',f:'MgO',n:'酸化マグネシウム',m:'マグノステラ',c:'#c98a10',e:[['Mg',2,1],['O',-2,1]],eq:'2Mg + O₂ → 2MgO',t:'とける温度 約 +2800℃',d:'マグネシウムが、まぶしい白い光を出して燃えると生まれる白い粉。'},
{id:'caf2',f:'CaF₂',n:'フッ化カルシウム',m:'フローライトディア',c:'#12947c',e:[['Ca',2,1],['F',-1,2]],eq:'Ca + F₂ → CaF₂',t:'とける温度 約 +1400℃',d:'蛍石（ほたるいし）の成分。むらさきや緑の結晶があり、紫外線で光るものもある。'},
{id:'nh3',f:'NH₃',n:'アンモニア',m:'アンモセルヴ',c:'#7a4bd0',e:[['H',1,3],['N',-3,1]],eq:'N₂ + 3H₂ → 2NH₃',t:'液体になる温度 約 −33℃',d:'鼻をさすにおいの気体。水にとてもよくとけ、作物を育てる肥料の原料になる。'},
{id:'co2',f:'CO₂',n:'二酸化炭素',m:'ドライモール',c:'#3b86c4',e:[['C',4,1],['O',-2,2]],eq:'C + O₂ → CO₂',t:'ドライアイスの温度 約 −79℃',d:'冷やすとドライアイスになり、液体にならずに直接気体へもどる。'},
{id:'ch4',f:'CH₄',n:'メタン',m:'メタフレイム',c:'#0b5bd8',e:[['H',1,4],['C',-4,1]],eq:'C + 2H₂ → CH₄',t:'液体になる温度 約 −162℃',d:'都市ガスの主な成分。よく燃えて、青いほのおを上げる。'},
{id:'agcl',f:'AgCl',n:'塩化銀',m:'アルジェオウル',c:'#6a5cc8',e:[['Ag',1,1],['Cl',-1,1]],eq:'2Ag + Cl₂ → 2AgCl',t:'とける温度 約 +455℃',d:'水にほとんどとけない白い固体。光に当たると、むらさきがかった色に変わる。'},
{id:'sio2',f:'SiO₂',n:'二酸化ケイ素',m:'クオーツタートル',c:'#5d6fd6',e:[['Si',4,1],['O',-2,2]],eq:'Si + O₂ → SiO₂',t:'とける温度 約 +1700℃',d:'水晶や砂の主な成分。ガラスの原料としても使われる。'},
{id:'tio2',f:'TiO₂',n:'酸化チタン',m:'チタニアアーマ',c:'#4a86c8',e:[['Ti',4,1],['O',-2,2]],eq:'Ti + O₂ → TiO₂',t:'とける温度 約 +1850℃',d:'まっ白な色の材料。光を受けると、よごれを分解するはたらきがある。'},
{id:'al2o3',f:'Al₂O₃',n:'酸化アルミニウム',m:'ルビーウイング',c:'#cf1650',e:[['Al',3,2],['O',-2,3]],eq:'4Al + 3O₂ → 2Al₂O₃',t:'とける温度 約 +2070℃',d:'ルビーの主な成分。ごくわずかなクロムが入ると、赤くかがやく。'},
{id:'fe2o3',f:'Fe₂O₃',n:'酸化鉄',m:'ヘマライノ',c:'#c23c14',e:[['Fe',3,2],['O',-2,3]],eq:'4Fe + 3O₂ → 2Fe₂O₃',t:'とける温度 約 +1565℃',d:'赤鉄鉱や赤さびの主な成分。大昔から赤い絵の具にも使われてきた。'},
];
const cpBy=id=>CMP.find(c=>c.id===id);
const nameOf=c=>c.m;
