/* エレメンティア：モンスターバトル
   index.html の AtomBattle({...}) から使う。アプリ本体の関数は ctx で受けとる。

   敵の絵の差し替え：img/e/ に透明背景の画像（左むき）を置き、下の FOE の img に
   'img/e/ファイル名.webp' と書く。img が空のとき、または読めないときは仮の絵（svg）を出す。
   新しい絵のモンスターが左を向いているときは、FLIP に元素記号を足す（敵は右側にいる）。 */
self.AtomBattle=ctx=>{
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,esc=ctx.esc;

/* ---------- なかまの むき・わざ ---------- */
const FLIP=new Set(['B','Ca','Gd','Li','Na','Ne']);
const FXS={slash:'O Al Kr Ga Er Pr Tb Sr Rh Ag Cr Tc In Cf Ds Re Ts Bh Cm No Ho F As',bolt:'Na Cu Li Mg Nb Nd Mn Mo Lu Tm Fr Mt P Zr',orb:'H He N Co Cl Ar Br Eu La I Np Ir Fm Hg Rn Og Sg Ta Ac Ba',rock:'S Si Be Sb Zn Ce Sm Ca Hf Hs Lr Fl Pb Os Th Nh Db Md Mc Bk',beam:'Ne Xe V Ge Y Te Cs Pm Gd Sc Am Cn Rg Bi Tl Ra Es Yb U Pa At Rf Sn',tackle:'Fe C Ti K Rb Ru Pd Cd Se Ni W Au Pu Pt Dy B Lv Po'};
const FXOF={};for(const k in FXS)for(const s of FXS[k].split(' '))FXOF[s]=k;
const SUF={slash:'スラッシュ',bolt:'サンダー',orb:'ショット',rock:'ロック',beam:'ビーム',tackle:'タックル'};
const PRE={B:'ボロン',N:'ナイトロ',F:'フルオロ',Si:'シリコン',P:'フォス',Cl:'クロル',Zn:'ジンク',As:'アルセ',Br:'ブロム',I:'ヨード',Pt:'プラチナ',Au:'ゴールド',Hg:'マーキュリー',Pb:'なまり'};
const MOVE={H:'スプラッシュ',O:'ウイングカッター',Na:'バチバチフレア',S:'クリスタルロック',Ne:'ネオンビーム',Fe:'アイアンタックル',Ag:'ムーンスラッシュ',Cu:'カッパーサンダー',C:'ダイヤクロー'};
const fxOf=c=>FXOF[c.s]||'orb',moveOf=c=>MOVE[c.s]||(PRE[c.s]||c.e)+SUF[fxOf(c)];
const hex=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
/* わざの色は、モンスターの絵で いちばん多い あざやかな色から決める */
function colOf(img,c){let h=c.n*47%360,s=.9;try{const k=document.createElement('canvas');k.width=k.height=32;const x=k.getContext('2d');x.drawImage(img,0,0,32,32);const d=x.getImageData(0,0,32,32).data,b=Array(24).fill(0);let tot=0;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=d[i],g=d[i+1],u=d[i+2],M=Math.max(r,g,u),m=Math.min(r,g,u),q=M-m;tot++;if(q<40)continue;const H=(M===r?(g-u)/q+6:M===g?(u-r)/q+2:(r-g)/q+4)%6*60;b[Math.floor(H/15)%24]+=q/255}
 const j=b.indexOf(Math.max(...b));h=j*15+7;if(b[j]<tot*.03)s=.35}catch(e){}return [hex(h,s,.76),hex(h,s,.52),'#ffffff']}

