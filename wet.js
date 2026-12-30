/* ==========================================================================
 الموقف — شارع مبلول: انعكاس مرايا + أشعة نور + ضباب مسافة
 ملف واحد إضافي، مابيلمسش اللعبة. يتشال وخلاص.
 ?wet=0   → كل حاجة مقفولة (أو زرار «لمعة»)
 ?refl=0  → الانعكاس بس مقفول
 ?rays=0  → الأشعة بس مقفولة
 ?fog=0   → الضباب بس مقفول
 ?cam=st1 → كاميرا ثابتة عند الموقف (للمقارنة قبل/بعد)
 ?fps=1   → عداد فريمات (من realism.js)
 ========================================================================== */
(function(){
'use strict';
var P=new URLSearchParams(location.search);
if(P.get('r')==='0')return;
if(typeof THREE==='undefined'||typeof R==='undefined'||typeof S==='undefined'||typeof C==='undefined')return;

function Q(k,d){var v=P.get(k);return v===null?d:v;}
var W={on:Q('wet','1')!=='0',
 refl:Q('refl','1')!=='0',rays:Q('rays','1')!=='0',fog:Q('fog','1')!=='0',
 camLock:Q('cam','')||null,
 ok:0,fail:'',err:[],
 ROADY:0.05, WETY:0.062,
 FOGN:80, FOGF:500,
 reflScale:2, rayScale:4,       /* انعكاس بنص العرض، أشعة بربع العرض */
 reflFar:160, reflEvery:1, frameNo:0,
 planeSZ:400, tile:40, showRT:Q('showrt',''),
 reflAlpha:1.0,
 lastCam:new THREE.Vector3(1e9,1e9,1e9), lastQuat:new THREE.Quaternion(),
 reflSkip:0, reflDrawn:0, lastReflT:0, measure:Q('measure','0')==='1',
 fogSaved:null, booted:false, tries:0};
function err(m){if(W.err.length<8)W.err.push(m);}
try{
 if(P.get('reflfar'))W.reflFar=+P.get('reflfar')||160;
 if(P.get('reflhz'))W.reflEvery=Math.max(1,Math.round(60/(+P.get('reflhz')||60)));
}catch(e){}

/* ---------- كاميرا المرآة ---------- */
var vcam=new THREE.PerspectiveCamera();
var texMat=new THREE.Matrix4();
var _n=new THREE.Vector3(0,1,0), _pp=new THREE.Vector3(), _t1=new THREE.Vector3(),
    _t2=new THREE.Vector3(), _up=new THREE.Vector3(), _look=new THREE.Vector3(),
    _rot=new THREE.Matrix4(), _vp=new THREE.Vector3();
function mirrorPoint(p,out){ /* p - 2(n·(p-pp))n */
 var d=p.dot(_n)-_pp.dot(_n);
 out.copy(p).addScaledVector(_n,-2*d);
 return out;
}
function updateReflCam(){
 C.updateMatrixWorld();
 _pp.set(0,W.ROADY,0);
 _rot.extractRotation(C.matrixWorld);
 _look.set(0,0,-1).applyMatrix4(_rot);          /* اتجاه النظر */
 _up.set(0,1,0).applyMatrix4(_rot);             /* اتجاه فوق */
 mirrorPoint(C.position,_vp);
 vcam.position.copy(_vp);
 _t1.copy(C.position).addScaledVector(_look,50);
 mirrorPoint(_t1,_t2);
 vcam.up.copy(_up).addScaledVector(_n,-2*_up.dot(_n));
 vcam.lookAt(_t2);
 vcam.near=C.near; vcam.far=Math.min(C.far,W.reflFar); vcam.fov=C.fov; vcam.aspect=C.aspect;
 vcam.projectionMatrix.copy(C.projectionMatrix);
 vcam.updateProjectionMatrix();
 vcam.updateMatrixWorld();
 vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
 texMat.set(0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1);
 texMat.multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
}

/* ---------- خريطة البلل (بقع ميه) ---------- */
function blob(g,S,x,y,r,fill){
 for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){
  var px=x+ox*S,py=y+oy*S;
  if(px+r<0||py+r<0||px-r>S||py-r>S)continue;
  g.beginPath();g.arc(px,py,r,0,6.284);g.fillStyle=fill;g.fill();
 }
}
var _sd=777;
function rr(a,b){_sd=(_sd*1664525+1013904223)&0x7fffffff;return a+(_sd/0x7fffffff)*(b-a);}
function wetMask(){
 var SZ=512,c=document.createElement('canvas');c.width=c.height=SZ;
 var g=c.getContext('2d');
 g.fillStyle='#3a3a3a';g.fillRect(0,0,SZ,SZ);          /* فيلم ميه خفيف في كل حتة */
 var img=g.getImageData(0,0,SZ,SZ),d=img.data;
 for(var i=0;i<d.length;i+=4){var n=(Math.random()*26-13)|0;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
 g.putImageData(img,0,0);
 /* بقع كبار */
 for(var k=0;k<26;k++){
  var x=rr(0,SZ),y=rr(0,SZ),r=rr(18,64);
  var gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba(255,255,255,.95)');
  gr.addColorStop(.62,'rgba(240,240,240,.55)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){
   g.save();g.translate(x+ox*SZ,y+oy*SZ);
   g.fillStyle=gr;g.beginPath();
   /* شكل مش دائري بالظبط */
   var rr2=r*rr(.75,1.2);
   g.ellipse(0,0,r,rr2,rr(0,3.14),0,6.284);g.fill();g.restore();
  }
 }
 /* نقط ميه صغيرة */
 for(var m=0;m<240;m++){blob(g,SZ,rr(0,SZ),rr(0,SZ),rr(1.2,4.5),'rgba(255,255,255,'+rr(.25,.7).toFixed(2)+')');}
 return c;
}

/* ---------- المادة: طبقة الميه فوق الأسفلت ---------- */
var VS=[
'uniform mat4 uTexMat;',
'varying vec4 vUvR; varying vec3 vW; varying vec2 vUv2;',
'void main(){',
' vec4 wp=modelMatrix*vec4(position,1.0);',
' vW=wp.xyz; vUvR=uTexMat*wp; vUv2=uv;',
' gl_Position=projectionMatrix*viewMatrix*wp;',
'}'].join('\n');
var FS=[
'uniform sampler2D tRefl; uniform sampler2D uMask;',
'uniform float uWet; uniform float uBlur; uniform float uGain;',
'uniform vec3 uTint; uniform vec3 uSunDir; uniform float uMaskRep;',
'varying vec4 vUvR; varying vec3 vW; varying vec2 vUv2;',
'void main(){',
' vec3 V=normalize(cameraPosition-vW);',
' float m=texture2D(uMask,vUv2*uMaskRep).r;',
' float wet=clamp(uWet*(0.30+1.35*m),0.0,1.0);',
' float f=pow(1.0-clamp(V.y,0.0,1.0),3.5);',
' vec2 uv=vUvR.xy/max(vUvR.w,0.0001);',
' float b=uBlur*(1.0-0.55*m);',
' vec3 rc=texture2D(tRefl,uv).rgb*0.40;',
' rc+=texture2D(tRefl,uv+vec2(0.0,b)).rgb*0.15;',
' rc+=texture2D(tRefl,uv-vec2(0.0,b)).rgb*0.15;',
' rc+=texture2D(tRefl,uv+vec2(b*0.7,0.0)).rgb*0.15;',
' rc+=texture2D(tRefl,uv-vec2(b*0.7,0.0)).rgb*0.15;',
' rc*=uGain;',
' float dist=length(cameraPosition-vW);',
' float fade=1.0-smoothstep(35.0,115.0,dist);',
' float a=wet*(0.20+0.60*f)*fade;',
' vec3 col=mix(uTint,rc,clamp(wet*(0.30+0.70*f),0.0,1.0));',
' vec3 H=normalize(normalize(uSunDir)+V);',
' float sp=pow(max(H.y,0.0),150.0)*wet*(0.25+0.75*m)*uGain;',
' col+=vec3(1.0,0.95,0.84)*sp*1.6;',
' gl_FragColor=vec4(col,clamp(a,0.0,0.74));',
'}'].join('\n');
var wetMat=null, wetMesh=null, maskTex=null, reflRT=null;

/* ---------- شمس في السما (مصدر الأشعة) ---------- */
var sunSprite=null;
function makeSun(){
 var c=document.createElement('canvas');c.width=c.height=128;
 var g=c.getContext('2d');
 var gr=g.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,252,238,1)');
 gr.addColorStop(.18,'rgba(255,240,205,.92)');
 gr.addColorStop(.45,'rgba(255,214,150,.34)');
 gr.addColorStop(1,'rgba(255,200,130,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);
 var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 var m=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,
  blending:THREE.AdditiveBlending,fog:false,opacity:0.95});
 var s=new THREE.Sprite(m);s.scale.set(120,120,1);s.renderOrder=-1;s.frustumCulled=false;
 s.userData={__wet:1};
 S.add(s);return s;
}

