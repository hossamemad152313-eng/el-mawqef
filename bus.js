/* ===================== ١٢) ميكروباص H100 حقيقي =====================
   بيبني عربية كاملة (بودي مشدود من بروفايل + ازاز + كاوتش + أنوار + تفاصيل)
   وبيخبي موديل اللعبة القديم. الحركة والفيزيا والأبواب بتتقرأ من اللعبة نفسها.
   ?bus=0 يرجّع القديم. */
(function(){
var P=new URLSearchParams(location.search);
var B={on:P.get('bus')!=='0',g:null,wheels:[],door:null,doorHome:null,made:0};
if(!window.__BUS_RAN){window.__BUS_RAN=1;}else{return;}

function CV(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function TX(c,rx,ry){
  var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=4;t.encoding=THREE.sRGBEncoding;
  if(rx)t.repeat.set(rx,ry||rx);t.needsUpdate=true;return t;
}
/* بوية بيضا مش نضيفة: خدوش وبقع ووحل عند الأطراف */
function paintTex(){
  var S=256,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#efece5';g.fillRect(0,0,S,S);
  for(var i=0;i<70;i++){var x=Math.random()*S,y=Math.random()*S,r=6+Math.random()*40,a=.02+Math.random()*.06;
    g.beginPath();g.arc(x,y,r,0,6.283);g.fillStyle='rgba(120,116,108,'+a+')';g.fill();}
  for(i=0;i<40;i++){var y0=Math.random()*S;g.fillStyle='rgba(150,146,138,'+(0.03+Math.random()*0.05)+')';g.fillRect(0,y0,S,1+Math.random()*2);}
  for(i=0;i<900;i++){var px=Math.random()*S,py=Math.random()*S;g.fillStyle='rgba(90,86,80,'+(Math.random()*.12)+')';g.fillRect(px,py,1,1);}
  return c;
}
function dirtDecal(){
  var S=128,c=CV(S,S),g=c.getContext('2d');
  var r=g.createRadialGradient(64,64,4,64,64,62);
  r.addColorStop(0,'rgba(60,58,54,.55)');r.addColorStop(.5,'rgba(60,58,54,.22)');r.addColorStop(1,'rgba(60,58,54,0)');
  g.fillStyle=r;g.fillRect(0,0,S,S);
  var t=new THREE.CanvasTexture(c);t.needsUpdate=true;return t;
}
function build(){
  var PT=TX(paintTex(),1,1);
  var paint=new THREE.MeshPhongMaterial({color:0xffffff,map:PT,shininess:38,specular:0x2b2b2b});
  var glass=new THREE.MeshPhongMaterial({color:0x101b24,shininess:130,specular:0xffffff,transparent:true,opacity:.86});
  var dark=new THREE.MeshLambertMaterial({color:0x23262b});
  var chrome=new THREE.MeshPhongMaterial({color:0xb7bdc4,shininess:110,specular:0xffffff});
  var rubber=new THREE.MeshLambertMaterial({color:0x131416});
  var hub=new THREE.MeshPhongMaterial({color:0x9aa0a6,shininess:70,specular:0x9a9a9a});
  var stripe=new THREE.MeshLambertMaterial({color:0x1d6b45});
  var lampF=new THREE.MeshBasicMaterial({color:0xfff4d2});
  var lampR=new THREE.MeshBasicMaterial({color:0xc8392a});
  var lampA=new THREE.MeshBasicMaterial({color:0xe8a53a});
  var g=new THREE.Group();
  var W=1.80,H=2.00,LEN=4.90;
  /* --- بودي: بروفايل من الجنب --- */
  var pts=[[2.42,.30],[2.45,.92],[2.22,1.12],[1.74,1.94],[-2.16,1.97],[-2.42,1.84],[-2.45,.42],[-2.30,.30]];
  var sh=new THREE.Shape();
  sh.moveTo(pts[0][0],pts[0][1]);
  for(var i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);
  sh.closePath();
  var geo=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:true,bevelThickness:.05,bevelSize:.045,bevelSegments:2,steps:1,curveSegments:6});
  geo.rotateY(-Math.PI/2);geo.translate(-W/2,0,0);
  geo.computeVertexNormals();
  var body=new THREE.Mesh(geo,paint);body.castShadow=true;body.receiveShadow=true;g.add(body);
  /* --- قزاز --- */
  function plane(w,h,mat){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);}
  /* ازاز قدام مايل */
  var ws=plane(1.58,.92,glass);
  ws.position.set(0,1.53,1.99);ws.rotation.x=-Math.atan2(.48,.82);
  g.add(ws);
  /* ازاز ورا */
  var rw=plane(1.42,.62,glass);rw.position.set(0,1.55,-2.42);rw.rotation.y=Math.PI;g.add(rw);
  /* ازاز الجناب */
  for(var s=-1;s<=1;s+=2){
    var win=plane(1.05,.50,glass);win.position.set(s*(W/2+.012),1.53,.95);win.rotation.y=s>0?Math.PI/2:-Math.PI/2;g.add(win);
    var win2=plane(1.32,.50,glass);win2.position.set(s*(W/2+.012),1.53,-.42);win2.rotation.y=s>0?Math.PI/2:-Math.PI/2;g.add(win2);
    var win3=plane(.72,.50,glass);win3.position.set(s*(W/2+.012),1.53,-1.55);win3.rotation.y=s>0?Math.PI/2:-Math.PI/2;g.add(win3);
    /* شرايط الباب */
    var dv=new THREE.Mesh(new THREE.BoxGeometry(.05,1.30,.05),dark);
    dv.position.set(s*(W/2+.01),1.15,-1.02);g.add(dv);
  }
  /* --- شريط أخضر --- */
  for(s=-1;s<=1;s+=2){
    var st1=new THREE.Mesh(new THREE.BoxGeometry(.02,.11,LEN-.5),stripe);
    st1.position.set(s*(W/2+.012),1.05,0);g.add(st1);
  }
  /* --- باب سحاب (يمين) --- */
  var door=new THREE.Group();
  var dp=new THREE.Mesh(new THREE.BoxGeometry(.05,1.46,1.28),paint);
  dp.position.set(0,.99,0);door.add(dp);
  var dw=plane(.98,.46,glass);dw.position.set(.03,1.53,0);dw.rotation.y=Math.PI/2;door.add(dw);
  var dh=new THREE.Mesh(new THREE.BoxGeometry(.06,.05,.16),chrome);dh.position.set(.04,1.06,.44);door.add(dh);
  door.position.set(W/2+.01,0,.15);
  g.add(door);B.door=door;B.doorHome=door.position.clone();
  /* --- سكة الباب --- */
  var rail=new THREE.Mesh(new THREE.BoxGeometry(.03,.05,1.30),dark);rail.position.set(W/2+.02,1.16,-1.28);g.add(rail);
  /* --- مرايات --- */
  for(s=-1;s<=1;s+=2){
    var arm=new THREE.Mesh(new THREE.BoxGeometry(.16,.04,.04),dark);arm.position.set(s*(W/2+.09),1.62,1.72);g.add(arm);
    var mir=new THREE.Mesh(new THREE.BoxGeometry(.05,.20,.12),dark);mir.position.set(s*(W/2+.17),1.58,1.72);g.add(mir);
  }
  /* --- مساحات --- */
  for(var w2=-1;w2<=1;w2+=2){
    var wiper=new THREE.Mesh(new THREE.BoxGeometry(.60,.02,.03),dark);
    wiper.position.set(w2*.34,1.22,2.12);wiper.rotation.z=w2*.25;wiper.rotation.x=-.35;g.add(wiper);
  }
  /* --- أنوار قدام + شبكة --- */
  for(s=-1;s<=1;s+=2){
    var hl=new THREE.Mesh(new THREE.BoxGeometry(.34,.20,.06),lampF);hl.position.set(s*.58,.86,2.42);g.add(hl);
    var ind=new THREE.Mesh(new THREE.BoxGeometry(.14,.09,.05),lampA);ind.position.set(s*.80,.66,2.42);g.add(ind);
  }
  var gr=new THREE.Mesh(new THREE.BoxGeometry(.72,.20,.05),dark);gr.position.set(0,.86,2.43);g.add(gr);
  for(var sl=-1;sl<=1;sl++){var slat=new THREE.Mesh(new THREE.BoxGeometry(.68,.03,.03),chrome);slat.position.set(0,.86+sl*.06,2.46);g.add(slat);}
  /* --- أنوار ورا --- */
  for(s=-1;s<=1;s+=2){
    var tl=new THREE.Mesh(new THREE.BoxGeometry(.22,.34,.05),lampR);tl.position.set(s*.70,.95,-2.44);g.add(tl);
  }
  /* --- اكصدامات --- */
  var fb=new THREE.Mesh(new THREE.BoxGeometry(W+.04,.20,.14),dark);fb.position.set(0,.36,2.42);g.add(fb);
  var rb=new THREE.Mesh(new THREE.BoxGeometry(W+.04,.20,.14),dark);rb.position.set(0,.36,-2.44);g.add(rb);
  /* --- عتبة --- */
  for(s=-1;s<=1;s+=2){
    var sill=new THREE.Mesh(new THREE.BoxGeometry(.06,.10,LEN-.9),dark);sill.position.set(s*(W/2+.01),.40,0);g.add(sill);
  }
  /* --- كاوتش --- */
  var tyreG=new THREE.CylinderGeometry(.34,.34,.22,20);
  var hubG=new THREE.CylinderGeometry(.20,.20,.235,16);
  var boltG=new THREE.CylinderGeometry(.025,.025,.24,6);
  for(var fx=-1;fx<=1;fx+=2)for(var fz=-1;fz<=1;fz+=2){
    var wg=new THREE.Group();
    var ty=new THREE.Mesh(tyreG,rubber);ty.rotation.z=Math.PI/2;wg.add(ty);
    var hb=new THREE.Mesh(hubG,hub);hb.rotation.z=Math.PI/2;wg.add(hb);
    for(var b=0;b<5;b++){
      var bolt=new THREE.Mesh(boltG,dark);bolt.rotation.z=Math.PI/2;
      bolt.position.set(0,Math.cos(b*1.2566)*.12,Math.sin(b*1.2566)*.12);wg.add(bolt);
    }
    wg.position.set(fx*(W/2-.09),.34,fz*1.42);
    g.add(wg);B.wheels.push(wg);
  }
  /* --- خبطة في الرفرف --- */
  var dent=plane(.62,.42,new THREE.MeshBasicMaterial({map:dirtDecal(),transparent:true,depthWrite:false}));
  dent.position.set(-(W/2+.016),.86,-1.35);dent.rotation.y=-Math.PI/2;g.add(dent);
  var dirt=plane(1.10,.34,new THREE.MeshBasicMaterial({map:dirtDecal(),transparent:true,depthWrite:false,opacity:.8}));
  dirt.position.set(0,.55,-2.45);dirt.rotation.y=Math.PI;g.add(dirt);
  return g;
}
/* ----- التركيب والتشغيل ----- */
function attach(){
  if(B.g||typeof BINST==='undefined'||!BINST||!BINST.g||typeof BUS==='undefined'||!BUS)return;
  if(st&&st.veh!=='micro')return;
  B.g=build();B.g.name='H100';BUS.add(B.g);
  try{BINST.g.visible=false;}catch(e){}
  B.made=1;
}
function tick(dt){
  if(!B.on){if(B.g)B.g.visible=false;return;}
  if(!B.g){attach();if(!B.g)return;}
  /* اللعبة بتفضّي BUS لما تغيّر العربية — نرجّعه */
  if(B.g.parent!==BUS){try{BUS.add(B.g);}catch(e){}}
  if(st&&st.veh!=='micro'){B.g.visible=false;return;}
  B.g.visible=true;
  try{if(BINST&&BINST.g)BINST.g.visible=false;}catch(e){}
  /* كاوتش بيلف مع السرعة */
  var v=(st&&st.v)||0;
  for(var i=0;i<B.wheels.length;i++)B.wheels[i].rotation.x+=v*dt/0.34;
  /* باب سحاب */
  if(B.door){var o=(st&&st.door)||0;B.door.position.z=B.doorHome.z-1.12*Math.min(1,o);}
}
function ui(){
  try{
    var b=document.createElement('button');b.id='busbtn';
    b.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 8px);top:calc(520px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(0,0,0,.35);color:#fff;font:bold 11px Tahoma,Arial;z-index:99;padding:0';
    b.textContent='H100';
    b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();B.on=!B.on;b.style.opacity=B.on?'1':'.38';};
    b.style.opacity=B.on?'1':'.38';
    document.body.appendChild(b);
  }catch(e){}
}
window.__BUS={state:function(){return {on:B.on,made:B.made,wheels:B.wheels.length,
  door:B.door?+B.door.position.z.toFixed(2):null,veh:(typeof st!=='undefined'&&st)?st.veh:null};},
  set:function(v){B.on=!!v;if(B.g)B.g.visible=B.on;if(!B.on){try{if(BINST&&BINST.g)BINST.g.visible=true;}catch(e){}}return this.state();}};
function start(){
  if(typeof tickFns!=='undefined'&&tickFns&&!window.__BUS_TICK){window.__BUS_TICK=1;tickFns.push(tick);}
  ui();attach();
  var n=0;var iv=setInterval(function(){n++;attach();if(B.g||n>40)clearInterval(iv);},500);
}
if(typeof tickFns!=='undefined')start();else window.addEventListener('load',start);
})();
