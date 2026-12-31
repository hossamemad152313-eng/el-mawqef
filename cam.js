/* ===================== ٣) كاميرا تصوير للفحص =====================
   بتشتغل بس لما تطلبها: ?cam=van  أو  ?cam=van2  أو  ?cam=top
   من غير الفلاج مفيش أي حاجة بتحصل - اللعبة زي ما هي.
   بتستخدم كاميرا لوحدها وبتاديها للرسم، عشان كاميرا اللعبة بتتعاد ضبطها كل فريم. */
(function(){
var P=new URLSearchParams(location.search);
var spec=P.get('cam');
if(!spec)return;
var PRESETS={
  van:  {back:3.4,side:3.0,h:1.75,look:1.00,fwd:0.3,fov:52},
  van2: {back:-4.6,side:2.4,h:2.70,look:1.10,fwd:0.2,fov:46},
  top:  {back:12,side:12,h:22,look:1.00,fwd:0,fov:55}
};
var p=PRESETS[spec]||PRESETS.van;
if(typeof THREE==='undefined')return;
var cam=new THREE.PerspectiveCamera(p.fov,innerWidth/innerHeight,.1,1200);
function install(){
  if(window.__CAMINST)return;
  if(typeof R==='undefined'||typeof st==='undefined'||!R||!st)return;
  window.__CAMINST=1;
  var orig=R.render.bind(R);
  R.render=function(sc,cc){
    try{
      cam.aspect=innerWidth/innerHeight;cam.fov=p.fov;cam.near=.1;cam.far=1200;cam.updateProjectionMatrix();
      var h=st.h,fx=Math.sin(h),fz=Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h);
      cam.position.set(st.x+fx*p.back+rx*p.side,p.h,st.z+fz*p.back+rz*p.side);
      cam.up.set(0,1,0);
      cam.lookAt(st.x+fx*p.fwd,p.look,st.z+fz*p.fwd);
      cam.updateMatrix();cam.updateMatrixWorld(true);
    }catch(e){window.__CAMERR=e&&e.message}
    orig(sc,cam);
  };
}
window.__CAM={pose:spec,state:function(){return {pose:spec,installed:!!window.__CAMINST,
  pos:[+cam.position.x.toFixed(2),+cam.position.y.toFixed(2),+cam.position.z.toFixed(2)],err:window.__CAMERR||null};}};
var n=0,iv=setInterval(function(){n++;install();if(window.__CAMINST||n>80)clearInterval(iv);},250);
})();
