/* الليل والنهار حسب ساعة الموبايل */
(()=>{
/* [ساعة, سما فوق, سما تحت, ضباب, إضاءة عامة, شمس, لون الشمس] */
const K=[[0,'#050a1c','#141c36',0x10172c,.3,.16,0x8fa8e0],[4.5,'#0a1230','#2a2a48',0x1c2038,.32,.18,0x8fa8e0],[6,'#3d5a8a','#f2a672',0xc79a80,.52,.8,0xffb070],[8,'#4f7fb8','#e9c79c',0xe2c9a6,.7,1.55,0xffdcae],
 [15.5,'#4f7fb8','#e9c79c',0xe2c9a6,.7,1.55,0xffdcae],[17.5,'#46558f','#f08a4b',0xc08468,.55,.85,0xff8c4a],[19,'#0d1636','#3a2c4c',0x221e36,.34,.2,0x8fa8e0],[24,'#050a1c','#141c36',0x10172c,.3,.16,0x8fa8e0]];
const cv=document.createElement('canvas');cv.width=2;cv.height=256;const g=cv.getContext('2d'),sky=new THREE.CanvasTexture(cv);sky.encoding=THREE.sRGBEncoding;
const fog=new THREE.Fog(0,160,1100),mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
/* كشافين للميكروباص (نور واحد عشان الأداء) */
const lamp=new THREE.SpotLight(0xfff1c8,0,70,.55,.6,1);S.add(lamp,lamp.target);
let cur=-1;
function apply(h){let i=0;while(i<K.length-2&&K[i+1][0]<=h)i++;const a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]);
 const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#'+mix(a[1],b[1],t).getHexString());gr.addColorStop(.8,'#'+mix(a[2],b[2],t).getHexString());g.fillStyle=gr;g.fillRect(0,0,2,256);sky.needsUpdate=true;
 fog.color.copy(mix(a[3],b[3],t));return{hemi:a[4]+(b[4]-a[4])*t,sun:a[5]+(b[5]-a[5])*t,col:mix(a[6],b[6],t)}}
let L=null;
const draw=R.render.bind(R);R.render=(s,c)=>{if(s===S&&c===C&&st.mode!=='show'){const d=new Date(),h=window.DN_HOUR!==undefined?window.DN_HOUR:d.getHours()+d.getMinutes()/60;
  if(Math.abs(h-cur)>.02||!L){cur=h;L=apply(h)}
  S.background=sky;S.fog=fog;R.toneMappingExposure=.5+.45*Math.min(1,Math.max(0,L.sun-.16)/1.2);HEMI.intensity=L.hemi;sun.intensity=L.sun;sun.color.copy(L.col);
  const night=L.sun<.5;lamp.intensity=night?7:0;if(night&&BUS){const fx=Math.sin(st.h),fz=Math.cos(st.h);lamp.position.set(st.x+fx*2,1.6,st.z+fz*2);lamp.target.position.set(st.x+fx*18,0,st.z+fz*18);lamp.target.updateMatrixWorld()}}
 else lamp.intensity=0;draw(s,c)};
})();
