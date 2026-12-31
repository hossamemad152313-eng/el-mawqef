/* ==========================================================================
   المو قف — لمسة واقعية (PBR + بيئة + تفاصيل)
   ملف واحد إضافي، مابيلمسش أي حاجة في اللعبة. يتشال وخلاص.
   ?r=0  →  يطفي كل حاجة ويرجع شكل اللعبة القديم بالحرف.
   ?fps=1 →  يظهر عداد الفريمات.
   ========================================================================== */
(function(){
'use strict';
var P=new URLSearchParams(location.search);
if(P.get('r')==='0'){window.__REAL={off:true};return;}

/* ---------- عشوائية ثابتة (نفس الشكل كل مرة) ---------- */
var _s=20261229;
function rnd(){_s=(_s*1664525+1013904223)&0x7fffffff;return _s/0x7fffffff;}
function rr(a,b){return a+rnd()*(b-a);}

/* ---------- أدوات كانفس ---------- */
function CV(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function TX(c,rx,ry,srgb){
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
  if(srgb!==false)t.encoding=THREE.sRGBEncoding;
  if(rx)t.repeat.set(rx,ry||rx);
  t.needsUpdate=true;return t;
}
/* ارتفاع → نормаل ماب (سوبل) */
function normalFrom(cv,strength){
  var w=cv.width,h=cv.height,g=cv.getContext('2d'),src=g.getImageData(0,0,w,h).data;
  var out=CV(w,h),og=out.getContext('2d'),img=og.createImageData(w,h),d=img.data;
  var L=function(x,y){x=(x+w)%w;y=(y+h)%h;return src[(y*w+x)*4]/255;};
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
    var dx=(L(x+1,y)-L(x-1,y))*strength,dy=(L(x,y+1)-L(x,y-1))*strength;
    var nx=-dx,ny=-dy,nz=1,len=Math.sqrt(nx*nx+ny*ny+nz*nz);
    var i=(y*w+x)*4;d[i]=(nx/len*.5+.5)*255;d[i+1]=(ny/len*.5+.5)*255;d[i+2]=(nz/len*.5+.5)*255;d[i+3]=255;
  }
  og.putImageData(img,0,0);return out;
}
/* بقعة دائرية بتلف على الحواف (عشان التكرار يبقى نضيف) */
function blob(g,S,x,y,r,fill){
  for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){
    var px=x+ox*S,py=y+oy*S;
    if(px+r<0||py+r<0||px-r>S||py-r>S)continue;
    g.beginPath();g.arc(px,py,r,0,6.284);g.fillStyle=fill;g.fill();
  }
}
/* خط متكسر بيلف على الحواف */
function crack(g,S,x,y,steps,width,col){
  g.strokeStyle=col;g.lineWidth=width;g.beginPath();
  for(var i=0;i<steps;i++){var nx=x+rr(-9,9),ny=y+rr(-9,9);
    g.moveTo(x,y);g.lineTo(nx,ny);
    for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){if(!ox&&!oy)continue;g.moveTo(x+ox*S,y+oy*S);g.lineTo(nx+ox*S,ny+oy*S);}
    x=nx;y=ny;}
  g.stroke();
}

/* ===================== ١) أسفلت ===================== */
function asphaltAlbedo(){
  var S=512,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#3b3a3a';g.fillRect(0,0,S,S);
  var img=g.getImageData(0,0,S,S),d=img.data;
  for(var i=0;i<d.length;i+=4){
    var n=(Math.random()*34-17)|0, warm=Math.random()<.08?8:0;
    d[i]=Math.max(0,Math.min(255,d[i]+n+warm));d[i+1]=Math.max(0,Math.min(255,d[i+1]+n));d[i+2]=Math.max(0,Math.min(255,d[i+2]+n-2));
  }
  g.putImageData(img,0,0);
  /* حصى */
  for(var k=0;k<2600;k++){var x=Math.random()*S,y=Math.random()*S,r=Math.random()*1.5+.35;
    var v=(Math.random()*70+90)|0;blob(g,S,x,y,r,'rgba('+v+','+v+','+(v-4)+','+(.25+Math.random()*.5)+')');}
  /* رقع إصلاح وبتش */
  for(var p=0;p<5;p++){var px=rr(0,S),py=rr(0,S),pw=rr(40,140),ph=rr(24,90);
    for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){
      g.fillStyle='rgba(24,23,23,'+rr(.18,.34)+')';g.fillRect(px+ox*S,py+oy*S,pw,ph);}}
  /* شقوق */
  for(var q=0;q<7;q++)crack(g,S,rr(0,S),rr(0,S),rr(6,16),rr(.8,2),'rgba(20,20,20,.55)');
  /* خطوط كاوتش باهتة */
  g.globalAlpha=.12;
  for(var t=0;t<4;t++){g.fillStyle='#141414';g.fillRect(0,rr(0,S),S,rr(3,7));}
  g.globalAlpha=1;
  return c;
}
function asphaltHeight(){
  var S=512,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#808080';g.fillRect(0,0,S,S);
  var img=g.getImageData(0,0,S,S),d=img.data;
  for(var i=0;i<d.length;i+=4){var n=(Math.random()*90-45)|0;d[i]=d[i+1]=d[i+2]=128+n;d[i+3]=255;}
  g.putImageData(img,0,0);
  for(var k=0;k<1800;k++){var x=Math.random()*S,y=Math.random()*S,r=Math.random()*1.8+.4,v=(Math.random()*90+120)|0;
    blob(g,S,x,y,r,'rgba('+v+','+v+','+v+',.5)');}
  for(var q=0;q<7;q++)crack(g,S,rr(0,S),rr(0,S),rr(6,14),1.4,'rgba(40,40,40,.9)');
  return c;
}
function asphaltRough(){
  var S=256,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#e6e6e6';g.fillRect(0,0,S,S);       /* خشن */
  for(var p=0;p<9;p++){var x=rr(0,S),y=rr(0,S),r=rr(14,46);
    var gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,'rgba(150,150,150,.85)');gr.addColorStop(1,'rgba(230,230,230,0)');
    g.fillStyle=gr;blob(g,S,x,y,r,'rgba(160,160,160,0)');
    g.save();g.translate(x,y);g.scale(1,1);g.beginPath();g.arc(0,0,r,0,6.284);g.fillStyle=gr;g.restore();}
  return c;
}