/* ---------- てき ---------- */
const EYE=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k} 1)"><ellipse rx="17" ry="20" fill="#1a0d14"/><ellipse rx="13" ry="16" cy="2" fill="${c}"/><ellipse rx="6" ry="11" cy="2" fill="#1a0d14"/><circle cx="-5" cy="-6" r="5" fill="#fff"/><path d="M-24-20L20-7 20-22-20-32z" fill="#1a0d14"/></g>`;
const gear=(x,y,r,f,n=9)=>{let d='';for(let i=0;i<n*4;i++){const a=(i-.5)/(n*4)*Math.PI*2,q=i%4<2?r:r*.78;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return `<path d="${d}z" fill="${f}" stroke="#2b1210" stroke-width="5" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r*.3}" fill="#2b1210"/>`};
const DEF=`<defs><radialGradient id="bt-rust" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffb070"/><stop offset=".4" stop-color="#d2602a"/><stop offset="1" stop-color="#5c1f1a"/></radialGradient><radialGradient id="bt-smk" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#c9a6ff"/><stop offset=".45" stop-color="#6d45b8"/><stop offset="1" stop-color="#281550"/></radialGradient><linearGradient id="bt-st" x2="1" y2="1"><stop offset="0" stop-color="#d5d9e6"/><stop offset=".5" stop-color="#7a7f96"/><stop offset="1" stop-color="#363a52"/></linearGradient><linearGradient id="bt-gd" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#c98200"/></linearGradient></defs>`;
const S0='stroke="#2b1210" stroke-width="6" stroke-linejoin="round"';
const spots=a=>a.map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.7}" fill="#7a2b1c" opacity=".55"/><ellipse cx="${x-1}" cy="${y-2}" rx="${r*.55}" ry="${r*.35}" fill="#ffa25e" opacity=".7"/>`).join('');
const ENE=[{id:'e01',z:'w',r:'boss',n:'サッポゴレム',k:'札幌',y:'さっぽろ',c:["#3c9ff2", "#15558c", "#ffffff"]},{id:'e02',z:'f',r:'boss',n:'ネオジュクドラ',k:'新宿',y:'しんじゅく',c:["#3c5af2", "#15288c", "#ffffff"]},{id:'e03',z:'w',r:'boss',n:'ハマギガント',k:'横浜',y:'よこはま',c:["#3ca0f2", "#15568c", "#ffffff"]},{id:'e04',z:'f',r:'boss',n:'ナニワイバーン',k:'大阪',y:'おおさか',c:["#f2843c", "#8c4415", "#ffffff"]},{id:'e05',z:'f',r:'boss',n:'シャチゴーレム',k:'名古屋',y:'なごや',c:["#f2ae3c", "#8c5f15", "#ffffff"]},{id:'e06',z:'w',r:'boss',n:'ロッコドラン',k:'神戸',y:'こうべ',c:["#3ca4f2", "#15598c", "#ffffff"]},{id:'e07',z:'n',r:'boss',n:'ハカタノオロチ',k:'福岡',y:'ふくおか',c:["#f2a33c", "#8c5815", "#ffffff"]},{id:'e08',z:'n',r:'boss',n:'フジタイタン',k:'静岡',y:'しずおか',c:["#85f23c", "#448c15", "#ffffff"]},{id:'e09',z:'n',r:'upper',n:'ダテバルキリー',k:'仙台',y:'せんだい',c:["#f2d13c", "#8c7615", "#ffffff"]},{id:'e10',z:'f',r:'upper',n:'サクラジマグマ',k:'鹿児島',y:'かごしま',c:["#f2623c", "#8c2d15", "#ffffff"]},{id:'e11',z:'f',r:'upper',n:'ヒノクニオー',k:'熊本',y:'くまもと',c:["#f2633c", "#8c2e15", "#ffffff"]},{id:'e12',z:'n',r:'upper',n:'ゼンコロック',k:'長野',y:'ながの',c:["#f2a03c", "#8c5615", "#ffffff"]},{id:'e13',z:'f',r:'upper',n:'アキノフェニックス',k:'広島',y:'ひろしま',c:["#f2863c", "#8c4515", "#ffffff"]},{id:'e14',z:'n',r:'upper',n:'ミトウメジシ',k:'水戸',y:'みと',c:["#f2ab3c", "#8c5d15", "#ffffff"]},{id:'e15',z:'w',r:'upper',n:'タマガメ',k:'さいたま',y:'さいたま',c:["#3c9ef2", "#15558c", "#ffffff"]},{id:'e16',z:'w',r:'upper',n:'チバイカーン',k:'千葉',y:'ちば',c:["#3ca9f2", "#155c8c", "#ffffff"]},{id:'e17',z:'n',r:'mid',n:'ナラシカーン',k:'奈良',y:'なら',c:["#f28e3c", "#8c4b15", "#ffffff"]},{id:'e18',z:'f',r:'mid',n:'カナピカ',k:'金沢',y:'かなざわ',c:["#f2bf3c", "#8c6a15", "#ffffff"]},{id:'e19',z:'f',r:'mid',n:'ギョーザーズ',k:'宇都宮',y:'うつのみや',c:["#f29b3c", "#8c5315", "#ffffff"]},{id:'e20',z:'n',r:'mid',n:'カラッカゼロウ',k:'前橋',y:'まえばし',c:["#3cc1f2", "#156c8c", "#ffffff"]},{id:'e21',z:'f',r:'mid',n:'ネブタン',k:'青森',y:'あおもり',c:["#f2873c", "#8c4615", "#ffffff"]},{id:'e22',z:'n',r:'mid',n:'ナンブテツロウ',k:'盛岡',y:'もりおか',c:["#3cbef2", "#156a8c", "#ffffff"]},{id:'e23',z:'w',r:'mid',n:'イセワドラ',k:'津',y:'つ',c:["#3cb8f2", "#15668c", "#ffffff"]},{id:'e24',z:'w',r:'mid',n:'ドウゴン',k:'松山',y:'まつやま',c:["#3cf2ac", "#158c5e", "#ffffff"]},{id:'e25',z:'w',r:'low',n:'ウドンポ',k:'高松',y:'たかまつ',c:["#f26b3c", "#8c3315", "#ffffff"]},{id:'e26',z:'n',r:'low',n:'サキュウン',k:'鳥取',y:'とっとり',c:["#f2a93c", "#8c5c15", "#ffffff"]},{id:'e27',z:'f',r:'low',n:'ナマハゲッチ',k:'秋田',y:'あきた',c:["#f26c3c", "#8c3415", "#ffffff"]},{id:'e28',z:'n',r:'low',n:'アワドクロ',k:'徳島',y:'とくしま',c:["#f2a43c", "#8c5915", "#ffffff"]},{id:'e29',z:'f',r:'low',n:'サガルーン',k:'佐賀',y:'さが',c:["#f23c92", "#8c154d", "#ffffff"]},{id:'e30',z:'w',r:'low',n:'カツオーン',k:'高知',y:'こうち',c:["#3c98f2", "#15518c", "#ffffff"]},{id:'e31',z:'w',r:'low',n:'シンジコン',k:'松江',y:'まつえ',c:["#3ca1f2", "#15578c", "#ffffff"]},{id:'e32',z:'w',r:'upper',n:'コシヒカリュウ',k:'新潟',y:'にいがた',c:["#4cd5e5", "#14828e", "#ffffff"]},{id:'e33',z:'n',r:'low',n:'クスリポン',k:'富山',y:'とやま',c:["#e5a54c", "#8e5b14", "#ffffff"]},{id:'e34',z:'f',r:'mid',n:'ヒュウガルダ',k:'宮崎',y:'みやざき',c:["#e59a4c", "#8e5214", "#ffffff"]},{id:'e35',z:'w',r:'mid',n:'ザオウルフ',k:'山形',y:'やまがた',c:["#4ca9e5", "#145e8e", "#ffffff"]},{id:'e36',z:'n',r:'mid',n:'モモジシ',k:'福島',y:'ふくしま',c:["#e5694c", "#8e2b14", "#ffffff"]},{id:'e37',z:'f',r:'low',n:'キビワン',k:'岡山',y:'おかやま',c:["#e5994c", "#8e5114", "#ffffff"]},{id:'e38',z:'w',r:'low',n:'シーサンゴ',k:'那覇',y:'なは',c:["#e5a34c", "#8e5914", "#ffffff"]},{id:'e39',z:'w',r:'mid',n:'ウカイザー',k:'岐阜',y:'ぎふ',c:["#e5a84c", "#8e5d14", "#ffffff"]},{id:'e40',z:'f',r:'upper',n:'ミヤコンコン',k:'京都',y:'きょうと',c:["#e5664c", "#8e2914", "#ffffff"]},{id:'e41',z:'n',r:'upper',n:'ゴジュウゴレム',k:'山口',y:'やまぐち',c:["#e5ab4c", "#8e6014", "#ffffff"]},{id:'e42',z:'n',r:'low',n:'ブドウッキー',k:'甲府',y:'こうふ',c:["#e59a4c", "#8e5214", "#ffffff"]},{id:'e43',z:'w',r:'mid',n:'ビワナーガ',k:'大津',y:'おおつ',c:["#4cb0e5", "#14648e", "#ffffff"]},{id:'e44',z:'f',r:'upper',n:'ホウヨゴレム',k:'大分',y:'おおいた',c:["#7a92b7", "#394c6a", "#ffffff"]},{id:'e45',z:'w',r:'low',n:'デシマウス',k:'長崎',y:'ながさき',c:["#e59b4c", "#8e5314", "#ffffff"]},{id:'e46',z:'n',r:'mid',n:'フクイラプト',k:'福井',y:'ふくい',c:["#e5914c", "#8e4b14", "#ffffff"]},{id:'e47',z:'f',r:'low',n:'ミカンポ',k:'和歌山',y:'わかやま',c:["#e59e4c", "#8e5614", "#ffffff"]}];
/* 敵：県庁所在地モンスター。ふだんの バトル（日々の課題）は、その学年の 下位と中級が 3体（1体め・2体め・3体め）でる。
   上位は 学期末テスト、ボスは 学年末テスト（index.html の tFoeId）。hide の 敵は 絵が とどくまで でない。
   つよさ（hp・at）は ならび順で決まり、ランクでは変わらない（むずかしさが急に上がらないように） */
