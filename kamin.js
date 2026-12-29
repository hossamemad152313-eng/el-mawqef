/* الكمين: نقطة تفتيش بمشهد سينمائي */
(()=>{
const S7=window.STORY,V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* باب السواق للميكروباص (ناحية الشمال): قص بالمراية ثم إرجاع */
function carveDriver(t){const root=t.g,w=t.w,z0=.17*t.l,z1=.34*t.l,y0=.2*t.hh,y1=.85*t.hh,B={xc:-w*.27,z0,z1,y0,y1};root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),list=[];
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.name==='SLIDEDOOR')return;for(let q=o;q&&q!==root;q=q.parent)if(q.userData.pv||q.userData.ov||/wheel/i.test(q.name))return;list.push(o)});
 const flip=p=>p.map(tr=>tr.map(v=>{const c=v.slice();c[0]=-c[0];c[5]=-c[5];return c}));
 for(const m of list){const g=m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));const pa=g.attributes.position,ua=g.attributes.uv,na=g.attributes.normal,ca=g.attributes.color,ix=g.index,n=ix?ix.count:pa.count,
  vt=i=>{const j=ix?ix.getX(i):i;return[-pa.getX(j),pa.getY(j),pa.getZ(j),ua?ua.getX(j):0,ua?ua.getY(j):0,na?-na.getX(j):0,na?na.getY(j):1,na?na.getZ(j):0,...(ca?[ca.getX(j),ca.getY(j),ca.getZ(j)]:[])]};
  const door=[],body=[];for(let i=0;i<n;i+=3){const tr=[vt(i),vt(i+1),vt(i+2)],xs=tr.map(v=>v[0]),ys=tr.map(v=>v[1]),zs=tr.map(v=>v[2]);
   if(Math.min(...xs)>=B.xc||Math.max(...zs)<z0||Math.min(...zs)>z1||Math.max(...ys)<y0||Math.min(...ys)>y1)body.push(tr);else splitTri(tr,B,door,body)}
  if(!door.length)continue;const bm=new THREE.Mesh(polysGeo(flip(body)),m.material),dg=polysGeo(flip(door)),mat=m.material.clone();mat.side=THREE.DoubleSide;dg.translate(-w/2,0,-z1);
  const dm=new THREE.Mesh(dg,mat);dm.name='DRVDOOR';dm.position.set(w/2,0,z1);m.parent.remove(m);root.add(bm);root.add(dm)}}
let carved=false;
function carve(){if(carved||!TPL.micro||!BUS)return;carved=true;try{carveDriver(TPL.micro);if(st.veh==='micro')setVeh('micro')}catch(e){console.warn('drvdoor',e)}}
const drv=o=>{BINST&&BINST.g.traverse(d=>{if(d.name==='DRVDOOR')d.rotation.y=-o*1.15})};
function glowSprite(col){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,col);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(2.2,2.2,1);return s}
let K=null,busy=false,last=performance.now();const POSTS=[];
/* 5 كماين موزعين على الطرق العريضة، بعيد عن المواقف والجراجات */
function placePosts(){const c=[];D.e.forEach((e,i)=>{const L=ECUM[i][ECUM[i].length-1];if(e[2]<11||L<90)return;const p=polyAt(i,L/2),q=polyAt(i,L/2+1),h=Math.atan2(q.x-p.x,q.z-p.z),
  d=Math.min(...STOPS.map(s=>Math.hypot(p.x-s.px,p.z-s.pz)),...GARS.map(g=>Math.hypot(p.x-g.px,p.z-g.pz)));if(d>130)c.push({x:p.x,z:p.z,h})});
 const o=D.s[0];while(POSTS.length<5&&c.length){let best=null,bv=-1e9;for(const p of c){const v=POSTS.length?Math.min(...POSTS.map(k=>Math.hypot(p.x-k.x,p.z-k.z))):-Math.abs(Math.hypot(p.x-o[0],p.z-o[1])-260);if(v>bv){bv=v;best=p}}
  if(POSTS.length&&bv<180)break;POSTS.push(setup(best.x,best.z,best.h));c.splice(c.indexOf(best),1)}}
function setup(x,z,h){const keep=K;const G=new THREE.Group(),car=inst1('policeE').g,fx=Math.sin(h),fz=Math.cos(h),lx=fz,lz=-fx;
 car.position.set(x+lx*2.8,0,z+lz*2.8);car.rotation.y=h+1.1;G.add(car);
 const red=glowSprite('rgba(255,40,40,1)'),blue=glowSprite('rgba(50,90,255,1)');red.position.set(car.position.x-fz*.3,1.75,car.position.z+fx*.3);blue.position.set(car.position.x+fz*.3,1.75,car.position.z-fx*.3);G.add(red,blue);
 const cone=new THREE.MeshLambertMaterial({color:0xff6a00}),white=new THREE.MeshLambertMaterial({color:0xffffff});
 for(const[f,l]of[[-5,4],[-2,3],[2,-3.6],[4,-3.6]]){const c=new THREE.Mesh(new THREE.ConeGeometry(.22,.7,10),cone);c.position.set(x+fx*f+lx*l,.35,z+fz*f+lz*l);const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.15,.1,10),white);b.position.y=.02;c.add(b);G.add(c)}
 const cw=UE.make(Object.assign({},NMC[0],{pants:0x1b1d24,shirt:0x1b1d24}),0),cop=cw.g;cop.userData.cw=cw;const cap=new THREE.Mesh(new THREE.CylinderGeometry(.105,.115,.05,14),new THREE.MeshLambertMaterial({color:0x0c0d10}));cap.position.y=1.71;cop.add(cap);
 cop.position.set(x+lx*1.6,0,z+lz*1.6);cop.rotation.y=h+Math.PI;G.add(cop);S.add(G);K={G,cop,cw,car,red,blue,x,z,h,ph:0,wait:0};K.home={car:car.position.clone(),cr:car.rotation.y,cop:cop.position.clone(),pr:cop.rotation.y,red:red.position.clone(),blue:blue.position.clone()};const n=K;K=keep;return n}