/* ===================== ٢) بلاط / خرسانة ===================== */
function pavingAlbedo(){
  var S=512,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#6b665c';g.fillRect(0,0,S,S);
  var T=128;                       /* ٤ بلاطات في التكرار */
  for(var y=0;y<S;y+=T)for(var x=0;x<S;x+=T){
    var v=rr(-13,13)|0, base=[120+v,113+v,101+v];
    g.fillStyle='rgb('+base[0]+','+base[1]+','+base[2]+')';
    g.fillRect(x,y,T,T);
    /* نويز داخلي */
    for(var k=0;k<220;k++){var px=x+Math.random()*T,py=y+Math.random()*T,r=Math.random()*2.2+.4;
      var q=(Math.random()*30-15)|0;
      g.fillStyle='rgba('+(base[0]+q)+','+(base[1]+q)+','+(base[2]+q)+',.5)';
      g.beginPath();g.arc(px,py,r,0,6.284);g.fill();}
  }
  /* لحامات */
  g.strokeStyle='rgba(52,48,42,.9)';g.lineWidth=3;
  for(var i=0;i<=S;i+=T){g.beginPath();g.moveTo(i,0);g.lineTo(i,S);g.moveTo(0,i);g.lineTo(S,i);g.stroke();}
  g.strokeStyle='rgba(180,174,160,.25)';g.lineWidth=1;
  for(var j=0;j<=S;j+=T){g.beginPath();g.moveTo(j+2,0);g.lineTo(j+2,S);g.moveTo(0,j+2);g.lineTo(S,j+2);g.stroke();}
  /* بقع وزيوت */
  for(var p=0;p<10;p++){var bx=rr(0,S),by=rr(0,S),br=rr(10,55);
    var gr=g.createRadialGradient(bx,by,0,bx,by,br);
    gr.addColorStop(0,'rgba(38,34,30,'+rr(.18,.4)+')');gr.addColorStop(1,'rgba(38,34,30,0)');
    g.fillStyle=gr;g.beginPath();g.arc(bx,by,br,0,6.284);g.fill();}
  /* شقوق وترميم */
  for(var q=0;q<5;q++)crack(g,S,rr(0,S),rr(0,S),rr(5,12),1.2,'rgba(45,42,38,.6)');
  return c;
}
function pavingHeight(){
  var S=512,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#b0b0b0';g.fillRect(0,0,S,S);
  var T=128;
  for(var y=0;y<S;y+=T)for(var x=0;x<S;x+=T){
    g.fillStyle='rgba('+(160+rr(-12,12)|0)+',0,0,0)';
    g.fillStyle='rgba(200,200,200,.5)';g.fillRect(x+3,y+3,T-6,T-6);
  }
  g.strokeStyle='#3a3a3a';g.lineWidth=4;
  for(var i=0;i<=S;i+=T){g.beginPath();g.moveTo(i,0);g.lineTo(i,S);g.moveTo(0,i);g.lineTo(S,i);g.stroke();}
  var img=g.getImageData(0,0,S,S),d=img.data;
  for(var k=0;k<d.length;k+=4){var n=(Math.random()*26-13)|0;d[k]+=n;d[k+1]+=n;d[k+2]+=n;}
  g.putImageData(img,0,0);
  return c;
}

/* ===================== ٣) بيئة (إنعكاسات) ===================== */
function buildEnv(){
  var W=512,H=256,c=CV(W,H),g=c.getContext('2d');
  var sky=g.createLinearGradient(0,0,0,H*.52);
  sky.addColorStop(0,'#2c5f9e');sky.addColorStop(.55,'#7fa8cd');sky.addColorStop(1,'#dbe3e6');
  g.fillStyle=sky;g.fillRect(0,0,W,H*.52);
  var gnd=g.createLinearGradient(0,H*.52,0,H);
  gnd.addColorStop(0,'#8b7c66');gnd.addColorStop(1,'#3a332b');
  g.fillStyle=gnd;g.fillRect(0,H*.52,W,H*.48);
  /* شمس */
  var sx=W*.18,sy=H*.20;
  var sg=g.createRadialGradient(sx,sy,0,sx,sy,70);
  sg.addColorStop(0,'rgba(255,248,228,1)');sg.addColorStop(.15,'rgba(255,236,196,.85)');sg.addColorStop(1,'rgba(255,236,196,0)');
  g.fillStyle=sg;g.fillRect(0,0,W,H);
  /* سحاب خفيف */
  for(var i=0;i<40;i++){var x=Math.random()*W,y=Math.random()*H*.45,r=rr(10,40);
    var cg=g.createRadialGradient(x,y,0,x,y,r);
    cg.addColorStop(0,'rgba(255,255,255,.20)');cg.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=cg;g.beginPath();g.arc(x,y,r,0,6.284);g.fill();}
  var t=TX(c);t.mapping=THREE.EquirectangularReflectionMapping;
  try{
    var pm=new THREE.PMREMGenerator(R);pm.compileEquirectangularShader();
    var rt=pm.fromEquirectangular(t);
    S.environment=rt.texture;
    pm.dispose();t.dispose();
    return true;
  }catch(e){return false;}
}