/* ---------- باس الانعكاس ---------- */
var _csz=new THREE.Vector2();
function reflSize(){
 R.getDrawingBufferSize(_csz);
 var w=Math.max(8,(_csz.x/W.reflScale)|0),h=Math.max(8,(_csz.y/W.reflScale)|0);
 if(!reflRT||reflRT.width!==w||reflRT.height!==h){
  if(reflRT)reflRT.dispose();
  reflRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
   format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:true,stencilBuffer:false});
  reflRT.texture.generateMipmaps=false;
  reflRT.texture.encoding=THREE.sRGBEncoding;
  if(wetMat)wetMat.uniforms.tRefl.value=reflRT.texture;
 }
}
function camMoved(){
 var p=C.position,q=C.quaternion;
 if(p.distanceToSquared(W.lastCam)>0.0016)return true;
 if(1-Math.abs(q.dot(W.lastQuat))>1e-6)return true;
 return false;
}
var HIDDEN=[];
function reflPass(){
 if(!W.refl||!reflRT)return;
 var nowMs=performance.now();
 if(W.reflEvery>1&&(W.frameNo%W.reflEvery)){W.reflSkip++;return;}
 if(!camMoved()&&(nowMs-W.lastReflT)<400){W.reflSkip++;return;}
 W.lastReflT=nowMs;
 W.lastCam.copy(C.position);W.lastQuat.copy(C.quaternion);
 updateReflCam();
 var sm=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
 /* نخفي المرآة والأسفلت نفسه من الانعكاس */
 HIDDEN.length=0;
 for(var i=0;i<NO_REFL.length;i++){if(NO_REFL[i].visible){NO_REFL[i].visible=false;HIDDEN.push(NO_REFL[i]);}}
 var wasPost=false;
 try{
  if(window.__POST&&window.__POST.state){wasPost=window.__POST.state().on;window.__POST.on(false);}
  R.setRenderTarget(reflRT);
  inner(S,vcam);
 }catch(e){err('refl: '+(e&&e.message));W.refl=false;}
 try{if(window.__POST&&window.__POST.on&&wasPost)window.__POST.on(true);}catch(e){}
 for(var j=0;j<HIDDEN.length;j++)HIDDEN[j].visible=true;
 R.shadowMap.autoUpdate=sm;
 R.setRenderTarget(null);
 W.reflDrawn++;
}

/* ---------- باس الأشعة (screen-space radial blur) ---------- */
var VS_Q='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
var rayRT=null,raysMat=null,compMat=null,qScene=null,qCam=null,qMesh=null;
function raysBuild(){
 raysMat=new THREE.ShaderMaterial({
  uniforms:{tSrc:{value:null},uSun:{value:new THREE.Vector2(.5,.8)},uStr:{value:0.9},
   uThr:{value:0.72},uTint:{value:new THREE.Color(0xffe6b8)}},
  vertexShader:VS_Q,
  fragmentShader:[
  'varying vec2 vUv;uniform sampler2D tSrc;uniform vec2 uSun;uniform float uStr;uniform float uThr;uniform vec3 uTint;',
  'void main(){',
  ' vec2 d=uSun-vUv;',
  ' vec2 st=d/9.0;',
  ' vec2 p=vUv; vec3 acc=vec3(0.0); float wsum=0.0;',
  ' for(int i=1;i<=9;i++){',
  '  p+=st;',
  '  vec3 c=texture2D(tSrc,p).rgb;',
  '  float l=dot(c,vec3(0.299,0.587,0.114));',
  '  float k=smoothstep(uThr,uThr+0.22,l);',
  '  float w=float(i)/9.0;',
  '  acc+=c*k*w; wsum+=w;',
  ' }',
  ' acc/=max(wsum,0.001);',
  ' float vis=smoothstep(uThr-0.10,uThr+0.14,dot(texture2D(tSrc,uSun).rgb,vec3(0.299,0.587,0.114)));',
  ' float fall=1.0-clamp(length(d)*1.25,0.0,1.0);',
  ' gl_FragColor=vec4(acc*uTint*uStr*vis*fall,1.0);',
  '}'].join('\n'),
  depthTest:false,depthWrite:false});
 compMat=new THREE.ShaderMaterial({
  uniforms:{tBase:{value:null},tRays:{value:null},uAmt:{value:1.0}},
  vertexShader:VS_Q,
  fragmentShader:[
  'varying vec2 vUv;uniform sampler2D tBase;uniform sampler2D tRays;uniform float uAmt;',
  'void main(){vec3 c=texture2D(tBase,vUv).rgb;c+=texture2D(tRays,vUv).rgb*uAmt;gl_FragColor=vec4(c,1.0);}'].join('\n'),
  depthTest:false,depthWrite:false});
 qScene=new THREE.Scene();qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),raysMat);
 qMesh.frustumCulled=false;qScene.add(qMesh);
}
var raw=R.render.bind(R);
function blitQ(mat,target){qMesh.material=mat;R.setRenderTarget(target);raw(qScene,qCam);}
var baseRT=null;
function baseSize(){
 R.getDrawingBufferSize(_csz);
 var w=Math.max(2,_csz.x|0),h=Math.max(2,_csz.y|0);
 if(!baseRT||baseRT.width!==w||baseRT.height!==h){
  if(baseRT)baseRT.dispose();
  baseRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
   format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:true,stencilBuffer:false});
  baseRT.texture.generateMipmaps=false;
  baseRT.texture.encoding=THREE.sRGBEncoding;
  var rw=Math.max(4,(w/W.rayScale)|0),rh=Math.max(4,(h/W.rayScale)|0);
  if(rayRT)rayRT.dispose();
  rayRT=new THREE.WebGLRenderTarget(rw,rh,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
   format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:false,stencilBuffer:false});
  rayRT.texture.generateMipmaps=false;
 }
}

