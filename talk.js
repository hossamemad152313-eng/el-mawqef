/* كلام الناس حسب الموقف: فقاعة على الشاشة، وبصوت الموبايل لو عنده صوت عربي */
(()=>{const b=document.createElement('div');b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:64px;z-index:25;display:none;direction:rtl;background:#fff;color:#15110d;border-radius:14px;padding:5px 14px;font-size:14px;max-width:70vw;box-shadow:0 3px 10px #0008;pointer-events:none';document.body.appendChild(b);
const T={board:['صباح الفل يا أسطى','آخر الخط يا أسطى، ماشي؟','فاضي مكان جنب الشباك؟','يلا يا أسطى اتأخرنا على الشغل','الأجرة كام النهارده؟'],
 arrive:['على جنب هنا يا أسطى','تسلم إيدك يا أسطى','وصلنا الحمد لله','الباقي يا أسطى لو سمحت'],
 scrape:['براحة يا أسطى!','خد بالك من العربية اللي جنبك','إيه يا عم ما تفتّح!'],crash:['يا ساتر يا رب!','هتموّتنا يا أسطى!','نزّلني هنا، مش عايز أكمل','حد اتعوّر يا جماعة؟'],
 wall:['لبست في الحيطة يا أسطى!','إنت نايم ولا إيه؟'],red:['الإشارة حمرا يا أسطى!','هتجيب لنا مخالفة'],ped:['حاسب الراجل!','يا نهار أبيض.. إسعاف يا جماعة!'],jay:['حاسب يا أسطى، حد بيعدّي!','اللي بيعدّي من غير ما يبص ده!'],
 kamin:['كمين يا أسطى.. هدّي','طلّعوا البطايق يا جماعة'],kaminOut:['هننزل تاني؟ إحنا متأخرين','ربنا يستر، عدّيها على خير']};
let free=0,on=true;
function talk(k){const now=performance.now();if(now<free||!T[k])return;try{on=localStorage.getItem('mawqef.talk')!=='0'}catch(e){}if(!on)return;
 const inside=['scrape','crash','wall','red'].includes(k);if(inside&&!st.pax&&k!=='scrape')return;free=now+3500;const s=T[k][Math.random()*T[k].length|0];b.textContent='💬 '+s;b.style.display='block';clearTimeout(b.t);b.t=setTimeout(()=>b.style.display='none',2800);
 try{const sy=window.speechSynthesis,v=sy&&sy.getVoices().find(v=>/^ar/i.test(v.lang));if(v&&!AU.muted){const u=new SpeechSynthesisUtterance(s);u.voice=v;u.lang=v.lang;u.rate=1.1;u.volume=AU.vol;sy.cancel();sy.speak(u)}}catch(e){}}
window.TALK=talk;
/* بدل الأصوات العشوائية القديمة */
window.auSay=()=>{};
const MAP=[[/وصلت|نزل/,'arrive'],[/ركب/,'board'],[/حكّيت/,'scrape'],[/خبطة في المبنى/,'wall'],[/خبطة!/,'crash'],[/كسرت الإشارة/,'red'],[/خبطت واحد/,'ped'],[/كمين قدامك/,'kamin']];
const t0=window.toast;window.toast=function(m){const r=t0.apply(this,arguments),h=MAP.find(q=>q[0].test(String(m)));if(h)talk(h[1]);return r};
})();
