/* «على القسط» — طبقة القصة فوق اللعبة */
(()=>{
const KEY='mawqef.story';let Q={};try{Q=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(Q))}catch(e){}};
const css=document.createElement('style');css.textContent=`
body.cining .btn,body.cining .hud,body.cining #mm,body.cining #cpbtn,body.cining #quest{display:none!important}
#cine{position:fixed;inset:0;z-index:60;display:none;direction:rtl;font-family:inherit;color:#fff;cursor:pointer}
#cine .shade{position:absolute;inset:0;background:rgba(8,14,38,.55)}
#cine canvas{position:absolute;inset:0;width:100%;height:100%}
#cine .cbar{position:absolute;z-index:1;left:0;right:0;height:11%;background:#000}
#cine .say{z-index:2;position:absolute;left:8%;right:8%;bottom:13%;text-align:center;font-size:clamp(15px,4.6vh,26px);text-shadow:0 2px 6px #000;line-height:1.6}
#cine .who{display:block;color:#ffcc33;font-weight:bold;font-size:.8em}
#cine .hint{z-index:2;position:absolute;bottom:3%;left:12px;font-size:12px;color:#aaa}
#cine .skip{z-index:2;position:absolute;top:2%;left:10px;background:#222;color:#fff;border:1px solid #666;border-radius:8px;padding:4px 14px;font:inherit}
#cine .ch{display:block;margin:8px auto;min-width:220px;background:#1b1f2a;color:#fff;border:2px solid #ffcc33;border-radius:12px;padding:8px 18px;font:inherit;font-size:.85em}`;
document.head.appendChild(css);
const el=document.createElement('div');el.id='cine';el.innerHTML='<div class="shade"></div><canvas></canvas><div class="cbar" style="top:0"></div><div class="cbar" style="bottom:0"></div><div class="say"></div><button class="skip">تخطّي ⏭</button><div class="hint">دوس عشان تكمّل</div>';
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
/* أقرب شارع طويل ومستقيم للموقف، عشان المشهد يبقى على الأسفلت في الحارة اليمين */
let lane=null;
function lanePos(s){const i=lane.i,a=polyAt(i,s),b=polyAt(i,s+1.5),dx=(b.x-a.x)*lane.d,dz=(b.z-a.z)*lane.d,n=Math.hypot(dx,dz)||1,fx=dx/n,fz=dz/n,o=D.e[i][2]/4;return{x:a.x-fz*o,z:a.z+fx*o,h:Math.atan2(fx,fz)}}
function findLane(){const t=STOPS[0];let best=1e9;D.e.forEach((e,i)=>{const L=ECUM[i][ECUM[i].length-1];if(e[2]<8||L<80)return;const p=polyAt(i,15),q=polyAt(i,17),u=polyAt(i,60),w=polyAt(i,62),turn=Math.abs(Math.atan2(Math.sin(Math.atan2(w.x-u.x,w.z-u.z)-Math.atan2(q.x-p.x,q.z-p.z)),Math.cos(Math.atan2(w.x-u.x,w.z-u.z)-Math.atan2(q.x-p.x,q.z-p.z))));
  const m=Math.hypot(p.x-t.px,p.z-t.pz)+turn*600;if(m<best){best=m;lane={i,d:1,s:15}}})}
function setBus(p){st.x=p.x;st.z=p.z;st.h=p.h;st.v=0;st.vx=st.vz=0;BUS.position.set(p.x,0,p.z);BUS.rotation.y=p.h}
function place(){envShow(false);$('garage').style.display='none';st.mode='cine';findLane();setBus(lanePos(lane.s))}
function intro(end){place();const look=(y=1.2,f=0,r=0)=>rel(f,y,r);let p0;
 show([
  {text:'القاهرة.. الساعة ٢ بالليل.',cam:()=>[rel(-40,32,26),rel(-16,14,14),look(1)]},
  {who:'حسام',text:'تلاتين ألف جنيه.. وسبع أيام. لو القسط ما اتدفعش، عربية أبويا هتتسحب.',cam:()=>[rel(9,2.2,5),rel(6,1.7,3.4),look(1.2)]},
  {who:'راجل عجوز',text:'اطلع يا ابني.. ومتبصش وراك!',dur:2600,go:()=>{actor=person('old_gray');p0=ground(rel(-9,0,3.2))},
   tick:k=>{const b=rel(.3,0,1.6);b.y=p0.y;actor.position.lerpVectors(p0,b,k);actor.rotation.y=Math.atan2(b.x-p0.x,b.z-p0.z);actor.userData.cw.set(k*26,k<1?.6:0,0,0)},cam:()=>[rel(5,2.4,7),rel(4,2,5.5),look(1.1,-2,1.5)]},
  {who:'حسام',text:'على فين يا حاج؟',dur:3500,go:()=>{if(actor)S.remove(actor)},tick:k=>setBus(lanePos(lane.s+k*28)),cam:()=>[rel(-9,3.4,-1),rel(-7,2.6,1),look(1.2,4)]},
  {who:'راجل عجوز',text:'أي حتة.. بعيدة.',cam:()=>[rel(7,1.9,-2.5),rel(5.5,1.8,-2),look(1.5)]},
  {text:'نزل بعد محطتين من غير ما يدفع.. ونسي على الكنبة شنطة 💼',cam:()=>[rel(2,3,7),rel(.5,2.4,4.5),look(1)]},
  {who:'حسام',text:'فلوس تسدد القسط عشر مرات!.. وإيه دي؟ <b>صورة أبويا؟!</b>',cam:()=>[rel(6,1.6,1.5),rel(3.8,1.6,1),look(1.4)]},
  {text:'<b style="font-size:2.2em;color:#ffcc33">على القسط</b>',rain:true,cam:()=>[rel(-6,2,0),rel(-30,26,0),look(1,6)]}],
  ()=>{Q.intro=1;keep();startDrive();if(end)end()})}
