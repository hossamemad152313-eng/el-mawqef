/* «على القسط» — طبقة القصة فوق اللعبة */
(()=>{
const KEY='mawqef.story';let Q={};try{Q=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(Q))}catch(e){}};
const css=document.createElement('style');css.textContent=`
body.cining .btn,body.cining .hud,body.cining #mm,body.cining #cpbtn,body.cining #quest{display:none!important}
#cine{position:fixed;inset:0;z-index:60;display:none;direction:rtl;font-family:inherit;color:#fff;cursor:pointer}
#cine .shade{position:absolute;inset:0;background:rgba(8,14,38,.55)}
#cine canvas{position:absolute;inset:0;width:100%;height:100%}
#cine .bar{position:absolute;left:0;right:0;height:11%;background:#000}
#cine .say{position:absolute;left:8%;right:8%;bottom:13%;text-align:center;font-size:clamp(15px,4.6vh,26px);text-shadow:0 2px 6px #000;line-height:1.6}
#cine .who{display:block;color:#ffcc33;font-weight:bold;font-size:.8em}
#cine .hint{position:absolute;bottom:3%;left:12px;font-size:12px;color:#aaa}
#cine .skip{position:absolute;top:2%;left:10px;background:#222;color:#fff;border:1px solid #666;border-radius:8px;padding:4px 14px;font:inherit}
#cine .ch{display:block;margin:8px auto;min-width:220px;background:#1b1f2a;color:#fff;border:2px solid #ffcc33;border-radius:12px;padding:8px 18px;font:inherit;font-size:.85em}`;
document.head.appendChild(css);
const el=document.createElement('div');el.id='cine';el.innerHTML='<div class="shade"></div><canvas></canvas><div class="bar" style="top:0"></div><div class="bar" style="bottom:0"></div><div class="say"></div><button class="skip">تخطّي ⏭</button><div class="hint">دوس عشان تكمّل</div>';
document.body.appendChild(el);
const say=el.querySelector('.say'),cv=el.querySelector('canvas'),g=cv.getContext('2d');
const drops=Array.from({length:140},()=>[Math.random(),Math.random(),.5+Math.random()]);
let shot=null,t0=0,last=0,queue=[],done=null,rain=false,actor=null,base=null;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* نقطة بالنسبة للعربية: f لقدام، r يمين، y ارتفاع */
function rel(f,y,r){const s=Math.sin(st.h),c=Math.cos(st.h);return V(st.x+s*f-c*r,y,st.z+c*f+s*r)}
function show(list,end){queue=list.slice();done=end;el.style.display='block';document.body.classList.add('cining');next()}
function next(){const q=queue.shift();if(!q)return finish();shot=q;t0=performance.now();rain=q.rain!==false;
 say.innerHTML=(q.who?'<span class="who">'+q.who+'</span>':'')+(q.text||'');
 el.querySelector('.hint').style.display=q.ch?'none':'block';
 if(q.ch)q.ch.forEach(c=>{const b=document.createElement('button');b.className='ch';b.textContent=c[0];b.onclick=e=>{e.stopPropagation();c[1]();next()};say.appendChild(b)});
 if(q.go)q.go()}
function finish(){const f=done;done=null;shot=null;queue=[];el.style.display='none';document.body.classList.remove('cining');if(f)f()}
el.onclick=()=>{if(shot&&!shot.ch&&performance.now()-t0>350)next()};
el.querySelector('.skip').onclick=e=>{e.stopPropagation();const i=queue.findIndex(q=>q.ch);if(shot&&shot.ch)return;if(i<0){queue.forEach(q=>q.go&&q.go());finish()}else{queue.splice(0,i).forEach(q=>q.go&&q.go());next()}};
function frame(){const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;if(!shot)return;const k=Math.min(1,(now-t0)/(shot.dur||5000));
 if(shot.tick)shot.tick(k,dt);if(shot.cam){const[a,b,l]=shot.cam();C.position.lerpVectors(a,b,k*k*(3-2*k));C.lookAt(l)}
 const W=cv.width=innerWidth,H=cv.height=innerHeight;el.querySelector('.shade').style.display=rain?'block':'none';if(!rain)return;
 g.strokeStyle='rgba(190,210,255,.45)';g.beginPath();for(const d of drops){d[1]=(d[1]+dt*d[2]*1.6)%1;const x=d[0]*W,y=d[1]*H;g.moveTo(x,y);g.lineTo(x-4,y+18*d[2])}g.stroke()}
