(function(){
function build(){
if(document.getElementById('fkToggle'))return;
const st=document.createElement('style');
st.textContent=`#fkToggle{position:fixed;right:0;bottom:150px;z-index:2147483647;background:#123c2b;color:#fff;border:2px solid #f2b705;border-right:none;font-size:16px;font-weight:700;border-radius:999px 0 0 999px;padding:10px 12px;box-shadow:0 3px 10px rgba(0,0,0,.3)}
#fkBar{position:fixed;right:8px;bottom:78px;z-index:2147483647;display:none;flex-direction:column;align-items:flex-end;gap:8px}
#fkBar button{background:#fff;border:2px solid #1f7a4d;color:#123;font-size:17px;font-weight:700;border-radius:999px;padding:9px 14px;box-shadow:0 3px 10px rgba(0,0,0,.25)}
#fkTools,#fkPraiseBar{position:fixed;right:8px;bottom:78px;z-index:2147483647;background:#123c2b;color:#fff;border:2px solid #f2b705;border-radius:16px;padding:12px;display:none;flex-direction:column;gap:8px;box-shadow:0 5px 18px rgba(0,0,0,.35);width:230px}
#fkTools button,#fkPraiseBar button{font-size:17px;padding:9px 12px;border-radius:10px;border:1px solid #2e7d5b;background:#1a5c40;color:#fff;width:100%}
#fkTools button.on{background:#f2b705;color:#123;font-weight:700}
#fkPraiseBar .gold{background:#f2b705;color:#123;font-weight:800}
#fkMeterWrap{background:rgba(255,255,255,.2);border-radius:999px;height:14px;overflow:hidden}
#fkMeter{background:#f2b705;height:100%;width:0%;transition:width .4s}
#fkStarsRow{font-size:28px;text-align:center;letter-spacing:3px;cursor:pointer}
#fkCanvas{position:fixed;inset:0;z-index:2147483646;pointer-events:none;touch-action:none}
#fkMsg{position:fixed;top:38%;left:50%;transform:translate(-50%,-50%);z-index:2147483647;background:#14532d;border:4px solid #f2b705;color:#ffe082;border-radius:22px;padding:22px 38px;display:none;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#fkMsg .ar{font-size:52px;font-weight:800;line-height:1.3}
#fkMsg .en{font-size:24px;font-weight:700;color:#fff}
#fkFun{position:fixed;top:0;right:0;bottom:0;z-index:2147483647;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center}
#fkBox{background:#fff;border-radius:20px;padding:18px;width:min(92vw,200px);height:100vh;overflow:auto;text-align:center}
#fkBox .grid{display:grid;grid-template-columns:1fr ;gap:9px}
#fkBox button{font-size:18px;padding:12px 6px;border-radius:13px;border:1px solid #ccc;background:#fff8e6}
#fkBig{font-size:76px;min-height:105px}
.fkPiece{position:fixed;top:-40px;z-index:2147483647;font-size:30px;pointer-events:none;animation:fkFall 2.6s linear forwards}
@keyframes fkFall{to{transform:translateY(110vh) rotate(540deg);opacity:.9}}`;
document.documentElement.appendChild(st);
const cv=document.createElement('canvas');cv.id='fkCanvas';document.documentElement.appendChild(cv);
const ctx=cv.getContext('2d');let tool='',color='#e53935',draw=false,sx=0,sy=0,snap=null;
function resize(){const img=cv.width?ctx.getImageData(0,0,cv.width,cv.height):null;cv.width=innerWidth;cv.height=innerHeight;if(img)ctx.putImageData(img,0,0)}
addEventListener('resize',resize);resize();
const tg=document.createElement('button');tg.id='fkToggle';tg.textContent='🎉 کھولیں ˄';document.documentElement.appendChild(tg);
const bar=document.createElement('div');bar.id='fkBar';
bar.innerHTML='<button id="fkHide">چھپائیں ˅</button><button id="fkOpenTools">✏️ اوزار</button><button id="fkOpenPraise">⭐ شاباش بار</button><button id="fkOpenFun">🎉 فن کٹ</button>';
document.documentElement.appendChild(bar);
function openBar(){bar.style.display='flex';tg.style.display='none'}
function closeBar(){bar.style.display='none';tg.style.display='block'}
tg.onclick=openBar;
const tools=document.createElement('div');tools.id='fkTools';
tools.innerHTML=`<button data-t="pen">✏️ قلم</button><button data-t="high">🖍️ ہائی لائٹر</button><button data-t="rect">▭ ڈبہ</button><button data-t="circle">○ دائرہ</button><button data-t="laser">🔴 لیزر</button><button data-t="erase">🧽 مٹائیں</button><label style="font-size:17px">رنگ <input id="fkColor" type="color" value="#e53935" style="width:55px;height:38px"></label><button id="fkClear">🗑️ سب صاف کریں</button><button id="fkCloseTools">✕ بند کریں</button>`;
document.documentElement.appendChild(tools);
const pb=document.createElement('div');pb.id='fkPraiseBar';
pb.innerHTML=`<div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px"><span>⭐ شاباش بار (Praise)</span><span id="fkPct">0%</span></div>
<div style="font-size:15px">ستارے میٹر، کل <span id="fkCount">0</span> ستارے</div>
<div id="fkMeterWrap"><div id="fkMeter"></div></div>
<div style="display:flex;gap:7px"><button id="fkPlus1" class="gold">⭐ +1 ستارہ</button><button id="fkPlus10" class="gold">+10 ستارے</button></div>
<div id="fkStarsRow"><span data-s="1">☆</span><span data-s="2">☆</span><span data-s="3">☆</span><span data-s="4">☆</span><span data-s="5">☆</span></div>
<button data-p="مَا شَاءَ الله|!Mashallah">مَا شَاءَ الله</button>
<button data-p="أَحْسَنْتَ|!Ahsant, Well done">أَحْسَنْتَ</button>
<button data-p="بَارَكَ اللهُ فِيكَ|!Barakallahu feek">بَارَكَ اللهُ فِيكَ</button>
<button data-p="شاباش|!Shabash, Great job">شاباش</button>
<button data-p="ممتاز|!Mumtaz, Excellent">ممتاز</button>
<button data-p="جَزَاكَ اللهُ خَيْرًا|!Jazakallahu khairan">جَزَاكَ اللهُ خَيْرًا</button>
<button data-p="بہت خوب|!Very good">بہت خوب</button>
<button id="fkResetStars">↺ میٹر صفر کریں</button>
<button id="fkClosePraise">✕ بند کریں</button>`;
document.documentElement.appendChild(pb);
const msg=document.createElement('div');msg.id='fkMsg';document.documentElement.appendChild(msg);
let msgT=null;
function show(ar,en){msg.innerHTML='<div class="ar">'+ar+'</div><div class="en">'+en+'</div>';msg.style.display='block';clearTimeout(msgT);msgT=setTimeout(()=>msg.style.display='none',2600)}
const fun=document.createElement('div');fun.id='fkFun';
fun.innerHTML=`<div id="fkBox"><h2 style="margin:0 0 12px">🎉 فن کٹ <button id="fkCloseFun" style="float:left">✕</button></h2><div class="grid">
<button data-r="🎉,🎊,✨">🎉 کنفیٹی</button><button data-r="⭐,🌟,✨">⭐ ستارے</button>
<button data-r="❤️,💖,💕">❤️ دل</button><button data-r="🌸,🌺,🌼">🌸 پھول</button>
<button data-r="🎈,🎈,🎈">🎈 غبارے</button><button data-r="🏆,🥇,👏">🏆 ٹرافی</button>
<button id="fkDice">🎲 پاسا</button><button id="fkWheel">🎡 پہیہ</button>
<button id="fkTimer">⏱️ 30 سیکنڈ</button><button id="fkPick">🙋 نام چنیں</button>
</div><div id="fkBig">🎉</div><div id="fkText" style="font-size:24px;font-weight:700"></div></div>`;
document.documentElement.appendChild(fun);
const big=fun.querySelector('#fkBig'),txt=fun.querySelector('#fkText');
function rain(list){for(let i=0;i<45;i++){const s=document.createElement('span');s.className='fkPiece';s.textContent=list[i%list.length];s.style.left=Math.random()*96+'vw';s.style.animationDelay=(Math.random()*.7)+'s';document.documentElement.appendChild(s);setTimeout(()=>s.remove(),3800)}}
let stars=0;
function setStars(n){stars=Math.max(0,n);const pct=Math.min(100,stars*2);document.getElementById('fkCount').textContent=stars;document.getElementById('fkPct').textContent=pct+'%';document.getElementById('fkMeter').style.width=pct+'%';if(pct>=100)show('🏆 ممتاز','!Meter full, 100%')}
document.getElementById('fkPlus1').onclick=()=>{setStars(stars+1);rain(['⭐','🌟','✨'])};
document.getElementById('fkPlus10').onclick=()=>{setStars(stars+10);rain(['⭐','🎉','👏'])};
document.getElementById('fkResetStars').onclick=()=>{setStars(0);pb.querySelectorAll('#fkStarsRow span').forEach(s=>s.textContent='☆')};
pb.querySelectorAll('#fkStarsRow span').forEach(s=>s.onclick=()=>{const n=+s.dataset.s;pb.querySelectorAll('#fkStarsRow span').forEach(x=>x.textContent=(+x.dataset.s<=n?'⭐':'☆'));setStars(stars+n);show('⭐'.repeat(n),'!'+n+' stars');rain(['⭐','🌟','✨'])});
pb.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const a=b.dataset.p.split('|');show(a[0],a[1]);setStars(stars+1);rain(['🎉','⭐','👏'])});
document.getElementById('fkHide').onclick=closeBar;
document.getElementById('fkOpenTools').onclick=()=>{tools.style.display='flex';bar.style.display='none'};
document.getElementById('fkCloseTools').onclick=()=>{tools.style.display='none';tool='';cv.style.pointerEvents='none';openBar()};
document.getElementById('fkOpenPraise').onclick=()=>{pb.style.display='flex';bar.style.display='none'};
document.getElementById('fkClosePraise').onclick=()=>{pb.style.display='none';openBar()};
document.getElementById('fkOpenFun').onclick=()=>fun.style.display='flex';
document.getElementById('fkCloseFun').onclick=()=>fun.style.display='none';
fun.onclick=e=>{if(e.target===fun)fun.style.display='none'};
tools.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tool=b.dataset.t;tools.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');cv.style.pointerEvents='auto'});
document.getElementById('fkColor').oninput=e=>color=e.target.value;
document.getElementById('fkClear').onclick=()=>ctx.clearRect(0,0,cv.width,cv.height);
function pos(e){return[e.clientX,e.clientY]}
cv.addEventListener('pointerdown',e=>{if(!tool)return;draw=true;[sx,sy]=pos(e);snap=ctx.getImageData(0,0,cv.width,cv.height);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!draw)return;const[x,y]=pos(e);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineCap='round';
if(tool==='pen'){ctx.globalAlpha=1;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(x,y);ctx.stroke();sx=x;sy=y}
else if(tool==='high'){ctx.globalAlpha=.35;ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(x,y);ctx.stroke();sx=x;sy=y;ctx.globalAlpha=1}
else if(tool==='erase'){ctx.clearRect(x-22,y-22,44,44)}
else if(tool==='laser'){ctx.putImageData(snap,0,0);ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill()}
else{ctx.putImageData(snap,0,0);ctx.lineWidth=4;ctx.beginPath();if(tool==='rect')ctx.rect(sx,sy,x-sx,y-sy);else ctx.ellipse((sx+x)/2,(sy+y)/2,Math.abs(x-sx)/2,Math.abs(y-sy)/2,0,0,7);ctx.stroke()}});
cv.addEventListener('pointerup',()=>{draw=false;if(tool==='laser'&&snap)ctx.putImageData(snap,0,0)});
fun.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const l=b.dataset.r.split(',');big.textContent=l[0];txt.textContent='شاباش!';rain(l)});
document.getElementById('fkDice').onclick=()=>{big.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][Math.floor(Math.random()*6)];txt.textContent='پاسا'};
document.getElementById('fkWheel').onclick=()=>{const a=['⭐ اسٹار','👏 شاباش','🎉 کنفیٹی','😊 مسکراہٹ','🏆 ٹرافی','🌸 پھول'];big.textContent='🎡';txt.textContent=a[Math.floor(Math.random()*a.length)]};
let tm=null;document.getElementById('fkTimer').onclick=()=>{let n=30;clearInterval(tm);big.textContent=n;txt.textContent='سیکنڈ باقی';tm=setInterval(()=>{n--;big.textContent=n;if(n<=0){clearInterval(tm);big.textContent='⏰';txt.textContent='وقت ختم!';rain(['🎉','⭐','👏'])}},1000)};
document.getElementById('fkPick').onclick=()=>{const n=prompt('بچوں کے نام لکھیں، ہر نام کے بعد کوما , لگائیں');if(!n)return;const a=n.split(',').map(x=>x.trim()).filter(Boolean);big.textContent='🙋';txt.textContent=a[Math.floor(Math.random()*a.length)]};
}
build();setInterval(build,1000);
})();
setInterval(function(){var t=document.getElementById('fkToggle');if(t){t.textContent='⭐';t.style.width='48px';t.style.height='48px';t.style.padding='0';t.style.borderRadius='50%';t.style.fontSize='20px';t.style.right='18px';t.style.left='auto';t.style.bottom='92px';t.style.background='#1b2a4a';t.style.border='2px solid #f2b705';t.style.opacity='1';t.style.textAlign='center';}},500);