/* يوقّف الشخصية على وش الأرض (الرصيف أعلى من الأسفلت) */
function ground(v){const rc=new THREE.Raycaster(new THREE.Vector3(v.x,.9,v.z),new THREE.Vector3(0,-1,0));rc.camera=C;
 const h=rc.intersectObjects(S.children.filter(o=>o!==BUS&&!o.userData.cw),true)[0];v.y=h?Math.max(0,h.point.y):0;return v}
window.STORY={Q,keep,show,intro,person,rel,ground,tick:null};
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
  {text:'آخر الوردية.. حد خبّط على الإزاز.',rain:true,go:()=>{st.mode='cine';man=S7.person('blackshirt');man.position.copy(S7.ground(cam(1.2,0,2)));man.rotation.y=Math.atan2(c,-s)},cam:()=>[cam(6,2.4,7),cam(3.5,1.9,4.5),cam(.8,1.1,1)]},
  {who:'راجل من رجالة المعلم شحتة',text:'مساء الخير يا أسطى.. فيه راجل عجوز ضايع مننا، ومعاه شنطة. <b>شفته؟</b>',cam:()=>[cam(2.6,1.8,4),cam(2.2,1.7,3.4),cam(1.2,1.4,2)]},
  {who:'حسام',text:'هترد تقول إيه؟',ch:[['«ما شفتش حد يا كابتن»',()=>Q.lied=1],['«يمكن.. ومين اللي بيسأل؟»',()=>Q.lied=0]],cam:()=>[cam(5,1.6,1),cam(4.4,1.6,1),cam(0,1.4,.5)]},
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

/* ===== اليوم التاني: أول مطاردة ===== */
(()=>{
const S7=window.STORY,Q=S7.Q,TIME=45;
const box=document.createElement('div');box.id='chase';box.style.cssText='position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(40,8,8,.88);color:#fff;border-right:4px solid #e44;border-radius:10px;padding:6px 10px;font-size:12px;min-width:150px;line-height:1.7;pointer-events:none';document.body.appendChild(box);
const css=document.createElement('style');css.textContent='body.cining #chase{display:none!important}';document.head.appendChild(css);
let run=false,busy=false,car=null,trail=[],D=0,D0=0,cd=0,t=0,last=0;
const sd=window.startDrive;
function at(d){let i=trail.length-1;while(i>0&&trail[i-1].d>d)i--;const b=trail[i],a=trail[Math.max(0,i-1)],k=b.d>a.d?Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d))):0;return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,h:Math.atan2(b.x-a.x,b.z-a.z)}}
function place(){const p=at(cd);car.position.set(p.x,0,p.z);car.rotation.y=p.h}
function reset(gap){const s=Math.sin(st.h),c=Math.cos(st.h);trail=[{x:st.x-s*gap,z:st.z-c*gap,d:0},{x:st.x,z:st.z,d:gap}];D=D0=gap;cd=0;place()}
function start(){busy=true;car=inst1(TPL.vaz?'vaz':'sedan').g;S.add(car);const gap=Q.lied?32:22;reset(gap);
 const v=(f,y,r)=>()=>[S7.rel(f,y,r),S7.rel(f*.8,y*.9,r*.8),S7.rel(-gap*.4,1,0)];
 S7.show([
  {text:'<b style="color:#ffcc33">اليوم التاني</b><br>صباح عادي.. لحد ما حسام بص في المراية.',rain:false,go:()=>{st.mode='cine'},cam:v(9,4,6)},
  {who:'حسام',text:Q.lied?'العربية الحمرا دي ورايا من الصبح.. شكلهم ما صدقونيش.':'العربية الحمرا دي ورايا من الصبح.. أنا اللي فتحت على نفسي الباب.',rain:false,cam:v(3,3,4)},
  {who:'رجالة شحتة',text:'<b>اركن على جنب يا أسطى!</b>',rain:false,cam:()=>[S7.rel(-gap+8,2.2,4),S7.rel(-gap+6,1.8,3),S7.rel(-gap,1,0)]},
  {text:'اهرب منهم: سوق '+TIME+' ثانية من غير ما يلحقوك، أو ابعد عنهم خالص.',rain:false,cam:v(8,5,3)}],
  ()=>{busy=false;run=true;t=0;last=performance.now();sd()})}