const draw=R.render.bind(R);R.render=(s,c)=>{if(s===S&&c===C){frame();if(window.STORY.tick)window.STORY.tick()}draw(s,c)};
function person(name){const d=PPL.find(p=>p.s===name&&p.t);if(!d)return new THREE.Group();PBAG.push(d);const p=mkPhoto();S.add(p);return p}
function place(){const s=STOPS[0];envShow(false);$('garage').style.display='none';st.mode='cine';st.x=s.px;st.z=s.pz;st.h=Math.atan2(s.tx,s.tz);st.v=0;BUS.position.set(st.x,0,st.z);BUS.rotation.y=st.h}
function intro(end){place();const look=(y=1.2,f=0,r=0)=>rel(f,y,r);let p0;
 show([
  {text:'القاهرة.. الساعة ٢ بالليل.',cam:()=>[rel(-40,32,26),rel(-16,14,14),look(1)]},
  {who:'كريم',text:'تلاتين ألف جنيه.. وسبع أيام. لو القسط ما اتدفعش، عربية أبويا هتتسحب.',cam:()=>[rel(9,2.2,5),rel(6,1.7,3.4),look(1.2)]},
  {who:'راجل عجوز',text:'اطلع يا ابني.. ومتبصش وراك!',dur:2600,go:()=>{actor=person('old_gray');p0=rel(-9,0,3.2)},
   tick:k=>{const b=rel(.3,0,1.6);actor.position.lerpVectors(p0,b,k);actor.rotation.y=Math.atan2(b.x-p0.x,b.z-p0.z);actor.userData.cw.set(k*26,k<1?.6:0,0,0)},cam:()=>[rel(5,2.4,7),rel(4,2,5.5),look(1.1,-2,1.5)]},
  {who:'كريم',text:'على فين يا حاج؟',dur:3500,go:()=>{if(actor)S.remove(actor);base=[st.x,st.z]},tick:k=>{st.x=base[0]+Math.sin(st.h)*k*18;st.z=base[1]+Math.cos(st.h)*k*18;BUS.position.set(st.x,0,st.z)},cam:()=>[rel(-9,3.4,-1),rel(-7,2.6,1),look(1.2,4)]},
  {who:'راجل عجوز',text:'أي حتة.. بعيدة.',cam:()=>[rel(7,1.9,-2.5),rel(5.5,1.8,-2),look(1.5)]},
  {text:'نزل بعد محطتين من غير ما يدفع.. ونسي على الكنبة شنطة 💼',cam:()=>[rel(2,3,7),rel(.5,2.4,4.5),look(1)]},
  {who:'كريم',text:'فلوس تسدد القسط عشر مرات!.. وإيه دي؟ <b>صورة أبويا؟!</b>',cam:()=>[rel(6,1.6,1.5),rel(3.8,1.6,1),look(1.4)]},
  {text:'<b style="font-size:2.2em;color:#ffcc33">على القسط</b>',rain:true,cam:()=>[rel(-6,2,0),rel(-30,26,0),look(1,6)]}],
  ()=>{Q.intro=1;keep();startDrive();if(end)end()})}
window.STORY={Q,keep,show,intro,person,rel,tick:null};
const go=$('go'),old=go.onclick;go.onclick=e=>{old.call(go,e);if(!Q.intro)setTimeout(()=>intro(window.STORY.day1),300)};
})();