const SLOT=[{hp:2.4,at:12},{hp:3.4,at:14},{hp:5.5,at:17,lead:1}];
const pk=a=>a[R(0,a.length-1)];
/* 都道府県名と 県庁所在地名（新宿は 東京都庁の ある 区） */
const PF={"e01": ["北海道", "ほっかいどう"], "e02": ["東京都", "とうきょうと"], "e03": ["神奈川県", "かながわけん"], "e04": ["大阪府", "おおさかふ"], "e05": ["愛知県", "あいちけん"], "e06": ["兵庫県", "ひょうごけん"], "e07": ["福岡県", "ふくおかけん"], "e08": ["静岡県", "しずおかけん"], "e09": ["宮城県", "みやぎけん"], "e10": ["鹿児島県", "かごしまけん"], "e11": ["熊本県", "くまもとけん"], "e12": ["長野県", "ながのけん"], "e13": ["広島県", "ひろしまけん"], "e14": ["茨城県", "いばらきけん"], "e15": ["埼玉県", "さいたまけん"], "e16": ["千葉県", "ちばけん"], "e17": ["奈良県", "ならけん"], "e18": ["石川県", "いしかわけん"], "e19": ["栃木県", "とちぎけん"], "e20": ["群馬県", "ぐんまけん"], "e21": ["青森県", "あおもりけん"], "e22": ["岩手県", "いわてけん"], "e23": ["三重県", "みえけん"], "e24": ["愛媛県", "えひめけん"], "e25": ["香川県", "かがわけん"], "e26": ["鳥取県", "とっとりけん"], "e27": ["秋田県", "あきたけん"], "e28": ["徳島県", "とくしまけん"], "e29": ["佐賀県", "さがけん"], "e30": ["高知県", "こうちけん"], "e31": ["島根県", "しまねけん"],"e32":["新潟県","にいがたけん"],"e33":["富山県","とやまけん"],"e34":["宮崎県","みやざきけん"],"e35":["山形県","やまがたけん"],"e36":["福島県","ふくしまけん"],"e37":["岡山県","おかやまけん"],"e38":["沖縄県","おきなわけん"],"e39":["岐阜県","ぎふけん"],"e40":["京都府","きょうとふ"],"e41":["山口県","やまぐちけん"],"e42":["山梨県","やまなしけん"],"e43":["滋賀県","しがけん"],"e44":["大分県","おおいたけん"],"e45":["長崎県","ながさきけん"],"e46":["福井県","ふくいけん"],"e47":["和歌山県","わかやまけん"]};
const place=e=>{const p=PF[e.id]||['',''],ku=e.id==='e02',c=e.k+(ku?'区':'市'),cy=e.y+(ku?'く':'し'),f=ctx.city||((k)=>esc(k));return `${f(p[0],p[1])}・${f(c,cy)}`};
const ZC={f:['#ff7a3d','#ffd24a','#ffffff'],n:['#4cd97b','#c9ff7a','#ffffff'],w:['#4aa8ff','#a8e6ff','#ffffff']};
const getFoe=id=>{const S=ctx.S(),G=S.foes||(S.foes={}),n=!G[id];G[id]=(G[id]||0)+1;return n};
/* 学年ごとの 日々の課題の 敵（下位・中級）。どの学年も ちがう くみあわせ */
const DT={1:['e25','e26','e47','e17','e18'],2:['e27','e28','e33','e19','e20'],3:['e29','e30','e37','e21','e22'],4:['e31','e38','e23','e24','e34'],5:['e42','e45','e35','e36'],6:['e39','e43','e46']};
const DAILY=g=>{const a=(DT[g]||DT[1]).map(id=>ENE.find(e=>e.id===id)).filter(e=>e&&!e.hide);return {low:a.filter(e=>e.r==='low'),mid:a.filter(e=>e.r==='mid')}};
const ene=id=>{const e=ENE.find(x=>x.id===id);return e&&{...e,img:'img/e/'+e.id+'.webp'}};
function makeFoes(){const S=ctx.S(),g=Math.min(6,Math.max(1,S.set.grade||1)),D=DAILY(g),last=st().lastFoe||[];
 const fresh=a=>{const b=a.filter(e=>!last.includes(e.id));return pk(b.length?b:a)};
 const low=D.low.length?D.low:D.mid,not=(a,x)=>{const b=a.filter(e=>!x.includes(e));return b.length?b:a},L=[fresh(low)];
 L.push(fresh(not([...low,...D.mid],L)));L.push(fresh(not(D.mid,L)));
 st().lastFoe=L.map(e=>e.id);
 FOE=L.map((e,i)=>({...SLOT[i],id:e.id,e,n:e.n,city:e.k,yomi:e.y,c:e.c,z:e.z,img:'img/e/'+e.id+'.webp',svg:OLD[i].svg}))}
const OLD=[
{n:'モヤリン',img:'',hp:2.4,at:12,c:['#b794ff','#6d45b8','#fff'],svg:`<path d="M58 246Q14 244 22 198 -2 160 38 132 32 78 88 78 118 24 172 62 232 48 240 108 284 128 266 176 288 226 242 244 222 262 200 244 178 268 152 248 124 270 102 246 80 264 58 246z" fill="url(#bt-smk)" stroke="#1c0d3a" stroke-width="6" stroke-linejoin="round"/><path d="M54 130q4-34 40-36M112 74q18-22 44-12" fill="none" stroke="#f0e4ff" stroke-width="9" stroke-linecap="round" opacity=".75"/><path d="M196 196q34 4 40-26M60 208q24 14 40-4" fill="none" stroke="#1c0d3a" stroke-width="6" stroke-linecap="round" opacity=".5"/>${EYE(112,150,1,'#ffe14d')}${EYE(186,150,-1,'#ffe14d')}<path d="M108 194q40 34 84 0-6 40-42 40t-42-40z" fill="#1c0d3a"/><path d="M118 201l9 15 10-9zM182 201l-9 15-10-9z" fill="#fff"/>`},
{n:'サビまる',img:'',hp:3.4,at:14,c:['#ff9a4d','#b5451f','#ffd9a8'],svg:`<g fill="url(#bt-st)" ${S0}><path d="M70 90L36 28l66 34zM230 90l34-62-66 34zM40 170L-6 158l42-28zM260 170l46-12-42-28zM128 54L150-2l22 56z"/></g><path d="M80 236q-26 6-26 28h62v-22zM220 236q26 6 26 28h-62v-22z" fill="#7a2b1c" ${S0}/><circle cx="150" cy="152" r="108" fill="url(#bt-rust)" ${S0}/><path d="M68 110q22-46 68-52" fill="none" stroke="#ffe2c2" stroke-width="12" stroke-linecap="round" opacity=".85"/>${spots([[212,88,17],[78,196,15],[228,188,18],[150,72,11],[96,226,9]])}${EYE(110,142,1.1,'#7dff6a')}${EYE(190,142,-1.1,'#7dff6a')}<path d="M94 192q56 22 112 0l-8 32q-48 20-96 0z" fill="#2b1210"/><path d="M102 197l12 19 12-14 12 17 12-17 12 17 12-17 12 14 12-19q-46 14-96 0z" fill="#fff"/>`},
{n:'だいおう サビキング',boss:1,img:'',hp:5.5,at:17,c:['#ff8a3d','#8d2a1a','#ffc400'],svg:`<g fill="url(#bt-rust)" ${S0}><path d="M62 150Q6 132 2 196q-2 40 34 48l28-30zM238 150q56-18 60 46 2 40-34 48l-28-30z"/><path d="M92 226q-32 8-32 44h78v-34zM208 226q32 8 32 44h-78v-34z"/></g>${gear(34,246,32,'url(#bt-st)')}${gear(266,246,32,'url(#bt-st)')}<path d="M56 160Q60 84 150 80t94 80q6 88-50 98H106q-56-10-50-98z" fill="url(#bt-rust)" ${S0}/><path d="M100 252q-8-46 50-48t50 48q-50 14-100 0z" fill="url(#bt-st)" ${S0}/><path d="M116 226h68M112 242h76" stroke="#2b1210" stroke-width="5" opacity=".6"/>${gear(56,122,34,'url(#bt-st)')}${gear(244,122,34,'url(#bt-st)')}<path d="M86 84Q40 70 40 14q26 38 70 36zM214 84q46-14 46-70-26 38-70 36z" fill="url(#bt-st)" ${S0}/><path d="M74 130Q70 46 150 44t76 86q0 62-76 64t-76-64z" fill="url(#bt-rust)" ${S0}/><path d="M90 98q12-32 46-38" fill="none" stroke="#ffe2c2" stroke-width="10" stroke-linecap="round" opacity=".85"/>${spots([[206,86,13],[90,166,11],[212,160,12],[78,204,12],[226,206,14]])}<path d="M100 56L92-2l32 28 26-42 26 42 32-28-8 58q-50-16-100 0z" fill="url(#bt-gd)" ${S0}/><circle cx="150" cy="30" r="9" fill="#ff2f5e" stroke="#2b1210" stroke-width="4"/>${EYE(116,116,1.1,'#ff4d4d')}${EYE(184,116,-1.1,'#ff4d4d')}<path d="M98 152q52 18 104 0l-12 30q-40 14-80 0z" fill="#2b1210"/><path d="M104 156l8 22 12-17 13 12 13-12 13 12 13-12 12 17 8-22q-46 14-92 0z" fill="#fff"/>`}];