/* ===================== ٤) تركيب المواد ===================== */
var MAPS={};
function maps(){
  if(MAPS.ready)return MAPS;
  MAPS.asp=TX(asphaltAlbedo());
  MAPS.aspN=TX(normalFrom(asphaltHeight(),2.2),1,1,false);
  MAPS.aspR=TX(asphaltRough(),1,1,false);
  MAPS.pav=TX(pavingAlbedo());
  MAPS.pavN=TX(normalFrom(pavingHeight(),1.6),1,1,false);
  MAPS.ready=1;return MAPS;
}
function isMap(m,name){var im=m.map&&m.map.image;if(!im)return false;var s=(im.src||im.currentSrc||'')+'';return s.indexOf(name)>=0;}
var MADE={},COUNT={asphalt:0,stone:0};
function upgrade(o){
  var m=o.material;if(!m||!m.isMaterial)return;
  if(m.userData&&m.userData.__real)return;
  var kind=null;
  if(isMap(m,'ground/asphalt.jpg'))kind='asphalt';
  else if(isMap(m,'ground/stone.jpg'))kind='stone';
  if(!kind)return;
  if(kind==='asphalt')return;   /* الأسفلت زي ما هو في اللعبة — مش بنلمسه */
  var key=m.uuid+kind;
  var nm=MADE[key];
  if(!nm){
    var MM=maps();
    nm=new THREE.MeshStandardMaterial({
      map:(kind==='asphalt'?MM.asp:MM.pav),
      color:m.color?m.color.clone():new THREE.Color(0xffffff),
      metalness:0, roughness:1,
      envMapIntensity:.35
    });
    if(kind==='asphalt'){
      nm.normalMap=MM.aspN;nm.normalMap.repeat.set(3,3);
      nm.roughnessMap=MM.aspR;nm.roughnessMap.repeat.set(2,2);
      nm.roughness=.95;nm.color.multiplyScalar(.85);
    }else{
      nm.normalMap=MM.pavN;nm.normalMap.repeat.set(1,1);
      nm.roughness=.9;nm.color.multiplyScalar(.82);
    }
    /* ننقل إعدادات مهمة من المادة القديمة */
    nm.side=m.side;nm.transparent=m.transparent;nm.opacity=m.opacity;
    nm.polygonOffset=m.polygonOffset;nm.polygonOffsetFactor=m.polygonOffsetFactor;nm.polygonOffsetUnits=m.polygonOffsetUnits;
    nm.stencilWrite=m.stencilWrite;nm.stencilRef=m.stencilRef;nm.stencilFunc=m.stencilFunc;
    nm.stencilFail=m.stencilFail;nm.stencilZFail=m.stencilZFail;nm.stencilZPass=m.stencilZPass;
    nm.depthWrite=m.depthWrite;nm.vertexColors=m.vertexColors;
    nm.normalScale=new THREE.Vector2(1,1);
    nm.needsUpdate=true;nm.userData={__real:1};
    MADE[key]=nm;COUNT[kind]++;
  }
  o.material=nm;
}
function upgradeGround(){
  S.traverse(function(o){if(o.isMesh)upgrade(o);});
}

/* ===================== ٥) الميكروباص: بوية وازجاج ===================== */
function upgradeBus(){
  if(!BINST||!BINST.g)return;
  var seen={};
  BINST.g.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    var m=o.material;if(Array.isArray(m))return;
    if(m.userData&&m.userData.__real)return;
    if(seen[m.uuid]){o.material=seen[m.uuid];return;}
    seen[m.uuid]=m;
    var col=m.color?m.color:new THREE.Color(0xffffff);
    var lum=col.r*.3+col.g*.59+col.b*.11;
    var mx=Math.max(col.r,col.g,col.b),mn=Math.min(col.r,col.g,col.b);
    var sat=mx>0?(mx-mn)/mx:0;
    var isGlass=m.transparent&&m.opacity<1;
    var isPaint=!m.map&&!isGlass&&lum>.55&&sat<.3;
    if(!isGlass&&!isPaint)return;
    var s=new THREE.MeshStandardMaterial({
      map:m.map||null,color:col.clone(),
      transparent:m.transparent,opacity:m.opacity,side:m.side,
      vertexColors:!!m.vertexColors,metalness:0,roughness:.8
    });
    if(isGlass){s.roughness=.07;s.metalness=0;s.envMapIntensity=1.15;s.depthWrite=m.depthWrite;}
    else{s.roughness=.3;s.metalness=.25;s.envMapIntensity=1.0;}
    s.needsUpdate=true;s.userData={__real:1};seen[m.uuid]=s;o.material=s;
  });
}

