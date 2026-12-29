/* خبطة جامدة: إسعاف، ثم مطاردة الحكومة، ثم هروب أو قبض */
(()=>{
const S7=window.STORY,L=c=>new THREE.MeshLambertMaterial({color:c});
const box=document.createElement('div');box.id='wanted';box.style.cssText='position:fixed;left:10px;top:118px;z-index:20;display:none;direction:rtl;background:rgba(10,14,60,.9);color:#fff;border:2px solid #f33;border-radius:10px;padding:6px 10px;font-size:12px;min-width:160px;line-height:1.7;pointer-events:none';document.body.appendChild(box);
const css=document.createElement('style');css.textContent='body.cining #wanted{display:none!important}';document.head.appendChild(css);
let on=false,busy=false,cops=[],trail=[],D=0,D0=0,cd=0,t=0,last=performance.now(),sir=0,html='',objs=[];
const add=o=>{S.add(o);objs.push(o);return o},drop=o=>{S.remove(o);const i=objs.indexOf(o);if(i>=0)objs.splice(i,1)},cleanup=()=>{objs.forEach(o=>S.remove(o));objs=[]};
const siren=(v,dt)=>{sir-=dt;if(sir<=0){sir=1.1;if(window.SND&&SND.siren)SND.siren(v)}};
function person(col,cap){const cw=UE.make(Object.assign({},NMC[(Math.random()*NMC.length)|0],{pants:col,shirt:col}),1),g=cw.g;g.userData.cw=cw;if(cap!==undefined){const c=new THREE.Mesh(new THREE.CylinderGeometry(.105,.115,.05,12),L(cap));c.position.y=1.71;g.add(c)}return add(g)}
function walk(g,a,b,k,amp){g.position.lerpVectors(a,b,Math.max(0,Math.min(1,k)));const d=b.clone().sub(a);if(d.lengthSq()>.01)g.rotation.y=Math.atan2(d.x,d.z);g.userData.cw.set(k*a.distanceTo(b)*4.6,k>0&&k<1?(amp||.6):0,0,0)}
function lights(car){const m=c=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.4,.16,.3),new THREE.MeshBasicMaterial({color:c}));car.add(b);return b};const r=m(0xff2222),bl=m(0x2255ff);r.position.set(.35,2.0,0);bl.position.set(-.35,2.0,0);car.userData.bar=[r,bl]}
const police=()=>{const c=inst1('policeE').g;return add(c)};
function kill(g,x,z){if(busy)return false;busy=true;on=false;box.style.display='none';cleanup();cops=[];
 const h=st.h,fx=Math.sin(h),fz=Math.cos(h),thr=(BINST?BINST.l:4.5)/2+2.4;x=st.x+fx*thr;z=st.z+fz*thr;   /* اتقذف قدام العربية */
 g.userData.cw.fall=1;g.userData.cw.set(0,0,0,0);g.position.set(x,.08,z);objs.push(g);
 let bloodOn=true;try{bloodOn=localStorage.getItem('mawqef.blood')!=='0'}catch(e){}
 if(bloodOn){const pool=add(new THREE.Group()),bm=new THREE.MeshBasicMaterial({color:0x5a0307,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
  [[0,0,.55],[.45,.2,.33],[-.35,.3,.26],[.2,-.42,.22],[.85,-.1,.12]].forEach(([a,b,r])=>{const d=new THREE.Mesh(new THREE.CircleGeometry(r,18),bm);d.rotation.x=-Math.PI/2;d.position.set(a,0,b);pool.add(d)});pool.position.set(x-fz*.2,.11,z+fx*.2);pool.scale.setScalar(.2);const gr=setInterval(()=>{const k=Math.min(1.25,pool.scale.x+.06);pool.scale.setScalar(k);if(k>=1.25||!pool.parent)clearInterval(gr)},200)}
 const around=()=>{for(const q of[...WK,...TRAFFIC.peds])if(Math.hypot(q.g.position.x-x,q.g.position.z-z)<22)q.g.visible=false};const hider=setInterval(around,200);around();
 const W=(f,y,r)=>new THREE.Vector3(x+fx*f-fz*r,y||0,z+fz*f+fx*r),cam=(a,b,l)=>()=>[W(...a),W(...b),W(...l)];
 st.v=0;st.vx=st.vz=0;st.mode='cine';if(window.SND)SND.scrape(12);
 let amb,docs=[],bed,sheet,cars2=[],a0,a1,riders=false;const Q=(o)=>Object.assign({rain:false},o);
 /* الركاب بينزلوا يتفرجوا */
 const getOff=()=>{if(riders)return;riders=true;const n=Math.min(6,st.pax);if(n&&window.TALK)TALK('ped');for(let i=0;i<n;i++){const p=add(mkPhoto()),q=S7.ground(S7.rel(1.2-i*.8,0,2.2+(i%2)*.55));p.position.copy(q);p.rotation.y=Math.atan2(x-q.x,z-q.z);p.userData.cw.set(0,0,0,0)}};
 S7.show([
  Q({who:'حسام',text:'يا نهار أسود.. <b>ده مابيتحركش!</b>',dur:4200,cam:cam([3,3.5,2.6],[2.2,2.4,2],[0,.2,0]),go:()=>setTimeout(getOff,900)}),
  Q({text:'🚑 الإسعاف وصلت.',dur:4200,go:()=>{getOff();amb=add(inst1('ambuE').g);lights(amb);amb.rotation.y=h+Math.PI;a0=W(34,0,1.2);a1=W(8,0,1.2);amb.position.copy(a0)},tick:(k,dt)=>{amb.position.lerpVectors(a0,a1,Math.min(1,k*1.25));siren(.12,dt)},cam:cam([-3,2.6,6],[-2,2.2,5],[9,1,0])}),
  Q({who:'الدكتور',text:'بسرعة.. هاتوا النقالة!',dur:4200,go:()=>{docs=[person(0xf2f5f7),person(0x9fd0e8)];bed=add(new THREE.Group());bed.add(new THREE.Mesh(new THREE.BoxGeometry(.75,.1,1.95),L(0xc9ced6)));bed.position.copy(W(1,.55,-.9))},
    tick:k=>{docs.forEach((d,i)=>walk(d,W(7,0,2.4+i*.5),W(i?-1.2:1.2,0,-.2),k*1.2))},cam:cam([4,2.6,7],[2.5,2,5],[1,.8,0])}),
  Q({text:'غطّوه.. وشالوه على النقالة.',dur:4600,go:()=>{g.visible=false;sheet=new THREE.Mesh(new THREE.BoxGeometry(.6,.32,1.75),L(0xffffff));sheet.position.y=.2;bed.add(sheet)},
    tick:k=>{const a=W(0,.75,-.2),b=W(6.8,.75,1.2);bed.position.lerpVectors(a,b,Math.max(0,k*1.3-.2));const d=b.clone().sub(a);bed.rotation.y=Math.atan2(d.x,d.z);const n=d.clone().setY(0).normalize();
      docs.forEach((q,i)=>{q.position.set(bed.position.x+n.x*(i?-1.2:1.2),0,bed.position.z+n.z*(i?-1.2:1.2));q.rotation.y=Math.atan2(d.x,d.z);q.userData.cw.set(k*30,k>.15&&k<.9?.55:0,0,0)})},cam:cam([1,2.8,7.5],[5,2.4,6],[3,.8,.5])}),
  Q({text:'العربية مشيت.. بس حد بلّغ.',dur:3600,go:()=>{docs.forEach(drop);drop(bed)},tick:(k,dt)=>{amb.position.lerpVectors(a1,W(50,0,1.2),k*k);siren(.1,dt)},cam:cam([-4,3,5],[-6,4,4],[14,1,0])}),
  Q({who:'الشرطة',text:'<b>اقف مكانك يا أسطى!</b>',dur:4200,go:()=>{drop(amb);cars2=[police(),police()];cars2.forEach(lights)},
    tick:(k,dt)=>{cars2.forEach((c,i)=>{const f=S7.rel(-14-i*8,0,i?1.5:-1.5),s=S7.rel(-45-i*10,0,i?1.5:-1.5);c.position.lerpVectors(s,f,Math.min(1,k*1.3));c.rotation.y=st.h});siren(.14,dt)},cam:()=>[S7.rel(1,3.2,7.5),S7.rel(-1,2.8,6.5),S7.rel(-13,1,0)]}),
  Q({who:'حسام',text:'لو وقفت هتحبس.. <b>دوس بنزين!</b>',dur:3000,cam:()=>[S7.rel(4,1.8,2),S7.rel(3,1.6,1.4),S7.rel(0,1.3,0)]})],
  ()=>{clearInterval(hider);drop(g);cleanup();busy=false;startChase()});return true}
function startChase(){on=true;t=0;cops=[police(),police()];cops.forEach(lights);const gap=26,s=Math.sin(st.h),c=Math.cos(st.h);trail=[{x:st.x-s*(gap+12),z:st.z-c*(gap+12),d:0},{x:st.x,z:st.z,d:gap+12}];D=D0=gap+12;cd=12;place();st.mode='drive';hudShow(true)}
function at(d){let i=trail.length-1;while(i>0&&trail[i-1].d>d)i--;const b=trail[i],a=trail[Math.max(0,i-1)],k=b.d>a.d?Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d))):0;return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,h:Math.atan2(b.x-a.x,b.z-a.z)}}
function place(){cops.forEach((car,i)=>{const p=at(Math.max(0,cd-i*9));car.position.set(p.x,0,p.z);car.rotation.y=p.h})}
function escape(){on=false;box.style.display='none';cleanup();cops=[];st.v=0;st.vx=st.vz=0;st.mode='cine';
 S7.show([{rain:false,who:'حسام',text:'(بينهج) تهوا.. <b>المرة دي</b> فلتّ. بس وشّه مش هيروح من بالي.',cam:()=>[S7.rel(6,1.9,3),S7.rel(4,1.6,2),S7.rel(0,1.3,0)]}],()=>{st.mode='drive';hudShow(true);toast('هربت من الحكومة 😮‍💨')})}