/* ---------- الشمس: اتجاه وشاشة ---------- */
var sunDir=new THREE.Vector3(0,1,0), _sv=new THREE.Vector3(), sunVis=0;
function sunUpdate(){
 if(typeof sun==='undefined'||!sun)return;
 sunDir.copy(sun.position).sub(sun.target.position);
 if(sunDir.lengthSq()<1e-6)sunDir.set(0,1,0);
 sunDir.normalize();
 _sv.copy(C.position).addScaledVector(sunDir,600);
 _sv.project(C);
 var front=_sv.z<1;
 raysMat.uniforms.uSun.value.set(_sv.x*0.5+0.5,_sv.y*0.5+0.5);
 sunVis=front?Math.max(0,Math.min(1,(sun.intensity-0.35)/1.1)):0;
 if(sunSprite){
  sunSprite.visible=front&&sunVis>0.01;
  sunSprite.position.copy(C.position).addScaledVector(sunDir,420);
  sunSprite.material.opacity=0.35+0.6*sunVis;
 }
}

/* ---------- كاميرا ثابتة للمقارنة ---------- */
var camSet=false, camFrozen=false, camWait=0, lockP=new THREE.Vector3(), lockQ=new THREE.Quaternion();
function camLock(){
 if(!W.camLock)return;
 if(typeof st==='undefined'||typeof STOPS==='undefined'||!STOPS.length)return;
 var s=STOPS[0];
 if(s.px!==undefined){
  /* نثبّت الميكروباص عند الموقف عشان قبل/بعد يبقوا نفس المشهد بالحرف */
  st.x=s.px-s.rx*8; st.z=s.pz-s.rz*8;   /* على الأسفلت جنب المنصة */
  st.h=Math.atan2(s.tx,s.tz);
  st.v=0;st.vx=0;st.vz=0;st.steer=0;
  camSet=true;
 }
 var fx=Math.sin(st.h), fz=Math.cos(st.h);
 if(W.camLock==='st1'){
  /* نجمّد كاميرا اللعبة نفسها على أول فريم سواقة — نفس الكادر بالحرف قبل/بعد */
  if(!camFrozen&&st.mode==='drive'){
   camWait++;
   if(camWait>8){C.updateMatrixWorld();lockP.copy(C.position);lockQ.copy(C.quaternion);camFrozen=true;}
  }
  if(camFrozen){C.position.copy(lockP);C.quaternion.copy(lockQ);C.updateMatrixWorld();}
  return;
 }
 if(W.camLock==='st2'){
  /* كاميرا واطية على الأسفلت بتبص ناحية الشمس */
  var sd=new THREE.Vector3(sunDir.x,0,sunDir.z);
  if(sd.lengthSq()<1e-4)sd.set(fx,0,fz);
  sd.normalize();
  C.position.set(st.x-sd.x*14+sd.z*1.4, W.ROADY+1.05, st.z-sd.z*14-sd.x*1.4);
  C.lookAt(st.x+sd.x*12, W.ROADY+2.2, st.z+sd.z*12);
 }else if(W.camLock==='st3'){
  /* على الرصيف بتبص على الشارع بالعرض */
  C.position.set(s.px+s.rx*9, W.ROADY+1.7, s.pz+s.rz*9);
  C.lookAt(s.px-s.rx*2+s.tx*6, W.ROADY+1.0, s.pz-s.rz*2+s.tz*6);
 }else if(W.camLock==='st4'){
  var s4=new THREE.Vector3(sunDir.x,0,sunDir.z);
  if(s4.lengthSq()<1e-4)s4.set(fx,0,fz);
  s4.normalize();
  var hor=Math.max(0.15,Math.hypot(sunDir.x,sunDir.z));
  var up=Math.min(1.1,sunDir.y/hor);
  C.position.set(st.x-s4.x*17, W.ROADY+1.55, st.z-s4.z*17);
  C.lookAt(st.x+s4.x*10, W.ROADY+1.55+up*10, st.z+s4.z*10);
 }else{
  /* تلاتة على أربعة: الشارع في المقدمة والميكروباص والمنصة وراه */
  C.position.set(st.x-fx*11-s.rx*3.5, W.ROADY+2.15, st.z-fz*11-s.rz*3.5);
  C.lookAt(st.x+fx*4+s.rx*1.6, W.ROADY+1.35, st.z+fz*4+s.rz*1.6);
 }
 C.updateMatrixWorld();
}

/* ---------- تركيب الطبقة ---------- */
var NO_REFL=[];
function findRoad(){
 var best=0,y=null;
 S.traverse(function(o){
  if(!o.isMesh||!o.material)return;
  var m=Array.isArray(o.material)?o.material[0]:o.material;
  var im=m.map&&m.map.image;if(!im)return;
  var src=((im.src||im.currentSrc||'')+'');
  if(src.indexOf('ground/asphalt.jpg')<0)return;
  NO_REFL.push(o);
  var bb=new THREE.Box3().setFromObject(o);
  var sz=bb.getSize(new THREE.Vector3());
  var area=sz.x*sz.z;
  if(area>best){best=area;y=bb.max.y;}          /* أكبر فرشة أسفلت = الشارع */
 });
 if(y!==null&&best>20000){W.ROADY=y;W.WETY=y+0.012;}
}
function followCam(){
 if(!wetMesh)return;
 var cx=Math.round(C.position.x/W.tile)*W.tile;
 var cz=Math.round(C.position.z/W.tile)*W.tile;
 if(wetMesh.position.x!==cx||wetMesh.position.z!==cz){
  wetMesh.position.set(cx,W.WETY,cz);
  wetMesh.updateMatrixWorld();
 }
}
function buildWet(){
 var s=STOPS[0];
 var SZ=W.planeSZ;
 maskTex=new THREE.CanvasTexture(wetMask());
 maskTex.wrapS=maskTex.wrapT=THREE.RepeatWrapping;
 maskTex.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());
 wetMat=new THREE.ShaderMaterial({
  uniforms:{tRefl:{value:null},uMask:{value:maskTex},uTexMat:{value:texMat},
   uWet:{value:0.78},uBlur:{value:0.006},uGain:{value:1.0},
   uTint:{value:new THREE.Color(0x2b2d31)},uSunDir:{value:sunDir},uMaskRep:{value:W.planeSZ/W.tile}},
  vertexShader:VS, fragmentShader:FS,
  transparent:true, depthWrite:false, depthTest:true, fog:false,
  polygonOffset:true, polygonOffsetFactor:-8, polygonOffsetUnits:-8,
  side:THREE.FrontSide});
 var g=new THREE.PlaneGeometry(SZ,SZ);g.rotateX(-Math.PI/2);
 wetMesh=new THREE.Mesh(g,wetMat);
 wetMesh.position.set(s.px,W.WETY,s.pz);
 wetMesh.renderOrder=2;
 wetMesh.frustumCulled=true;
 wetMesh.userData={__wet:1};
 S.add(wetMesh);
 NO_REFL.push(wetMesh);
}

