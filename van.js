/* ===================== ٤) تفاصيل العربية =====================
   جنوط بعجلة وشفة ومسامير، كاوتش أغمق، أنوار بعدسة وإشارة، وبوية مش بتبيض في الشمس.
   ?van=0 يرجّع العربية زي ما كانت. */
(function(){
var P=new URLSearchParams(location.search);
var V={on:P.get('van')!=='0',done:0,painted:0};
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
/* هالة نور ناعمة: مش شكل ملزوق، ده الضوء نفسه */
function glowTex(){
  var S=128,c=document.createElement('canvas');c.width=c.height=S;
  var g=c.getContext('2d');
  var r=g.createRadialGradient(S/2,S/2,2,S/2,S/2,S/2-2);
  r.addColorStop(0,'rgba(255,255,255,1)');
  r.addColorStop(.45,'rgba(255,255,255,.55)');
  r.addColorStop(.8,'rgba(255,255,255,.12)');
  r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=r;g.fillRect(0,0,S,S);
  var t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;
}
/* عدسة ورا مطفيّة: أحمر غامق مش لامع، من غير إطار */
function tailLensTex(){
  var S=128,c=document.createElement('canvas');c.width=S;c.height=64;
  var g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,64);
  gr.addColorStop(0,'#8a2f26');gr.addColorStop(.45,'#6f231c');gr.addColorStop(1,'#4e1712');
  g.fillStyle=gr;g.fillRect(0,0,S,64);
  g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,4,S,10);
  var t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;
}
function clearOld(root){
  var kill=[];
  root.traverse(function(o){if(o.name==='VANL')kill.push(o);});
  kill.forEach(function(o){if(o.parent)o.parent.remove(o);});
}
function build(){
  if(typeof BINST==='undefined'||!BINST||!BINST.g)return;
  var root=BINST.g;
  if(!root.children.length)return;
  root.updateMatrixWorld(true);
  clearOld(root);
  var body=null,hubs=[],tyres=[];
  root.traverse(function(o){
    if(!o.isMesh)return;
    var m=o.material;if(!m)return;
    if((o.name==='Object_2'||o.name==='SLIDEDOOR')&&!body)body=o;
    /* الجنط والكاوتش بنعرفهم من مقاسهم، مش من لون الخامة (اللون بيتغيّر بعد أول تطبيق) */
    if(o.parent&&/^wheel_/.test(o.parent.name)&&o.geometry&&o.geometry.parameters){
      var r=o.geometry.parameters.radiusTop;
      if(r>0.25)tyres.push(o);
      else if(r>0.10&&r<0.25)hubs.push(o);
    }
  });
  if(!body||hubs.length<4||tyres.length<4)return;
  /* ١) البوية */
  /* ١) بوية حقيقية: بنعدّل خريطة الجسم نفسها — تدرّج من فوق لتحت، ميل أصفر وتراب في الأطراف */
  var doneMats=[];
  root.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    var arr=Array.isArray(o.material)?o.material:[o.material];
    arr.forEach(function(m){
      if(!m||!m.map||!m.map.image||m.__vanPaint)return;
      var img=m.map.image;
      if(!img.width||!img.height)return;
      if(doneMats.indexOf(m)>=0)return; doneMats.push(m);
      var w=img.width,h=img.height;
      var c=document.createElement('canvas');c.width=w;c.height=h;
      var g=c.getContext('2d');
      g.drawImage(img,0,0,w,h);
      var gr=g.createLinearGradient(0,0,0,h);
      gr.addColorStop(0,'rgba(240,238,232,1)');
      gr.addColorStop(.40,'rgba(228,224,214,1)');
      gr.addColorStop(.72,'rgba(212,203,183,1)');
      gr.addColorStop(1,'rgba(188,175,148,1)');
      g.globalCompositeOperation='multiply';
      g.fillStyle=gr;g.fillRect(0,0,w,h);
      g.globalCompositeOperation='source-over';
      for(var i=0;i<70;i++){
        var x=Math.random()*w,y=h*(.55+Math.random()*.45),r=w*(.012+Math.random()*.05);
        var a=.025+Math.random()*.06;
        var rad=g.createRadialGradient(x,y,0,x,y,r);
        rad.addColorStop(0,'rgba(118,106,84,'+a+')');
        rad.addColorStop(1,'rgba(118,106,84,0)');
        g.fillStyle=rad;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
      }
      var nt=new THREE.CanvasTexture(c);
      nt.flipY=m.map.flipY;nt.wrapS=m.map.wrapS;nt.wrapT=m.map.wrapT;
      nt.encoding=THREE.sRGBEncoding;nt.anisotropy=4;nt.needsUpdate=true;
      m.map=nt;m.color.setHex(0xffffff);
      if('roughness' in m)m.roughness=Math.max(.62,m.roughness);
      if('metalness' in m)m.metalness=Math.min(.08,m.metalness||0);
      m.needsUpdate=true;m.__vanPaint=1;V.painted++;
    });
  });
  /* ٢) الجنوط */
  var RM=new THREE.MeshStandardMaterial({map:rimTex(),color:0xffffff,roughness:0.55,metalness:0.35});
  hubs.forEach(function(h){h.material=RM;});
  tyres.forEach(function(t){t.material=new THREE.MeshLambertMaterial({color:0x0e1012});});
  /* ٣) الأنوار: غطا غامق جوّه الصاج + عدسة صغيرة على وشه */
  body.geometry.computeBoundingBox();
  var rel=new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(body.matrixWorld);
  var bb=body.geometry.boundingBox.clone().applyMatrix4(rel);
  var x0=bb.min.x,x1=bb.max.x,y0=bb.min.y,y1=bb.max.y,z0=bb.min.z,z1=bb.max.z;
  var w=x1-x0,h=y1-y0,ln=z1-z0;
  if(ln<2.5)return;
  var GT=glowTex();
  function glow(col,op){return new THREE.MeshBasicMaterial({map:GT,color:col,transparent:true,opacity:op,
    blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});}
  var headM=glow(0xfff2d0,.78), indM=glow(0xd08a20,.55);
  var tailM=new THREE.MeshLambertMaterial({map:tailLensTex(),color:0xffffff});
  function add(geo,mat,x,y,z,ry){
    var m=new THREE.Mesh(geo,mat);m.name='VANL';
    m.position.set(x,y,z);if(ry)m.rotation.y=ry;root.add(m);return m;
  }
  /* سطح الصاج الحقيقي عند نقطة معيّنة: بنقرا رؤوس المجسّم نفسه */
  function surfZ(tx,ty,front){
    var pos=body.geometry.attributes.position, v=new THREE.Vector3(), best=front?-1e9:1e9;
    for(var i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(rel);
      if(Math.abs(v.x-tx)>0.16||Math.abs(v.y-ty)>0.16)continue;
      if(front){ if(v.z>best)best=v.z; } else { if(v.z<best)best=v.z; }
    }
    return (best===1e9||best===-1e9)?null:best;
  }
  /* ورا: هالة صغيرة على النور المرسوم نفسه */
  var tx=x1-0.30;
  for(var s=-1;s<=1;s+=2){
    var zr=surfZ(s*tx,y0+0.86,false); if(zr===null)zr=z0;
    add(new THREE.PlaneGeometry(0.19,0.40),tailM, s*tx, y0+0.86, zr-0.008, Math.PI);
  }
  /* قدام: النور المرسوم في الموديل بيقرا كويس، فمفيش حاجة مزوّدة عليه */
  V.info={w:+w.toFixed(2),h:+h.toFixed(2),l:+ln.toFixed(2),z0:+z0.toFixed(2),z1:+z1.toFixed(2),y0:+y0.toFixed(2)};
  V.done=1;
}
function run(){ if(!V.on)return; try{build()}catch(e){V.err=e&&e.message} }
window.__VAN={state:function(){return {on:V.on,done:V.done,info:V.info||null,err:V.err||null}},
  rebuild:function(){V.done=0;run();return this.state()}};
/* اللعبة بتعيد بناء العربية لما تغيّر العربية، فبنعيد التطبيق على طول (رخيص: ١٢ ميش) */
setInterval(function(){ if(V.on)run(); },400);
})();