function stop(){run=false;box.style.display='none';S.remove(car);st.cool=3}
function win(){stop();Q.day2=1;S7.keep();st.v=0;st.vx=st.vz=0;
 S7.show([{who:'حسام',text:'الحمد لله.. فلتّ منهم. بس دول عرفوا نمرة العربية.',rain:false,go:()=>{st.mode='cine'},cam:()=>[S7.rel(7,2,4),S7.rel(5,1.7,3),S7.rel(0,1.3,0)]},
  {text:'<b style="color:#ffcc33">اليوم التاني خلص</b><br>القسط لسه واقف.. وفاضل ٥ أيام.',rain:false,cam:()=>[S7.rel(-8,3,0),S7.rel(-26,20,0),S7.rel(0,1,4)]}],()=>sd())}
const tick=S7.tick;S7.tick=()=>{tick();
 const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
 if(!run)return;if(st.mode!=='drive'){box.style.display='none';return}
 st.cool=2;const e=trail[trail.length-1],m=Math.hypot(st.x-e.x,st.z-e.z);
 if(m>1){D+=m;trail.push({x:st.x,z:st.z,d:D})}
 if(t>0||D-D0>3)t+=dt;           /* العدّاد يبدأ لما تتحرك */
 if(t>0)cd=Math.min(D-3.5,cd+dt*(8+t*.1));
 place();const gap=D-cd;
 if(t>0&&gap<=4){st.money=Math.max(0,st.money-100);save();toast('لحقوك! خدوا 100 ج 😡 اهرب تاني');t=0;reset(30);return}
 if(t>=TIME||gap>110){win();return}
 box.style.display='block';box.innerHTML='<b style="color:#ff7b7b">مطاردة!</b><br>المسافة: '+Math.round(gap)+' م '+(gap<12?'⚠️':'')+'<br>فاضل: '+Math.ceil(TIME-t)+' ثانية'};
window.startDrive=function(){sd();if(Q.day1&&!Q.day2&&!run&&!busy)start()};
})();

/* ===== اليوم التالت: الشنطة ===== */
(()=>{
const S7=window.STORY,Q=S7.Q;
const box=document.createElement('div');box.id='day3';box.style.cssText='position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(15,17,26,.88);color:#fff;border-right:4px solid #ffcc33;border-radius:10px;padding:6px 10px;font-size:12px;min-width:160px;line-height:1.7;pointer-events:none';document.body.appendChild(box);
const css=document.createElement('style');css.textContent='body.cining #day3{display:none!important}';document.head.appendChild(css);
let wait=0,on=false,prev=0,earned=0,busy=false,html='';
const goal=()=>Q.taken?300:600;
const shot=(a,b,l)=>()=>[S7.rel(...a),S7.rel(...b),S7.rel(...l)];
function halt(){st.mode='cine';st.v=0;st.vx=st.vz=0}
function resume(){busy=false;startDrive()}
function begin(){on=true;prev=st.money;earned=0}
function ask(){busy=true;const take=n=>{Q.taken=n;Q.paid=(Q.paid||0)+n;S7.keep()};
 S7.show([
  {text:'<b style="color:#ffcc33">اليوم التالت</b><br>التليفون بيرن.. رقم شركة القسط.',go:halt,cam:shot([9,3,6],[6,2.2,4],[0,1.2,0])},
  {who:'موظف القسط',text:'يا أستاذ حسام، لو ما دفعتش دفعة كبيرة النهارده، هنبعت الونش.',cam:shot([3,1.8,3.6],[2.6,1.7,3],[0,1.4,.3])},
  {text:'حسام بص على الكنبة.. 💼 الشنطة لسه مكانها.',cam:shot([1,3.2,5],[0,2.6,3.6],[0,1,0])},
  {who:'حسام',text:'دي مش فلوسي.. بس العربية دي أكل عيشي.',ch:[['💼 آخد ٥٠٠٠ ج وأرجّعهم بعدين',()=>take(5000)],['💼 آخد ٢٠٠٠ ج بس',()=>take(2000)],['✋ مش همد إيدي على حاجة',()=>take(0)]],cam:shot([5,1.6,1],[4.4,1.6,1],[0,1.4,.5])},
  {text:'القرار اتاخد.. يلا على الشغل.',cam:shot([-8,3,0],[-12,5,0],[0,1,4])}],
  ()=>{begin();resume()})}
function end(){on=false;busy=true;box.style.display='none';st.x=BUS.position.x;st.z=BUS.position.z;st.h=BUS.rotation.y;halt();
 Q.paid=(Q.paid||0)+earned;st.money-=Math.min(st.money,earned);save();
 S7.show([
  Q.taken?{who:'رسالة من رقم غريب',text:'«الشنطة ناقصة '+Q.taken+' جنيه يا حسام.. وأنا بعرف أعد كويس.»',cam:shot([6,2.2,4],[4,1.8,3],[0,1.3,0])}
   :{who:'حسام',text:'ورا صورة أبويا مكتوب: «<b>الموقف ده بتاعنا إحنا الاتنين</b>».. إحنا مين؟',cam:shot([6,2.2,4],[4,1.8,3],[0,1.3,0])},
  {text:'<b style="color:#ffcc33">اليوم التالت خلص</b><br>دفعت من القسط '+Q.paid+' ج من 30000.. وفاضل ٤ أيام.',cam:shot([-8,3,0],[-26,20,0],[0,1,4])}],
  ()=>{Q.day3=1;S7.keep();resume()})}
const tick=S7.tick;let last=performance.now();
S7.tick=()=>{tick();const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
 if(!Q.day2||Q.day3||busy){box.style.display='none';return}
 const drive=st.mode==='drive';
 if(!on){wait=drive?wait+dt:0;if(wait>3){wait=0;if(Q.taken===undefined)ask();else begin()}return}
 const d=st.money-prev;prev=st.money;if(d>0)earned+=d;
 if(earned>=goal()&&drive){end();return}
 box.style.display=drive?'block':'none';
 const h='<b style="color:#ffcc33">اليوم ٣ من ٧</b><br>لمّ للقسط: '+Math.min(earned,goal())+' / '+goal()+' ج<br>💼 أخدت من الشنطة: '+Q.taken+' ج';
 if(h!==html){html=h;box.innerHTML=h}};
})();