/* ---------- الضباب ---------- */
function fogApply(){
 if(!W.fog)return;
 if(!S.fog||!S.fog.isFog)return;
 var m=st&&st.mode;
 if(m==='show'||m==='garout'||m==='load')return;   /* مشهد الجراج/القصة له ضبابه */
 S.fog.near=W.FOGN; S.fog.far=W.FOGF;
}

/* ---------- التحميل ---------- */
function boot(){
 if(W.booted)return;
 try{
  if(typeof STOPS==='undefined'||!STOPS.length||!STOPS[0].px)return;
  if(typeof st==='undefined')return;
 }catch(e){return}
 W.booted=true;
 try{findRoad();}catch(e){err('road: '+e.message)}
 try{buildWet();}catch(e){err('wet: '+e.message);W.refl=false}
 try{raysBuild();}catch(e){err('rays: '+e.message);W.rays=false}
 try{sunSprite=makeSun();}catch(e){err('sun: '+e.message)}
 try{W.fogSaved={n:S.fog.near,f:S.fog.far};}catch(e){}
 W.ok=1;
}

/* ---------- الفريم ---------- */
var _rtPrev=null;
function frame(sc,cc){
 W.frameNo++;
 if(W.measure){R.info.autoReset=false;R.info.reset();}
 if(!W.ok)boot();
 if(W.ok){
  try{camLock();}catch(e){}
  try{sunUpdate();}catch(e){}
  try{fogApply();}catch(e){}
  if(wetMesh){wetMesh.visible=W.on;try{followCam();}catch(e){}}
  if(W.on&&W.refl){try{reflSize();reflPass();}catch(e){err('pass: '+e.message)}}
 }
}
W.state=function(){
 return {ok:W.ok,on:W.on,refl:W.refl,rays:W.rays,fog:W.fog,
  roadY:+W.ROADY.toFixed(3),err:W.err,
  reflRT:reflRT?[reflRT.width,reflRT.height]:null,
  baseRT:baseRT?[baseRT.width,baseRT.height]:null,
  rayRT:rayRT?[rayRT.width,rayRT.height]:null,
  reflDrawn:W.reflDrawn,reflSkip:W.reflSkip,reflFar:W.reflFar,
  fogNow:S.fog?[S.fog.near,S.fog.far]:null,
  sunVis:+sunVis.toFixed(2), camLock:!!W.camLock,
  calls:R.info.render.calls,tris:R.info.render.triangles,
  measure:W.measure};
};
W.sample=function(ms){
 return new Promise(function(res){
  var t0=performance.now(),last=t0,dts=[];
  function f(){var n=performance.now();dts.push(n-last);last=n;
   if(n-t0<(ms||1200))requestAnimationFrame(f);
   else{dts.sort(function(a,b){return a-b});
    res({frames:dts.length,avg:+(dts.reduce(function(a,b){return a+b},0)/dts.length).toFixed(1),
     p50:+dts[dts.length>>1].toFixed(1),p95:+dts[Math.floor(dts.length*0.95)].toFixed(1)});}}
  requestAnimationFrame(f);});
};
var dbgMat=null;
function dbgBlit(){
 var src=W.showRT==='refl'?reflRT:W.showRT==='base'?baseRT:W.showRT==='rays'?rayRT:null;
 if(!src||!qScene)return;
 if(!dbgMat){
  dbgMat=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:VS_Q,
   fragmentShader:'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.0);}',
   depthTest:false,depthWrite:false});
 }
 dbgMat.uniforms.t.value=src.texture;
 qMesh.material=dbgMat;R.setRenderTarget(null);raw(qScene,qCam);
}
W.obj=function(){return wetMesh;};
W.tune=function(o){
 if(wetMat){for(var k in o){if(wetMat.uniforms[k])wetMat.uniforms[k].value=o[k];}}
 return W.mesh();
};
W.mesh=function(){
 return {vis:wetMesh?wetMesh.visible:null,
  pos:wetMesh?wetMesh.position.toArray().map(function(n){return +n.toFixed(3)}):null,
  wet:wetMat?wetMat.uniforms.uWet.value:null,
  tint:wetMat?wetMat.uniforms.uTint.value.getHexString():null,
  inScene:!!(wetMesh&&wetMesh.parent),
  mode:st?st.mode:null,
  fog:[S.fog?S.fog.near:0,S.fog?S.fog.far:0]};
};
W.set=function(k,v){
 if(k==='refl')W.refl=!!v; if(k==='rays')W.rays=!!v; if(k==='fog')W.fog=!!v;
 if(k==='all'){W.on=!!v;}
 return W.state();
};
window.__WET=W;

/* ---------- الزرار ---------- */
var BTN=null;
function ui(){
 if(BTN)return;
 var b=document.createElement('button');
 b.id='wetbtn';
 b.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 14px);top:calc(220px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:3px solid #ffc61a;background:rgba(20,22,28,.72);color:#fff;font:bold 11px Tahoma,Arial;z-index:7;padding:0';
 function paint(){b.textContent='لمعة';b.style.opacity=W.on?'1':'.38';}
 b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
  W.on=!W.on;paint();
  try{localStorage.setItem('mawqef.wet',W.on?'1':'0')}catch(e){}};
 paint();document.body.appendChild(b);BTN=b;
}
if(!P.get('wet')){try{if(localStorage.getItem('mawqef.wet')==='0')W.on=false;}catch(e){}}
setTimeout(ui,3200);

/* ---------- اللصق في حلقة الرسم ---------- */
var inner=R.render.bind(R);
R.render=function(sc,cc){
 var t0=performance.now();
 try{frame(sc,cc);}catch(e){err('frame: '+(e&&e.message))}
 var useRays=W.ok&&W.on&&W.rays&&raysMat&&sunVis>0.01;
 if(!useRays){ inner(sc,cc); if(W.showRT)try{dbgBlit()}catch(e){}; return; }
 /* نجيب صورة الفريم في رتشر بدل الشاشة، نحسب الأشعة، وبعدين نطلعها */
 try{
  baseSize();
  if(!baseRT)return inner(sc,cc);
  _rtPrev=redirect; redirect=baseRT;
  inner(sc,cc);
  redirect=_rtPrev;
  raysMat.uniforms.tSrc.value=baseRT.texture;
  blitQ(raysMat,rayRT);
  compMat.uniforms.tBase.value=baseRT.texture;
  compMat.uniforms.tRays.value=rayRT.texture;
  compMat.uniforms.uAmt.value=0.85;
  blitQ(compMat,null);
  R.setRenderTarget(null);
  if(W.showRT)try{dbgBlit()}catch(e){}
 }catch(e){err('rays: '+(e&&e.message));redirect=null;try{R.setRenderTarget(null)}catch(_){};inner(sc,cc);}
};

