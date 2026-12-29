/* ==========================================================================
   الموقف — بلور + تدريج ألوان + توهج (بعد الرسم)
   ملف واحد إضافي، مابيلمسش اللعبة. يتشال وخلاص.
   ?post=0  →  يطفي المعالجة كلها.  زر «بلور» في الشاشة بيفتح ويقفل.
   ========================================================================== */
(function(){
'use strict';
var P=new URLSearchParams(location.search);
if(P.get('r')==='0')return;
if(typeof THREE==='undefined'||typeof R==='undefined'||typeof S==='undefined')return;

var POST={on:P.get('post')!=='0',fx:(P.get('fx')||'grade,mb,bloom'),
  ok:0,fail:0,W:0,H:0,rt:null,mb:null,b1:null,b2:null,
  vel:new THREE.Vector2(0,0),mag:0,prevVP:null,dc:0,tri:0,
  exp:0.95,con:1.31,sat:0.90,vig:0.28,bloom:0.34,warm:1.15,
  forced:(P.get('velm')?parseFloat(P.get('velm')):0)};
function hasFX(n){return POST.fx.indexOf(n)>=0;}

var VS_Q='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
function shq(fs,uni){return new THREE.ShaderMaterial({uniforms:uni,vertexShader:VS_Q,
  fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false});}

var M_MB=null,M_THR=null,M_BL=null,M_FIN=null,QS=null,QC=null,QM=null,BLKT=null;
var _rtsz=new THREE.Vector2();

function postBuild(){
  if(POST.ok)return;
  BLKT=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);
  BLKT.needsUpdate=true;
  M_MB=shq([
   'varying vec2 vUv;uniform sampler2D tD;uniform vec2 uVel;uniform float uK;',
   'void main(){',
   ' vec2 d=uVel*uK;',
   ' vec3 c=texture2D(tD,vUv).rgb*0.34;',
   ' c+=texture2D(tD,vUv-d*0.22).rgb*0.26;',
   ' c+=texture2D(tD,vUv-d*0.45).rgb*0.19;',
   ' c+=texture2D(tD,vUv-d*0.70).rgb*0.13;',
   ' c+=texture2D(tD,vUv-d*1.00).rgb*0.08;',
   ' gl_FragColor=vec4(c,1.0);}'].join('\n'),
   {tD:{value:null},uVel:{value:new THREE.Vector2()},uK:{value:1}});
  M_THR=shq([
   'varying vec2 vUv;uniform sampler2D tD;uniform float uThr;uniform float uWide;',
   'void main(){vec3 c=texture2D(tD,vUv).rgb;float l=max(c.r,max(c.g,c.b));',
   ' float k=smoothstep(uThr,uThr+uWide,l);gl_FragColor=vec4(c*k,1.0);}'].join('\n'),
   {tD:{value:null},uThr:{value:0.88},uWide:{value:0.22}});
  M_BL=shq([
   'varying vec2 vUv;uniform sampler2D tD;uniform vec2 uDir;',
   'void main(){vec3 c=texture2D(tD,vUv).rgb*0.227027;',
   ' c+=texture2D(tD,vUv+uDir*1.3846).rgb*0.316216;',
   ' c+=texture2D(tD,vUv-uDir*1.3846).rgb*0.316216;',
   ' c+=texture2D(tD,vUv+uDir*3.2308).rgb*0.070270;',
   ' c+=texture2D(tD,vUv-uDir*3.2308).rgb*0.070270;',
   ' gl_FragColor=vec4(c,1.0);}'].join('\n'),
   {tD:{value:null},uDir:{value:new THREE.Vector2()}});
  M_FIN=shq([
   'varying vec2 vUv;uniform sampler2D tD;uniform sampler2D tB;',
   'uniform float uExp;uniform float uCon;uniform float uSat;uniform float uVig;',
   'uniform float uBloom;uniform float uWarm;uniform float uSeed;',
   'float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+uSeed)*43758.5453);}',
   'void main(){',
   ' vec3 c=texture2D(tD,vUv).rgb;',
   ' c+=texture2D(tB,vUv).rgb*uBloom;',
   ' c*=uExp;',
   ' c=(c-0.45)*uCon+0.45;',
   ' float l=dot(c,vec3(0.299,0.587,0.114));',
   ' float sat=uSat-0.22*smoothstep(0.55,1.0,l);',
   ' c=mix(vec3(l),c,sat);',
   ' float t=clamp(l,0.0,1.0);',
   ' c+=mix(vec3(-0.030,0.000,0.050),vec3(0.050,0.020,-0.040),smoothstep(0.12,0.88,t))*uWarm;',
   ' float d=length((vUv-0.5)*vec2(1.06,1.0));',
   ' c*=1.0-uVig*smoothstep(0.42,0.95,d);',
   ' c+=(h21(vUv)-0.5)/255.0;',
   ' gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}'].join('\n'),
   {tD:{value:null},tB:{value:null},uExp:{value:0.95},uCon:{value:1.31},uSat:{value:0.90},
    uVig:{value:0.28},uBloom:{value:0.34},uWarm:{value:1.15},uSeed:{value:0}});
  QS=new THREE.Scene();
  QC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  QM=new THREE.Mesh(new THREE.PlaneGeometry(2,2),M_FIN);
  QM.frustumCulled=false;
  QS.add(QM);
  POST.ok=1;
}

var raw=R.render.bind(R);
function blit(mat,tgt){QM.material=mat;R.setRenderTarget(tgt||null);raw(QS,QC);}

var _v4a=new THREE.Vector4(),_v4b=new THREE.Vector4(),_wpt=new THREE.Vector3(),
    _fwd=new THREE.Vector3(),_vpm=new THREE.Matrix4();
function velUpdate(cc){
  if(POST.forced){POST.vel.set(POST.forced,0);POST.mag=Math.abs(POST.forced);return;}
  if(!cc||!cc.projectionMatrix)return;
  cc.updateMatrixWorld();
  _fwd.set(0,0,-1).applyQuaternion(cc.quaternion);
  _wpt.copy(cc.position).addScaledVector(_fwd,14);
  _vpm.multiplyMatrices(cc.projectionMatrix,cc.matrixWorldInverse);
  if(!POST.prevVP){POST.prevVP=new THREE.Matrix4();POST.prevVP.copy(_vpm);POST.mag=0;return;}
  _v4a.set(_wpt.x,_wpt.y,_wpt.z,1).applyMatrix4(POST.prevVP);
  _v4b.set(_wpt.x,_wpt.y,_wpt.z,1).applyMatrix4(_vpm);
  if(_v4a.w>1e-3&&_v4b.w>1e-3){
    var dx=(_v4b.x/_v4b.w-_v4a.x/_v4a.w)*0.5;
    var dy=(_v4b.y/_v4b.w-_v4a.y/_v4a.w)*0.5;
    POST.vel.set(dx,dy);POST.mag=Math.sqrt(dx*dx+dy*dy);
  }else{POST.vel.set(0,0);POST.mag=0;}
  if(POST.mag>0.045){POST.vel.multiplyScalar(0.045/POST.mag);POST.mag=0.045;}
  POST.prevVP.copy(_vpm);
}

function postFrame(sc,cc){
  postBuild();
  R.getDrawingBufferSize(_rtsz);
  var w=Math.max(2,_rtsz.x|0),h=Math.max(2,_rtsz.y|0);
  if(POST.W!==w||POST.H!==h||!POST.rt){
    if(POST.rt){POST.rt.dispose();POST.mb.dispose();POST.b1.dispose();POST.b2.dispose();}
    var o1={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,
            type:THREE.UnsignedByteType,depthBuffer:true,stencilBuffer:false};
    var o2={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,
            type:THREE.UnsignedByteType,depthBuffer:false,stencilBuffer:false};
    POST.rt=new THREE.WebGLRenderTarget(w,h,o1);
    POST.rt.texture.encoding=THREE.sRGBEncoding;
    POST.mb=new THREE.WebGLRenderTarget(w,h,o2);
    var qw=Math.max(2,w>>2),qh=Math.max(2,h>>2);
    POST.b1=new THREE.WebGLRenderTarget(qw,qh,o2);
    POST.b2=new THREE.WebGLRenderTarget(qw,qh,o2);
    POST.W=w;POST.H=h;POST.prevVP=null;
  }
  R.setRenderTarget(POST.rt);
  raw(sc,cc);
  POST.dc=R.info.render.calls;POST.tri=R.info.render.triangles;
  velUpdate(cc);
  var src=POST.rt;
  if(hasFX('mb')&&POST.mag>0.0012){
    M_MB.uniforms.tD.value=POST.rt.texture;
    M_MB.uniforms.uVel.value.copy(POST.vel);
    M_MB.uniforms.uK.value=Math.min(1,POST.mag/0.026)*0.62;
    blit(M_MB,POST.mb);src=POST.mb;
  }
  var bl=null;
  if(hasFX('bloom')){
    M_THR.uniforms.tD.value=src.texture;
    blit(M_THR,POST.b1);
    M_BL.uniforms.tD.value=POST.b1.texture;
    M_BL.uniforms.uDir.value.set(1.0/POST.b1.width,0);
    blit(M_BL,POST.b2);
    M_BL.uniforms.tD.value=POST.b2.texture;
    M_BL.uniforms.uDir.value.set(0,1.0/POST.b1.height);
    blit(M_BL,POST.b1);
    bl=POST.b1;
  }
  var f=M_FIN.uniforms;
  f.tD.value=src.texture;
  f.tB.value=bl?bl.texture:BLKT;
  f.uExp.value=POST.exp;f.uCon.value=POST.con;f.uSat.value=POST.sat;
  f.uVig.value=POST.vig;f.uBloom.value=bl?POST.bloom:0;f.uWarm.value=POST.warm;
  f.uSeed.value=(Math.random()*1000)|0;
  blit(M_FIN,null);
  R.setRenderTarget(null);
}

R.render=function(sc,cc){
  if(POST.on&&!POST.fail){
    try{postFrame(sc,cc);return;}catch(e){
      POST.fail=1;
      try{R.setRenderTarget(null);}catch(_){}
      try{window.__REAL_ERR&&window.__REAL_ERR.push('post: '+(e&&e.message));}catch(_){}
    }
  }
  raw(sc,cc);
};

var POSTBTN=null;
function postUI(){
  if(POSTBTN)return;
  var b=document.createElement('button');
  b.id='postbtn';
  b.style.cssText='position:fixed;right:calc(env(safe-area-inset-right,0px) + 14px);top:calc(250px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%;border:3px solid #ffc61a;background:rgba(20,22,28,.72);color:#fff;font:bold 11px Tahoma,Arial;z-index:7;padding:0';
  function paint(){b.textContent='بلور';b.style.opacity=POST.on?'1':'.38';}
  b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
    POST.on=!POST.on;POST.prevVP=null;paint();
    try{localStorage.setItem('mawqef.post',POST.on?'1':'0')}catch(e){}};
  paint();
  document.body.appendChild(b);
  POSTBTN=b;
}
if(!P.get('post')){try{if(localStorage.getItem('mawqef.post')==='0')POST.on=false;}catch(e){}}
setTimeout(postUI,2500);

window.__POST={
  on:function(v){POST.on=(v===undefined)?!POST.on:!!v;POST.prevVP=null;
    if(POSTBTN)POSTBTN.style.opacity=POST.on?'1':'.38';return POST.on;},
  fx:function(v){if(v!==undefined)POST.fx=v;return POST.fx;},
  vel:function(v){POST.forced=(v===undefined?0:+v);POST.prevVP=null;return POST.forced;},
  grade:function(o){for(var k in o)if(o.hasOwnProperty(k))POST[k]=o[k];return {exp:POST.exp,con:POST.con,sat:POST.sat,vig:POST.vig,bloom:POST.bloom};},
  state:function(){return {on:POST.on,fx:POST.fx,fail:POST.fail,ok:POST.ok,dc:POST.dc};}
};
})();