/* ===== اليوم الرابع: سباق على الركاب ===== */
(()=>{
const S7=window.STORY,Q=S7.Q,SPD=10;
const box=document.createElement('div');box.id='day4';box.style.cssText='position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(40,8,8,.88);color:#fff;border-right:4px solid #e44;border-radius:10px;padding:6px 10px;font-size:12px;min-width:160px;line-height:1.7;pointer-events:none';document.body.appendChild(box);
const css=document.createElement('style');css.textContent='body.cining #day4{display:none!important}';document.head.appendChild(css);
let on=false,busy=false,wait=0,car=null,path=[],len=0,d=0,target=-1,moved=0,me=0,him=0,html='',last=performance.now();
const shot=(a,b,l)=>()=>[S7.rel(...a),S7.rel(...b),S7.rel(...l)];
function halt(){st.mode='cine';st.v=0;st.vx=st.vz=0}
function place(){let r=d,i=1;while(i<path.length-1&&r>path[i].l)r-=path[i++].l;const a=path[i-1],b=path[i],k=Math.min(1,r/(b.l||1)),dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1;
 car.position.set(a.x+dx*k+dz/n*2.6,0,a.z+dz*k-dx/n*2.6);car.rotation.y=Math.atan2(dx,dz)}
function round(){target=st.t;const s=STOPS[target],p=route(st.x,st.z,s.x,s.z).map(q=>({x:q[0]!==undefined?q[0]:q.x,z:q[1]!==undefined?q[1]:q.z}));
 const fx=Math.sin(st.h),fz=Math.cos(st.h);while(p.length&&(p[0].x-st.x)*fx+(p[0].z-st.z)*fz<4)p.shift();   /* نقط ورا العربية */
 path=[{x:st.x,z:st.z},...p,{x:s.px,z:s.pz}];len=0;path.forEach((q,i)=>{q.l=i?Math.hypot(q.x-path[i-1].x,q.z-path[i-1].z):0;len+=q.l});d=0;moved=0;place()}
function ask(){busy=true;S7.show([
  {text:'<b style="color:#ffcc33">اليوم الرابع</b><br>حسام وصل الموقف.. لقاه مقفول في وشه.',go:halt,cam:shot([10,3,7],[7,2.3,5],[0,1.2,0])},
  {who:'رجالة شحتة',text:'«مفيش تحميل ليك هنا يا أسطى. من النهارده الزبون للي يسبق!»',cam:shot([3,2,4.5],[2.6,1.8,3.6],[0,1.4,.5])},
  {who:'حسام',text:'للي يسبق؟ ماشي.. أنا حافظ الشوارع دي من وأنا قاعد جنب أبويا.',cam:shot([5,1.6,1],[4.2,1.6,1],[0,1.4,.3])},
  {text:'اسبق العربية الحمرا للموقف. <b>مين يكسب مرتين الأول</b> ياخد الخط.',rain:false,cam:shot([-7,3,0],[-10,4.5,0],[0,1,5])}],
  ()=>{busy=false;on=true;me=him=0;car=inst1(TPL.vaz?'vaz':'sedan').g;S.add(car);startDrive();round()})}
function win(){on=false;busy=true;box.style.display='none';S.remove(car);st.x=BUS.position.x;st.z=BUS.position.z;st.h=BUS.rotation.y;halt();
 S7.show([{who:'سواق من الموقف',text:'«عاش يا ابن الأسطى! أبوك كان بيسوق كده بالظبط.. <b>لما كان الموقف بتاعه</b>.»',rain:false,cam:shot([6,2.2,4],[4,1.8,3],[0,1.3,0])},
  {text:'<b style="color:#ffcc33">اليوم الرابع خلص</b><br>السواقين بدأوا يبصوا لحسام بعين تانية.. وفاضل ٣ أيام.',rain:false,cam:shot([-8,3,0],[-26,20,0],[0,1,4])}],
  ()=>{Q.day4=1;S7.keep();busy=false;startDrive()})}
const tick=S7.tick;
S7.tick=()=>{tick();const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
 if(!Q.day3||Q.day4||busy){box.style.display='none';return}
 const drive=st.mode==='drive';
 if(!on){wait=drive?wait+dt:0;if(wait>3){wait=0;ask()}return}
 if(target<0){if(drive)round();return}                       /* جولة جديدة بعد ما التحميل يخلص */
 if(st.mode==='board'||st.t!==target){me++;target=-1;toast('سبقته! 💪');if(me>=2&&drive)win();return}
 if(!drive){box.style.display='none';return}
 if(me>=2){win();return}
 moved+=Math.abs(st.v)*dt;if(moved>3){d=Math.min(len,d+SPD*dt);place()}
 if(d>=len){him++;toast('سبقك وأخد الركاب 😤');st.t=(st.t+1)%STOPS.length;newRoute();target=-1;
  if(him>=2){him=me=0;st.money=Math.max(0,st.money-200);save();toast('خسرت الجولة.. دفعت 200 ج. حاول تاني')}return}
 box.style.display='block';const h='<b style="color:#ff7b7b">سباق الموقف</b><br>إنت '+me+' — '+him+' هو<br>فاضل له: '+Math.round(len-d)+' م';if(h!==html){html=h;box.innerHTML=h}};
})();