function reset(k){const h=k.home;k.car.position.copy(h.car);k.car.rotation.y=h.cr;k.cop.position.copy(h.cop);k.cop.rotation.y=h.pr;k.red.position.copy(h.red);k.blue.position.copy(h.blue);k.wait=150}
/* عربية الشرطة تقف قدام الميكروباص وقت المشهد */
function parkPolice(){const p=S7.rel(9.5,0,-1.2),fx=Math.sin(st.h),fz=Math.cos(st.h);K.car.position.copy(p);K.car.rotation.y=st.h+1.25;K.red.position.set(p.x-fz*.3,1.75,p.z+fx*.3);K.blue.position.set(p.x+fz*.3,1.75,p.z-fx*.3)}
function clear(){if(K){reset(K);K=null}}
/* حركة أمين الشرطة: يمشي لنقطة أو يشاور */
function move(to,face,wave,dur){let from;return{go:()=>{from=K.cop.position.clone()},tick:k=>{const t=Math.min(1,k*dur),p=to(),walking=t<1&&from.distanceTo(p)>.3;K.cop.position.lerpVectors(from,p,t);
 const d=walking?p.clone().sub(from):face().clone().sub(K.cop.position);K.cop.rotation.y=Math.atan2(d.x,d.z);K.ph+=walking?.16:0;K.cw.set(K.ph,walking?.6:0,walking?0:wave,0)}}}