/* ---------- けしき ---------- */
const crys=(x,y,w,h,a,b)=>`<path d="M${x-w} ${y}L${x-w*.7} ${y-h*.72} ${x} ${y-h} ${x} ${y}z" fill="${a}"/><path d="M${x+w} ${y}L${x+w*.7} ${y-h*.66} ${x} ${y-h} ${x} ${y}z" fill="${b}"/>`;
const FAR=[[60,420,60,190],[170,410,46,130],[290,405,54,170],[400,400,34,90],[610,400,40,110],[700,405,56,180],[830,408,48,140],[940,412,64,210]].map(a=>crys(...a,'#7fa0ff','#4a6be8')).join(''),NEAR=[[18,600,30,120,'#ff9ecb','#d14f9a'],[62,606,22,70,'#ffc2de','#e070b0'],[975,600,30,110,'#8ff0ff','#2fa8d8'],[930,606,20,60,'#b8f6ff','#4fc0e8'],[545,440,10,34,'#8ff0ff','#2fa8d8'],[562,442,8,22,'#b8f6ff','#4fc0e8']].map(a=>crys(...a)).join('');
const BG=`<svg class="bg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="bt-sky" x2="0" y2="1"><stop offset="0" stop-color="#1a2fae"/><stop offset=".45" stop-color="#3f7bff"/><stop offset=".72" stop-color="#ffd88a"/></linearGradient><linearGradient id="bt-gr" x2="0" y2="1"><stop offset="0" stop-color="#4b6be0"/><stop offset="1" stop-color="#17246f"/></linearGradient><radialGradient id="bt-sun"><stop offset="0" stop-color="#fff7d6"/><stop offset=".3" stop-color="#ffe49a" stop-opacity=".8"/><stop offset="1" stop-color="#ffe49a" stop-opacity="0"/></radialGradient></defs>
<path fill="url(#bt-sky)" d="M0 0h1000v600H0z"/><circle cx="520" cy="335" r="260" fill="url(#bt-sun)"/>
<g fill="#fff" opacity=".75"><path d="M60 175q30-42 70-18 28-40 70-6 50-8 52 24z"/><path d="M690 215q26-32 58-14 30-30 62 0 40 0 40 14z" opacity=".7"/></g>
${FAR}<path d="M0 398Q260 366 500 384T1000 392V600H0z" fill="url(#bt-gr)"/>
<g fill="#7f9cff" opacity=".35"><ellipse cx="250" cy="500" rx="265" ry="62"/><ellipse cx="790" cy="505" rx="215" ry="54"/></g>${NEAR}</svg>`;

const CSS=`
.bt{display:grid;grid-template-rows:minmax(250px,1fr) auto auto;height:calc(100dvh - 104px - env(safe-area-inset-top) - env(safe-area-inset-bottom));min-height:560px;border-radius:18px;overflow:hidden;background:#0f1a3d;color:#fff;position:relative}
.bt .d{font-family:"Dela Gothic One","Zen Kaku Gothic New",sans-serif;font-weight:400}
.bt-stage{position:relative;overflow:hidden;container-type:size;background:#2443c9}
.bt-stage>svg{position:absolute;inset:0;width:100%;height:100%}
.bt-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
.bt-h{position:absolute;width:var(--w);height:var(--w);transform-origin:50% 100%;--w:min(27cqw,44cqh)}
.bt-h img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;animation:bt-bob 2.4s ease-in-out infinite}
.bt-h.flip img{scale:-1 1}
.bt-h.tile img{height:auto;inset:auto 0 0;border:4px solid var(--rc,#94a3b8);border-radius:14px}
.bt-h:before,.bt-foe:before{content:"";position:absolute;left:12%;right:12%;bottom:-3%;height:11%;border-radius:50%;background:#060b2466}
.bt-h.out img{filter:grayscale(1) brightness(.6);animation:none}
.bt-h.now:after{content:"";position:absolute;left:50%;bottom:calc(var(--w)*var(--t,1) + 6px);margin-left:-11px;border:11px solid transparent;border-top:15px solid #ffc400;animation:bt-bob 1s infinite}
.bt-h0{left:25%;bottom:7%;z-index:3}.bt-h1{left:3%;bottom:15%;z-index:2}.bt-h2{left:17%;bottom:37%;z-index:1;--w:min(23cqw,36cqh)}
.bt-h1 img{animation-delay:-.8s}.bt-h2 img{animation-delay:-1.6s}
.bt-foe{position:absolute;right:5%;bottom:11%;width:min(38cqw,58cqh);aspect-ratio:1;z-index:2;transform-origin:50% 100%}
.bt-foe.boss{width:min(47cqw,74cqh);right:2%;bottom:8%}
.bt-foe svg,.bt-foe img{position:absolute;inset:0;width:100%;height:100%;overflow:visible;object-fit:contain;object-position:50% 100%;animation:bt-br 2.6s ease-in-out infinite;transform-origin:50% 100%}
@keyframes bt-bob{50%{translate:0 -5%}}
@keyframes bt-br{50%{transform:scale(1.03,.97)}}
.bt-fb{position:absolute;right:12px;top:10px;width:min(46cqw,360px);background:#0a1230d9;border-radius:12px;padding:8px 12px;z-index:4}
.bt-fb b{display:block;font-size:clamp(15px,2.6cqw,21px);line-height:1.25}
.bt-fb b small{display:inline-block;margin-left:.55em;padding:0 .45em;border-radius:6px;background:#ffffff1f;font-size:.74em;font-weight:800;color:#dfe6ff;vertical-align:.08em}.bt-fb b small rt{font-size:.62em;color:#c7d2fe}
.bt .zt{margin-left:.4em;font-size:.72em;vertical-align:.1em}.bt-pc .zt{margin:0 .4em 0 0;font-size:12px}
.bt-pf{display:block;margin:1px 0 4px;font-size:clamp(12px,1.9cqw,15px);font-weight:800;color:#dfe6ff}.bt-pf rt{font-size:.62em;color:#c7d2fe}
.bt-foe.pinch img,.bt-foe.pinch svg{animation:bt-br 2.6s ease-in-out infinite,bt-pin .5s steps(2) infinite}@keyframes bt-pin{50%{filter:drop-shadow(0 0 10px #ff4d6a) brightness(1.15)}}
.bt-gt{margin:4px 0 6px!important;font-weight:900;color:#ffc400}.bt-gl{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:0 0 16px;font-weight:900}.bt-gl div{width:120px}.bt-gl img{width:100%;height:90px;object-fit:contain;display:block}.bt-gl em{display:block;font-style:normal;color:#ffc400}
.bt-bar{display:block;height:12px;border-radius:6px;background:#3a466f;overflow:hidden}
.bt-bar i{display:block;height:100%;background:#ff4d6a;border-radius:6px;transition:width .45s}
.bt-wave{position:absolute;left:12px;top:10px;z-index:4;background:#0a1230d9;border-radius:12px;padding:8px 12px;font-weight:900;font-size:clamp(14px,2.4cqw,17px)}
.bt-wave i{display:inline-block;width:16px;height:10px;transform:skewX(-20deg);background:#4a588c;margin-left:4px}.bt-wave i.on{background:#ffc400}
.bt-call{position:absolute;left:0;right:0;top:27%;text-align:center;z-index:6;font-size:clamp(24px,6cqw,54px);line-height:1.15;-webkit-text-stroke:.24em #101a4a;paint-order:stroke fill;pointer-events:none;opacity:0}
.bt-num{position:absolute;z-index:7;font-size:clamp(34px,8cqw,68px);line-height:1;-webkit-text-stroke:.2em #101a4a;paint-order:stroke fill;pointer-events:none;translate:-50% -50%}
.bt-party{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:8px 14px}
.bt-pc{border-radius:10px;padding:5px 10px;background:#1b2a5c;border:3px solid transparent;font-weight:900}
.bt-pc.now{border-color:#ffc400}
.bt-pc b{display:block;font-size:clamp(13px,1.9vw,17px);line-height:1.25}
.bt-pc span{font-size:13px;color:#b9c5ea}.bt-pc .bt-bar{height:9px}.bt-pc .bt-bar i{background:#35d07f}
.bt-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:14px;align-items:center;padding:4px 14px 12px}
.bt-q{font-size:clamp(30px,5.4vw,60px);line-height:1.1;display:flex;flex-wrap:wrap;gap:.25em;justify-content:center;align-items:center;font-weight:900;font-variant-numeric:tabular-nums}
.bt-q.long{font-size:clamp(26px,3.8vw,42px)}
.bt-q i{font-style:normal;min-width:2.1em;height:1.3em;display:inline-grid;place-items:center;border-bottom:6px solid #ff5a1f;background:#ffffff14;color:#ffc400}
.bt-msg{text-align:center;margin:6px 0 0;min-height:1.4em;font-weight:700;color:#b9c5ea}
.bt-kp{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.bt-kp button{min-height:clamp(50px,7.5vh,72px);font-size:26px;padding:0;background:#24356f;color:#fff}
.bt-kp .ok{background:#ff5a1f;font-size:clamp(13px,1.7vw,18px);white-space:nowrap}.bt-kp .del{font-size:16px}
.bt-over{position:absolute;inset:0;z-index:20;background:#070d28e8;display:grid;place-items:center;padding:18px;overflow:auto;text-align:center}
.bt-over h2{margin:0 0 6px;font-size:clamp(28px,6vw,52px);line-height:1.1}.bt-over p{margin:0 0 14px}
.bt-win{display:grid;grid-template-columns:repeat(3,minmax(0,220px));justify-content:center;gap:12px;margin:14px 0 20px;font-weight:900}
.bt-win img{width:100%;height:clamp(90px,20vh,180px);object-fit:contain;display:block;margin-bottom:6px;animation:bt-j .7s ease-in-out infinite}
.bt-win div:nth-child(2) img{animation-delay:-.25s}.bt-win div:nth-child(3) img{animation-delay:-.45s}
@keyframes bt-j{50%{translate:0 -10%}}
.bt-win em{display:block;font-style:normal;color:#ffc400}
.bt-over .acts{justify-content:center}.bt-over .sec{color:#fff}
.bt-snd{position:absolute;right:12px;top:78px;z-index:4;min-height:44px;padding:4px 12px;background:#0a1230d9;color:#fff;font-size:14px}
@media(max-width:700px){.bt{margin:-10px;height:calc(100dvh - 84px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}.bt-in{grid-template-columns:minmax(0,1fr);gap:8px}.bt-q{font-size:40px}.bt-q.long{font-size:28px}.bt-msg{margin:2px 0 0}.bt-fb{width:48cqw}.bt-pc{padding:5px 6px}.bt-pc b{font-size:12.5px;letter-spacing:-.06em;white-space:nowrap;overflow:hidden}.bt-pc .bt-lv{display:none}.bt-win{font-size:13px}.bt-kp .ok{letter-spacing:-.06em}.bt-kp button{min-height:48px}}
`;