/* ===== اليوم الأول: القسط ومزاج الركاب ===== */
(()=>{
const S7=window.STORY,Q=S7.Q,GOAL=500,DEBT=30000;
const css=document.createElement('style');css.textContent=`#quest{position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(15,17,26,.85);color:#fff;border-right:4px solid #ffcc33;border-radius:10px;padding:6px 10px;font-size:12px;min-width:150px;line-height:1.7;pointer-events:none}#quest b{color:#ffcc33}#quest .m{height:6px;background:#333;border-radius:4px;overflow:hidden}#quest .m i{display:block;height:100%}`;
document.head.appendChild(css);
const box=document.createElement('div');box.id='quest';document.body.appendChild(box);
let on=false,prev=0,prevPax=0,earned=0,mood=100,html='';
function begin(){if(Q.day1)return;on=true;prev=st.money;prevPax=st.pax;earned=0;mood=100}
function end(){on=false;box.style.display='none';st.x=BUS.position.x;st.z=BUS.position.z;st.h=BUS.rotation.y;st.v=0;st.vx=st.vz=0;
 const s=Math.sin(st.h),c=Math.cos(st.h);const cam=(f,y,r)=>S7.rel(f,y,r);let man;
 S7.show([
  {text:'آخر الوردية.. حد خبّط على الإزاز.',rain:true,go:()=>{st.mode='cine';man=S7.person('blackshirt');man.position.copy(cam(1.2,0,2));man.rotation.y=Math.atan2(c,-s)},cam:()=>[cam(6,2.4,7),cam(3.5,1.9,4.5),cam(.8,1.1,1)]},
  {who:'راجل من رجالة المعلم شحتة',text:'مساء الخير يا أسطى.. فيه راجل عجوز ضايع مننا، ومعاه شنطة. <b>شفته؟</b>',cam:()=>[cam(2.6,1.8,4),cam(2.2,1.7,3.4),cam(1.2,1.4,2)]},
  {who:'كريم',text:'هترد تقول إيه؟',ch:[['«ما شفتش حد يا كابتن»',()=>Q.lied=1],['«يمكن.. ومين اللي بيسأل؟»',()=>Q.lied=0]],cam:()=>[cam(5,1.6,1),cam(4.4,1.6,1),cam(0,1.4,.5)]},
  {who:'راجل شحتة',text:'ماشي يا أسطى.. المعلم ما بينساش الوشوش.',go:()=>{},cam:()=>[cam(2,1.7,3.2),cam(3,2,5),cam(1,1.3,2)]},
  {text:'<b style="color:#ffcc33">اليوم الأول خلص</b><br>دفعت من القسط '+(Q.paid||0)+' ج من '+DEBT+'.. وفاضل ٦ أيام.',cam:()=>[cam(-8,3,0),cam(-26,20,0),cam(0,1,4)]}],
  ()=>{if(man)S.remove(man);Q.day1=1;S7.keep();startDrive()})}
S7.tick=()=>{
 const show=on&&st.mode==='drive';
 if(on){const d=st.money-prev;prev=st.money;
  if(d>0)earned+=d;
  if(d<0&&d>=-20&&st.pax){mood=Math.max(0,mood+d*1.5);if(mood<=0){dropSeated();st.pax=0;mood=100;toast('الركاب زعلوا ونزلوا! 😡')}}
  if(st.pax>prevPax)mood=100;prevPax=st.pax;
  if(earned>=GOAL&&st.mode==='drive'){Q.paid=(Q.paid||0)+earned;st.money-=Math.min(st.money,earned);prev=st.money;save();S7.keep();end();return}}
 box.style.display=show?'block':'none';if(!show)return;
 const face=mood>66?'😄':mood>33?'😐':'😡',col=mood>66?'#3c6':mood>33?'#fc3':'#e44';
 const h='<b>اليوم ١ من ٧</b><br>لمّ للقسط: '+Math.min(earned,GOAL)+' / '+GOAL+' ج<div class="m"><i style="width:'+Math.min(100,earned/GOAL*100)+'%;background:#ffcc33"></i></div>'+(st.pax?'مزاج الركاب '+face+'<div class="m"><i style="width:'+mood+'%;background:'+col+'"></i></div>':'روح الموقف وحمّل 🚏');
 if(h!==html){html=h;box.innerHTML=h}};
S7.day1=begin;
/* اللي شاف المقدمة قبل كده يكمّل اليوم الأول أول ما يسوق */
const sd=window.startDrive;window.startDrive=function(){sd();if(Q.intro&&!Q.day1&&!on)begin()};
})();