/* ---------- تحويل setRenderTarget عشان نمسك آخر لصقة من post.js ---------- */
var redirect=null;
var _srt=R.setRenderTarget.bind(R);
R.setRenderTarget=function(rt){return _srt(redirect&&rt===null?redirect:rt);};
})();
/* ==========================================================================
 الموقف — شارع مبلول: انعكاس مرايا + أشعة نور + ضباب مسافة
 ملف واحد إضافي، مابيلمسش اللعبة. يتشال وخلاص.
 ?wet=0   → كل حاجة مقفولة (أو زرار «لمعة»)
 ?refl=0  → الانعكاس بس مقفول
 ?rays=0  → الأشعة بس مقفولة
 ?fog=0   → الضباب بس مقفول
 ?cam=st1 → كاميرا ثابتة عند الموقف (للمقارنة قبل/بعد)
 ?fps=1   → عداد فريمات (من realism.js)
 ========================================================================== */
(function(){
'use strict';
var P=new URLSearchParams(location.search);
if(P.get('r')==='0')return;
if(typeof THREE==='undefined'||typeof R==='undefined'||typeof S==='undefined'||typeof C==='undefined')return;

function Q(k,d){var v=P.get(k);return v===null?d:v;}
var W={on:Q('wet','1')!=='0',
 refl:Q('refl','1')!=='0',rays:Q('rays','1')!=='0',fog:Q('fog','1')!=='0',
 camLock:Q('cam','')||null,
 ok:0,fail:'',err:[],
 ROADY:0.05, WETY:0.062,
 FOGN:80, FOGF:500,
 reflScale:2, rayScale:4,       /* انعكاس بنص العرض، أشعة بربع العرض */
 reflFar:160, reflEvery:1, frameNo:0,
 planeSZ:400, tile:40, showRT:Q('showrt',''),
 reflAlpha:1.0,
 lastCam:new THREE.Vector3(1e9,1e9,1e9), lastQuat:new THREE.Quaternion(),
 reflSkip:0, reflDrawn:0, lastReflT:0, measure:Q('measure','0')==='1',
 fogSaved:null, booted:false, tries:0};
function err(m){if(W.err.length<8)W.err.push(m);}
try{
 if(P.get('reflfar'))W.reflFar=+P.get('reflfar')||160;
 if(P.get('reflhz'))W.reflEvery=Math.max(1,Math.round(60/(+P.get('reflhz')||60)));
}catch(e){}

/* ---------- كاميرا المرآة ---------- */
var vcam=new THREE.PerspectiveCamera();
var texMat=new THREE.Matrix4();
var _n=new THREE.Vector3(0,1,0), _pp=new THREE.Vector3(), _t1=new THREE.Vector3(),
    _t2=new THREE.Vector3(), _up=new THREE.Vector3(), _look=new THREE.Vector3(),
    _rot=new THREE.Matrix4(), _vp=new THREE.Vector3();
function mirrorPoint(p,out){ /* p - 2(n·(p-pp))n */
 var d=p.dot(_n)-_pp.dot(_n);
 out.copy(p).addScaledVector(_n,-2*d);
 return out;
}
function updateReflCam(){
 C.updateMatrixWorld();
 _pp.set(0,W.ROADY,0);
 _rot.extractRotation(C.matrixWorld);
 _look.set(0,0,-1).applyMatrix4(_rot);          /* اتجاه النظر */
 _up.set(0,1,0).applyMatrix4(_rot);             /* اتجاه فوق */
 mirrorPoint(C.position,_vp);
 vcam.position.copy(_vp);
 _t1.copy(C.position).addScaledVector(_look,50);
 mirrorPoint(_t1,_t2);
 vcam.up.copy(_up).addScaledVector(_n,-2*_up.dot(_n));
 vcam.lookAt(_t2);
 vcam.near=C.near; vcam.far=Math.min(C.far,W.reflFar); vcam.fov=C.fov; vcam.aspect=C.aspect;
 vcam.projectionMatrix.copy(C.projectionMatrix);
 vcam.updateProjectionMatrix();
 vcam.updateMatrixWorld();
 vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
 texMat.set(0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1);
 texMat.multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
}

/* ---------- خريطة البلل (بقع ميه) ---------- */
function blob(g,S,x,y,r,fill){
 for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){
  var px=x+ox*S,py=y+oy*S;
  if(px+r<0||py+r<0||px-r>S||py-r>S)continue;
  g.beginPath();g.arc(px,py,r,0,6.284);g.fillStyle=fill;g.fill();
 }
}
var _sd=777;
function rr(a,b){_sd=(_sd*1664525+1013904223)&0x7fffffff;return a+(_sd/0x7fffffff)*(b-a);}
function wetMask(){
 var SZ=512,c=document.createElement('canvas');c.width=c.height=SZ;
 var g=c.getContext('2d');
 g.fillStyle='#3a3a3a';g.fillRect(0,0,SZ,SZ);          /* فيلم ميه خفيف في كل حتة */
 var img=g.getImageData(0,0,SZ,SZ),d=img.data;
 for(var i=0;i<d.length;i+=4){var n=(Math.random()*26-13)|0;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
 g.putImageData(img,0,0);
 /* بقع كبار */
 for(var k=0;k<26;k++){
  var x=rr(0,SZ),y=rr(0,SZ),r=rr(18,64);
  var gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba(255,255,255,.95)');
  gr.addColorStop(.62,'rgba(240,240,240,.55)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){
   g.save();g.translate(x+ox*SZ,y+oy*SZ);
   g.fillStyle=gr;g.beginPath();
   /* شكل مش دائري بالظبط */
   var rr2=r*rr(.75,1.2);
   g.ellipse(0,0,r,rr2,rr(0,3.14),0,6.284);g.fill();g.restore();
  }
 }
 /* نقط ميه صغيرة */
 for(var m=0;m<240;m++){blob(g,SZ,rr(0,SZ),rr(0,SZ),rr(1.2,4.5),'rgba(255,255,255,'+rr(.25,.7).toFixed(2)+')');}
 return c;
}

/* ---------- المادة: طبقة الميه فوق الأسفلت ---------- */
var VS=[
'uniform mat4 uTexMat;',
'varying vec4 vUvR; varying vec3 vW; varying vec2 vUv2;',
'void main(){',
' vec4 wp=modelMatrix*vec4(position,1.0);',
' vW=wp.xyz; vUvR=uTexMat*wp; vUv2=uv;',
' gl_Position=projectionMatrix*viewMatrix*wp;',
'}'].join('\n');
var FS=[
'uniform sampler2D tRefl; uniform sampler2D uMask;',
'uniform float uWet; uniform float uBlur; uniform float uGain;',
'uniform vec3 uTint; uniform vec3 uSunDir; uniform float uMaskRep;',
'varying vec4 vUvR; varying vec3 vW; varying vec2 vUv2;',
'void main(){',
' vec3 V=normalize(cameraPosition-vW);',
' float m=texture2D(uMask,vUv2*uMaskRep).r;',
' float wet=clamp(uWet*(0.30+1.35*m),0.0,1.0);',
' float f=pow(1.0-clamp(V.y,0.0,1.0),3.5);',
' vec2 uv=vUvR.xy/max(vUvR.w,0.0001);',
' float b=uBlur*(1.0-0.55*m);',
' vec3 rc=texture2D(tRefl,uv).rgb*0.40;',
' rc+=texture2D(tRefl,uv+vec2(0.0,b)).rgb*0.15;',
' rc+=texture2D(tRefl,uv-vec2(0.0,b)).rgb*0.15;',
' rc+=texture2D(tRefl,uv+vec2(b*0.7,0.0)).rgb*0.15;',
' rc+=texture2D(tRefl,uv-vec2(b*0.7,0.0)).rgb*0.15;',
' rc*=uGain;',
' float dist=length(cameraPosition-vW);',
' float fade=1.0-smoothstep(35.0,115.0,dist);',
' float a=wet*(0.20+0.60*f)*fade;',
' vec3 col=mix(uTint,rc,clamp(wet*(0.30+0.70*f),0.0,1.0));',
' vec3 H=normalize(normalize(uSunDir)+V);',
' float sp=pow(max(H.y,0.0),150.0)*wet*(0.25+0.75*m)*uGain;',
' col+=vec3(1.0,0.95,0.84)*sp*1.6;',
' gl_FragColor=vec4(col,clamp(a,0.0,0.74));',
'}'].join('\n');
var wetMat=null, wetMesh=null, maskTex=null, reflRT=null;

/* ---------- شمس في السما (مصدر الأشعة) ---------- */
var sunSprite=null;
function makeSun(){
 var c=document.createElement('canvas');c.width=c.height=128;
 var g=c.getContext('2d');
 var gr=g.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,252,238,1)');
 gr.addColorStop(.18,'rgba(255,240,205,.92)');
 gr.addColorStop(.45,'rgba(255,214,150,.34)');
 gr.addColorStop(1,'rgba(255,200,130,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,128);
 var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 var m=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,
  blending:THREE.AdditiveBlending,fog:false,opacity:0.95});
 var s=new THREE.Sprite(m);s.scale.set(120,120,1);s.renderOrder=-1;s.frustumCulled=false;
 s.userData={__wet:1};
 S.add(s);return s;
}