/* ---------- いまの がめん ---------- */
let E={},cv,g,ps=[],raf=0,last=0,ro=null;
let FOE=[],P=[],wi=0,F,turn=0,combo=0,Q,val='',busy=true,run=0,okN=0,pool=[],lastK='';
const H=i=>E.hs[i],gone=id=>id!==run||!E.root||!E.root.isConnected;
const st=()=>{const S=ctx.S();return S.bt=S.bt||{st:0}};
let ac;
function tone(fs,type='square',d=.09,v=.05){if(st().mute||!E.root.isConnected)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();let t=ac.currentTime;for(const f of fs){const o=ac.createOscillator(),n=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(type==='sawtooth')o.frequency.exponentialRampToValueAtTime(f/4,t+d);n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(ac.destination);o.start(t);o.stop(t+d);t+=d*.8}}catch(e){}}

/* ---------- エフェクト ---------- */
const fit=()=>{if(!cv.isConnected){ro.disconnect();return}const r=E.stage.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;g.setTransform(d,0,0,d,0,0)};
const add=p=>{ps.push({t:0,...p});if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
function loop(now){const dt=Math.min(.04,(now-last)/1000);last=now;g.clearRect(0,0,cv.width,cv.height);ps=ps.filter(p=>(p.t+=dt)<p.life);for(const p of ps)draw(p,dt);raf=ps.length?requestAnimationFrame(loop):0;if(!raf)g.clearRect(0,0,cv.width,cv.height)}
function draw(p,dt){const k=p.t/p.life;g.save();
 if(p.k==='dot'||p.k==='star'||p.k==='shard'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;g.globalAlpha=1-k*k;g.fillStyle=p.c;g.translate(p.x,p.y);const s=p.s*(1-k*.6);
  if(p.k==='dot'){g.beginPath();g.arc(0,0,s,0,7);g.fill()}else{g.rotate(p.t*6+p.vx);g.beginPath();const n=p.k==='star'?8:3;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=p.k==='star'&&i%2?s*.35:s*1.4;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}}
 else if(p.k==='ring'){g.globalAlpha=1-k;g.strokeStyle=p.c;g.lineWidth=p.s*.16*(1-k)+1;g.beginPath();g.arc(p.x,p.y,p.s*Math.sqrt(k),0,7);g.stroke()}
 else if(p.k==='glow'){g.globalAlpha=1-k;const q=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s);q.addColorStop(0,'#fff');q.addColorStop(.35,p.c);q.addColorStop(1,p.c+'00');g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,p.s,0,7);g.fill()}
 else if(p.k==='shot'){const e=k*k,x=p.x+(p.X-p.x)*e,y=p.y+(p.Y-p.y)*e-Math.sin(k*Math.PI)*p.arc;const q=g.createRadialGradient(x,y,0,x,y,p.s*1.8);q.addColorStop(0,'#fff');q.addColorStop(.4,p.c);q.addColorStop(1,p.c+'00');g.fillStyle=q;g.beginPath();g.arc(x,y,p.s*1.8,0,7);g.fill();
  if(p.rock){g.translate(x,y);g.rotate(k*8);g.fillStyle=p.c2;g.strokeStyle='#5a4300';g.lineWidth=3;g.beginPath();for(let i=0;i<6;i++)g.lineTo(Math.cos(i*1.05)*p.s*(i%2?1:.75),Math.sin(i*1.05)*p.s*(i%2?1:.75));g.closePath();g.fill();g.stroke()}
  else add({k:'dot',x,y,vx:R(-60,60),vy:R(-60,60),c:p.c2,s:p.s*.35,life:.35})}
 else if(p.k==='beam'){const e=Math.min(1,k*4),w=p.s*(k<.8?1+Math.sin(p.t*60)*.12:(1-k)*5),X=p.x+(p.X-p.x)*e,Y=p.y+(p.Y-p.y)*e;g.lineCap='round';for(const [c,m] of [[p.c2+'66',2.2],[p.c2,1.3],[p.c,.8],['#fff',.4]]){g.strokeStyle=c;g.lineWidth=w*m;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(X,Y);g.stroke()}}
 else if(p.k==='bolt'){g.globalAlpha=k<.7?1:.4;g.lineJoin='round';for(let j=0;j<3;j++){const pts=[];for(let i=0;i<=9;i++)pts.push([p.x+(p.X-p.x)*i/9+(i%9?R(-26,26):0),p.y+(p.Y-p.y)*i/9+(i%9?R(-26,26):0)]);for(const [c,w] of [[p.c2,p.s],['#fff',p.s*.35]]){g.strokeStyle=c;g.lineWidth=w/(j+1);g.beginPath();pts.forEach(a=>g.lineTo(...a));g.stroke()}}}
 else if(p.k==='slash'){const e=Math.min(1,k*2.2);g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=k<.5?1:2-2*k;const L=p.s*2*e;g.beginPath();g.moveTo(-p.s,0);g.quadraticCurveTo(-p.s+L/2,-p.s*.42,-p.s+L,0);g.quadraticCurveTo(-p.s+L/2,-p.s*.12,-p.s,0);g.fillStyle='#fff';g.shadowColor=p.c2;g.shadowBlur=18;g.fill();g.strokeStyle=p.c2;g.lineWidth=4;g.stroke()}
 g.restore()}
