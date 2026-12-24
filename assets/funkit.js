(function(){
const style=document.createElement('style');
style.textContent=`
#fkBar{position:fixed;left:8px;bottom:74px;z-index:9999;display:flex;flex-direction:column;gap:8px}
#fkBar button{background:#14532d;color:#fff;border:2px solid #facc15;border-radius:12px;padding:10px 12px;font-size:17px;font-weight:bold;box-shadow:0 2px 8px rgba(0,0,0,.35)}
#fkTools{position:fixed;left:8px;bottom:74px;z-index:10000;display:none;flex-direction:column;gap:6px;background:#fff;padding:10px;border-radius:14px;box-shadow:0 4px 20px rgba(0,0,0,.35)}
#fkTools button{background:#f3f4f6;color:#222;border:0;border-radius:9px;padding:10px 14px;font-size:17px;text-align:right}
#fkTools button.on{background:#facc15}
#fkCanvas{position:fixed;inset:0;z-index:9990;pointer-events:none;touch-action:none}
#fkMsg{position:fixed;inset:0;z-index:10001;display:none;place-items:center;font-size:58px;font-weight:bold;color:#b45309;text-shadow:2px 2px #fff;pointer-events:none;text-align:center}
#fkFun{position:fixed;inset:0;z-index:10002;display:none;place-items:center;background:rgba(0,0,0,.45)}
#fkBox{background:#fff;width:92%;max-width:520px;border-radius:18px;padding:16px;color:#222}
#fkBox .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#fkBox .grid button{padding:16px;font-size:18px;background:#f3f4f6;border:0;border-radius:12px}
#fkBig{width:100%;padding:18px;font-size:24px;background:#facc15;border:0;border-radius:12px;margin-top:10px;font-weight:bold}
.fkRain{position:fixed;top:-60px;z-index:10003;pointer-events:none;animation:fkFall 3s linear forwards}
@keyframes fkFall{to{transform:translateY(110vh) rotate(360deg)}}
`;
document.head.appendChild(style);

const canvas=document.createElement('canvas');canvas.id='fkCanvas';document.body.appendChild(canvas);
const ctx=canvas.getContext('2d');
function resize(){canvas.width=innerWidth;canvas.height=innerHeight}
addEventListener('resize',resize);resize();

const bar=document.createElement('div');bar.id='fkBar';
bar.innerHTML=`<button id="fkOpenTools">✏️ اوزار</button><button id="fkPraise">👏 شاباش</button><button id="fkStars">⭐ 0</button><button id="fkOpenFun">🎉 فن کٹ</button>`;
document.body.appendChild(bar);

const tools=document.createElement('div');tools.id='fkTools';
tools.innerHTML=`
<button data-t="pen">✏️ قلم</button>
<button data-t="high">🖍️ ہائی لائٹر</button>
<button data-t="rect">▭ ڈبہ</button>
<button data-t="circle">◯ دائرہ</button>
<button data-t="laser">🔴 لیزر</button>
<button data-t="erase">🧽 مٹائیں</button>
<label style="font-size:17px">رنگ <input type="color" id="fkColor" value="#ff0000"></label>
<button id="fkClear">🗑️ سب صاف کریں</button>
<button id="fkCloseTools">✕ بند کریں</button>`;
document.body.appendChild(tools);

const msg=document.createElement('div');msg.id='fkMsg';document.body.appendChild(msg);
function show(t){msg.textContent=t;msg.style.display='grid';setTimeout(()=>msg.style.display='none',2500)}

const fun=document.createElement('div');fun.id='fkFun';
fun.innerHTML=`<div id="fkBox">
<h2 style="margin:0 0 12px">🎉 فن کٹ <button id="fkCloseFun" style="float:left;background:#fee2e2;border:0;border-radius:8px;padding:8px 12px">✕ بند کریں</button></h2>
<div class="grid">
<button data-r="🎉,🎊,✨">🎉 کنفیٹی</button>