function scene(){busy=true;let me,outFrom,pick=0;const R7=(f,r)=>S7.ground(S7.rel(f,0,r)),shot=(a,b,l)=>()=>[S7.rel(...a),S7.rel(...b),S7.rel(...l)];
 const busAt=()=>S7.rel(1.5,1,0),line=(o)=>Object.assign({rain:false},o);
 const step=(who,text,m,cam,dur)=>line({who,text,dur:dur||3600,go:m.go,tick:m.tick,cam});
 st.mode='cine';st.v=0;st.vx=st.vz=0;parkPolice();
 const stop=step('أمين الشرطة','<b>اركن على جنب يا أسطى!</b>',move(()=>R7(6.5,-2.2),busAt,2,1.6),shot([-9,3,-5],[-6.5,2.4,-4],[6,1,-1.5]));
 const walk=step('أمين الشرطة','الرخص.. وانزل لي من العربية.',move(()=>R7(1.9,-2.9),busAt,1,1.3),shot([6,1.9,-6.5],[4,1.7,-5],[1.5,1.2,-1.6]));
 const out=line({text:'حسام بيفتح الباب.. وقلبه بيدق.',dur:4200,cam:shot([4.5,1.8,-5.5],[3.4,1.6,-4.6],[1.2,1.1,-1.4]),
  go:()=>{const d=PPL.find(p=>p.s==='me_track'&&p.t);if(d){PBAG.push(d);me=mkPhoto();outFrom=R7(1.2,-.8);me.position.copy(outFrom);me.visible=false;S.add(me)}},
  tick:k=>{drv(Math.min(1,k*2.2));K.cw.set(K.ph,0,0,0);if(!me||k<.4)return;me.visible=true;const u=Math.min(1,(k-.4)/.5),to=R7(.4,-2.6);me.position.lerpVectors(outFrom,to,u);
   const d=u<1?to.clone().sub(outFrom):K.cop.position.clone().sub(me.position);me.rotation.y=Math.atan2(d.x,d.z);me.userData.cw.set(u*14,u<1?.6:0,0,0)}});
 const ask=line({who:'أمين الشرطة',text:'فين رخصتك يا حسام؟',cam:shot([3.6,1.7,-5],[3,1.6,-4.4],[1.1,1.2,-2.6]),tick:()=>K.cw.set(0,0,1,0),
  ch:[['📄 «اتفضل يا باشا، الرخصة أهي»',()=>pick=0],['😅 «نسيتها في البيت يا باشا»',()=>pick=1],['😠 «هو كل يوم كمين يا باشا؟»',()=>pick=2]]});
 const reply=line({who:'أمين الشرطة',get text(){return['(بيقلّب في الرخصة) تمام.. بس فيه بلاغ عن <b>شنطة</b> في ميكروباص أبيض.','مخالفة <b>٢٠٠ جنيه</b>.. وافتح لي الباب اللي ورا كمان.','بتعلّي صوتك؟ <b>افتح الباب اللي ورا حالًا!</b>'][pick]},
  go:()=>{if(pick===1){st.money=Math.max(0,st.money-200);save()}},tick:()=>K.cw.set(0,0,pick===2?2:1,0),cam:shot([2.8,1.75,-4.4],[2.5,1.7,-4],[1.3,1.4,-2.6])});
 const front=step('','(بيلف حوالين العربية.. خطوة خطوة)',move(()=>R7(5,0),busAt,0,1.1),shot([11,3,3],[9,2.6,4],[2,1,0]),3000);
 const side=step('','الباب بيتفتح.. حسام ماسك نفسه.',move(()=>R7(-.3,2.7),()=>S7.rel(-.3,0,0),1,1.4),shot([4,2,6.5],[2.6,1.8,5],[-.3,1,1]),4200);
 let riders=[];const g0=side.go;side.go=()=>{g0();const n=Math.min(6,st.pax);for(let i=0;i<n;i++){const p=mkPhoto();p.visible=false;S.add(p);riders.push({p,a:S7.ground(S7.rel(-.3,0,1.1)),b:S7.ground(S7.rel(1.6-i*.85,0,2.3+(i%2)*.5))})}if(n&&window.TALK)TALK('kaminOut')};
 const ride=(k,back)=>riders.forEach((r,i)=>{const u=Math.max(0,Math.min(1,k*2.2-i*.18)),from=back?r.b:r.a,to=back?r.a:r.b;r.p.visible=back?u<.98:u>0;r.p.position.lerpVectors(from,to,u);const d=u>0&&u<1?to.clone().sub(from):S7.rel(0,0,0).sub(r.p.position);r.p.rotation.y=Math.atan2(d.x,d.z);r.p.userData.cw.set(u*14,u>0&&u<1?.6:0,0,0)});
 const t0=side.tick;side.tick=k=>{t0(k);ride(Math.max(0,k-.35)*1.5,false);doorSet(Math.min(1,Math.max(0,k*2-.6)));if(me)me.visible=false};
 const done=step('أمين الشرطة','«..(بيبص جوه كتير).. <b>هدوم غسيل؟</b> ماشي. اتوكل على الله، والمرة الجاية مش هعدّيها.»',move(()=>R7(1,3.6),()=>S7.rel(0,0,0),2,2),shot([5,2,7],[6,2.4,8],[0,1,1]));
 done.tick=(()=>{const d0=done.tick;return k=>{d0(k);ride(k,true)}})();
 S7.show([stop,walk,out,ask,reply,front,side,done],()=>{riders.forEach(r=>S.remove(r.p));doorSet(0);drv(0);if(me)S.remove(me);clear();busy=false;acc=0;st.mode='drive';toast('عدّيت الكمين 😮‍💨')})}
const mission=()=>[...document.querySelectorAll('#chase,#day4,#day5,#wanted,.s67')].some(e=>e.style.display==='block');
const draw=R.render.bind(R);R.render=(s,c)=>{if(s===S&&c===C){const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;carve();
  if(!POSTS.length&&STOPS.length&&D&&st.mode!=='show')placePosts();
  const on=Math.floor(now/250)%2;for(const p of POSTS){p.red.visible=!!on;p.blue.visible=!on}
  if(!busy&&st.mode==='drive'){for(const p of POSTS){p.wait-=dt;const d=Math.hypot(p.x-st.x,p.z-st.z);if(d<60)p.cw.set(0,0,d<35?2:0,0);
     if(d<13&&p.wait<=0&&!mission()){K=p;scene();break}}}}
 draw(s,c)};
window.KAMIN={posts:POSTS,near(){let m=null;for(const p of POSTS){const d=Math.hypot(p.x-st.x,p.z-st.z);if(m===null||d<m)m=d}return m}};
/* علامة الكمين على الخريطة الصغيرة والكبيرة */
const mm0=window.drawMap;window.drawMap=function(){mm0();const g=$('mm').getContext('2d'),fx=Math.sin(st.h),fz=Math.cos(st.h),sc=.7;for(const p of POSTS){const dx=p.x-st.x,dz=p.z-st.z;let x=(-dx*fz+dz*fx)*sc,y=-(dx*fx+dz*fz)*sc;const d=Math.hypot(x,y);if(d>130){x*=130/d;y*=130/d}
 g.save();g.translate(150+x,150+y);g.fillStyle='#d62828';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,13,0,7);g.fill();g.stroke();g.font='15px Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText('🚓',0,1);g.restore()}};
const bg0=window.drawBig;window.drawBig=function(){bg0();const b=$('bigmap')||null,cv=b&&b.getContext?b:bm,g=cv.getContext('2d');for(const p of POSTS){const x=(p.x-BM.cx)*BM.z+cv.width/2,y=(p.z-BM.cz)*BM.z+cv.height/2;g.fillStyle='#d62828';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,13,0,7);g.fill();g.stroke();g.font='14px Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText('🚓',x,y+1)}g.textBaseline='alphabetic'};
})();