const burst=(x,y,c,n,s,k='star')=>{if(calm)n=Math.ceil(n/4);for(let i=0;i<n;i++){const a=Math.random()*7,v=R(80,460);add({k,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,g:500,c:c[i%c.length],s:s*(.5+Math.random()),life:.5+Math.random()*.5})}};
const mid=(el,fy=.5)=>{const a=el.getBoundingClientRect(),b=E.stage.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height*fy,w:a.width}};
const anim=(el,kf,o)=>el.animate(kf,{easing:'ease-out',...o}).finished.catch(()=>{});
const shake=(m=9)=>calm||E.stage.animate([{transform:'none'},{transform:`translate(${m}px,${-m/2}px)`},{transform:`translate(${-m}px,${m/2}px)`},{transform:`translate(${m/2}px,0)`},{transform:'none'}],{duration:320});
function call(t,c='#fff',ms=1000){const e=E.call;e.getAnimations().forEach(a=>a.cancel());e.textContent=t;e.style.color=c;return anim(e,[{opacity:0,transform:'scale(1.8)'},{opacity:1,transform:'scale(1)',offset:.18},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0,transform:'translateY(-14px)'}],{duration:ms})}
function num(el,n,c,big){const p=mid(el,.35),e=document.createElement('div');e.className='bt-num d';e.textContent=n;e.style.cssText=`left:${p.x}px;top:${p.y}px;color:${c}`;E.stage.append(e);anim(e,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:`scale(${big?1.5:1.15}) translateY(-20px)`,offset:.2},{opacity:1,transform:`scale(${big?1.3:1}) translateY(-26px)`,offset:.75},{opacity:0,transform:'translateY(-60px)'}],{duration:1050}).then(()=>e.remove())}

/* ---------- もんだい：もう といた テーマと、つぎの テーマまでの みじかい けいさん ---------- */
const plain=p=>p.a.length===1&&!p.q&&!p.fig&&!p.w&&/^[0-9+−×÷=□() ]+$/.test(p.t)&&Number.isInteger(p.a[0])&&p.a[0]>=0&&p.a[0]<=9999;
const draw1=L=>{for(let i=0;i<14;i++){const p=ctx.gen(L,Math.floor(Math.random()*2147483647));if(plain(p))return p}return null};
function makePool(){const S=ctx.S(),nx=ctx.nextLevel(),ok=ctx.LV.filter((l,i)=>l.sec<=10&&l.gr<=S.set.grade&&(i<=nx||(S.lv[l.id]||{}).plays)&&draw1(l));pool=ok.length?ok.slice(-8):ctx.LV.filter(l=>l.id==='a1')}
function ask(){let p;for(let i=0;i<8;i++){p=draw1(pool[R(0,pool.length-1)]);if(p&&p.k!==lastK)break}if(!p)p={t:'2 + 3 = □',a:[5],k:''};lastK=p.k;Q={a:p.a[0],t0:Date.now()};val='';
 const [a,b]=p.t.split('□');E.q.className='bt-q'+(p.t.length>12?' long':'');E.q.innerHTML=`<span>${esc(a.trim())}</span><i></i><span>${esc((b||'').trim())}</span>`;
 E.msg.textContent=combo===2?'つぎも せいかいで がったい こうげき！':`${P[turn].c.m}の ばん！`;busy=false;hud()}

/* ---------- すすみぐあい ---------- */
const alive=()=>P.filter(p=>p.hp>0),zm=(a,d)=>ctx.zMul?ctx.zMul(a,d):1;
function hud(){P.forEach((p,i)=>{H(i).classList.toggle('out',p.hp<=0);H(i).classList.toggle('now',i===turn&&!busy)});
 E.party.innerHTML=P.map((p,i)=>`<div class="bt-pc${i===turn?' now':''}"><b>${esc(p.c.m)}</b><span>${ctx.zTag?ctx.zTag(p.z):''}<span class="bt-lv">Lv.${p.lv}　</span>HP ${p.hp} / ${p.max}</span><span class="bt-bar"><i style="width:${p.hp/p.max*100}%"></i></span></div>`).join('');
 {const f=FOE[wi];E.fn.innerHTML=esc(f.n)+(ctx.zTag?ctx.zTag(f.z):'')+(f.e?`<span class="bt-pf" data-nokj>${place(f.e)}</span>`:'');E.foe.classList.toggle('pinch',F.hp>0&&F.hp/F.max<.3)}E.fh.style.width=F.hp/F.max*100+'%';
 E.wave.innerHTML=`ステージ ${st().st+1}`+FOE.map((_,i)=>`<i class="${i<=wi?'on':''}"></i>`).join('');
 const a=E.q.querySelector('i');if(a)a.textContent=val;for(const b of E.kp.children)b.disabled=busy}
/* 敵のつよさ：ステージごとに上がる。ただし なかまの へいきんレベル+3 まで（長くなりすぎないように） */
const foeF=()=>1+(Math.min(st().st+1,Math.round(P.reduce((s,p)=>s+p.lv,0)/P.length)+3)-1)*.09;
function open(){
 const S=ctx.S(),mem=S.party.map(ctx.ecBy).filter(c=>c&&S.mon[c.s]).slice(0,3);
 if(!document.getElementById('bt-css')){const s=document.createElement('style');s.id='bt-css';s.textContent=CSS;document.head.append(s)}
 if(!mem.length){ctx.show('battle','<h2>バトル</h2><p class="msg">まずは ミッションを クリアして、なかまを 1ぴき あつめよう！</p><div class="acts"><button class="pri" data-act="home">ホームへ</button></div>');return}
 run++;wi=turn=combo=okN=0;busy=true;ps=[];makePool();makeFoes();
 P=mem.map(c=>{const lv=S.mon[c.s].lv,[hp,at,df]=ctx.mStat(c,lv);return{c,lv,hp,at,df,max:hp,z:ctx.zOf?ctx.zOf(c):'',fx:fxOf(c),col:['#ffe14d','#ff9d00','#ffffff']}});
 ctx.show('battle',`<section class="bt"><div class="bt-stage">${BG}<div class="bt-wave"></div><div class="bt-fb"><b></b><span class="bt-bar"><i></i></span></div><button class="bt-snd"></button>${P.map((p,i)=>{const n=ctx.isNew(p.c);return `<div class="bt-h bt-h${i} r${p.c.r}${n?'':' tile'}${n&&FLIP.has(p.c.s)?' flip':''}"><img src="${ctx.src(p.c)}" alt="${esc(p.c.m)}"></div>`}).join('')}<div class="bt-foe"></div><canvas class="bt-fx"></canvas><div class="bt-call d" aria-live="polite"></div></div><div class="bt-party"></div><div class="bt-in"><div><div class="bt-q"></div><p class="bt-msg"></p></div><div class="bt-kp">${[1,2,3,4,5,'del',6,7,8,9,0,'ok'].map(k=>`<button data-n="${k}" class="${k}">${k==='del'?'けす':k==='ok'?'こうげき':k}</button>`).join('')}</div></div><div class="bt-over" hidden></div></section>`);
 const q=s=>document.querySelector(s);E={root:q('.bt'),stage:q('.bt-stage'),wave:q('.bt-wave'),fn:q('.bt-fb b'),fh:q('.bt-fb i'),foe:q('.bt-foe'),call:q('.bt-call'),party:q('.bt-party'),q:q('.bt-q'),msg:q('.bt-msg'),kp:q('.bt-kp'),over:q('.bt-over'),hs:[...document.querySelectorAll('.bt-h')]};
 cv=q('.bt-fx');g=cv.getContext('2d');if(ro)ro.disconnect();ro=new ResizeObserver(fit);ro.observe(E.stage);
 P.forEach((p,i)=>{const m=H(i).querySelector('img'),f=()=>{p.col=colOf(m,p.c);H(i).style.setProperty('--t',Math.min(1,m.naturalHeight/m.naturalWidth||1))};if(m.complete&&m.naturalWidth)f();else m.onload=f});
 E.kp.onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.n)};
 const sb=q('.bt-snd'),sl=()=>sb.textContent=st().mute?'おと なし':'おと あり';sl();sb.onclick=()=>{st().mute=!st().mute;ctx.save();sl()};
 spawn(run)}