/* ===================== ٦) تفاصيل المكان (الموقف) ===================== */
function flat(tex,x,z,y,w,d,rotY,opts){
  var g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);
  var m=new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.95,metalness:0,
    polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,envMapIntensity:.15});
  if(opts&&opts.color)m.color.set(opts.color);
  var o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=rotY||0;o.renderOrder=1;o.matrixAutoUpdate=false;
  o.updateMatrix();S.add(o);return o;
}
function roadDecals(s,grp){
  var tx=s.tx,tz=s.tz,rx=s.rx,rz=s.rz,y=.075;
  var ang=Math.atan2(tx,tz);
  /* خط وقوف أصفر + تهشير أمام المنصة */
  var c=CV(256,512),g=c.getContext('2d');
  g.clearRect(0,0,256,512);
  g.strokeStyle='rgba(232,196,72,.92)';g.lineWidth=16;g.strokeRect(8,8,240,496);
  g.lineWidth=13;g.globalAlpha=.75;
  for(var i=-1;i<8;i++){g.beginPath();g.moveTo(0,i*72);g.lineTo(256,i*72+72);g.stroke();}
  g.globalAlpha=1;
  flat(TX(c),s.px+rx*(s.w/2-2.6),s.pz+rz*(s.w/2-2.6),y,3.4,8,ang);
  /* ممر مشاه */
  var c2=CV(256,512),g2=c2.getContext('2d');
  g2.clearRect(0,0,256,512);g2.fillStyle='rgba(238,238,232,.85)';
  for(var k=0;k<8;k++)g2.fillRect(10,k*64+8,236,34);
  flat(TX(c2),s.px+tx*13+rx*1.2,s.pz+tz*13+rz*1.2,y,4.6,7,ang);
  /* بقع زيت تحت الميكروباص */
  var c3=CV(256,256),g3=c3.getContext('2d');
  for(var b=0;b<7;b++){var x=rr(60,196),z=rr(60,196),r=rr(14,44);
    var gr=g3.createRadialGradient(x,z,0,x,z,r);
    gr.addColorStop(0,'rgba(12,12,14,.55)');gr.addColorStop(1,'rgba(12,12,14,0)');
    g3.fillStyle=gr;g3.beginPath();g3.arc(x,z,r,0,6.284);g3.fill();}
  flat(TX(c3),s.px+rx*(s.w/2-1.6),s.pz+rz*(s.w/2-1.6),y+.002,7,4,ang);
  /* غطا بلاعة */
  var c4=CV(128,128),g4=c4.getContext('2d');
  g4.clearRect(0,0,128,128);g4.fillStyle='#4a4741';g4.beginPath();g4.arc(64,64,60,0,6.284);g4.fill();
  g4.strokeStyle='#2b2926';g4.lineWidth=6;g4.beginPath();g4.arc(64,64,56,0,6.284);g4.stroke();
  g4.strokeStyle='#6a665e';g4.lineWidth=3;
  for(var m=0;m<5;m++){g4.beginPath();g4.moveTo(20,40+m*12);g4.lineTo(108,40+m*12);g4.stroke();}
  flat(TX(c4),s.px+rx*(s.w/2-5.2)+s.tx*2.2,s.pz+rz*(s.w/2-5.2)+s.tz*2.2,y+.001,1.1,1.1,ang);
}
function curbPaint(s){
  var c=CV(256,64),g=c.getContext('2d');
  g.fillStyle='#d9d4c6';g.fillRect(0,0,256,64);
  g.fillStyle='#22211f';
  for(var i=0;i<4;i++)g.fillRect(i*64,0,32,64);
  for(var k=0;k<300;k++){g.fillStyle='rgba(60,58,54,'+rr(.05,.22)+')';g.fillRect(rr(0,256),rr(0,64),rr(1,6),rr(1,3));}
  var t=TX(c,4,1);
  var mat=new THREE.MeshStandardMaterial({map:t,roughness:.75,metalness:0,envMapIntensity:.4});
  var plen=16, h=.34;
  var geo=new THREE.PlaneGeometry(plen,.3);
  var m=new THREE.Mesh(geo,mat);
  m.position.set(s.px+s.rx*(s.w/2+.02),.16,s.pz+s.rz*(s.w/2+.02));
  m.rotation.y=Math.atan2(s.rx,s.rz)+Math.PI/2;
  S.add(m);
}
function stationSign(s){
  /* نخفي اللافتة القديمة الصغيرة ونحط واحدة حقيقية */
  var old=null;
  S.traverse(function(o){
    if(old||!o.isMesh||!o.geometry)return;
    var p=o.geometry.parameters;
    if(p&&Math.abs(p.width-3.4)<.01&&Math.abs(p.height-.85)<.01)old=o;
  });
  if(false&&old)old.visible=false;
  var W=768,H=256,c=CV(W,H),g=c.getContext('2d');
  g.fillStyle='#0a3a86';g.fillRect(0,0,W,H);
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(.5,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='#f2c53d';g.lineWidth=10;g.strokeRect(14,14,W-28,H-28);
  g.direction='rtl';g.textAlign='right';g.fillStyle='#ffffff';
  g.font='bold 84px Tahoma';g.fillText(s.n,W-46,108);
  g.font='bold 40px Tahoma';g.fillStyle='#ffd24a';
  g.fillText('السلام · عدلي منصور · العاشر',W-46,178);
  g.font='30px Tahoma';g.fillStyle='#cfe0ff';g.textAlign='left';
  g.fillText('ميكروباص',46,178);
  var t=TX(c);
  var mat=new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.1,envMapIntensity:.7});
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(3.8,1.25),mat);
  var px=s.x+s.rx*2.1+s.tx*((s.pc?s.pc[3]:16)/2-1.6),pz=s.z+s.rz*2.1+s.tz*((s.pc?s.pc[3]:16)/2-1.6);
  sign.position.set(px,SWH+2.75,pz);
  sign.rotation.y=Math.atan2(-s.rx,-s.rz);
  S.add(sign);
  var back=sign.clone();back.rotation.y+=Math.PI;back.position.x-=s.rx*.05;back.position.z-=s.rz*.05;
  var bm=new THREE.MeshStandardMaterial({color:0x2a2d33,roughness:.6,metalness:.4});
  back.material=bm;S.add(back);
  for(var k=-1;k<=1;k+=2){
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,2.9,10),
      new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:.35,metalness:.75,envMapIntensity:1}));
    pole.position.set(px+s.tx*k*2.0,SWH+1.45,pz+s.tz*k*2.0);
    pole.castShadow=true;S.add(pole);
  }
}
function streetProps(s){
  var metal=new THREE.MeshStandardMaterial({color:0x3f4348,roughness:.45,metalness:.7,envMapIntensity:1});
  /* صندوق زبالة */
  var bin=new THREE.Group();
  var body=new THREE.Mesh(new THREE.CylinderGeometry(.26,.22,.78,14),metal);body.position.y=.39;body.castShadow=true;
  var lid=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.07,14),new THREE.MeshStandardMaterial({color:0x2f6b4f,roughness:.6,metalness:.2}));lid.position.y=.81;
  bin.add(body,lid);
  bin.position.set(s.x+s.tx*4.6,SWH,s.z+s.tz*4.6);S.add(bin);
  /* حواجز */
  for(var i=0;i<3;i++){
    var b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.95,10),
      new THREE.MeshStandardMaterial({color:0xf0eee6,roughness:.6,metalness:.1}));
    b.position.set(s.x+s.tx*(-6.5+i*1.6)+s.rx*.3,SWH+.48,s.z+s.tz*(-6.5+i*1.6)+s.rz*.3);
    b.castShadow=true;S.add(b);
    var band=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.16,10),new THREE.MeshStandardMaterial({color:0xc03028,roughness:.6}));
    band.position.copy(b.position);band.position.y=SWH+.72;S.add(band);
  }
}