/* ---------- باس الانعكاس ---------- */
var _csz=new THREE.Vector2();
function reflSize(){
 R.getDrawingBufferSize(_csz);
 var w=Math.max(8,(_csz.x/W.reflScale)|0),h=Math.max(8,(_csz.y/W.reflScale)|0);
 if(!reflRT||reflRT.width!==w||reflRT.height!==h){
  if(reflRT)reflRT.dispose();
  reflRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
   format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:true,stencilBuffer:false});
  reflRT.texture.generateMipmaps=false;
  reflRT.texture.encoding=THREE.sRGBEncoding;
  if(wetMat)wetMat.uniforms.tRefl.value=reflRT.texture;
 }
}
function camMoved(){
 var p=C.position,q=C.quaternion;
 if(p.distanceToSquared(W.lastCam)>0.0016)return true;
 if(1-Math.abs(q.dot(W.lastQuat))>1e-6)return true;
 return false;
}
var HIDDEN=[];
function reflPass(){
 if(!W.refl||!reflRT)return;
 var nowMs=performance.now();
 if(W.reflEvery>1&&(W.frameNo%W.reflEvery)){W.reflSkip++;return;}
 if(!camMoved()&&(nowMs-W.lastReflT)<400){W.reflSkip++;return;}
 W.lastReflT=nowMs;
 W.lastCam.copy(C.position);W.lastQuat.copy(C.quaternion);
 updateReflCam();
 var sm=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
 /* نخفي المرآة والأسفلت نفسه من الانعكاس */
 HIDDEN.length=0;
 for(var i=0;i<NO_REFL.length;i++){if(NO_REFL[i].visible){NO_REFL[i].visible=false;HIDDEN.push(NO_REFL[i]);}}
 var wasPost=false;
 try{
  if(window.__POST&&window.__POST.state){wasPost=window.__POST.state().on;window.__POST.on(false);}
  R.setRenderTarget(reflRT);
  inner(S,vcam);
 }catch(e){err('refl: '+(e&&e.message));W.refl=false;}
 try{if(window.__POST&&window.__POST.on&&wasPost)window.__POST.on(true);}catch(e){}
 for(var j=0;j<HIDDEN.length;j++)HIDDEN[j].visible=true;
 R.shadowMap.autoUpdate=sm;
 R.setRenderTarget(null);
 W.reflDrawn++;
}

/* ---------- باس الأشعة (screen-space radial blur) ---------- */
var VS_Q='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
var rayRT=null,raysMat=null,compMat=null,qScene=null,qCam=null,qMesh=null;
function raysBuild(){
 raysMat=new THREE.ShaderMaterial({
  uniforms:{tSrc:{value:null},uSun:{value:new THREE.Vector2(.5,.8)},uStr:{value:0.9},
   uThr:{value:0.72},uTint:{value:new THREE.Color(0xffe6b8)}},
  vertexShader:VS_Q,
  fragmentShader:[
  'varying vec2 vUv;uniform sampler2D tSrc;uniform vec2 uSun;uniform float uStr;uniform float uThr;uniform vec3 uTint;',
  'void main(){',
  ' vec2 d=uSun-vUv;',
  ' vec2 st=d/9.0;',
  ' vec2 p=vUv; vec3 acc=vec3(0.0); float wsum=0.0;',
  ' for(int i=1;i<=9;i++){',
  '  p+=st;',
  '  vec3 c=texture2D(tSrc,p).rgb;',
  '  float l=dot(c,vec3(0.299,0.587,0.114));',
  '  float k=smoothstep(uThr,uThr+0.22,l);',
  '  float w=float(i)/9.0;',
  '  acc+=c*k*w; wsum+=w;',
  ' }',
  ' acc/=max(wsum,0.001);',
  ' float vis=smoothstep(uThr-0.10,uThr+0.14,dot(texture2D(tSrc,uSun).rgb,vec3(0.299,0.587,0.114)));',
  ' float fall=1.0-clamp(length(d)*1.25,0.0,1.0);',
  ' gl_FragColor=vec4(acc*uTint*uStr*vis*fall,1.0);',
  '}'].join('\n'),
  depthTest:false,depthWrite:false});
 compMat=new THREE.ShaderMaterial({
  uniforms:{tBase:{value:null},tRays:{value:null},uAmt:{value:1.0}},
  vertexShader:VS_Q,
  fragmentShader:[
  'varying vec2 vUv;uniform sampler2D tBase;uniform sampler2D tRays;uniform float uAmt;',
  'void main(){vec3 c=texture2D(tBase,vUv).rgb;c+=texture2D(tRays,vUv).rgb*uAmt;gl_FragColor=vec4(c,1.0);}'].join('\n'),
  depthTest:false,depthWrite:false});
 qScene=new THREE.Scene();qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 qMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),raysMat);
 qMesh.frustumCulled=false;qScene.add(qMesh);
}
var raw=R.render.bind(R);
function blitQ(mat,target){qMesh.material=mat;R.setRenderTarget(target);raw(qScene,qCam);}
var baseRT=null;
function baseSize(){
 R.getDrawingBufferSize(_csz);
 var w=Math.max(2,_csz.x|0),h=Math.max(2,_csz.y|0);
 if(!baseRT||baseRT.width!==w||baseRT.height!==h){
  if(baseRT)baseRT.dispose();
  baseRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
   format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:true,stencilBuffer:false});
  baseRT.texture.generateMipmaps=false;
  baseRT.texture.encoding=THREE.sRGBEncoding;
  var rw=Math.max(4,(w/W.rayScale)|0),rh=Math.max(4,(h/W.rayScale)|0);
  if(rayRT)rayRT.dispose();
  rayRT=new THREE.WebGLRenderTarget(rw,rh,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
   format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:false,stencilBuffer:false});
  rayRT.texture.generateMipmaps=false;
 }
}

