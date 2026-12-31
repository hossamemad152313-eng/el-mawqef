/* ===================== ٤) تفاصيل العربية =====================
   جنوط بعجلة وشفة ومسامير، كاوتش أغمق، أنوار بعدسة وإشارة، وبوية مش بتبيض في الشمس.
   ?van=0 يرجّع العربية زي ما كانت. */
(function(){
var P=new URLSearchParams(location.search);
var V={on:P.get('van')!=='0',done:0};
if(window.__VAN_RAN)return; window.__VAN_RAN=1;

function rimTex(){
  var S=256,c=document.createElement('canvas');c.width=c.height=S;
  var g=c.getContext('2d');
  g.fillStyle='#20232a';g.fillRect(0,0,S,S);
  function ring(r,col){g.beginPath();g.arc(S/2,S/2,r,0,6.283);g.fillStyle=col;g.fill();}
  ring(126,'#8d949c'); ring(112,'#a7aeb6'); ring(104,'#6f767e'); ring(92,'#c3c9d0');
  ring(74,'#9aa1a9'); ring(60,'#5c636b'); ring(46,'#7c838b'); ring(30,'#3a4047'); ring(16,'#2b3036');
  for(var i=0;i<5;i++){
    var a=i*1.2566-1.5708, r=88;
    g.beginPath();g.arc(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,7,0,6.283);g.fillStyle='#2f343a';g.fill();
    g.beginPath();g.arc(S/2+Math.cos(a)*r-1,S/2+Math.sin(a)*r-1,3.5,0,6.283);g.fillStyle='#c9ced4';g.fill();
  }
  for(i=0;i<3;i++){var a2=i*2.094+0.5;g.beginPath();g.arc(S/2+Math.cos(a2)*46,S/2+Math.sin(a2)*46,5,0,6.283);g.fillStyle='#4a5057';g.fill();}
  var t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;
}
function lensTex(kind){
  var S=128,c=document.createElement('canvas');c.width=S;c.height=64;
  var g=c.getContext('2d');
  if(kind==='head'){
    var gr=g.createRadialGradient(44,32,3,44,32,46);
    gr.addColorStop(0,'#fff8e2');gr.addColorStop(.45,'#e8e2c9');gr.addColorStop(1,'#9fa6a8');
    g.fillStyle='#20232a';g.fillRect(0,0,S,64);
    g.fillStyle=gr;g.fillRect(3,3,84,58);
    g.fillStyle='#15181c';g.fillRect(86,0,44,64);
    g.fillStyle='#e8a53a';g.fillRect(90,9,36,46);
  }else{
    g.fillStyle='#1a1c20';g.fillRect(0,0,S,64);
    g.fillStyle='#7e1f18';g.fillRect(4,6,54,52);
    g.fillStyle='#a8321f';g.fillRect(8,10,46,20);
    g.fillStyle='#5e1512';g.fillRect(8,36,46,18);
    g.fillStyle='#b8791e';g.fillRect(64,12,24,40);
    g.fillStyle='#3a0f10';g.fillRect(92,6,32,52);
  }
  var t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;
}
function build(){
  if(typeof BINST==='undefined'||!BINST||!BINST.g)return;
  var root=BINST.g;
  if(!root.children.length)return;
  root.updateMatrixWorld(true);
  var body=null,hubs=[],tyres=[];
  root.traverse(function(o){
    if(!o.isMesh)return;
    var m=o.material;if(!m)return;
    var hex=m.color?m.color.getHexString():'';
    if(o.name==='Object_2'||o.name==='SLIDEDOOR'){body=body||o;}
    if(hex==='8d949c')hubs.push(o);
    if(hex==='141517')tyres.push(o);
  });
  if(!body)return;
  /* ١) البوية: مش بيضا خالص عشان متبيضش في الشمس */
  root.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    var m=o.material;
    if(m.color&&m.color.getHexString()==='ffffff'){
      m.color.setHex(0xc6c2ba);
      if('roughness' in m)m.roughness=Math.max(0.55,m.roughness);
      if('metalness' in m)m.metalness=Math.min(0.12,m.metalness||0);
      m.needsUpdate=true;
    }
  });
  /* ٢) الجنوط: نفس الخامة على الأربعة */
  var RM=new THREE.MeshStandardMaterial({map:rimTex(),color:0xffffff,roughness:0.55,metalness:0.35});
  hubs.forEach(function(h){h.material=RM;});
  /* ٣) الكاوتش أغمق */
  tyres.forEach(function(t){
    t.material=new THREE.MeshLambertMaterial({color:0x0e1012});
  });
  /* ٤) الأنوار: عدسة قدام وإشارة، وشريط ورا */
  if(body){
    body.geometry.computeBoundingBox();
    var rel=new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(body.matrixWorld);
    var bb=body.geometry.boundingBox.clone().applyMatrix4(rel);
    var x0=bb.min.x,x1=bb.max.x,y0=bb.min.y,y1=bb.max.y,z0=bb.min.z,z1=bb.max.z;
    var w=x1-x0,h=y1-y0,ln=z1-z0;
    if(ln<2.5)return;
    var headM=new THREE.MeshBasicMaterial({map:lensTex('head'),toneMapped:false});
    var tailM=new THREE.MeshBasicMaterial({map:lensTex('tail'),toneMapped:false});
    var lw=w*0.24,lh=h*0.13;
    for(var s=-1;s<=1;s+=2){
      var hl=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),headM);
      hl.position.set(s*w*0.30,y0+h*0.34,z1+0.002);
      root.add(hl);
      var tl=new THREE.Mesh(new THREE.PlaneGeometry(lw*0.9,lh*1.6),tailM);
      tl.position.set(s*w*0.34,y0+h*0.40,z0-0.002);tl.rotation.y=Math.PI;
      root.add(tl);
    }
    V.info={w:+w.toFixed(2),h:+h.toFixed(2),l:+ln.toFixed(2),z0:+z0.toFixed(2),z1:+z1.toFixed(2),y0:+y0.toFixed(2),y1:+y1.toFixed(2)};
  }
  V.done=1;
}
function run(){ if(!V.on)return; if(V.done)return; try{build()}catch(e){V.err=e&&e.message} }
window.__VAN={state:function(){return {on:V.on,done:V.done,info:V.info||null,err:V.err||null}},rebuild:function(){V.done=0;run();return this.state()}};
var n=0,iv=setInterval(function(){n++;run();if(V.done||n>60)clearInterval(iv);},400);
})();