/* ===================== ٦ب) أسفلت ورصيف حوالين الموقف ===================== */
function forecourt(s){
  var MM=maps();
  var aspN=MM.aspN.clone();aspN.needsUpdate=true;aspN.repeat.set(9,5);
  var aspR=MM.aspR.clone();aspR.needsUpdate=true;aspR.repeat.set(9,5);
  var asp=new THREE.MeshStandardMaterial({map:MM.asp,color:0x707070,roughness:.96,metalness:0,
    normalMap:aspN,roughnessMap:aspR,envMapIntensity:.3});
  var g=new THREE.PlaneGeometry(64,34);g.rotateX(-Math.PI/2);
  var road=new THREE.Mesh(g,asp);
  road.position.set(s.px+s.rx*2,.042,s.pz+s.rz*2);
  road.rotation.y=Math.atan2(s.tx,s.tz);
  road.receiveShadow=true;S.add(road);
  var pavN=MM.pavN.clone();pavN.needsUpdate=true;pavN.repeat.set(6,2);
  var pav=new THREE.MeshStandardMaterial({map:MM.pav,color:0x8e8880,roughness:.9,metalness:0,
    normalMap:pavN,envMapIntensity:.3});
  var pg=new THREE.PlaneGeometry(26,7);pg.rotateX(-Math.PI/2);
  var walk=new THREE.Mesh(pg,pav);
  walk.position.set(s.px+s.rx*(s.w/2+4.2),SWH+.012,s.pz+s.rz*(s.w/2+4.2));
  walk.rotation.y=Math.atan2(s.tx,s.tz);
  walk.receiveShadow=true;S.add(walk);
}

/* ===================== ٧) جزيئات ===================== */
var DUST=null,EXH=[],tickFns=[];
function particles(s){
  var N=170,pos=new Float32Array(N*3),seed=[];
  for(var i=0;i<N;i++){
    var a=Math.random()*6.283,r=Math.sqrt(Math.random())*26;
    var x=s.px+Math.cos(a)*r,z=s.pz+Math.sin(a)*r;
    pos[i*3]=x;pos[i*3+1]=rr(.2,5.5);pos[i*3+2]=z;
    seed.push({x:x,z:z,y0:rr(.2,5.5),sp:rr(.05,.28),ph:Math.random()*6.283,amp:rr(.15,.7)});
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var c=CV(32,32),cg=c.getContext('2d');
  var gr=cg.createRadialGradient(16,16,0,16,16,16);
  gr.addColorStop(0,'rgba(255,250,235,1)');gr.addColorStop(.4,'rgba(255,246,220,.5)');gr.addColorStop(1,'rgba(255,246,220,0)');
  cg.fillStyle=gr;cg.fillRect(0,0,32,32);
  var mat=new THREE.PointsMaterial({size:.06,map:TX(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.35,fog:true});
  DUST=new THREE.Points(g,mat);DUST.frustumCulled=false;S.add(DUST);
  var t=0;
  tickFns.push(function(dt){
    t+=dt;var p=DUST.geometry.attributes.position.array;
    for(var i=0;i<N;i++){
      var sd=seed[i];
      p[i*3]=sd.x+Math.sin(t*sd.sp+sd.ph)*sd.amp;
      p[i*3+2]=sd.z+Math.cos(t*sd.sp*.8+sd.ph)*sd.amp;
      p[i*3+1]=sd.y0+Math.sin(t*sd.sp*1.3+sd.ph)*.12;
    }
    DUST.geometry.attributes.position.needsUpdate=true;
  });
}
function exhaust(){
  if(!BINST||!BINST.g)return;
  var c=CV(64,64),g=c.getContext('2d');
  var gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(210,205,195,.85)');gr.addColorStop(.5,'rgba(190,186,178,.35)');gr.addColorStop(1,'rgba(190,186,178,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);
  var tex=TX(c);
  for(var i=0;i<14;i++){
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:0}));
    sp.visible=false;S.add(sp);EXH.push({s:sp,life:0,max:1,vx:0,vy:0,vz:0,size:.4});
  }
  var acc=0,idx=0;
  tickFns.push(function(dt){
    acc+=dt;
    if(acc>.16){
      acc=0;
      var T=BINST.t,bus=BUS;
      if(T&&T.door){
        var e=EXH[idx++%EXH.length];
        var back=new THREE.Vector3(0,.45,-(T.l?T.l*.55:2.2));
        bus.updateMatrixWorld();
        back.applyMatrix4(bus.matrixWorld);
        e.s.position.copy(back);
        e.s.visible=true;e.life=0;e.max=rr(1.2,2.0);
        e.vx=rr(-.25,.25)+Math.sin(st.h)*.25;e.vy=rr(.35,.7);e.vz=rr(-.25,.25)+Math.cos(st.h)*.25;
        e.size=rr(.35,.6);
      }
    }
    for(var i=0;i<EXH.length;i++){
      var e=EXH[i];if(!e.s.visible)continue;
      e.life+=dt;var k=e.life/e.max;
      if(k>=1){e.s.visible=false;continue;}
      e.s.position.x+=e.vx*dt;e.s.position.y+=e.vy*dt;e.s.position.z+=e.vz*dt;
      e.vx*=.99;e.vz*=.99;
      var sz=e.size*(1+k*2.2);
      e.s.scale.set(sz,sz,1);
      e.s.material.opacity=(1-k)*.32;
    }
  });
}