/* ---------- الشمس: اتجاه وشاشة ---------- */
var sunDir=new THREE.Vector3(0,1,0), _sv=new THREE.Vector3(), sunVis=0;
function sunUpdate(){
 if(typeof sun==='undefined'||!sun)return;
 sunDir.copy(sun.position).sub(sun.target.position);
 if(sunDir.lengthSq()<1e-6)sunDir.set(0,1,0);
 sunDir.normalize();
 _sv.copy(C.position).addScaledVector(sunDir,600);
 _sv.project(C);
 var front=_sv.z<1;
 raysMat.uniforms.uSun.value.set(_sv.x*0.5+0.5,_sv.y*0.5+0.5);
 sunVis=front?Math.max(0,Math.min(1,(sun.intensity-0.35)/1.1)):0;
 if(sunSprite){
  sunSprite.visible=front&&sunVis>0.01;
  sunSprite.position.copy(C.position).addScaledVector(sunDir,420);
  sunSprite.material.opacity=0.35+0.6*sunVis;
 }
}

/* ---------- كاميرا ثابتة للمقارنة ---------- */
var camSet=false, camFrozen=false, camWait=0, lockP=new THREE.Vector3(), lockQ=new THREE.Quaternion();
function camLock(){
 if(!W.camLock)return;
 if(typeof st==='undefined'||typeof STOPS==='undefined'||!STOPS.length)return;
 var s=STOPS[0];
 if(s.px!==undefined){
  /* نثبّت الميكروباص عند الموقف عشان قبل/بعد يبقوا نفس المشهد بالحرف */
  st.x=s.px-s.rx*8; st.z=s.pz-s.rz*8;   /* على الأسفلت جنب المنصة */
  st.h=Math.atan2(s.tx,s.tz);
  st.v=0;st.vx=0;st.vz=0;st.steer=0;
  camSet=true;
 }
 var fx=Math.sin(st.h), fz=Math.cos(st.h);
 if(W.camLock==='st1'){
  /* نجمّد كاميرا اللعبة نفسها على أول فريم سواقة — نفس الكادر بالحرف قبل/بعد */
  if(!camFrozen&&st.mode==='drive'){
   camWait++;
   if(camWait>8){C.updateMatrixWorld();lockP.copy(C.position);lockQ.copy(C.quaternion);camFrozen=true;}
  }
  if(camFrozen){C.position.copy(lockP);C.quaternion.copy(lockQ);C.updateMatrixWorld();}
  return;
 }
 if(W.camLock==='st2'){
  /* كاميرا واطية على الأسفلت بتبص ناحية الشمس */
  var sd=new THREE.Vector3(sunDir.x,0,sunDir.z);
  if(sd.lengthSq()<1e-4)sd.set(fx,0,fz);
  sd.normalize();
  C.position.set(st.x-sd.x*14+sd.z*1.4, W.ROADY+1.05, st.z-sd.z*14-sd.x*1.4);
  C.lookAt(st.x+sd.x*12, W.ROADY+2.2, st.z+sd.z*12);
 }else if(W.camLock==='st3'){
  /* على الرصيف بتبص على الشارع بالعرض */
  C.position.set(s.px+s.rx*9, W.ROADY+1.7, s.pz+s.rz*9);
  C.lookAt(s.px-s.rx*2+s.tx*6, W.ROADY+1.0, s.pz-s.rz*2+s.tz*6);
 }else if(W.camLock==='st4'){
  var s4=new THREE.Vector3(sunDir.x,0,sunDir.z);
  if(s4.lengthSq()<1e-4)s4.set(fx,0,fz);
  s4.normalize();
  var hor=Math.max(0.15,Math.hypot(sunDir.x,sunDir.z));
  var up=Math.min(1.1,sunDir.y/hor);
  C.position.set(st.x-s4.x*17, W.ROADY+1.55, st.z-s4.z*17);
  C.lookAt(st.x+s4.x*10, W.ROADY+1.55+up*10, st.z+s4.z*10);
 }else{
  /* تلاتة على أربعة: الشارع في المقدمة والميكروباص والمنصة وراه */
  C.position.set(st.x-fx*11-s.rx*3.5, W.ROADY+2.15, st.z-fz*11-s.rz*3.5);
  C.lookAt(st.x+fx*4+s.rx*1.6, W.ROADY+1.35, st.z+fz*4+s.rz*1.6);
 }
 C.updateMatrixWorld();
}

/* ---------- تركيب الطبقة ---------- */
var NO_REFL=[];
function findRoad(){
 var best=0,y=null;
 S.traverse(function(o){
  if(!o.isMesh||!o.material)return;
  var m=Array.isArray(o.material)?o.material[0]:o.material;
  var im=m.map&&m.map.image;if(!im)return;
  var src=((im.src||im.currentSrc||'')+'');
  if(src.indexOf('ground/asphalt.jpg')<0)return;
  NO_REFL.push(o);
  var bb=new THREE.Box3().setFromObject(o);
  var sz=bb.getSize(new THREE.Vector3());
  var area=sz.x*sz.z;
  if(area>best){best=area;y=bb.max.y;}          /* أكبر فرشة أسفلت = الشارع */
 });
 if(y!==null&&best>20000){W.ROADY=y;W.WETY=y+0.012;}
}
function followCam(){
 if(!wetMesh)return;
 var cx=Math.round(C.position.x/W.tile)*W.tile;
 var cz=Math.round(C.position.z/W.tile)*W.tile;
 if(wetMesh.position.x!==cx||wetMesh.position.z!==cz){
  wetMesh.position.set(cx,W.WETY,cz);
  wetMesh.updateMatrixWorld();
 }
}
function buildWet(){
 var s=STOPS[0];
 var SZ=W.planeSZ;
 maskTex=new THREE.CanvasTexture(wetMask());
 maskTex.wrapS=maskTex.wrapT=THREE.RepeatWrapping;
 maskTex.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());
 wetMat=new THREE.ShaderMaterial({
  uniforms:{tRefl:{value:null},uMask:{value:maskTex},uTexMat:{value:texMat},
   uWet:{value:0.78},uBlur:{value:0.006},uGain:{value:1.0},
   uTint:{value:new THREE.Color(0x2b2d31)},uSunDir:{value:sunDir},uMaskRep:{value:W.planeSZ/W.tile}},
  vertexShader:VS, fragmentShader:FS,
  transparent:true, depthWrite:false, depthTest:true, fog:false,
  polygonOffset:true, polygonOffsetFactor:-8, polygonOffsetUnits:-8,
  side:THREE.FrontSide});
 var g=new THREE.PlaneGeometry(SZ,SZ);g.rotateX(-Math.PI/2);
 wetMesh=new THREE.Mesh(g,wetMat);
 wetMesh.position.set(s.px,W.WETY,s.pz);
 wetMesh.renderOrder=2;
 wetMesh.frustumCulled=true;
 wetMesh.userData={__wet:1};
 S.add(wetMesh);
 NO_REFL.push(wetMesh);
}