/* ===== اليوم الخامس: توصيلة مليكة ===== */
(()=>{
const S7=window.STORY,Q=S7.Q;
const box=document.createElement('div');box.id='day5';box.style.cssText='position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(15,17,26,.88);color:#fff;border-right:4px solid #6cc;border-radius:10px;padding:6px 10px;font-size:12px;min-width:160px;line-height:1.7;pointer-events:none';document.body.appendChild(box);
const css=document.createElement('style');css.textContent='body.cining #day5{display:none!important}';document.head.appendChild(css);
let on=false,busy=false,wait=0,left=0,total=0,safe=100,dmg=0,target=0,html='',last=performance.now();
const shot=(a,b,l)=>()=>[S7.rel(...a),S7.rel(...b),S7.rel(...l)];
function halt(){st.mode='cine';st.v=0;st.vx=st.vz=0}
function start(){target=st.t;let best=0;STOPS.forEach((s,i)=>{const m=Math.hypot(s.px-st.x,s.pz-st.z);if(m>best){best=m;target=i}});
 st.t=target;newRoute();total=left=Math.round(best/7+45);safe=100;dmg=st.dmg;on=true;st.cool=2}
function ask(){busy=true;let her;
 S7.show([
  {text:'<b style="color:#ffcc33">اليوم الخامس</b><br>واحدة محجبة وقّفت حسام في شارع جانبي.',go:()=>{halt();her=S7.person('hijab_teal');her.position.copy(S7.ground(S7.rel(1.2,0,2.2)));her.rotation.y=st.h-Math.PI/2},cam:shot([6.5,2.3,8],[4.6,1.9,6.2],[1.1,.65,2])},
  {who:'الراكبة',text:'إنت ابن الأسطى عماد، صح؟ أنا مليكة.. <b>والراجل اللي نسي عندك الشنطة أبويا</b>.',cam:shot([3.8,1.8,6],[3.3,1.7,5.2],[1.2,.7,2.2])},
  {who:'مليكة',text:'أبويا مستخبي من شحتة. وصّلني ليه.. بس خلي بالك، عيونهم في كل حتة.',cam:shot([3.3,1.7,5.2],[3.8,2,6],[1.2,.7,2.2])},
  {text:'وصّلها قبل الوقت ما يخلص، <b>ومن غير خبط</b> عشان ما تلفتش النظر.',rain:false,go:()=>{if(her)S.remove(her);her=null},cam:shot([-7,3,0],[-10,4.5,0],[0,1,5])}],
  ()=>{if(her)S.remove(her);busy=false;startDrive();start()})}
function fail(msg){toast(msg+' حاول تاني');start()}
function win(){on=false;busy=true;box.style.display='none';st.x=BUS.position.x;st.z=BUS.position.z;st.h=BUS.rotation.y;halt();let dad;
 S7.show([
  {text:'وصلوا.. والراجل العجوز كان مستني في الضلمة.',go:()=>{dad=S7.person('old_gray');dad.position.copy(S7.ground(S7.rel(1.2,0,2.2)));dad.rotation.y=st.h-Math.PI/2},cam:shot([6.5,2.3,8],[4.6,1.9,6.2],[1.1,.65,2])},
  {who:'الحاج فتحي',text:'الفلوس دي مش فلوسي يا حسام.. دي <b>نصيب أبوك</b>. ولو عايز تعرف الباقي، تعالالي بالليل.',cam:shot([3.8,1.8,6],[3.3,1.7,5.2],[1.2,.7,2.2])},
  {who:'مليكة',text:Q.taken?'بابا.. الشنطة ناقصة '+Q.taken+' جنيه.':'ما مدّش إيده على جنيه واحد يا بابا.',cam:shot([3.3,1.7,5.2],[3.8,2,6],[1.2,.7,2.2])},
  {text:'<b style="color:#ffcc33">اليوم الخامس خلص</b><br>فاضل يومين على القسط.. وسر واحد.',cam:shot([-8,3,0],[-26,20,0],[0,1,4])}],
  ()=>{if(dad)S.remove(dad);Q.day5=1;S7.keep();busy=false;st.cool=4;st.t=(target+1)%STOPS.length;newRoute();startDrive()})}
const tick=S7.tick;
S7.tick=()=>{tick();const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
 if(!Q.day4||Q.day5||busy){box.style.display='none';return}
 const drive=st.mode==='drive';
 if(!on){wait=drive?wait+dt:0;if(wait>3){wait=0;ask()}return}
 if(!drive){box.style.display='none';return}
 st.cool=2;if(st.dmg>dmg){safe=Math.max(0,safe-(st.dmg-dmg)*150)}dmg=st.dmg;left-=dt;
 const s=STOPS[target],m=Math.hypot(st.x-s.px,st.z-s.pz);
 if(m<20&&Math.abs(st.v)<3){win();return}
 if(safe<=0){fail('لفتّ النظر والرجالة وقفوكم!');return}
 if(left<=0){fail('الوقت خلص!');return}
 box.style.display='block';const h='<b style="color:#8ee">وصّل مليكة</b><br>'+s.n+': '+Math.round(m)+' م<br>الوقت: '+Math.ceil(left)+' ث<br>الأمان: '+Math.round(safe)+'%';if(h!==html){html=h;box.innerHTML=h}};
})();

