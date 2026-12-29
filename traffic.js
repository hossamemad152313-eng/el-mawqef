/* إشارات المرور، عسكري المرور، ناس بتعدّي وبتتخبط وتقوم، والمخالفات، وركاب التوكتوك */
(()=>{
const L=c=>new THREE.MeshLambertMaterial({color:c}),ZM=new THREE.MeshLambertMaterial({color:0xe8e8e8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),B=c=>new THREE.MeshBasicMaterial({color:c}),J=[],live=[],peds=[];let T=0,tick=0,ready=false,last=performance.now();
const CYC=18,phase=(j,axis)=>{const t=(T+j.off+(axis?CYC/2:0))%CYC;return t<7?'g':t<9?'y':'r'};
function init(){ready=true;ADJ.forEach((a,n)=>{if(a.length<3)return;let bw=0;a.forEach(([ei])=>bw=Math.max(bw,D.e[ei][2]));if(bw<11)return;const p=D.n[n];if(J.some(j=>Math.hypot(j.x-p[0],j.z-p[1])<60))return;
  const arms=[];a.forEach(([ei])=>{const q=D.e[ei][3],m=q.length,atStart=Math.hypot(q[0]-p[0],q[1]-p[1])<Math.hypot(q[m-2]-p[0],q[m-1]-p[1]),k=atStart?2:m-4,x=(q[k]??q[0])-p[0],z=(q[k+1]??q[1])-p[1],l=Math.hypot(x,z);if(l>.5)arms.push({dx:x/l,dz:z/l,w:D.e[ei][2]})});
  if(arms.length<3)return;const ref=Math.atan2(arms[0].dx,arms[0].dz);arms.forEach(m=>m.axis=Math.abs(Math.cos(Math.atan2(m.dx,m.dz)-ref))>.7?0:1);J.push({x:p[0],z:p[1],r:bw/2+1,arms,off:Math.random()*CYC,axis:(dx,dz)=>Math.abs(dx*Math.sin(ref)+dz*Math.cos(ref))>.7?0:1})})}
/* مجسّم الإشارة + خطوط المشاة + عسكري المرور */
function build(j){const G=new THREE.Group(),lamps=[],pole=L(0x2c2f33),white=L(0xe8e8e8);
 for(const a of j.arms){const d=j.r+3.2,o=a.w/2+.7,px=j.x+a.dx*d+a.dz*o*-1,pz=j.z+a.dz*d+a.dx*o;const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=Math.atan2(a.dx,a.dz);
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,3.6,8),pole);p.position.y=1.8;const h=new THREE.Mesh(new THREE.BoxGeometry(.42,1.15,.32),pole);h.position.y=4;g.add(p,h);
  const l=['#ff2b2b','#ffc21a','#22e05a'].map((c,i)=>{const s=new THREE.Mesh(new THREE.CircleGeometry(.14,14),B(c));s.position.set(0,4.36-i*.36,.17);g.add(s);return{s,c:new THREE.Color(c)}});lamps.push({l,axis:a.axis});G.add(g);
  for(let x=-a.w/2+.6;x<a.w/2-.3;x+=1.2){const z=new THREE.Mesh(new THREE.PlaneGeometry(.55,2.6),ZM);z.renderOrder=3;z.rotation.order='YXZ';z.rotation.y=Math.atan2(a.dx,a.dz);z.rotation.x=-Math.PI/2;z.position.set(j.x+a.dx*(j.r+1.6)+a.dz*x,.1,j.z+a.dz*(j.r+1.6)-a.dx*x);G.add(z)}}
 const a=j.arms[0],cw=UE.make(Object.assign({},NMC[1%NMC.length],{pants:0x14161c,shirt:0xf2f2f2}),1),cop=cw.g,cap=new THREE.Mesh(new THREE.CylinderGeometry(.105,.115,.05,12),L(0xf5f5f5));cap.position.y=1.71;cop.add(cap);
 const b=j.arms.find(m=>m.axis!==a.axis)||j.arms[1],cx=a.dx+b.dx,cz=a.dz+b.dz,n=Math.hypot(cx,cz)||1;cop.position.set(j.x+cx/n*(j.r*1.25),0,j.z+cz/n*(j.r*1.25));G.add(cop);S.add(G);
 return{j,G,lamps,cw,cop}}
const whistle=()=>{if(window.SND&&SND.whistle)SND.whistle()};
function fine(n,msg){st.money=Math.max(0,st.money-n);save();toast(msg+'  -'+n+' ج');whistle()}
/* خبطة: خفيفة يقع ويقوم، جامدة (فوق 25 كم/س) تقلب إسعاف ومطاردة */
function strike(q,arr,light){const mission=['chase','day4','day5'].some(i=>{const e=document.getElementById(i);return e&&e.style.display==='block'});
 if(Math.abs(st.v)>7&&window.WANTED&&!mission){if(WANTED.busy)return;const i=arr.indexOf(q);if(i>=0)arr.splice(i,1);WANTED.kill(q.g,q.x,q.z);return}
 knock(q);fine(light,'خبطت واحد! 🚑');st.v*=.4;st.vx*=.4;st.vz*=.4}
/* العربيات تقف على الأحمر */
const step0=window.carStep;window.carStep=function(c,dt){if(dt&&ready&&c.hold<=0){for(const j of J){const dx=j.x-c.x,dz=j.z-c.z;if(Math.abs(dx)>24||Math.abs(dz)>24)continue;const d=Math.hypot(dx,dz);
   if(d>j.r+2.4&&d<j.r+8&&(dx*c.fx+dz*c.fz)/d>.85&&phase(j,j.axis(c.fx,c.fz))!=='g'){c.sp=0;return}}}step0(c,dt)};
/* شخص اتخبط: يقع وبعدين يقوم */
function knock(q){if(q.down>0)return;q.down=4;if(window.SND)SND.scrape(9);if(AU.ready)try{auSay(Math.random()<.5?'m':'f')}catch(e){}}
function fallAnim(q,dt){if(!(q.down>0))return false;q.down-=dt;const t=4-q.down,f=t<.35?t/.35:q.down<.9?Math.max(0,q.down/.9):1;q.g.userData.cw.fall=f;q.g.userData.cw.set(0,0,0,0);return true}
function busHits(x,z){if(!BINST)return false;const fx=Math.sin(st.h),fz=Math.cos(st.h),dx=x-st.x,dz=z-st.z;return Math.abs(dx*fx+dz*fz)<BINST.l*.48+.25&&Math.abs(dx*fz-dz*fx)<BINST.w*.48+.25}
const walk0=window.walkStep;window.walkStep=function(w,dt){if(w.down>0){fallAnim(w,dt);return}if(dt&&w.g.visible&&st.mode==='drive'&&Math.abs(st.v)>1.5&&busHits(w.x,w.z)){strike(w,WK,150);return}walk0(w,dt)};
function spawnPed(sig){const a=sig.j.arms[Math.random()*sig.j.arms.length|0],j=sig.j;if(phase(j,a.axis)!=='r')return;const g=mkPerson();S.add(g);const side=Math.random()<.5?1:-1,d=j.r+1.6,half=a.w/2+1.4;
 peds.push({g,cx:j.x+a.dx*d,cz:j.z+a.dz*d,sx:a.dz*side,sz:-a.dx*side,s:-half,half,ph:0,down:0,sp:1.6+Math.random()*.5,x:0,z:0})}
/* زباين في القهاوي والمحلات المفتوحة القريبة */
let sT=0;const sit=new Map();
function shopPeople(dt){sT-=dt;if(sT>0||!PPL.some(p=>p.t)||typeof OPEN==='undefined')return;sT=1.5;const want=OPEN.filter(o=>Math.hypot(o.x-st.x,o.z-st.z)<70).sort((a,b)=>Math.hypot(a.x-st.x,a.z-st.z)-Math.hypot(b.x-st.x,b.z-st.z)).slice(0,6);
 for(const[o,l]of sit)if(!want.includes(o)){l.forEach(p=>S.remove(p));sit.delete(o)}
 for(const o of want)if(!sit.has(o))sit.set(o,(o.mob?[0]:[-o.sw*.24-.62,-o.sw*.24+.62,o.sw*.24+.62]).map(a=>{const p=mkPerson(),x=o.x+o.ux*a,z=o.z+o.uz*a;if(o.mob){p.position.set(x+Math.sin(o.h)*.5,.16,z+Math.cos(o.h)*.5);p.rotation.y=o.h+Math.PI;p.userData.cw.set(0,0,0,0)}else{p.position.set(x,-.05,z);p.rotation.y=o.h;p.userData.cw.set(0,0,0,1)}S.add(p);return p}))}
function pedStep(dt){for(let i=peds.length-1;i>=0;i--){const q=peds[i];if(!fallAnim(q,dt)){const blocked=st.mode==='drive'&&busHits(q.cx+q.sx*(q.s+.6),q.cz+q.sz*(q.s+.6))&&Math.abs(st.v)<1.5;if(!blocked){q.s+=q.sp*dt;q.ph+=q.sp*dt*4.6}q.g.userData.cw.set(q.ph,blocked?0:.55,0,0)}
  q.x=q.cx+q.sx*q.s;q.z=q.cz+q.sz*q.s;q.g.position.set(q.x,.06,q.z);q.g.rotation.y=Math.atan2(q.sx,q.sz);
  if(!(q.down>0)&&st.mode==='drive'&&Math.abs(st.v)>1.5&&busHits(q.x,q.z)){strike(q,peds,200);if(!peds.includes(q))continue}
  if(q.s>q.half||Math.hypot(q.x-st.x,q.z-st.z)>160){S.remove(q.g);peds.splice(i,1)}}}
/* سواق وراكب في التوكتوك */
function riders(obj,seed){if(obj.userData.riders)return;obj.userData.riders=1;if(!PPL.some(p=>p.t))return;
 [[0,.38],[0,-.42]].forEach(([x,z],i)=>{const names=i?['hijab_pink','suit','abaya','old_gray','blackshirt']:['orange','blackshirt','tracksuit','old_gray'],nm=names[Math.random()*names.length|0],d=PPL.find(q=>q.s===nm&&q.t);if(d)PBAG.push(d);const p=mkPhoto();p.userData.cw.set(0,0,0,1);p.scale.setScalar(.86);p.position.set(x,.34-.02*.86,z);obj.add(p)})}
const draw=R.render.bind(R);R.render=(s,c)=>{if(s===S&&c===C){const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;T+=dt;
  if(!ready&&typeof ADJ!=='undefined'&&D&&cars.length)init();
  if(ready){if(tick--<=0){tick=20;const want=J.map(j=>[Math.hypot(j.x-st.x,j.z-st.z),j]).filter(q=>q[0]<190).sort((a,b)=>a[0]-b[0]).slice(0,4).map(q=>q[1]);
     for(let i=live.length-1;i>=0;i--)if(!want.includes(live[i].j)){S.remove(live[i].G);live.splice(i,1)}
     for(const j of want)if(!live.some(l=>l.j===j))live.push(build(j));
     for(const cc of cars)if(/tuk/.test(cc.k))riders(cc.g);if(BINST&&/tuk/.test(st.veh))riders(BINST.g)}
   for(const l of live){for(const m of l.lamps){const p=phase(l.j,m.axis),on=p==='r'?0:p==='y'?1:2;m.l.forEach((x,i)=>x.s.material.color.copy(x.c).multiplyScalar(i===on?1:.16))}
     const d=Math.hypot(l.j.x-st.x,l.j.z-st.z);if(d<100){const go=phase(l.j,0)==='g';l.cw.set(0,0,go?1:2,0);l.cop.rotation.y=Math.atan2(l.j.arms[0].dx,l.j.arms[0].dz)+(go?Math.PI/2:0)}}
   const free=st.mode==='drive';if(free&&peds.length<10&&Math.random()<dt*1.4){const near=live.filter(l=>Math.hypot(l.j.x-st.x,l.j.z-st.z)<110);if(near.length)spawnPed(near[Math.random()*near.length|0])}
   pedStep(dt);shopPeople(dt);
   /* كسر الإشارة */
   for(const l of live){const j=l.j,dx=j.x-st.x,dz=j.z-st.z,d=Math.hypot(dx,dz),stop=j.r+2.4,fx=Math.sin(st.h),fz=Math.cos(st.h);
    if(free&&j.prev!==undefined&&j.prev>=stop&&d<stop&&st.v>3&&(dx*fx+dz*fz)/d>.8&&phase(j,j.axis(fx,fz))==='r')fine(100,'🚦 كسرت الإشارة!');j.prev=d}}}
 draw(s,c)};
window.TRAFFIC={J,live,peds,phase};
})();