/* ===================== ٧ب) تصحيح الإضاءة (من غير ما نلمس world.js) ===================== */
function grade(){
  function curve(obj,prop,fn){
    var store=obj[prop];
    try{Object.defineProperty(obj,prop,{configurable:true,enumerable:true,
      get:function(){return store},set:function(v){store=fn(v)}});}catch(e){}
  }
  curve(sun,'intensity',function(v){return v<=.5?v:.5+(v-.5)*.88;});
  curve(HEMI,'intensity',function(v){return Math.max(.2,.3+(v-.3)*.85);});
  curve(R,'toneMappingExposure',function(v){return Math.max(.45,v*.97);});
}

/* ===================== ٨) تشغيل (بعد ما اللعبة تبني المدينة) ===================== */
var BOOTED=false;
function boot(){
  if(BOOTED)return;
  try{ if(typeof STOPS==='undefined'||!STOPS.length||!STOPS[0].pc) return; }catch(e){return}
  BOOTED=true;
  window.__REAL_ERR=[];
  function step(n,f){try{f()}catch(e){window.__REAL_ERR.push(n+': '+(e&&e.message))}}
  step('grade',grade);
  step('ao',function(){aoUI();aoScan();setTimeout(aoScan,2500);setTimeout(aoScan,7000);setTimeout(aoScan,14000);tickFns.push(aoStep);});
  step('soft',function(){softApply();softUI();});
  step('gr',function(){grUI();grScan();setTimeout(grScan,2500);setTimeout(grScan,7000);setTimeout(grScan,14000);});
  step('env',buildEnv);
  step('ground',upgradeGround);

  step('bus',upgradeBus);
  step('props',function(){var s0=STOPS[0];roadDecals(s0);curbPaint(s0);stationSign(s0);streetProps(s0);particles(s0);exhaust();});
  var tries=0;
  function retry(){
    tries++;
    try{upgradeGround()}catch(e){}
    try{upgradeBus()}catch(e){}
    if(tries<14)setTimeout(retry,450);
  }
  setTimeout(retry,450);
}

/* عداد فريمات + قياس */
var FT=0,FC=0,LAST=performance.now(),FPS=0,MINT=1e9;
function tick(){
  var now=performance.now(),dt=Math.min(.1,(now-LAST)/1000);LAST=now;
  if(dt>0){FT+=dt;FC++;if(dt<MINT)MINT=dt;}
  if(FC>=30){FPS=FC/FT;FT=0;FC=0;MINT=1e9;}
  if(!BOOTED)boot();
  for(var i=0;i<tickFns.length;i++){try{tickFns[i](dt)}catch(e){}}
  if(FPSBOX)FPSBOX.textContent=Math.round(FPS)+' fps · '+R.info.render.calls+' dc · '+(R.info.render.triangles/1000|0)+'k tri';
}
var FPSBOX=null;
if(P.get('fps')==='1'){
  FPSBOX=document.createElement('div');
  FPSBOX.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99;background:rgba(0,0,0,.6);color:#8dff9f;font:bold 13px monospace;padding:3px 8px;border-radius:6px;pointer-events:none';
  document.body.appendChild(FPSBOX);
}
var draw=R.render.bind(R);
R.render=function(sc,cc){ try{tick()}catch(e){} draw(sc,cc); };

/* ===================== 9) soft shadows (toggle, off by default) ===================== */
var SOFT={on:P.get('soft')==='1'};
function softApply(){
 var on=SOFT.on;
 var type=on?THREE.VSMShadowMap:THREE.PCFSoftShadowMap;
 try{
  if(R.shadowMap.type!==type){
   R.shadowMap.type=type;R.shadowMap.needsUpdate=true;
   sun.shadow.radius=on?4.5:1;
   if('blurSamples' in sun.shadow)sun.shadow.blurSamples=on?12:1;
   sun.shadow.mapSize.set(on?2048:1536,on?2048:1536);
   if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
   S.traverse(function(o){if(o.isMesh&&o.material){var a=Array.isArray(o.material)?o.material:[o.material];for(var i=0;i<a.length;i++)if(a[i])a[i].needsUpdate=true;}});
  }
 }catch(e){if(window.__REAL_ERR)window.__REAL_ERR.push('soft: '+(e&&e.message))}
}
function softUI(){
 try{
  var b=document.createElement('button');
  b.id='softbtn';
  b.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 14px);top:calc(280px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:3px solid #ffc61a;background:rgba(20,22,28,.72);color:#fff;font:bold 11px Tahoma,Arial;z-index:7;padding:0';
  function paint(){b.textContent='ظل ناعم';b.style.opacity=SOFT.on?'1':'.38';}
  b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();SOFT.on=!SOFT.on;softApply();paint();};
  paint();document.body.appendChild(b);
 }catch(e){}
}
window.__SOFT={state:function(){return {on:SOFT.on,type:R.shadowMap.type,map:sun.shadow.mapSize.x,radius:sun.shadow.radius};},
 set:function(v){SOFT.on=!!v;softApply();return this.state();}};