/* ===== اليوم السادس (السر والهروب بالليل) والسابع (المواجهة) ===== */
(()=>{
const S7=window.STORY,Q=S7.Q;
const mk=(css)=>{const d=document.createElement('div');d.style.cssText=css;document.body.appendChild(d);return d};
const night=mk('position:fixed;inset:0;z-index:3;display:none;pointer-events:none;background:radial-gradient(ellipse at 50% 70%,rgba(5,10,35,.15) 0,rgba(5,10,35,.55) 45%,rgba(2,4,18,.82) 100%)');
const box=mk('position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(40,8,8,.9);color:#fff;border-right:4px solid #e44;border-radius:10px;padding:6px 10px;font-size:12px;min-width:160px;line-height:1.7;pointer-events:none');
const css=document.createElement('style');css.textContent='body.cining .s67{display:none!important}';document.head.appendChild(css);night.className=box.className='s67';
let run=0,busy=false,wait=0,car=null,trail=[],D=0,D0=0,cd=0,t=0,target=0,html='',last=performance.now();
const shot=(a,b,l)=>()=>[S7.rel(...a),S7.rel(...b),S7.rel(...l)];
const line=(who,text,c)=>({who,text,cam:c||shot([3.8,1.8,6],[3.3,1.7,5],[1.2,.8,2])});
const wide=shot([-8,3,0],[-22,16,0],[0,1,4]);
function halt(){st.mode='cine';st.v=0;st.vx=st.vz=0}
function freeze(){st.x=BUS.position.x;st.z=BUS.position.z;st.h=BUS.rotation.y;halt()}
let cast=[];
function put(name,f,r){const p=S7.person(name);p.position.copy(S7.ground(S7.rel(f,0,r)));p.rotation.y=st.h-Math.PI/2;cast.push(p);return p}
function clear(){cast.forEach(p=>S.remove(p));cast=[]}
function at(d){let i=trail.length-1;while(i>0&&trail[i-1].d>d)i--;const b=trail[i],a=trail[Math.max(0,i-1)],k=b.d>a.d?Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d))):0;return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,h:Math.atan2(b.x-a.x,b.z-a.z)}}
function place(){const p=at(cd);car.position.set(p.x,0,p.z);car.rotation.y=p.h}
function reset(){const gap=30,s=Math.sin(st.h),c=Math.cos(st.h);trail=[{x:st.x-s*gap,z:st.z-c*gap,d:0},{x:st.x,z:st.z,d:gap}];D=D0=gap;cd=0;t=0;place()}
function chase(day){busy=false;run=day;car=inst1(TPL.vaz?'vaz':'sedan').g;S.add(car);startDrive();reset();
 if(day===7){let best=0;STOPS.forEach((s,i)=>{const m=Math.hypot(s.px-st.x,s.pz-st.z);if(m>best){best=m;target=i}});st.t=target;newRoute()}}