function bust(){on=false;busy=true;box.style.display='none';cleanup();cops=[];st.x=BUS.position.x;st.z=BUS.position.z;st.h=BUS.rotation.y;st.v=0;st.vx=st.vz=0;st.mode='cine';
 const pay=Math.min(1000,st.money),R7=(f,r)=>S7.rel(f,0,r),shot=(a,b,l)=>()=>[S7.rel(...a),S7.rel(...b),S7.rel(...l)],door=o=>BINST&&BINST.g.traverse(d=>{if(d.name==='DRVDOOR')d.rotation.y=-o*1.15});
 let pc=[],men=[],me;
 const setup=()=>{pc=[police(),police()];pc.forEach(lights);pc[0].position.copy(R7(8,-1));pc[0].rotation.y=st.h+1.4;pc[1].position.copy(R7(-8,-1.5));pc[1].rotation.y=st.h-1.2;men=[person(0x1b1d24,0x0c0d10),person(0x1b1d24,0x0c0d10)];men.forEach((m,i)=>m.position.copy(R7(i?-6:6,-2.5)))};
 S7.show([
  {rain:false,who:'الشرطة',text:'<b>انزل من العربية وإيدك فوق!</b>',dur:4200,go:setup,tick:(k,dt)=>{men.forEach((m,i)=>walk(m,R7(i?-6:6,-3),R7(i?.2:2.4,-3),k*1.3));siren(.14,dt)},cam:shot([11,3.4,-9],[8,2.4,-7],[0,1,-2])},
  {rain:false,text:'باب العربية بيتفتح ببطء..',dur:4000,go:()=>{const d=PPL.find(p=>p.s==='me_track'&&p.t);if(d){PBAG.push(d);me=add(mkPhoto());me.visible=false}},tick:k=>{door(Math.min(1,k*2));men.forEach(m=>m.userData.cw.set(0,0,1,0));if(me&&k>.4){me.visible=true;walk(me,R7(1,-1),R7(1,-2.4),(k-.4)*2.2,.5)}},cam:shot([4.5,1.8,-6],[3.4,1.6,-5],[1,1.1,-1.8])},
  {rain:false,who:'الظابط',text:'خبطت وجريت يا حسام؟ <b>اتفضل معانا.</b>',dur:4200,tick:()=>{men.forEach(m=>{const d=(me?me.position:st).clone?me.position:null;if(d){const v=d.clone().sub(m.position);m.rotation.y=Math.atan2(v.x,v.z)}m.userData.cw.set(0,0,1,0)})},cam:shot([3,1.8,-5],[2.6,1.7,-4.4],[1,1.3,-2.6])},
  {rain:false,text:'.. على البوكس.',dur:4200,tick:(k,dt)=>{const a=R7(1,-2.4),b=R7(7,-1.6);if(me){walk(me,a,b,k*1.15,.5);if(k>.9)me.visible=false}men.forEach((m,i)=>{walk(m,R7(i?.2:2.4,-3),R7(7,i?-2.6:-.6),k*1.15);if(k>.92)m.visible=false})},cam:shot([-2,3,-9],[2,3,-8],[4,1,-2])},
  {rain:false,text:'<b style="font-size:1.5em;color:#ff6b6b">قضيت الليلة في القسم</b><br>دفعت '+pay+' ج.. والمرة الجاية سوق على مهلك.',dur:5000,go:()=>{door(0)},tick:k=>{if(pc[0])pc[0].position.copy(R7(8+k*k*30,-1))},cam:shot([-10,5,-7],[-16,9,-8],[10,1,0])}],
  ()=>{door(0);cleanup();busy=false;st.money-=pay;save();st.mode='drive';hudShow(true);st.cool=3})}