/* ===================== 10) contact darkening (toggle) ===================== */
var AO={on:P.get('ao')!=='0',list:[]};
var AOTEX=null,AOMAT=null,_aoV=new THREE.Vector3();
function aoTexMake(){
 var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d');
 var r=g.createRadialGradient(64,64,6,64,64,62);
 r.addColorStop(0,'rgba(0,0,0,1.0)');r.addColorStop(.28,'rgba(0,0,0,0.62)');r.addColorStop(.68,'rgba(0,0,0,0.10)');r.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=r;g.fillRect(0,0,128,128);var t2=new THREE.CanvasTexture(c);t2.needsUpdate=true;return t2;
}
function aoAdd(root,w,d,gy){
 if(!AOTEX){AOTEX=aoTexMake();}
 if(!AOMAT){AOMAT=new THREE.MeshBasicMaterial({map:AOTEX,transparent:true,depthWrite:false,color:0x000000,opacity:0.86,fog:true});}
 var h=new THREE.Object3D();
 var m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),AOMAT);
 m.rotation.x=-Math.PI/2;m.scale.set(Math.min(4.5,Math.max(0.8,w*0.80)),Math.min(4.5,Math.max(0.8,d*0.80)),1);
 m.renderOrder=1;m.frustumCulled=false;
 h.add(m);h.position.y=(gy||0)+0.012;h.visible=AO.on;S.add(h);
 AO.list.push({root:root,h:h,gy:(gy||0)});return h;
}
function aoScan(){
 var B=new THREE.Box3(),sz=new THREE.Vector3(),ctr=new THREE.Vector3();
 for(var i=0;i<S.children.length;i++){
  var o=S.children[i];if(!o||o.__aoDone)continue;if(o.isLight)continue;
  try{B.setFromObject(o)}catch(e){continue}
  if(!isFinite(B.min.y)||!isFinite(B.max.y))continue;
  B.getSize(sz);B.getCenter(ctr);
  var area=sz.x*sz.z;
  if(sz.y<0.5||sz.y>3.7)continue;
  if(area<0.25||area>26)continue;
  if(B.min.y>0.7||B.min.y<-0.6)continue;
  if(Math.hypot(ctr.x-864,ctr.z+946)>150)continue;
  o.__aoDone=true;
  try{aoAdd(o,sz.x,sz.z,B.min.y)}catch(e){}
 }
}
function aoStep(){
 if(!AO.on)return;
 for(var i=0;i<AO.list.length;i++){
  var e=AO.list[i];try{e.root.getWorldPosition(_aoV);e.h.position.set(_aoV.x,e.gy+0.012,_aoV.z);e.h.rotation.y=e.root.rotation.y;}catch(err){}
 }
}
function aoUI(){
 try{
  var b=document.createElement('button');b.id='aobtn';
  b.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 14px);top:calc(340px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:3px solid #ffc61a;background:rgba(20,22,28,.72);color:#fff;font:bold 11px Tahoma,Arial;z-index:7;padding:0';
  function paint(){b.textContent='تماس';b.style.opacity=AO.on?'1':'.38';}
  b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();AO.on=!AO.on;for(var i=0;i<AO.list.length;i++)AO.list[i].h.visible=AO.on;paint();};
  paint();document.body.appendChild(b);
 }catch(e){}
}
window.__AO={state:function(){return {on:AO.on,n:AO.list.length};},
 set:function(v){AO.on=!!v;for(var i=0;i<AO.list.length;i++)AO.list[i].h.visible=AO.on;return this.state();},
 scan:function(){aoScan();return this.state();}};
/* ===================== ١١) خشونة (تباين في خامة الأسطح) =====================
   المواد في اللعبة كلها MeshLambert — مفيش فيها قناة roughness أصلاً، فالخامة
   بتبقى لون واحد نضيف على كل وش، وده اللي بيخلي العمارة تبان كرتون.
   الحل هنا: طبقة تباين إجرائية (بقع رطوبة + خطوط مطر + حبيبة) بتتضارب
   (multiply) جوّه خامة الوش نفسها — صفر تكلفة وقت الرسم، نفس عدد الـ draw calls.
   ?gr=0 يطفيها. */