function stop(){run=0;busy=true;box.style.display='none';if(car){S.remove(car);car=null}freeze()}
function day6(){busy=true;S7.show([
  {text:'<b style="color:#ffcc33">اليوم السادس</b><br>بالليل.. حسام راح للحاج فتحي.',go:()=>{halt();put('old_gray',1.2,2.2)},cam:shot([6.5,2.3,8],[4.6,1.9,6.2],[1.1,.7,2])},
  line('الحاج فتحي','الموقف ده أنا وأبوك <b>عماد</b> اللي عملناه، طوبة طوبة.'),
  line('الحاج فتحي','شحتة كان صبي عندنا. زوّر ورق، وأخد الموقف.. وأبوك مات وهو بيحاول يرجّعه.'),
  line('حسام','وأنا طول عمري فاكر إنه باعه..'),
  line('الحاج فتحي','العقد الأصلي في الشنطة، تحت الفلوس. ومن غيره شحتة ولا حاجة.'),
  line('مليكة','<b>بابا.. عربيتهم تحت!</b> اطلع يا حسام!'),
  {text:'اهرب بالعقد: ٤٠ ثانية من غير ما يلحقوك.',rain:false,go:clear,cam:wide}],
  ()=>{clear();chase(6)})}
function end6(){stop();S7.show([
  line('حسام','فلتّ منهم.. والعقد لسه معايا.',shot([7,2,4],[5,1.7,3],[0,1.2,0])),
  {text:'<b style="color:#ffcc33">اليوم السادس خلص</b><br>بكرة آخر يوم في القسط.. والقسم فاتح الصبح.',cam:wide}],
  ()=>{Q.day6=1;S7.keep();busy=false;startDrive()})}
function day7(){busy=true;S7.show([
  {text:'<b style="color:#ffcc33">اليوم السابع</b><br>آخر يوم.. التليفون بيرن.',go:halt,cam:shot([9,3,6],[6,2.2,4],[0,1.2,0])},
  line('المعلم شحتة','«هات العقد يا ابن عماد، وأنا أسدد لك القسط كله. ولا عايز تحصّل أبوك؟»',shot([3,1.8,3.6],[2.6,1.7,3],[0,1.4,.3])),
  line('حسام','القسم مش بعيد. يا أنا.. يا هو.',shot([5,1.6,1],[4.2,1.6,1],[0,1.4,.3])),
  {text:'وصّل العقد <b>للقسم</b> (المحطة اللي على السهم) من غير ما يلحقوك.',rain:false,cam:wide}],
  ()=>chase(7))}
function finale(){stop();S7.show([
  {text:'حسام وصل قدام القسم.. والشنطة على رجله.',go:()=>{put('hijab_teal',1.2,2.2)},cam:shot([6.5,2.3,8],[4.6,1.9,6.2],[1.1,.7,2])},
  {who:'حسام',text:'العقد رايح جوه.. والفلوس؟',ch:[['🚔 أسلّم العقد والشنطة',()=>Q.keep=0],['💼 أسلّم العقد بس، والشنطة تفضل معايا',()=>Q.keep=1]],cam:shot([3.8,1.8,6],[3.3,1.7,5],[1.2,.8,2])}],
  ()=>{clear();ending()})}