const draw=R.render.bind(R);R.render=(s,c)=>{if(s===S&&c===C){const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
  const blink=Math.floor(now/220)%2;for(const o of objs)if(o.userData.bar){o.userData.bar[0].visible=!!blink;o.userData.bar[1].visible=!blink}
  if(on&&st.mode==='drive'){const e=trail[trail.length-1],m=Math.hypot(st.x-e.x,st.z-e.z);if(m>1){D+=m;trail.push({x:st.x,z:st.z,d:D})}
    if(t>0||D-D0>3)t+=dt;if(t>0)cd=Math.min(D-3.5,cd+dt*Math.min(16,10+t*.12));place();siren(.11,dt);st.cool=2;const gap=D-cd;
    if(t>0&&gap<=4.5)bust();else if(t>=60||gap>130)escape();
    else{box.style.display='block';const h='<b style="color:#ff6b6b">⭐⭐⭐ مطلوب!</b><br>الحكومة وراك: '+Math.round(gap)+' م '+(gap<14?'⚠️':'')+'<br>اهرب: '+Math.ceil(60-t)+' ثانية';if(h!==html){html=h;box.innerHTML=h}}}
  else box.style.display='none'}
 draw(s,c)};
window.WANTED={kill,get on(){return on},get busy(){return busy},bust,escape};
})();