var GR={on:P.get('gr')!=='0',M:{},N:null,tex:[],done:0,k:0.45,st:0.2};  /* k=قوة الطبقة، st=وزن خطوط المطر (متظبطة 31 ديسمبر) */
function grNoise(){
  var S=512,c=CV(S,S),g=c.getContext('2d');
  g.fillStyle='#ffffff';g.fillRect(0,0,S,S);
  var i,x,y,r;
  /* بقع رطوبة / وصاخة */
  for(i=0;i<110;i++){x=Math.random()*S;y=Math.random()*S;r=rr(8,64);
    blob(g,S,x,y,r,'rgba(0,0,0,'+rr(.05,.17).toFixed(3)+')');}
  /* خطوط مطر نازلة */
  for(i=0;i<80;i++){x=Math.random()*S;var w=rr(1.5,7),y0=Math.random()*S,h=rr(40,300),a=rr(.04,.13)*GR.st;
    var lg=g.createLinearGradient(0,y0,0,y0+h);
    lg.addColorStop(0,'rgba(0,0,0,'+a.toFixed(3)+')');lg.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=lg;g.fillRect(x,y0,w,h);g.fillRect(x-S,y0,w,h);}
  /* حبيبة ناعمة */
  var im=g.getImageData(0,0,S,S),d=im.data;
  for(i=0;i<d.length;i+=4){var n=(Math.random()*15)|0;d[i]-=n;d[i+1]-=n;d[i+2]-=n;}
  g.putImageData(im,0,0);
  return c;
}
function grComposite(src){
  var iw=src.width||512,ih=src.height||512;
  var cap=512,sc=Math.min(1,cap/Math.max(iw,ih));
  var w=Math.max(64,Math.round(iw*sc)),h=Math.max(64,Math.round(ih*sc));
  var c=CV(w,h),g=c.getContext('2d');
  g.drawImage(src,0,0,w,h);
  if(!GR.N)GR.N=grNoise();
  g.globalCompositeOperation='multiply';g.globalAlpha=GR.k;
  for(var yy=0;yy<2;yy++)for(var xx=0;xx<2;xx++)g.drawImage(GR.N,xx*w/2,yy*h/2,w/2,h/2);
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  return c;
}
function grTarget(m){
  var im=m.map&&m.map.image;if(!im)return 0;
  var s=((im.src||im.currentSrc||'')+'');
  if(s.indexOf('ground/asphalt')>=0)return 0;      /* الأسفلت مش بنلمسه */
  if(s.indexOf('facades/fac_')>=0)return 3;         /* واجهات العمارة */
  if(s.indexOf('shops/')>=0)return 2;               /* واجهات المحلات */
  if(s.indexOf('mosque_stone')>=0)return 2;
  if(s.indexOf('walls/brick_wall')>=0)return 2;     /* جراج */
  if(s.indexOf('ground/stone')>=0)return 1;         /* رصيف / كوبري / برجولات */
  return 0;
}
function grApply(m){
  if(!m||!m.isMaterial||!m.map)return;
  if(m.userData&&m.userData.__gr)return;
  var k=grTarget(m);if(!k)return;
  var key=m.map.uuid+'|'+k,nm=GR.M[key];
  if(!nm){
    var img=m.map.image;if(!img||!img.width)return;
    try{
      nm=new THREE.CanvasTexture(grComposite(img));
      nm.wrapS=m.map.wrapS;nm.wrapT=m.map.wrapT;
      nm.repeat.copy(m.map.repeat);nm.offset.copy(m.map.offset);
      nm.center.copy(m.map.center);nm.rotation=m.map.rotation;
      nm.encoding=m.map.encoding;nm.anisotropy=m.map.anisotropy;
      nm.flipY=m.map.flipY;nm.needsUpdate=true;
      GR.M[key]=nm;GR.tex.push(nm);
    }catch(e){window.__GR_ERR=(e&&e.message)||'composite';return;}
  }
  m.__grOld=m.map;m.__grNew=nm;
  m.map=GR.on?nm:m.__grOld;
  if(!m.userData)m.userData={};
  m.userData.__gr=1;m.needsUpdate=true;GR.done++;
}
function grScan(){
  S.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    if(Array.isArray(o.material)){for(var i=0;i<o.material.length;i++)grApply(o.material[i]);return;}
    grApply(o.material);
  });
}
function grSet(v){
  GR.on=!!v;
  S.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    var ms=Array.isArray(o.material)?o.material:[o.material];
    for(var i=0;i<ms.length;i++){var m=ms[i];
      if(!m||!m.userData||!m.userData.__gr)continue;
      m.map=GR.on?m.__grNew:m.__grOld;m.needsUpdate=true;}
  });
  if(GRB)GRB.style.opacity=GR.on?'1':'.38';
  return {on:GR.on,n:GR.done};
}
var GRB=null;
function grUI(){
  try{
    var b=document.createElement('button');b.id='grbtn';
    b.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 8px);top:calc(460px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(0,0,0,.35);color:#fff;font:bold 11px Tahoma,Arial;z-index:99;padding:0';
    b.textContent='خشونة';
    b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();grSet(!GR.on);};
    b.style.opacity=GR.on?'1':'.38';
    document.body.appendChild(b);GRB=b;
  }catch(e){}
}
window.__GR={state:function(){return {on:GR.on,n:GR.done,tex:GR.tex.length,k:GR.k,st:GR.st};},
  set:grSet,scan:function(){grScan();return this.state();}};

window.__REAL={
  on:true, counts:COUNT,
  fps:function(){return {fps:FPS,calls:R.info.render.calls,tris:R.info.render.triangles,pr:R.getPixelRatio()};},
  sample:function(ms){return new Promise(function(res){
    var n=0,t0=performance.now(),dts=[];
    var last=t0;
    function f(){var now=performance.now();dts.push(now-last);last=now;n++;
      if(now-t0<ms)requestAnimationFrame(f);else{
        dts.sort(function(a,b){return a-b;});
        var sum=0;for(var i=0;i<dts.length;i++)sum+=dts[i];
        res({frames:n,ms:now-t0,avg:dts.reduce(function(a,b){return a+b},0)/dts.length,
             p50:dts[dts.length>>1],p95:dts[Math.floor(dts.length*.95)],calls:R.info.render.calls,tris:R.info.render.triangles});
      }}
    requestAnimationFrame(f);
  });}
};
})();

/* ===================== 4) سما حقيقية ===================== */
(function(){
 if(typeof window.SKY_DATA!=='string')return;
 var q=(new URLSearchParams(location.search)).get('sky');
 var on=q!=='0';
 var origBg=S.background, origEnv=S.environment, pm=null;
 var img=new Image();
 img.onload=function(){
  var t=new THREE.Texture(img);t.needsUpdate=true;t.mapping=THREE.EquirectangularReflectionMapping;
  t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;
  var mat=new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false});
  var dome=new THREE.Mesh(new THREE.SphereGeometry(1700,40,20),mat);
  dome.rotation.y=3.734;dome.frustumCulled=false;dome.renderOrder=-1;S.add(dome);
  function apply(v){
   on=v;dome.visible=v;
   if(v){S.background=null;
    try{
     
     
    }catch(e){window.__SKY_ERR=e.message;}
   } else {S.background=origBg;}
   if(window.__SKYB)window.__SKYB.style.background=v?'rgba(60,120,200,.75)':'rgba(0,0,0,.35)';
  }
  var b=document.createElement('button');b.id='skybtn';b.textContent='سما';
  b.style.cssText='position:fixed;left:8px;top:400px;z-index:99;width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(0,0,0,.35);color:#fff;font-size:14px;font-weight:bold';
  b.onclick=function(){apply(!on);};
  document.body.appendChild(b);window.__SKYB=b;
  window.__SKY={state:function(){return {ok:1,on:on,ready:true,w:img.width,h:img.height}},set:function(v){apply(v);}};
  apply(on);
 };
 img.onerror=function(){window.__SKY={state:function(){return {ok:0,err:'img load failed'}}};};
 img.src=window.SKY_DATA;
})();