function ending(){halt();const took=Q.taken||0,pay=!Q.keep&&took>0&&st.money>=took;
 const id=Q.keep?'boss':(!took||pay)?'son':'broke';let list,tuk;
 if(pay){st.money-=took;save()}
 if(id==='son')list=[
  {text:'شحتة اتقبض عليه.. والموقف رجع لأصحابه.',go:()=>{put('old_gray',1.2,2.2);put('hijab_teal',2.4,2.4);put('orange',0,2.6);put('tracksuit',-1.2,2.5)},cam:shot([6.5,2.3,9],[5,2,8],[.5,.7,2])},
  line('سواق من الموقف',(pay?'رجّعت اللي أخدته؟ ':'')+'«القسط بتاعك علينا يا أسطى. إحنا لمّيناه من بعض.»',shot([5,1.9,7],[4.4,1.8,6],[.5,.8,2])),
  {text:'<b style="font-size:1.8em;color:#ffcc33">ابن أبوه</b><br>الميكروباص فضل بتاعه.. والموقف عليه يافطة: «موقف الأسطى عماد».',go:clear,cam:wide}];
 if(id==='boss')list=[
  {text:'شحتة اتقبض عليه.. بس الشنطة ما دخلتش القسم.',go:()=>{put('blackshirt',1.2,2.2);put('hijab_teal',2.6,2.8)},cam:shot([6.5,2.3,8],[4.6,1.9,6.2],[1.1,.7,2])},
  line('واحد من رجالة شحتة','«أوامرك يا <b>معلم حسام</b>. السواقين مستنيين الإتاوة.»'),
  line('مليكة','«أبوك ما كانش كده يا حسام.»'),
  {text:'<b style="font-size:1.8em;color:#e55">المعلم الجديد</b><br>القسط اتدفع.. بس صورة أبوه اتقلبت على وشها.',go:clear,cam:wide}];
 if(id==='broke')list=[
  {text:'العقد دخل القسم.. بس الشنطة ناقصة '+took+' جنيه، ومحدش صدّقه.',cam:shot([6,2.2,4],[4,1.8,3],[0,1.3,0])},
  {text:'والونش جه أخد الميكروباص.',go:()=>{if(TPL.tuk1){tuk=inst1('tuk1').g;tuk.position.copy(S7.ground(S7.rel(1,0,3)));tuk.rotation.y=st.h;S.add(tuk)}},cam:shot([8,2.6,8],[6,2,6],[1,.8,2])},
  {text:'<b style="font-size:1.8em;color:#aaa">على الحديدة</b><br>بس لسه معاه رخصة.. وتوك توك. والحكاية ما خلصتش.',cam:wide}];
 list.push({who:'القصة خلصت',text:'تحب تعمل إيه؟',rain:false,cam:wide,ch:[['🚐 أكمّل لعب حر',()=>{}],['🔁 ألعب القصة من الأول',()=>Q.again=1]]});
 S7.show(list,()=>{clear();if(tuk)S.remove(tuk);Q.day7=1;Q.ending=id;
  if(Q.again){for(const k in Q)delete Q[k];S7.keep();location.reload();return}
  S7.keep();busy=false;st.cool=4;st.t=(st.t+1)%STOPS.length;newRoute();startDrive()})}
const tick=S7.tick;
S7.tick=()=>{tick();const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
 const drive=st.mode==='drive';
 night.style.display=(run&&drive)?'block':'none';
 if(!Q.day5||Q.day7||busy){box.style.display='none';return}
 if(!run){wait=drive?wait+dt:0;if(wait>3){wait=0;Q.day6?day7():day6()}return}
 if(!drive){box.style.display='none';return}
 st.cool=2;const e=trail[trail.length-1],m=Math.hypot(st.x-e.x,st.z-e.z);
 if(m>1){D+=m;trail.push({x:st.x,z:st.z,d:D})}
 if(t>0||D-D0>3)t+=dt;
 if(t>0)cd=Math.min(D-3.5,cd+dt*(run===6?9+t*.1:10));
 place();const gap=D-cd,s=STOPS[target],far=run===7?Math.hypot(st.x-s.px,st.z-s.pz):0;
 if(t>0&&gap<=4){st.money=Math.max(0,st.money-100);save();toast('لحقوك! 😡 حاول تاني');reset();return}
 if(run===6&&(t>=40||gap>110)){end6();return}
 if(run===7&&far<20&&Math.abs(st.v)<4){finale();return}
 box.style.display='block';const h='<b style="color:#ff7b7b">'+(run===6?'اهرب بالعقد!':'وصّل العقد للقسم')+'</b><br>المسافة منهم: '+Math.round(gap)+' م '+(gap<12?'⚠️':'')+'<br>'+(run===6?'فاضل: '+Math.ceil(40-t)+' ثانية':'للقسم: '+Math.round(far)+' م');if(h!==html){html=h;box.innerHTML=h}};
})();

/* آخر حفظ أو من الأول: من شاشة البداية ومن الإعدادات */
(()=>{const Q=window.STORY.Q,day=()=>{let d=1;while(d<7&&Q['day'+d])d++;return d},label=()=>Q.day7?'القصة خلصت':Q.intro?'آخر حفظ: اليوم '+day():'لسه ما بدأتش';
 const restart=()=>{try{localStorage.removeItem('mawqef.story')}catch(e){}location.reload()};
 /* تأكيد بالضغط مرتين */
 const twice=b=>{let armed=0;b.onclick=e=>{e.preventDefault();if(armed)return restart();armed=1;b.textContent='متأكد؟ دوس تاني';setTimeout(()=>{armed=0;b.textContent='🔁 ابدأ القصة من الأول'},3000)}};
 const go=document.getElementById('go');if(Q.intro){go.textContent='▶️ كمّل ('+label()+')';const b=document.createElement('button');b.id='again';b.textContent='🔁 ابدأ القصة من الأول';b.style.cssText='margin-top:8px;background:rgba(0,0,0,.55);color:#fff;border:2px solid #fff6;border-radius:12px;padding:6px 16px;font:inherit;font-size:13px';go.insertAdjacentElement('afterend',b);twice(b)}
 const box=document.getElementById('setbox'),r=document.createElement('div');r.className='srow';r.innerHTML='<label>'+label()+'</label><div class="seg"><button id="sAgain">🔁 ابدأ القصة من الأول</button></div>';box.insertBefore(r,box.lastElementChild);twice(r.querySelector('button'));
 document.getElementById('gearbtn').addEventListener('click',()=>r.querySelector('label').textContent=label())})();