async function spawn(id){busy=true;const f=FOE[wi],e=E.foe,hp=Math.round(f.hp*(24.4*foeF()+2));F={hp,max:hp};e.getAnimations().forEach(a=>a.cancel());e.className='bt-foe'+(f.boss?' boss':'');
 const svg=`<svg viewBox="-8 -18 316 300" role="img" aria-label="${f.n}">${DEF}${f.svg}</svg>`;if(f.img){e.innerHTML=`<img src="${f.img}" alt="${f.n}">`;e.firstChild.onerror=()=>{e.innerHTML=svg}}else e.innerHTML=svg;
 E.q.innerHTML='';val='';E.msg.textContent='';hud();
 if(f.boss){tone([110,98,82],'sawtooth',.25,.08);call('ボス とうじょう！','#ff8a7a',1500)}else if(f.lead){tone([150,130],'sawtooth',.2,.07);call(`つよい ${f.n}が あらわれた！`,'#ffc400',1300)}else call(`${f.n}が あらわれた！`,'#fff',1200);
 await anim(e,f.boss?[{transform:'translateY(-120%)'},{transform:'none'}]:[{transform:'translateX(120%)'},{transform:'none'}],{duration:f.boss?600:500,easing:f.boss?'ease-in':'ease-out'});if(gone(id))return;if(f.boss){shake(14);const p=mid(e,.95);burst(p.x,p.y,['#b9c5ea','#7f9cff'],22,9,'dot')}
 await wait(700);if(!gone(id))ask()}

/* ---------- こうげき ---------- */
async function strike(p,i){const el=H(i),t=mid(E.foe,.5),h=mid(el,.45),c=p.col,k=p.fx,u=t.w/200;
 E.foe.isConnected&&add({k:'ring',x:h.x,y:h.y,c:c[0],s:h.w*.9,life:.45});anim(el,[{transform:'none'},{transform:'scale(1.12,.86)'},{transform:'scale(.95,1.12)'},{transform:'none'}],{duration:450});await wait(330);
 if(k==='tackle'){const d=t.x-h.x-t.w*.32,y=t.y-h.y;tone([300],'sawtooth',.3,.06);anim(el,[{transform:'none'},{transform:`translate(-26px,0) rotate(-6deg)`,offset:.2},{transform:`translate(${d}px,${y}px) rotate(8deg)`,offset:.5},{transform:`translate(${d-20}px,${y}px)`,offset:.62},{transform:'none'}],{duration:900});await wait(430);if(p.c.s==='C')for(const a of[-.9,-.7,-.5])E.foe.isConnected&&add({k:'slash',x:t.x+a*30+20,y:t.y,a:a-.2,c:c[0],c2:c[1],s:t.w*.42,life:.4})}
 else{anim(el,[{transform:'none'},{transform:'translateX(9%) rotate(5deg)'},{transform:'none'}],{duration:450});
  if(k==='orb'||k==='rock'){for(let j=0;j<3;j++){E.foe.isConnected&&add({k:'shot',x:h.x+h.w*.3,y:h.y,X:t.x,Y:t.y+(j-1)*24*u,arc:k==='rock'?90:26*j,c:c[0],c2:c[1],s:(k==='rock'?20:16)*u,rock:k==='rock',life:.5});tone([700-j*90],'sine',.12,.08);await wait(110)}await wait(290)}
  if(k==='beam'){tone([900,860,900,860],'sawtooth',.16,.04);E.foe.isConnected&&add({k:'beam',x:h.x+h.w*.3,y:h.y,X:t.x,Y:t.y,c:c[0],c2:c[1],s:22*u,life:.65});await wait(260)}
  if(k==='bolt'){tone([1200,500,1500,300],'square',.07,.05);E.foe.isConnected&&add({k:'bolt',x:h.x+h.w*.3,y:h.y,X:t.x,Y:t.y,c:c[0],c2:c[1],s:14*u,life:.5});await wait(200)}
  if(k==='slash'){for(const a of[-.7,.7]){tone([800],'sawtooth',.14,.05);E.foe.isConnected&&add({k:'slash',x:t.x,y:t.y,a,c:c[0],c2:c[1],s:t.w*.55,life:.42});await wait(150)}}}
}
function hit(c,n,big){const e=E.foe,t=mid(e,.5);F.hp=Math.max(0,F.hp-n);tone([160],'sawtooth',.22,.12);add({k:'glow',x:t.x,y:t.y,c:c[0],s:t.w*(big?.95:.6),life:.35});add({k:'ring',x:t.x,y:t.y,c:c[2],s:t.w*.7,life:.45});burst(t.x,t.y,c,big?46:22,t.w*.035);num(e,n,big?'#ffc400':'#fff',big);shake(big?16:8);
 anim(e,[{transform:'none',filter:'brightness(1)'},{transform:'translateX(8%) rotate(5deg)',filter:'brightness(2.4)'},{transform:'translateX(-4%)',filter:'brightness(1)'},{transform:'none'}],{duration:420});E.fh.style.width=F.hp/F.max*100+'%'}
function next(){do turn=(turn+1)%P.length;while(P[turn].hp<=0)}
/* 敵の こうげき：ためて（ひかる）→ ぞくせいの わざ。ほのお＝火の玉、みず＝水のビーム、しぜん＝はっぱ */
async function foeAtk(f,e,t){const c=ZC[f.z]||f.c,el=E.foe;tone([180,240],'triangle',.12,.06);
 add({k:'glow',x:e.x,y:e.y,c:c[0],s:e.w*.5,life:.5});anim(el,[{transform:'none'},{transform:'translateX(7%) scale(1.07,.93)'},{transform:'translateX(7%) scale(.97,1.06)'}],{duration:420});await wait(420);
 anim(el,[{transform:'translateX(7%)'},{transform:'translateX(-18%) scale(1.06)'},{transform:'none'}],{duration:520});
 if(f.z==='w'){tone([600,500,700],'sine',.12,.05);add({k:'beam',x:e.x-e.w*.25,y:e.y,X:t.x,Y:t.y,c:c[0],c2:c[1],s:20,life:.55});for(let i=0;i<10;i++)add({k:'dot',x:t.x+R(-30,30),y:t.y+R(-20,20),vx:R(-160,160),vy:R(-260,-60),g:500,c:c[i%2],s:R(4,9),life:.7})}
 else if(f.z==='n'){for(let i=0;i<5;i++){add({k:'shot',x:e.x-e.w*.3,y:e.y+R(-30,30),X:t.x+R(-20,20),Y:t.y+R(-20,20),arc:R(-60,60),c:c[0],c2:c[1],s:11,life:.55});tone([520+i*40],'sine',.06,.04);await wait(70)}}
 else{for(let i=0;i<3;i++){add({k:'shot',x:e.x-e.w*.3,y:e.y-20,X:t.x,Y:t.y+(i-1)*14,arc:50+i*20,c:c[0],c2:c[1],s:20,life:.55});tone([220-i*30],'sawtooth',.1,.05);await wait(90)}}
 await wait(450)}