/* ---------- الضباب ---------- */
function fogApply(){
 if(!W.fog)return;
 if(!S.fog||!S.fog.isFog)return;
 var m=st&&st.mode;
 if(m==='show'||m==='garout'||m==='load')return;   /* مشهد الجراج/القصة له ضبابه */
 S.fog.near=W.FOGN; S.fog.far=W.FOGF;
}

/* ---------- التحميل ---------- */
function boot(){
 if(W.booted)return;
 try{
  if(typeof STOPS==='undefined'||!STOPS.length||!STOPS[0].px)return;
  if(typeof st==='undefined')return;
 }catch(e){return}
 W.booted=true;
 try{findRoad();}catch(e){err('road: '+e.message)}
 try{buildWet();}catch(e){err('wet: '+e.message);W.refl=false}
 try{raysBuild();}catch(e){err('rays: '+e.message);W.rays=false}
 try{sunSprite=makeSun();}catch(e){err('sun: '+e.message)}
 try{W.fogSaved={n:S.fog.near,f:S.fog.far};}catch(e){}
 W.ok=1;
}

/* ---------- الفريم ---------- */
var _rtPrev=null;
function frame(sc,cc){
 W.frameNo++;
 if(W.measure){R.info.autoReset=false;R.info.reset();}
 if(!W.ok)boot();
 if(W.ok){
  try{camLock();}catch(e){}
  try{sunUpdate();}catch(e){}
  try{fogApply();}catch(e){}
  if(wetMesh){wetMesh.visible=W.on;try{followCam();}catch(e){}}
  if(W.on&&W.refl){try{reflSize();reflPass();}catch(e){err('pass: '+e.message)}}
 }
}
W.state=function(){
 return {ok:W.ok,on:W.on,refl:W.refl,rays:W.rays,fog:W.fog,
  roadY:+W.ROADY.toFixed(3),err:W.err,
  reflRT:reflRT?[reflRT.width,reflRT.height]:null,
  baseRT:baseRT?[baseRT.width,baseRT.height]:null,
  rayRT:rayRT?[rayRT.width,rayRT.height]:null,
  reflDrawn:W.reflDrawn,reflSkip:W.reflSkip,reflFar:W.reflFar,
  fogNow:S.fog?[S.fog.near,S.fog.far]:null,
  sunVis:+sunVis.toFixed(2), camLock:!!W.camLock,
  calls:R.info.render.calls,tris:R.info.render.triangles,
  measure:W.measure};
};
W.sample=function(ms){
 return new Promise(function(res){
  var t0=performance.now(),last=t0,dts=[];
  function f(){var n=performance.now();dts.push(n-last);last=n;
   if(n-t0<(ms||1200))requestAnimationFrame(f);
   else{dts.sort(function(a,b){return a-b});
    res({frames:dts.length,avg:+(dts.reduce(function(a,b){return a+b},0)/dts.length).toFixed(1),
     p50:+dts[dts.length>>1].toFixed(1),p95:+dts[Math.floor(dts.length*0.95)].toFixed(1)});}}
  requestAnimationFrame(f);});
};
var dbgMat=null;
function dbgBlit(){
 var src=W.showRT==='refl'?reflRT:W.showRT==='base'?baseRT:W.showRT==='rays'?rayRT:null;
 if(!src||!qScene)return;
 if(!dbgMat){
  dbgMat=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:VS_Q,
   fragmentShader:'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.0);}',
   depthTest:false,depthWrite:false});
 }
 dbgMat.uniforms.t.value=src.texture;
 qMesh.material=dbgMat;R.setRenderTarget(null);raw(qScene,qCam);
}
W.obj=function(){return wetMesh;};
W.tune=function(o){
 if(wetMat){for(var k in o){if(wetMat.uniforms[k])wetMat.uniforms[k].value=o[k];}}
 return W.mesh();
};
W.mesh=function(){
 return {vis:wetMesh?wetMesh.visible:null,
  pos:wetMesh?wetMesh.position.toArray().map(function(n){return +n.toFixed(3)}):null,
  wet:wetMat?wetMat.uniforms.uWet.value:null,
  tint:wetMat?wetMat.uniforms.uTint.value.getHexString():null,
  inScene:!!(wetMesh&&wetMesh.parent),
  mode:st?st.mode:null,
  fog:[S.fog?S.fog.near:0,S.fog?S.fog.far:0]};
};
W.set=function(k,v){
 if(k==='refl')W.refl=!!v; if(k==='rays')W.rays=!!v; if(k==='fog')W.fog=!!v;
 if(k==='all'){W.on=!!v;}
 return W.state();
};
window.__WET=W;

/* ---------- الزرار ---------- */
var BTN=null;
function ui(){
 if(BTN)return;
 var b=document.createElement('button');
 b.id='wetbtn';
 b.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 14px);top:calc(220px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:3px solid #ffc61a;background:rgba(20,22,28,.72);color:#fff;font:bold 11px Tahoma,Arial;z-index:7;padding:0';
 function paint(){b.textContent='لمعة';b.style.opacity=W.on?'1':'.38';}
 b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
  W.on=!W.on;paint();
  try{localStorage.setItem('mawqef.wet',W.on?'1':'0')}catch(e){}};
 paint();document.body.appendChild(b);BTN=b;
}
if(!P.get('wet')){try{if(localStorage.getItem('mawqef.wet')==='0')W.on=false;}catch(e){}}
setTimeout(ui,3200);

/* ---------- اللصق في حلقة الرسم ---------- */
var inner=R.render.bind(R);
R.render=function(sc,cc){
 var t0=performance.now();
 try{frame(sc,cc);}catch(e){err('frame: '+(e&&e.message))}
 var useRays=W.ok&&W.on&&W.rays&&raysMat&&sunVis>0.01;
 if(!useRays){ inner(sc,cc); if(W.showRT)try{dbgBlit()}catch(e){}; return; }
 /* نجيب صورة الفريم في رتشر بدل الشاشة، نحسب الأشعة، وبعدين نطلعها */
 try{
  baseSize();
  if(!baseRT)return inner(sc,cc);
  _rtPrev=redirect; redirect=baseRT;
  inner(sc,cc);
  redirect=_rtPrev;
  raysMat.uniforms.tSrc.value=baseRT.texture;
  blitQ(raysMat,rayRT);
  compMat.uniforms.tBase.value=baseRT.texture;
  compMat.uniforms.tRays.value=rayRT.texture;
  compMat.uniforms.uAmt.value=0.85;
  blitQ(compMat,null);
  R.setRenderTarget(null);
  if(W.showRT)try{dbgBlit()}catch(e){}
 }catch(e){err('rays: '+(e&&e.message));redirect=null;try{R.setRenderTarget(null)}catch(_){};inner(sc,cc);}
};

/* ---------- تحويل setRenderTarget عشان نمسك آخر لصقة من post.js ---------- */
var redirect=null;
var _srt=R.setRenderTarget.bind(R);
R.setRenderTarget=function(rt){return _srt(redirect&&rt===null?redirect:rt);};
})();