function super_(c){const t=mid(E.foe,.5);add({k:'glow',x:t.x,y:t.y,c:c[0],s:t.w*1.1,life:.5});for(const d of[0,120])setTimeout(()=>E.root.isConnected&&add({k:'ring',x:t.x,y:t.y,c:c[d?1:0],s:t.w*.9,life:.5}),d);burst(t.x,t.y,c,30,t.w*.03,'star');shake(16)}
async function submit(){if(busy||!val)return;const id=run,right=+val===Q.a;busy=true;hud();
 if(right){okN++;combo++;tone([880,1175],'square',.09,.05);E.msg.textContent=combo>=2?`せいかい！ ${combo}れんぞく！`:'せいかい！';
  if(combo>=3&&alive().length>1){combo=0;call('がったい こうげき！！','#ffc400',1300);tone([523,659,784,1047],'square',.12,.06);await wait(750);if(gone(id))return;const a=alive();await Promise.all(a.map(p=>strike(p,P.indexOf(p))));if(gone(id))return;hit(['#ffc400','#ff5a1f','#ffffff'],Math.round(a.reduce((s,p)=>s+p.at*zm(p.z,FOE[wi].z),0)*1.6)+R(0,4),true)}
  else{const p=P[turn],m=zm(p.z,FOE[wi].z),cr=Date.now()-Q.t0<4000;call(moveOf(p.c)+'！',p.col[0],1000);await strike(p,turn);if(gone(id))return;hit(p.col,Math.round(p.at*1.6*m*(cr?1.2:1))+R(0,4),cr||m>1);
   if(m>1)super_(ZC[p.z]||p.col);if(m!==1||cr){call(m>1?'こうかは ばつぐん！':cr?'すばやい！ クリティカル！':'こうかは いまひとつ…',m>1||cr?'#ffc400':'#b9c5ea',900)}}
  await wait(850);if(gone(id))return;if(F.hp<=0)return down(id);next();ask()}
 else{combo=0;const f=FOE[wi],a=alive(),p=a[R(0,a.length-1)],i=P.indexOf(p),el=H(i);E.msg.textContent=`おしい！ こたえは ${Q.a}`;tone([220],'triangle',.2,.08);call(`${f.n}の こうげき！`,'#ff9aa8',1000);await wait(500);if(gone(id))return;
  const t=mid(el,.5),e=mid(E.foe,.5);await foeAtk(f,e,t);if(gone(id))return;
  const n=Math.max(4,Math.round((f.at*foeF()-p.df*.35)*zm(f.z,p.z))+R(0,3));p.hp=Math.max(0,p.hp-n);burst(t.x,t.y,ZC[f.z]||f.c,18,7,f.z==='w'?'dot':'shard');add({k:'ring',x:t.x,y:t.y,c:(ZC[f.z]||f.c)[0],s:t.w*.6,life:.4});num(el,n,'#ff9aa8');tone([200],'sawtooth',.2,.08);shake(6);anim(el,[{transform:'none'},{transform:'translateX(-12%) rotate(-7deg)'},{transform:'none'}],{duration:380});hud();
  await wait(1500);if(gone(id))return;if(!alive().length){P.forEach(p=>p.hp=p.max);call('みんな ふっかつ！','#8dffb8',1200);hud();await wait(1100);if(gone(id))return}
  if(P[turn].hp<=0)next();ask()}}
async function down(id){const e=E.foe,f=FOE[wi],t=mid(e,.5);tone([400,300,200,120],'sawtooth',.16,.08);call(`${f.n}を たおした！`,'#ffc400',1100);
 for(let i=0;i<(f.boss?6:3);i++)setTimeout(()=>{if(gone(id))return;burst(t.x+R(-60,60),t.y+R(-60,60),[...f.c,'#fff'],20,t.w*.04,i%2?'shard':'star');add({k:'glow',x:t.x+R(-50,50),y:t.y+R(-50,50),c:f.c[0],s:t.w*.45,life:.3});shake(7)},i*170);
 const h=mid(H(P.indexOf(alive()[0]||P[0])),.5),dx=h.x-t.x,dy=h.y-t.y,nw=f.id?getFoe(f.id):false;if(f.id)(FOE.got=FOE.got||[]).push({f,nw});ctx.save();
 e.animate([{transform:'none',opacity:1,filter:'brightness(1)'},{transform:'scale(1.08)',opacity:1,filter:'brightness(3)',offset:.35},{transform:'scale(.22)',opacity:1,filter:'brightness(4) drop-shadow(0 0 20px #fff)',offset:.62},{transform:`translate(${dx}px,${dy}px) scale(.06)`,opacity:0,filter:'brightness(4)'}],{duration:f.boss?1700:1300,fill:'forwards',easing:'ease-in'});
 setTimeout(()=>{if(gone(id))return;burst(h.x,h.y,['#ffc400','#fff',(ZC[f.z]||f.c)[0]],26,8,'star');add({k:'ring',x:h.x,y:h.y,c:'#ffc400',s:h.w*.8,life:.5});tone([784,988,1319],'square',.1,.05);call(nw?`${f.n}を ゲット！`:`${f.n}を また ゲット！`,'#ffc400',1300)},f.boss?1650:1250);
 P.forEach((p,i)=>p.hp>0&&anim(H(i),[{transform:'none'},{transform:'translateY(-22%)'},{transform:'none'},{transform:'translateY(-14%)'},{transform:'none'}],{duration:900,delay:500+i*90}));
 await wait(f.boss?3200:2700);if(gone(id))return;if(wi<FOE.length-1){wi++;next();spawn(id)}else win()}
function win(){run++;tone([523,523,523,698,880,784,880,1047],'square',.14,.06);const x=okN*3+10,up=P.map(p=>ctx.addXP(p.c.s,x)),n=st().st+1;st().st=n;ctx.save();
 E.over.innerHTML=`<div><h2 class="d">しょうり！</h2><p>${okN}もん せいかい！ ステージ ${n}を クリアしたよ。</p><div class="bt-win">${P.map((p,i)=>`<div><img src="${ctx.src(p.c)}" alt="">${esc(p.c.m)}<em>+${x} けいけんち</em>${up[i]&&up[i].to>up[i].from?`<em>Lv.${up[i].to}に アップ！</em>`:''}</div>`).join('')}</div>${(FOE.got||[]).length?`<p class="bt-gt">ゲットした てき</p><div class="bt-gl">${FOE.got.map(g=>`<div><img src="img/e/${g.f.id}.webp" alt="">${esc(g.f.n)}${g.nw?'<em>NEW!</em>':''}</div>`).join('')}</div>`:''}<div class="acts"><button class="pri" data-act="battle">つぎの ステージへ</button><button class="sec" data-act="foes">てき ずかん</button><button class="sec" data-act="zukan">なかまを かえる</button><button class="sec" data-act="home">ホームへ</button></div></div>`;E.over.hidden=false;E.over.querySelector('button').focus()}
function key(k){if(busy)return;if(k==='ok')return submit();val=k==='del'?val.slice(0,-1):(val+k).slice(0,4);tone([500],'square',.04,.03);E.q.querySelector('i').textContent=val}
document.addEventListener('keydown',e=>{if(!E.root||!E.root.isConnected||!E.over.hidden)return;if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('del');else if(e.key==='Enter'&&!e.target.closest('.bt-snd,header')){e.preventDefault();key('ok')}});
return{open,place,list:()=>ENE.map(e=>({...e,img:'img/e/'+e.id+'.webp'})),ene,city:ctx.city,daily:g=>{const D=DAILY(g);return [...D.low,...D.mid].map(e=>e.id)}}};
