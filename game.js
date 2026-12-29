/* الموقف — لعبة ميكروباص في مدينة السلام (Three.js r128) */
const getJSON=u=>{if(window.PRE&&PRE[u])return PRE[u];const x=new XMLHttpRequest();x.open('GET',u,false);x.send();return JSON.parse(x.responseText)};
const $=id=>document.getElementById(id),PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const D=getJSON('data/map.json');D.nm=D.nm||[];const WHL=getJSON('data/whl.json'),VEHN=getJSON('data/veh.json');
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.3,2200);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()});
(()=>{const c=document.createElement('canvas');c.width=2;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
gr.addColorStop(0,'#4f7fb8');gr.addColorStop(.55,'#a9c4dc');gr.addColorStop(.8,'#f0d3ad');gr.addColorStop(1,'#e9c79c');g.fillStyle=gr;g.fillRect(0,0,2,256);
const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;S.background=t})();
S.fog=new THREE.Fog(0xe2c9a6,160,1100);
const HEMI=new THREE.HemisphereLight(0xdfe9ff,0x8b7a63,.7);S.add(HEMI);
const sun=new THREE.DirectionalLight(0xffdcae,1.55);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:220});sun.shadow.bias=-.0004;S.add(sun,sun.target);
const TL=new THREE.TextureLoader();
function tex(u,rx,ry){const t=TL.load(u);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(rx)t.repeat.set(rx,ry);return t}
/* ===== حفظ بيانات اللاعب على التليفون ===== */
const SAVE=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('mawqef.v1'))||{}}catch(e){}s.money=s.money||0;s.owned=s.owned||{micro:1};s.cur=s.owned[s.cur]?s.cur:'micro';return s})();
const st={x:0,z:0,h:0,v:0,steer:0,money:SAVE.money,pax:0,t:0,mode:'load',time:0,cool:0,bump:0,veh:'micro',cap:14,slow:1,door:0,gcool:0,cp:false,crashT:0,vx:0,vz:0,dmg:0,drift:false,sl:0,slowT:0,seated:[],gy:0,by:0,byv:0,shk:0};
let EDIT=false,STEER_AX=0;
const UIS=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('mawqef.ui'))||{}}catch(e){}return Object.assign({mode:'btn',sens:1,inv:false,gs:1,lay:{}},s)})();
function save(){try{SAVE.money=st.money;SAVE.cur=st.veh;localStorage.setItem('mawqef.v1',JSON.stringify(SAVE))}catch(e){}}

const LBL=(()=>{const best={};D.e.forEach(e=>{if(e[4]===undefined||e[4]<0||e[2]<8)return;const q=e[3];if(q.length<4)return;let L=0;for(let k=0;k+3<q.length;k+=2)L+=Math.hypot(q[k+2]-q[k],q[k+3]-q[k+1]);
 if(!best[e[4]]||L>best[e[4]].L){const i=((q.length/2-1)>>1)*2;best[e[4]]={L,x:(q[i]+q[i+2])/2,z:(q[i+1]+q[i+3])/2,a:Math.atan2(q[i+3]-q[i+1],q[i+2]-q[i]),n:D.nm[e[4]]}}});return Object.values(best).filter(b=>b.L>60)})();
/* ===== شبكة الشوارع ===== */
const CS=60,key=(i,j)=>(i+500)*4000+j+500,GR=new Map(),SEG=[],ECUM=[],ADJ=new Map(),EMID=[];
D.e.forEach((e,i)=>{const q=e[3],cum=[0];for(let k=0;k+3<q.length;k+=2){const s=SEG.length;SEG.push([q[k],q[k+1],q[k+2],q[k+3],i]);cum.push(cum[cum.length-1]+Math.hypot(q[k+2]-q[k],q[k+3]-q[k+1]));
 for(let a=Math.floor(Math.min(q[k],q[k+2])/CS);a<=Math.floor(Math.max(q[k],q[k+2])/CS);a++)for(let b=Math.floor(Math.min(q[k+1],q[k+3])/CS);b<=Math.floor(Math.max(q[k+1],q[k+3])/CS);b++){const kk=key(a,b);(GR.get(kk)||GR.set(kk,[]).get(kk)).push(s)}}
 ECUM.push(cum);EMID.push([q[0],q[1]]);const L=cum[cum.length-1];
 for(const[u,v]of[[e[0],e[1]],[e[1],e[0]]]){(ADJ.get(u)||ADJ.set(u,[]).get(u)).push([i,v,L])}});
function near(x,z){for(const rad of[1,2,4]){let bd=1e18,b=null;const cx=Math.floor(x/CS),cz=Math.floor(z/CS);
 for(let i=-rad;i<=rad;i++)for(let j=-rad;j<=rad;j++){const l=GR.get(key(cx+i,cz+j));if(!l)continue;
  for(const si of l){const s=SEG[si],dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;let u=((x-s[0])*dx+(z-s[1])*dz)/L2;u=u<0?0:u>1?1:u;
   const px=s[0]+dx*u,pz=s[1]+dz*u,d=(x-px)**2+(z-pz)**2;if(d<bd){bd=d;const L=Math.sqrt(L2);b={d:Math.sqrt(d),x:px,z:pz,tx:dx/L,tz:dz/L,e:s[4]}}}}
 if(b)return b}return null}
function nodeOf(h){const e=D.e[h.e],a=D.n[e[0]],b=D.n[e[1]];return(Math.hypot(a[0]-h.x,a[1]-h.z)<Math.hypot(b[0]-h.x,b[1]-h.z))?e[0]:e[1]}
function route(x1,z1,x2,z2){const a=near(x1,z1),b=near(x2,z2);if(!a||!b)return[];const s=nodeOf(a),t=nodeOf(b),dist=new Map([[s,0]]),prev=new Map(),done=new Set();let open=[s];
 while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(dist.get(open[i])<dist.get(open[bi]))bi=i;const u=open.splice(bi,1)[0];if(done.has(u))continue;done.add(u);if(u===t)break;
  for(const[ei,v,L]of ADJ.get(u)||[]){const nd=dist.get(u)+L;if(!dist.has(v)||nd<dist.get(v)){dist.set(v,nd);prev.set(v,u);open.push(v)}}}
 if(!done.has(t))return[];const p=[];for(let n=t;n!==undefined;n=prev.get(n))p.push(D.n[n]);return p.reverse()}

/* ===== بناء المدينة ===== */
function vec(a,b){return[b[0]-a[0],b[1]-a[1],b[2]-a[2]]}
function cross(u,v){return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]}
function quad(G,p,n,uv){const c=cross(vec(p[0],p[1]),vec(p[0],p[2])),f=c[0]*n[0]+c[1]*n[1]+c[2]*n[2]>=0,vi=G.P.length/3;
 for(let i=0;i<4;i++){G.P.push(...p[i]);G.N.push(...n);G.U.push(...uv[i])}
 G.I.push(...(f?[vi,vi+1,vi+2,vi,vi+2,vi+3]:[vi,vi+2,vi+1,vi,vi+3,vi+2]))}
function mk(G,mat,shadow){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.U,2));g.setIndex(G.I);const m=new THREE.Mesh(g,mat);m.receiveShadow=!!shadow;S.add(m);return m}
const newG=()=>({P:[],N:[],U:[],I:[]});

function sandTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#b59c72';g.fillRect(0,0,256,256);for(let i=0;i<6000;i++){const v=150+Math.random()*70|0;g.fillStyle='rgba('+v+','+(v-18)+','+(v-48)+',.4)';g.fillRect(Math.random()*256,Math.random()*256,2,2)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(900,900);t.encoding=THREE.sRGBEncoding;return t}

function buildCurbs(){const W=newG(),B=newG();D.e.forEach(e=>{const w=e[2];if(w<5)return;const q=e[3],cn=[0,0];
 for(let k=0;k+3<q.length;k+=2){const x1=q[k],z1=q[k+1],dx=q[k+2]-x1,dz=q[k+3]-z1,l=Math.hypot(dx,dz);if(l<1)continue;const tx=dx/l,tz=dz/l;
  for(let s=0;s+2.2<=l;s+=2.2)for(const sd of[-1,1]){const o=sd*(w/2+.02),ax=x1+tx*s-tz*o,az=z1+tz*s+tx*o,bx=ax+tx*2.2,bz=az+tz*2.2;if(onRoadSeg(ax-tz*sd*.1,az+tx*sd*.1,.05)||onRoadSeg(bx-tz*sd*.1,bz+tx*sd*.1,.05))continue;
   const si=sd>0?1:0,G=cn[si]++%2?B:W,nx=sd*tz,nz=-sd*tx,ox=-tz*sd*.3,oz=tx*sd*.3;
   quad(G,[[ax,.05,az],[bx,.05,bz],[bx,SWH,bz],[ax,SWH,az]],[nx,0,nz],[[0,0],[1,0],[1,1],[0,1]]);
   quad(G,[[ax,SWH+.003,az],[bx,SWH+.003,bz],[bx+ox,SWH+.003,bz+oz],[ax+ox,SWH+.003,az+oz]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]])}}});
 mk(W,new THREE.MeshLambertMaterial({color:0xe9e7e0}),false);mk(B,new THREE.MeshLambertMaterial({color:0x1b1b1b}),false)}

/* ===== شجر وإشارات ===== */
const BGR=new Map();D.b.forEach((q,i)=>{const k=key(Math.floor(q[0]/40),Math.floor(q[1]/40));(BGR.get(k)||BGR.set(k,[]).get(k)).push(i)});
function inBld(x,z,pad){const cx=Math.floor(x/40),cz=Math.floor(z/40);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const bi of BGR.get(key(cx+i,cz+j))||[]){const q=D.b[bi],th=-q[2]*PI/180,c=Math.cos(th),s=Math.sin(th),dx=x-q[0],dz=z-q[1],lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<q[3]/2+pad&&Math.abs(lz)<q[4]/2+pad)return true}return false}
function onRoadSeg(x,z,pad){const cx=Math.floor(x/CS),cz=Math.floor(z/CS);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const si of GR.get(key(cx+i,cz+j))||[]){const s=SEG[si],dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;let u=((x-s[0])*dx+(z-s[1])*dz)/L2;u=u<0?0:u>1?1:u;if(Math.hypot(x-s[0]-dx*u,z-s[1]-dz*u)<D.e[s[4]][2]/2+pad)return true}return false}
function edgeOut(x,z,dx,dz,mx){for(let d=0;d<=mx;d+=1){const X=x+dx*d,Z=z+dz*d;if(!onRoad(X,Z,1.2))return[X,Z]}return null}
function freeSpot(x,z,r0,r1,rp,rb){for(let r=r0;r<=r1;r+=1.5)for(let k=0;k<16;k++){const a=k*PI/8+r,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!onRoad(X,Z,rp)&&!inBld(X,Z,rb))return[X,Z]}return null}
const MW=1700,MH=1400,MX0=640,MZ0=-1160,MASK=new Uint8Array(MW*MH);
let MV=1,MZERO=false;
function mtri(ax,az,bx,bz,cx,cz){const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx)-MX0)),x1=Math.min(MW-1,Math.ceil(Math.max(ax,bx,cx)-MX0)),z0=Math.max(0,Math.floor(Math.min(az,bz,cz)-MZ0)),z1=Math.min(MH-1,Math.ceil(Math.max(az,bz,cz)-MZ0)),d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9)return;
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const px=i+MX0+.5,pz=j+MZ0+.5,l1=((bz-cz)*(px-cx)+(cx-bx)*(pz-cz))/d,l2=((cz-az)*(px-cx)+(ax-cx)*(pz-cz))/d,l3=1-l1-l2;if(l1>=-.02&&l2>=-.02&&l3>=-.02){const ix=j*MW+i;if(!MZERO||!MASK[ix])MASK[ix]=MV}}}
function maskBuild(){const run=wf=>D.e.forEach(e=>{const q=e[3],w=wf(e);if(q.length<4||!w)return;const m=q.length/2,sn=[];for(let k=0;k<m-1;k++){const dx=q[k*2+2]-q[k*2],dz=q[k*2+3]-q[k*2+1],l=Math.hypot(dx,dz)||1;sn.push([-dz/l,dx/l])}const V=[];
 for(let k=0;k<m;k++){const a=sn[Math.max(0,k-1)],b=sn[Math.min(sn.length-1,k)];let nx=a[0]+b[0],nz=a[1]+b[1],nl=Math.hypot(nx,nz);if(nl<1e-3){nx=b[0];nz=b[1];nl=1}nx/=nl;nz/=nl;const d=Math.max(.55,nx*b[0]+nz*b[1]),o=w/2/d;V.push([q[k*2]+nx*o,q[k*2+1]+nz*o,q[k*2]-nx*o,q[k*2+1]-nz*o])}
 for(let k=0;k<m-1;k++){const A=V[k],B=V[k+1];mtri(A[0],A[1],A[2],A[3],B[2],B[3]);mtri(A[0],A[1],B[2],B[3],B[0],B[1])}});
 MV=2;MZERO=true;run(e=>e[2]+3.5);MV=1;MZERO=false;run(e=>e[2])}
const swk=(x,z)=>{const i=Math.floor(x-MX0),j=Math.floor(z-MZ0);return i>=0&&j>=0&&i<MW&&j<MH&&MASK[j*MW+i]===2};
const SWH=.16;
function asph1(x,z){const i=Math.floor(x-MX0),j=Math.floor(z-MZ0);return i>=0&&j>=0&&i<MW&&j<MH&&MASK[j*MW+i]===1}
function onRoad(x,z,pad){if(asph1(x,z))return true;if(pad>0)for(let a=0;a<8;a++){const t=a*PI/4;if(asph1(x+Math.cos(t)*pad,z+Math.sin(t)*pad))return true}return false}
const nearStop=(x,z,r)=>STOPS.some(s=>Math.hypot(s.px-x,s.pz-z)<r);
function sampleSides(minW,step,prob){const out=[];D.e.forEach(e=>{if(e[2]<minW)return;const q=e[3],w=e[2];let acc=Math.random()*step;
 for(let k=0;k+3<q.length;k+=2){const x1=q[k],z1=q[k+1],dx=q[k+2]-x1,dz=q[k+3]-z1,l=Math.hypot(dx,dz);if(l<.1)continue;const tx=dx/l,tz=dz/l;let s=acc;
  for(;s<l;s+=step){if(Math.random()>prob)continue;for(const sd of[-1,1]){const o=sd*(w/2+1.1),x=x1+tx*s-tz*o,z=z1+tz*s+tx*o;if(!inBld(x,z,.8)&&!nearStop(x,z,14)&&!onRoad(x,z,.7)&&!onRoad(x-tz*sd*7,z+tx*sd*7,.5))out.push([x,z,Math.random()*6.28,sd,Math.atan2(tx,tz)])}}acc=s-l}});return out}
function KM(k){for(const p in GM){if(p.indexOf(k)>=0)return GM[p]}return null}
function inst(g,list,opts){if(!g||!list.length)return;const root=g.scene;root.updateMatrixWorld(true);const bb0=new THREE.Box3().setFromObject(root),base=-bb0.min.y,cc=bb0.getCenter(new THREE.Vector3()),V=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),I=new THREE.Matrix4(),T=new THREE.Matrix4().makeTranslation(-cc.x,base,-cc.z),M=new THREE.Matrix4();
 root.traverse(m=>{if(!m.isMesh)return;if(opts&&opts.noFlatPaint){m.geometry.computeBoundingBox();const z2=m.geometry.boundingBox.getSize(new THREE.Vector3());if(z2.y<0.12)return}const im=new THREE.InstancedMesh(m.geometry,m.material,list.length),L=T.clone().multiply(m.matrixWorld);
  list.forEach((p,i)=>{E.set(0,p[2],0);Q.setFromEuler(E);const sc=p[3]||1;I.compose(V.set(p[0],p[4]||0,p[1]),Q,new THREE.Vector3(sc,sc,sc));M.multiplyMatrices(I,L);im.setMatrixAt(i,M)});im.frustumCulled=false;S.add(im)})}

/* ===== تحميل الموديلات ===== */
const GLd=new THREE.GLTFLoader(),GM={},FAILS=[];let LOADN=0,LOADT=1;
function ld(path){return new Promise(r=>{GLd.load(path+'.glb',g=>{LOADN++;__prog(35+55*LOADN/LOADT);r(g)},undefined,e=>{FAILS.push(path);LOADN++;r(null)})})}
async function ldAll(list){const q=list.slice();const run=async()=>{while(q.length){const p=q.shift();GM[p]=await ld(p)}};await Promise.all([run(),run(),run(),run(),run()])}
/* ===== العربيات: جدول لعبتك التانية (y قبل التعديل = اتجاه لعبتها، بنضيف PI لاتجاهنا) ===== */
const V3={
 micro:{f:'hiace_2000',y:PI,len:5.3,cap:14,nm:'ميكروباص هايس ٢٠٠٠',price:0,cp:'micro',w:6},
 taxi:{f:'corolla_2004',y:0,len:4.5,cap:4,nm:'تاكسي كورولا',price:900,gl:1,cp:'car',w:6},
 sedan:{f:'corolla_1994',y:0,len:4.5,cap:4,nm:'كورولا ١٩٩٤',price:650,cp:'car',w:4},
 pick:{f:'minicab',y:-PI/2,len:3.4,cap:2,nm:'ميتسوبيشي ربع نقل',price:820,cp:'car',w:3},
 vaz:{f:'vaz_2101',y:-PI/2,len:4.1,cap:4,nm:'لادا ٢١٠١',price:450,cp:'car',w:3},
 damas:{f:'damas',y:-PI/2,len:3.6,cap:6,nm:'شيفروليه داماس',price:1000,cp:'car',w:3},
 isuzu:{f:'isuzu_bus',y:PI/2,len:10.5,cap:30,nm:'أتوبيس إيسوزو',price:5000,cp:'bus',w:1},
 maz:{f:'maz_500',y:-PI/2,len:6.7,cap:2,nm:'ماز ٥٠٠',price:2400,cp:'bus',w:1}};
const N2L={tempra:4.4,soul:4,vesta:4.4,fiat147:3.7,fiat148:3.7,car06:3.95,truck01:5.3,furgao:5.3,pickup:5.3,bus2:11,tuk1:3.3,tuk2:3.1,tuk3:3.1,ambuE:4.6,policeE:5,garbage:8,foodtruck:6.4,fire:7.7,tow:6.6,mixer:9.3,tanker:9.2,scania:8.8,'1950pickup':5.3,'1950roadster':4.4,'1960conv':4.8,'1990off':4.3,offroad4:4.6,rob3:4.3,tro1:4.1};
const N2NAME={tuk1:'توك توك',bus2:'أتوبيس مدينة'};
const N2SHOP={tempra:[700,4,'فيات تمبرا'],soul:[720,4,'كيا سول'],vesta:[750,4,'لادا فيستا'],fiat147:[400,4,'فيات ١٤٧'],fiat148:[420,4,'فيات ١٤٨'],car06:[600,4,'عربية ٢٠٠٦'],truck01:[1300,2,'شاحنة نقل'],furgao:[1100,8,'فولكس فورجاو'],pickup:[850,2,'بيك أب'],bus2:[3600,24,'أتوبيس مدينة'],tuk1:[250,2,'توك توك'],tuk2:[280,2,'توك توك ٢'],tuk3:[280,2,'توك توك ٣'],ambuE:[1700,6,'إسعاف'],policeE:[1500,4,'عربية شرطة'],garbage:[2800,2,'عربية زبالة'],foodtruck:[2200,2,'عربية أكل'],fire:[2600,6,'مطافي'],tow:[1900,2,'ونش'],mixer:[3200,2,'خلاطة أسمنت'],tanker:[3000,2,'تنكر مياه'],scania:[3400,2,'سكانيا'],'1950pickup':[500,2,'بيك أب ١٩٥٠'],'1950roadster':[520,2,'رودستر ١٩٥٠'],'1960conv':[560,4,'كابريوليه ١٩٦٠'],'1990off':[800,4,'أوف رود ٩٠'],offroad4:[820,5,'جيب أوف رود'],rob3:[460,4,'عربية روب ٣'],tro1:[480,4,'ترو ١']};
const TPL={},LAMC=new Map();
function toLam(m,gl){if(!m)return m;let r=LAMC.get(m.uuid);if(r)return r;r=new THREE.MeshLambertMaterial({color:m.color?m.color.clone():new THREE.Color(0xffffff),map:m.map||null,vertexColors:!!m.vertexColors,transparent:!!m.transparent,opacity:m.opacity==null?1:m.opacity,alphaTest:m.alphaTest||0,side:m.side||THREE.FrontSide,emissive:m.emissive?m.emissive.clone():new THREE.Color(0),emissiveMap:m.emissiveMap||null});
 if(m.transparent&&!m.map){r.color.set(0x9fbfd8);r.opacity=Math.min(r.opacity,.5)}LAMC.set(m.uuid,r);return r}
let OVT,OVR,OVS,OVG;
function ovWheels(out,mid,wp){mid.updateMatrix();if(!OVT){OVT=new THREE.MeshLambertMaterial({color:0x141517});OVR=new THREE.MeshLambertMaterial({color:0x8d949c});OVS=new THREE.MeshLambertMaterial({color:0x33373d});OVG=new THREE.BoxGeometry(.028,.9,.12)}
 const L=wp.la==='x'?0:2,Wd=wp.la==='x'?2:0,Rm=wp.Rm,wd=Math.max(.26,Rm*.72);
 const mk=(a,sg,fr)=>{const c=[0,0,0];c[L]=a;c[Wd]=wp.cw+sg*(wp.hw-wd/2/wp.k);c[1]=wp.y0+wp.R;const p=new THREE.Vector3(c[0],c[1],c[2]).applyMatrix4(mid.matrix),side=p.x>=0?1:-1,h=new THREE.Group();h.position.copy(p);h.position.y=Rm*1.0;h.userData.ov=1;h.name='wheel_'+(fr?'f':'r')+(side<0?'l':'r');
  const tg=new THREE.CylinderGeometry(Rm*1.0,Rm*1.0,wd,32);tg.rotateZ(PI/2);h.add(new THREE.Mesh(tg,OVT));
  const rg=new THREE.CylinderGeometry(Rm*.46,Rm*.46,.035,28);rg.rotateZ(PI/2);const rm2=new THREE.Mesh(rg,OVR);rm2.position.x=side*(wd/2-.0165);h.add(rm2);
  const hg=new THREE.CylinderGeometry(Rm*.13,Rm*.13,.04,20);hg.rotateZ(PI/2);const hm=new THREE.Mesh(hg,OVS);hm.position.x=side*(wd/2-.030);h.add(hm);
  out.add(h)};
 mk(wp.fa,1,1);mk(wp.fa,-1,1);mk(wp.ra,1,0);mk(wp.ra,-1,0)}
/* ===== الباب الحقيقي: بنقطّع جسم الموديل على حدود الباب بالظبط (أبعاد من صورة الموديل الحقيقي) ===== */
const DOORB={z0:-.132,z1:.118,y0:-.133,y1:.335,xc:-.14};
function clipP(poly,ax,val,less){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=less?val-a[ax]:a[ax]-val,db=less?val-b[ax]:b[ax]-val;if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t))}}return out}
function splitTri(tr,B,door,body){let p=clipP(tr,0,B.xc,false);if(p.length>=3)body.push(p);let s=clipP(tr,0,B.xc,true);if(s.length<3)return;
 p=clipP(s,2,B.z0,true);if(p.length>=3)body.push(p);s=clipP(s,2,B.z0,false);if(s.length<3)return;
 p=clipP(s,2,B.z1,false);if(p.length>=3)body.push(p);s=clipP(s,2,B.z1,true);if(s.length<3)return;
 p=clipP(s,1,B.y0,true);if(p.length>=3)body.push(p);s=clipP(s,1,B.y0,false);if(s.length<3)return;
 p=clipP(s,1,B.y1,false);if(p.length>=3)body.push(p);s=clipP(s,1,B.y1,true);if(s.length>=3)door.push(s)}
function polysGeo(polys){const P=[],U=[],N=[];for(const q of polys)for(let i=1;i<q.length-1;i++)for(const v of[q[0],q[i],q[i+1]]){P.push(v[0],v[1],v[2]);U.push(v[3],v[4]);N.push(v[5],v[6],v[7])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(polys[0]&&polys[0][0].length>8){const K=[];for(const q of polys)for(let i=1;i<q.length-1;i++)for(const v of[q[0],q[i],q[i+1]])K.push(v[8],v[9],v[10]);g.setAttribute('color',new THREE.Float32BufferAttribute(K,3))}return g}
/* مكان باب كل عربية: [بداية, نهاية] بالنسبة للطول، و[تحت, فوق] بالنسبة للارتفاع */
const DOORS={damas:[-.17,.07,.17,.86,'slide'],taxi:[-.27,-.04,.13,.93],sedan:[-.27,-.04,.1,.92],vaz:[-.2,-.01,.11,.94],tempra:[-.27,-.07,.16,.93],soul:[-.23,-.01,.17,.9],vesta:[-.28,-.05,.18,.91],fiat147:[-.08,.17,.17,.94],fiat148:[-.08,.17,.17,.94],car06:[-.13,.13,.18,.93],policeE:[-.27,-.05,.15,.9]};
function addDoor(t){const c=t&&DOORS[t.key];if(!c)return;const root=t.g,w=t.w,z0=c[0]*t.l,z1=c[1]*t.l,y0=c[2]*t.hh,y1=c[3]*t.hh,slide=c[4]==='slide',B={xc:-w*.27,z0,z1,y0,y1};
 root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),list=[];
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;for(let q=o;q&&q!==root;q=q.parent)if(q.userData.pv||q.userData.ov||/wheel/i.test(q.name))return;list.push(o)});
 const hx=-w/2;let found=false;for(const m of list){const g=m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));
  const pa=g.attributes.position,ua=g.attributes.uv,na=g.attributes.normal,ca=g.attributes.color,ix=g.index,n=ix?ix.count:pa.count,vt=i=>{const j=ix?ix.getX(i):i;return[pa.getX(j),pa.getY(j),pa.getZ(j),ua?ua.getX(j):0,ua?ua.getY(j):0,na?na.getX(j):0,na?na.getY(j):1,na?na.getZ(j):0,...(ca?[ca.getX(j),ca.getY(j),ca.getZ(j)]:[])]};
  const door=[],body=[];for(let i=0;i<n;i+=3){const tr=[vt(i),vt(i+1),vt(i+2)],xs=tr.map(v=>v[0]),ys=tr.map(v=>v[1]),zs=tr.map(v=>v[2]);
   if(Math.min(...xs)>=B.xc||Math.max(...zs)<z0||Math.min(...zs)>z1||Math.max(...ys)<y0||Math.min(...ys)>y1)body.push(tr);else splitTri(tr,B,door,body)}
  if(!door.length)continue;found=true;const bm=new THREE.Mesh(polysGeo(body),m.material),dg=polysGeo(door),mat=m.material.clone();mat.side=THREE.DoubleSide;bm.castShadow=true;dg.translate(-hx,0,-z1);
  const dm=new THREE.Mesh(dg,mat);dm.name='SLIDEDOOR';dm.userData={hinge:slide?0:1,slideLen:slide?(z1-z0):0,home:[hx,0,z1]};dm.position.set(hx,0,z1);dm.frustumCulled=false;m.parent.remove(m);root.add(bm);root.add(dm)}
 if(!found)return;const L=col=>new THREE.MeshLambertMaterial({color:col}),box=(sx,sy,sz,col,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),L(col));b.position.set(x,y,z);root.add(b)},ln=z1-z0,zm=(z0+z1)/2,h=y1-y0;
 box(.02,h*.94,ln*.94,0x33363d,-w*.22,y0+h*.48,zm);                       /* بطانة */
 box(w*.1,h*.12,ln*.7,0x6b4f3a,-w*.27,y0+h*.2,zm);                        /* قعدة الكنبة */
 box(w*.05,h*.4,ln*.22,0x6b4f3a,-w*.25,y0+h*.44,z0+ln*.18);               /* ضهر الكنبة */
 t.hasDoor=true;t.door=new THREE.Vector3(-w/2,0,zm)}
function carveDoor(scene,B){scene.updateMatrixWorld(true);const meshes=[];scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
 for(const m of meshes){const g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);m.updateMatrix();
  const pa=g.attributes.position,ua=g.attributes.uv,na=g.attributes.normal,ix=g.index,n=ix?ix.count:pa.count,vt=i=>{const j=ix?ix.getX(i):i;return[pa.getX(j),pa.getY(j),pa.getZ(j),ua?ua.getX(j):0,ua?ua.getY(j):0,na?na.getX(j):0,na?na.getY(j):1,na?na.getZ(j):0]};
  const door=[],body=[];for(let i=0;i<n;i+=3){const tr=[vt(i),vt(i+1),vt(i+2)];let mnx=1e9,mxz=-1e9,mnz=1e9,mny=1e9,mxy=-1e9;for(const v of tr){mnx=Math.min(mnx,v[0]);mnz=Math.min(mnz,v[2]);mxz=Math.max(mxz,v[2]);mny=Math.min(mny,v[1]);mxy=Math.max(mxy,v[1])}
   if(mnx>=B.xc||mxz<B.z0||mnz>B.z1||mxy<B.y0||mny>B.y1)body.push(tr);else splitTri(tr,B,door,body)}
  if(!door.length){m.geometry=g;continue}
  m.geometry=polysGeo(body);const dm=new THREE.Mesh(polysGeo(door),m.material);dm.name='SLIDEDOOR';dm.frustumCulled=false;dm.castShadow=true;m.parent.add(dm);
  }}
function buildCab(out,zc,fl){const L=c=>new THREE.MeshLambertMaterial({color:c}),grp=new THREE.Group(),
 box=(w,h,d,c,x,y,z,rx)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.userData.nd=1;m.position.set(x,y,z);if(rx)m.rotation.x=rx;grp.add(m);return m};
 const zA=zc-2.0,zB=zc+1.45;
 box(1.58,.04,3.92,0x33353a,0,fl-.02,zc-.1);            /* أرضية لاستيك */
 box(1.56,.03,zB-zA-0.18,0xc6c9cf,0,1.88,(zA+zB)/2);        /* سقف داخلي جوه الشكل */
 box(.04,1.3,zB-zA,0x6b7078,.9,fl+.7,(zA+zB)/2);      /* بطانة الجنب الشمال */
 box(1.7,1.3,.04,0x6b7078,0,fl+.7,zA);                /* بطانة الضهر */
 const li=new THREE.PointLight(0xfff2dc,.9,8);li.position.set(0,fl+1.62,zc);grp.add(li);
 const slots=[];
 const seat=(x,z,fwd)=>{const c=0x3b3e45,b=0x2a2c32;
  box(.5,.13,.5,c,x,fl+.36,z);box(.5,.05,.5,0x24262b,x,fl+.285,z);              /* مرتبة + قاعدة */
  box(.06,.11,.46,b,x-.22,fl+.44,z);box(.06,.11,.46,b,x+.22,fl+.44,z);         /* جنبات الكرسي */
  box(.5,.62,.1,b,x,fl+.76,z-.27,-.12);                                        /* ضهر مايل */
  box(.46,.54,.03,c,x,fl+.76,z-.215,-.12);                                     /* حشوة الضهر */
  box(.26,.16,.09,c,x,fl+1.15,z-.3,-.12);                                      /* مسند راس */
  box(.04,.3,.04,0x4a4d54,x-.18,fl+.14,z);box(.04,.3,.04,0x4a4d54,x+.18,fl+.14,z)};
 [.6,-.5,1.7,-1.6].forEach(rz=>{const z=zc+rz;for(const sx of[-.55,0,.55]){const x=.05+sx;if(z<zB-.1){seat(x,z);slots.push({x,z:z+.02})}}});
 out.add(grp);return slots}
/* بنشيل ترس العجلة اللي متحرقة في الموديل نفسه (التكستشر بتاعه فيها طوب) وبنركّب مكانها عجل حقيقي */
function stripWheels(sc,wp){sc.updateMatrixWorld(true);const L=wp.la==='x'?0:2,W=wp.la==='x'?2:0,cy=wp.y0+wp.R,wd=.05,v=new THREE.Vector3();
 sc.traverse(o=>{if(!o.isMesh||o.name==='SLIDEDOOR')return;const g=o.geometry,ix=g.index,n=ix?ix.count:g.attributes.position.count,at=j=>ix?ix.getX(j):j,pa=g.attributes.position,ua=g.attributes.uv,na=g.attributes.normal,P=[],U=[],N=[];
  for(let i=0;i<n;i+=3){let cx=0,cyy=0,cz=0;const ws=[];for(let k=0;k<3;k++){const q=at(i+k);v.set(pa.getX(q),pa.getY(q),pa.getZ(q)).applyMatrix4(o.matrixWorld);ws.push(v.toArray())}
   const c=[0,1,2].map(a=>(ws[0][a]+ws[1][a]+ws[2][a])/3);let kill=false;
   for(const ax of[wp.fa,wp.ra]){if(Math.hypot(c[L]-ax,c[1]-cy)<wp.R*1.12&&Math.abs(c[W]-wp.cw)>wp.hw*0.3){kill=true;break}}
   if(kill)continue;for(let k=0;k<3;k++){const q=at(i+k);P.push(pa.getX(q),pa.getY(q),pa.getZ(q));if(ua)U.push(ua.getX(q),ua.getY(q));if(na)N.push(na.getX(q),na.getY(q),na.getZ(q))}}
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(U.length)ng.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(N.length)ng.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.geometry=ng})}
function buildTplM3(k){const d=V3[k],g=GM['models3/vehicles/'+d.f];if(!g)return;const sc=g.scene;if(k==='micro')carveDoor(sc,DOORB);if(WHL[d.f])stripWheels(sc,WHL[d.f]);
 sc.traverse(o=>{if(o.isMesh){o.material=toLam(o.material,d.gl);o.castShadow=true;o.frustumCulled=false}});
 const out=new THREE.Group(),mid=new THREE.Group();mid.add(sc);mid.rotation.y=d.y+PI;out.add(mid);out.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(out),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),kk=d.len/Math.max(s.x,s.z);
 mid.scale.setScalar(kk);mid.position.set(-c.x*kk,-b.min.y*kk+.07,-c.z*kk);mid.updateMatrix();const wq=WHL[d.f];if(wq)ovWheels(out,mid,wq);
 const dpos=k==='micro'?new THREE.Vector3(-.21,0,(DOORB.z0+DOORB.z1)/2).applyMatrix4(mid.matrix):new THREE.Vector3(-s.x*kk/2,0,0);
 let fl=.35,slots=null;if(k==='micro'){fl=new THREE.Vector3(0,DOORB.y0,0).applyMatrix4(mid.matrix).y+.05;slots=buildCab(out,dpos.z,fl)}
 TPL[k]={floorY:fl,slots,g:out,l:Math.max(s.x,s.z)*kk,w:Math.min(s.x,s.z)*kk,hh:s.y*kk,d,door:dpos,hasDoor:k==='micro',ws:1,wr:d.len>8?.5:.36,cp:d.cp,slide:(DOORB.z1-DOORB.z0)*kk*1.02,key:k}}
function buildTplN2(k,path,lenOv,dOv){const v=VEHN['n_'+k]||{fs:1};const src=GM[path||('models2/n_'+k)];if(!src)return;
 const o=dOv?src.scene.clone(true):src.scene;
 wrapWheels(o);o.traverse(m=>{if(m.isMesh){m.material=Array.isArray(m.material)?m.material.map(x=>toLam(x)):toLam(m.material);m.castShadow=true;m.frustumCulled=false}});tireTint(o);
 const root=new THREE.Group(),pv=new THREE.Group();pv.add(o);root.add(pv);const bb=new THREE.Box3().setFromObject(o),ct=bb.getCenter(new THREE.Vector3());o.position.set(-ct.x,-bb.min.y,-ct.z);const fs=(v.fs==null?1:v.fs);pv.rotation.y=fs>0?0:PI;
 const len=lenOv||N2L[k]||v.len||5,kk=len/(bb.max.z-bb.min.z);root.scale.setScalar(kk);const w=(bb.max.x-bb.min.x)*kk,hh=(bb.max.y-bb.min.y)*kk;
 root.position.y=.06;const out=new THREE.Group();out.add(root);TPL[k]={g:out,l:len,w,hh,door:new THREE.Vector3(-w/2,0,0),hasDoor:false,ws:fs>0?1:-1,wr:len>7?.5:.36,cp:dOv&&dOv.cp?dOv.cp:(/tuk/.test(k)?'tuk':'car'),key:k,d:dOv||{nm:N2NAME[k]||k,cap:/bus/.test(k)?24:/tuk/.test(k)?2:4,price:600}}}
let TIRE=null;
function tireTint(sc){if(!TIRE)TIRE=new THREE.MeshLambertMaterial({color:0x17181b});sc.traverse(p=>{if(!(p.userData&&p.userData.pv))return;const ms=[];p.traverse(m=>{if(m.isMesh)ms.push(m)});if(!ms.length)return;const sz=m=>{m.geometry.computeBoundingBox();const s=m.geometry.boundingBox.getSize(new THREE.Vector3());return Math.max(s.x,s.y,s.z)*m.getWorldScale(new THREE.Vector3()).x};ms.sort((a,b)=>sz(b)-sz(a));const m=ms[0];if(!m.material.map)m.material=TIRE})}
function wrapWheels(sc){sc.updateMatrixWorld(true);const G={},all=[];sc.traverse(o=>{if(o!==sc&&o.name&&/wheel_/i.test(o.name))all.push(o)});
 const top=all.filter(o=>{for(let p=o.parent;p&&p!==sc;p=p.parent)if(all.includes(p))return false;return true});
 top.forEach(o=>{const b=o.name.replace(/_\d+$/,'');(G[b]=G[b]||[]).push(o)});
 for(const b in G){const bb=new THREE.Box3();G[b].forEach(o=>bb.expandByObject(o));if(bb.isEmpty())continue;const pv=new THREE.Group();pv.name=b;pv.userData.pv=1;pv.position.copy(bb.getCenter(new THREE.Vector3()));sc.add(pv);pv.updateMatrixWorld(true);G[b].forEach(o=>pv.attach(o))}}
function inst1(k){const t=TPL[k],g=t.g.clone(true),wl=[];let door=null;g.traverse(o=>{if(o.name==='SLIDEDOOR')door=o;if(o.userData&&(o.userData.pv||o.userData.ov)){o.rotation.order='YXZ';wl.push({n:o,f:/wheel_f/i.test(o.name),s:o.userData&&o.userData.ov?1:t.ws})}});return{g,t,wl,door,l:t.l,w:t.w,k,rl:0}}
function wheelStep(o,sp,steer,dt){o.rl+=sp*dt/o.t.wr;for(const w of o.wl){w.n.rotation.x=o.rl*w.s;if(w.f)w.n.rotation.y=steer*.45}}
/* ===== الشخصيات: نفس نظام لعبتك التانية (chars_ue.js) ===== */
const UEW=[{f:'w_norm',file:'w_norm',h:1.78,g:'m',ue:1},{f:'w_tall',file:'w_tall',h:1.88,g:'m',ue:1},{f:'w_fat',file:'w_fat',h:1.74,g:'m',ue:1},{f:'w_afr',file:'w_afr',h:1.8,g:'m',ue:1},{f:'w_asian',file:'w_asian',h:1.7,g:'m',ue:1}];
const PALN=[[1,1,1],[1.12,.8,.82],[.82,.9,1.12],[.88,1.1,.9],[1.1,1,.72],[1,.82,1.1],[.95,.95,.95]];
const UEO=[];
const NMC=[];
async function setupChars(){try{const jr=await fetch('models3/characters/anims_ue.json').then(r=>r.json());for(const f of UEW){if(f.f==='w_asian')continue;const g=GM['models3/characters/'+f.file];if(g){UE.setup(f,g,jr);NMC.push(f)}}}catch(e){FAILS.push('ue:'+e.message)}
 try{const RG={};for(const f of UEO){const g=GM['models2/'+f.file];if(!g)continue;const J=RG[f.rig]||(RG[f.rig]=await fetch('models3/characters/anims_o_'+f.rig+'.json').then(r=>r.json()));UE.setup(f,g,J);NMC.push(f)}}catch(e){FAILS.push('ueo:'+e.message)}}
/* الركاب: صور حقيقية من 4 زوايا بتلف مع الكاميرا (منقولة من «على جنب يا اسطى») */
const PPL=[['abaya',1.62,1],['lavender',1.62,1],['hijabgray',1.6,1],['blackshirt',1.76],['orange',1.74],['tracksuit',1.78],['me_track',1.76],['suit',1.76],['hijab_blue',1.6,1],['hijab_pink',1.6,1],['hijab_teal',1.6,1],['kid_gray',1.2],['old_gray',1.68]].map(a=>({s:a[0],h:a[1],dress:a[2],t:null}));
const HIPS={abaya:.13,hijab_teal:.13,lavender:.21,hijabgray:.34,hijab_pink:.36,hijab_blue:.37},BBV=['front','back','L','R'],PBAG=[];let BBG=null,_bv=null;
async function loadPeople(){const ldr=new THREE.TextureLoader(),lt=u=>new Promise(res=>ldr.load(u,t=>{t.anisotropy=4;if(R.outputEncoding===THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;res(t)},undefined,()=>res(null)));
 await Promise.all(PPL.map(async d=>{const ts=await Promise.all(BBV.map(v=>lt('textures/people/'+d.s+'_'+v+'.webp')));if(ts.every(Boolean)){d.t={};BBV.forEach((v,k)=>d.t[v]=ts[k])}}));
 _bv=new THREE.Vector3();BBG=bbGeo()}
/* 0 = الجسم، 1 = رِجل، 2 = الرِجل التانية */
function bbGeo(){const P=[],U=[],N=[],T=[],I=[];let n=0;for(const[part,z]of[[2,-.012],[1,-.006],[0,0]]){const g=new THREE.PlaneGeometry(1,1,4,12),a=g.attributes.position,ix=g.index;
  for(let k=0;k<a.count;k++){P.push(a.getX(k),a.getY(k)+.5,z);U.push(a.getX(k)+.5,a.getY(k)+.5);N.push(0,1,0);T.push(part)}for(let k=0;k<ix.count;k++)I.push(ix.getX(k)+n);n+=a.count}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('part',new THREE.Float32BufferAttribute(T,1));g.setIndex(I);return g}
function bbWalk(m){m.userData.u={uPh:{value:0},uAm:{value:0},uSd:{value:0},uAs:{value:.3},uHip:{value:.44},uDir:{value:1}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,m.userData.u);
  sh.vertexShader='uniform float uPh;uniform float uAm;uniform float uSd;uniform float uAs;uniform float uHip;uniform float uDir;\nattribute float part;varying float vPart;varying float vSide;\n'+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
  vPart=part;vSide=uSd;float s=sin(uPh),yy;
  if(part<.5){yy=uHip+position.y*(1.-uHip);
    float arm=smoothstep(uHip-.04,uHip+.06,yy)*(1.-smoothstep(.56,.74,yy));
    transformed.x-=uSd*uDir*uAm*s*.008*arm/uAs;transformed.y=yy;}
  else{float d=part<1.5?1.:-1.;yy=position.y*(uHip+.015);
    float a=uSd*uDir*d*uAm*s*.5,knee=uHip*.52,bend=uSd*uDir*uAm*max(0.,d*cos(uPh))*.75;
    vec2 q=vec2(position.x*uAs,yy);
    if(yy<knee){float w=smoothstep(knee,knee-.05,yy),b=-bend*w;vec2 k=q-vec2(0.,knee);q=vec2(k.x*cos(b)-k.y*sin(b),k.x*sin(b)+k.y*cos(b))+vec2(0.,knee);}
    vec2 h=q-vec2(0.,uHip);q=vec2(h.x*cos(a)-h.y*sin(a),h.x*sin(a)+h.y*cos(a))+vec2(0.,uHip);
    float lift=(1.-uSd)*uAm*max(0.,d*s)*uHip*.2;q.y+=lift*(1.-smoothstep(0.,uHip,yy));
    transformed.x=q.x/uAs;transformed.y=q.y;}
  vUv.y=yy;`);
  sh.fragmentShader='varying float vPart;varying float vSide;\n'+sh.fragmentShader.replace('#include <map_fragment>',`if(vSide<.5&&((vPart>1.5&&vUv.x<.5)||(vPart>.5&&vPart<1.5&&vUv.x>=.5)))discard;
  #include <map_fragment>
  if(vSide>.5&&vPart>1.5)diffuseColor.rgb*=.68;`)};
 m.customProgramCacheKey=()=>'bbw2'}
function bbSit(t){if(t.userData&&t.userData.sit)return t.userData.sit;const im=t.image,w=im.width,h=Math.round(im.height*.6),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h,0,0,w,h);const st=new THREE.CanvasTexture(c);st.encoding=t.encoding;st.anisotropy=t.anisotropy;t.userData={sit:st};return st}
/* رِجلين قاعدين (فخد لقدام وساق نازلة) بلون لبس الشخصية */
function sitLegs(d){const img=d.t.front.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
 let col=[60,60,70];for(const fx of[.43,.57,.4,.6,.5]){const q=x.getImageData(img.width*fx|0,img.height*(d.h>1.3&&!d.dress?.68:.72)|0,1,1).data;if(q[3]>200){col=[q[0],q[1],q[2]];break}}
 const M=v=>new THREE.MeshLambertMaterial({color:new THREE.Color(v).convertSRGBToLinear()}),cloth=M('rgb('+col.join(',')+')'),shoe=M(0x2a221e),g=new THREE.Group(),H=d.h;
 const box=(w,h,l,m,px,py,pz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);b.position.set(px,py,pz);g.add(b)};
 for(const sx of[-.09,.09]){box(.14,.13,H*.25,cloth,sx,H*.4,H*.11);box(.11,H*.24,.12,cloth,sx,H*.29,H*.23);box(.12,.07,.22,shoe,sx,H*.17,H*.26)}
 g.visible=false;return g}
function mkPhoto(){const ok=PPL.filter(d=>d.t&&d.s!=='me_track');if(!PBAG.length){PBAG.push(...ok);for(let i=PBAG.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[PBAG[i],PBAG[j]]=[PBAG[j],PBAG[i]]}}
 const d=PBAG.pop(),H=d.h,g=new THREE.Group(),o=new THREE.Group();g.add(o);
 const m=new THREE.MeshLambertMaterial({map:d.t.front,alphaTest:.5,side:THREE.DoubleSide,emissive:new THREE.Color(.05,.05,.06)});m.color.setRGB(.8,.8,.8);bbWalk(m);
 const hip=HIPS[d.s]||.44;const mesh=new THREE.Mesh(BBG,m);mesh.frustumCulled=false;o.add(mesh);const legs=sitLegs(d);o.add(legs);let ph=0,amp=0,sit=0;
 const cw={g,d,set(p,a,wave,s){ph=p;amp=a*(d.dress?.82:1);sit=s?1:0;legs.visible=!!s},fp(){},punch(){},hit(){},die(){}};
 mesh.onBeforeRender=function(r,sc,cm){_bv.setFromMatrixPosition(cm.matrixWorld);o.worldToLocal(_bv);const lx=_bv.x,lz=_bv.z,an=Math.atan2(-lx,lz),ap=Math.abs(an),v=ap<.785?'front':ap>2.356?'back':(an>0?'R':'L'),tx=d.t[v];
  m.map=sit?bbSit(tx):tx;const asp=tx.image.width/tx.image.height,bob=amp>0?-hip*H*(1-Math.cos(Math.sin(ph)*.5*Math.min(1,amp*1.5)))*((v==='L'||v==='R')?1:0):0,U=m.userData.u;U.uPh.value=ph;U.uAm.value=sit?0:Math.min(1,amp*1.5);U.uSd.value=(v==='L'||v==='R')?1:0;U.uAs.value=asp;U.uDir.value=v==='L'?-1:1;U.uHip.value=sit?0:hip;
  this.scale.set(H*asp,sit?H*.6:H,1);this.position.set(0,(sit?H*.4:0)+bob,0);this.rotation.set(0,Math.atan2(lx,lz),g.userData.cw.fall?g.userData.cw.fall*1.5:Math.sin(ph)*.03*amp);this.position.y+=g.userData.cw.fall?.22*g.userData.cw.fall:0;this.updateMatrix();this.matrixWorld.multiplyMatrices(o.matrixWorld,this.matrix)};
 g.userData.cw=cw;g.userData.ph=0;return g}
function mkPersonOf(d,oi){if(PPL.some(q=>q.t))return mkPhoto();const cw=UE.make(d,oi);cw.g.userData.cw=cw;cw.g.userData.ph=0;return cw.g}
function mkPerson(){return mkPersonOf(NMC[(Math.random()*NMC.length)|0])}

/* ===== اللعبة ===== */
const K={},cars=[],STOPS=[],GARS=[];let BUS,BINST,PATH=[],rT=0,SKY0,FOG0,SH=null,SHF=0,SHDUST=null;
addEventListener('keydown',e=>K[e.key.toLowerCase()]=1);addEventListener('keyup',e=>K[e.key.toLowerCase()]=0);
[['bL','a'],['bR','d'],['bG','w'],['bB','s']].forEach(([id,k])=>{const e=$(id);e.addEventListener('pointerdown',ev=>{if(EDIT)return;auInit();K[k]=1;ev.preventDefault()});['pointerup','pointerleave','pointercancel'].forEach(ev=>e.addEventListener(ev,()=>K[k]=0))});
$('bHB').addEventListener('pointerdown',e=>{if(EDIT)return;K.hbk=1;e.preventDefault()});['pointerup','pointerleave','pointercancel'].forEach(ev=>$('bHB').addEventListener(ev,()=>K.hbk=0));
$('bD').addEventListener('pointerdown',e=>{e.preventDefault();if(EDIT)return;st.drift=!st.drift;$('bD').classList.toggle('on',st.drift);toast(st.drift?'دريفت مستمر: شغّال 🔥':'دريفت مستمر: مقفول')});
/* ===== الصوت: محرك، كلاكس، تفحيط، دريفت، ريح، عصافير، أصوات ركاب ===== */
const MAXSTEP=.05,MAXSUB=4;
const AUSAVE=(()=>{try{return JSON.parse(localStorage.getItem('mawqef.audio'))||{}}catch(e){return{}}})();
const AU={ctx:null,m:null,ready:false,muted:!!AUSAVE.muted,vol:(AUSAVE.vol==null?.85:AUSAVE.vol),eng:null,engN:null,screech:null,drift:null,wind:null,horn:null,birdNext:0,spoke:0,pedT:0,voice:{buf:[],last:-1,lastT:0}};
function auSave(){try{localStorage.setItem('mawqef.audio',JSON.stringify({muted:AU.muted,vol:AU.vol}))}catch(e){}}
function auBtn(){const b=$('bMute');if(b)b.textContent=AU.muted?'🔇':'🔊'}
function auApply(){if(AU.m)AU.m.gain.value=AU.muted?0:.9*AU.vol}
function auNoiseBuf(){const c=AU.ctx.createBuffer(1,AU.ctx.sampleRate*2,AU.ctx.sampleRate),d=c.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return c}
function auInit(){
 if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return AU.ctx}
 try{
  const A=new (window.AudioContext||window.webkitAudioContext)();AU.ctx=A;
  const comp=A.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.22;
  const m=A.createGain();m.gain.value=AU.muted?0:.9*AU.vol;m.connect(comp);comp.connect(A.destination);AU.m=m;
  const eg=A.createGain();eg.gain.value=0;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;lp.Q.value=1.3;eg.connect(lp);lp.connect(m);
  const o1=A.createOscillator(),o2=A.createOscillator(),o3=A.createOscillator();
  o1.type='sawtooth';o2.type='square';o3.type='sine';
  const g1=A.createGain(),g2=A.createGain(),g3=A.createGain();g1.gain.value=.62;g2.gain.value=.22;g3.gain.value=.5;
  o1.connect(g1);g1.connect(eg);o2.connect(g2);g2.connect(eg);o3.connect(g3);g3.connect(eg);
  const lfo=A.createOscillator(),lg=A.createGain();lfo.type='sine';lfo.frequency.value=8;lg.gain.value=0;lfo.connect(lg);lg.connect(eg.gain);
  o1.start();o2.start();o3.start();lfo.start();AU.eng={eg,lp,o1,o2,o3,lfo,lg};
  const ns=A.createBufferSource();ns.buffer=auNoiseBuf();ns.loop=true;
  const nf=A.createBiquadFilter();nf.type='bandpass';nf.frequency.value=900;nf.Q.value=.8;
  const ng=A.createGain();ng.gain.value=0;ns.connect(nf);nf.connect(ng);ng.connect(m);ns.start();AU.engN={ng,nf};
  const so=A.createOscillator();so.type='sawtooth';so.frequency.value=700;
  const sog=A.createGain();sog.gain.value=0;so.connect(sog);sog.connect(m);so.start();AU.screech={o:so,g:sog};
  const dn=A.createBufferSource();dn.buffer=auNoiseBuf();dn.loop=true;
  const df=A.createBiquadFilter();df.type='bandpass';df.frequency.value=2100;df.Q.value=5;
  const dg=A.createGain();dg.gain.value=0;dn.connect(df);df.connect(dg);dg.connect(m);dn.start();
  const dso=A.createOscillator();dso.type='sawtooth';dso.frequency.value=500;
  const dsg=A.createGain();dsg.gain.value=0;dso.connect(dsg);dsg.connect(m);dso.start();AU.drift={g:dg,f:df,sg:dsg,so:dso};
  const wn=A.createBufferSource();wn.buffer=auNoiseBuf();wn.loop=true;
  const wf=A.createBiquadFilter();wf.type='bandpass';wf.frequency.value=300;wf.Q.value=.6;
  const wg=A.createGain();wg.gain.value=0;wn.connect(wf);wf.connect(wg);wg.connect(m);wn.start();
  const wl=A.createOscillator(),wlg=A.createGain();wl.frequency.value=.07;wlg.gain.value=.008;wl.connect(wlg);wlg.connect(wg.gain);wl.start();AU.wind={g:wg,f:wf};
  AU.ready=true;auLoadVoice();return A;
 }catch(e){return null}
}
async function auLoadVoice(){
 if(!AU.ctx)return;
 const L=['audio/voice_m1','audio/voice_m2','audio/voice_m3','audio/voice_f1','audio/voice_f2','audio/voice_f3'];
 for(const u of L){
  let buf=null,src=null;
  for(const ext of ['.ogg','.m4a']){
   if(buf)break;
   try{const r=await fetch(u+ext);if(!r.ok)continue;const b=await r.arrayBuffer();const d=await AU.ctx.decodeAudioData(b);if(d){buf=d;src=u+ext}}catch(e){}
  }
  if(buf)AU.voice.buf.push({buf:buf,male:u.indexOf('_m')>0,u:src});
 }
}
function auSay(kind){
 if(!AU.ctx)return;
 const now=AU.ctx.currentTime;
 if(now-AU.voice.lastT<2.2)return;
 if(AU.voice.buf.length){
  const pool=AU.voice.buf.filter(v=>kind==='f'?!v.male:v.male);
  if(!pool.length)return;
  let v=pool[(Math.random()*pool.length)|0],t=0;
  while(AU.voice.buf.indexOf(v)===AU.voice.last&&t++<4)v=pool[(Math.random()*pool.length)|0];
  AU.voice.last=AU.voice.buf.indexOf(v);AU.voice.lastT=now;
  const s=AU.ctx.createBufferSource();s.buffer=v.buf;s.playbackRate.value=.94+Math.random()*.12;
  const g=AU.ctx.createGain();g.gain.value=.5+Math.random()*.28;s.connect(g);
  if(AU.ctx.createStereoPanner){const p=AU.ctx.createStereoPanner();p.pan.value=(Math.random()*2-1)*.7;g.connect(p);p.connect(AU.m)}else g.connect(AU.m);
  s.start();return;
 }
 if(window.speechSynthesis&&!AU.spoke){AU.spoke=1;try{const u=new SpeechSynthesisUtterance(kind==='f'?'نزلني هنا يا أسطى':'خلي على جنب يا أسطى');u.lang='ar-EG';speechSynthesis.speak(u)}catch(e){}}
}
function auHorn(on){
 if(!AU.ctx)return;
 const A=AU.ctx;
 if(on){if(AU.horn)return;
  const g=A.createGain();g.gain.value=0;g.connect(AU.m);
  const o1=A.createOscillator(),o2=A.createOscillator();o1.type=o2.type='square';
  o1.frequency.value=380;o2.frequency.value=480;o1.connect(g);o2.connect(g);o1.start();o2.start();
  g.gain.setTargetAtTime(.12,A.currentTime,.01);AU.horn={o1:o1,o2:o2,g:g};
 }else if(AU.horn){const h=AU.horn;AU.horn=null;h.g.gain.setTargetAtTime(0,A.currentTime,.02);setTimeout(()=>{try{h.o1.stop();h.o2.stop()}catch(e){}},140)}
}
function auChirp(){
 const A=AU.ctx,t=A.currentTime,n=2+((Math.random()*3)|0);
 for(let i=0;i<n;i++){
  const o=A.createOscillator(),g=A.createGain();o.type='sine';
  const f0=1900+Math.random()*1600,st0=t+i*.09;
  o.frequency.setValueAtTime(f0,st0);o.frequency.linearRampToValueAtTime(f0*(1.25+Math.random()*.5),st0+.035);
  g.gain.setValueAtTime(0,st0);g.gain.linearRampToValueAtTime(.04+Math.random()*.05,st0+.01);g.gain.linearRampToValueAtTime(0,st0+.08);
  o.connect(g);g.connect(AU.m);o.start(st0);o.stop(st0+.1);
 }
}
function auUpdate(rdt){
 if(!AU.ctx||!AU.ready)return;
 const A=AU.ctx,now=A.currentTime;
 const spd=Math.abs(st.v),kmh=spd*3.6;
 const thr=(K.w||K.arrowup)?1:0,brk=(K.s||K.arrowdown)?1:0,hb=!!(K.hbk||K[' ']);
 const on=(st.mode==='drive'||st.mode==='board'||st.mode==='garin'||st.mode==='gwait'||st.mode==='gar'||st.mode==='garout');
 const tuk=/tuk/.test(st.veh),bus=(st.veh==='isuzu'||st.veh==='maz');
 const gear=Math.min(5,1+Math.floor(kmh/26));
 const rpm=900+Math.max(0,Math.min(1,(kmh-(gear-1)*26)/26))*3800+(thr?250:0);
 const f=(34+rpm*.019)*(tuk?1.45:(bus?.78:1));
 if(AU.eng){
  const e=AU.eng;
  e.o1.frequency.setTargetAtTime(f,now,.05);e.o2.frequency.setTargetAtTime(f*2.003,now,.05);e.o3.frequency.setTargetAtTime(f*.5,now,.05);
  e.lp.frequency.setTargetAtTime(520+rpm*.34+thr*800,now,.08);
  e.lfo.frequency.setTargetAtTime(Math.max(4,f*.5),now,.1);
  e.lg.gain.setTargetAtTime(.12*Math.max(0,1-(rpm-1000)/3500),now,.1);
  e.eg.gain.setTargetAtTime(on?((tuk?.20:bus?.24:.17)*(.5+thr*.95)):0,now,.08);
 }
 if(AU.engN){AU.engN.ng.gain.setTargetAtTime(on?((.004+thr*.016)*(.3+Math.min(1,spd/25))):0,now,.1);AU.engN.nf.frequency.setTargetAtTime(700+rpm*.25,now,.1)}
 const slip=Math.abs(st.sl||0);
 const scOn=on&&((slip>2.2&&spd>4)||(brk&&spd>9));
 if(AU.screech){
  AU.screech.g.gain.setTargetAtTime(scOn?Math.min(.16,(brk&&slip<=2.2)?(.05+spd*.0012):(.11+slip*.16)):0,now,.05);
  AU.screech.o.frequency.setTargetAtTime(scOn?((brk&&slip<=2.2)?(520+Math.random()*110):(640+Math.random()*160)):700,now,.05);
 }
 const dr=on&&((hb&&spd>5)||(st.drift&&spd>8&&Math.abs(st.steer)>.25));
 if(AU.drift){
  AU.drift.g.gain.setTargetAtTime(dr?Math.min(.17,.06+spd*.002):0,now,dr?.05:.3);
  AU.drift.f.frequency.setTargetAtTime(dr?(1700+Math.random()*900):2100,now,.12);
  AU.drift.sg.gain.setTargetAtTime(dr?.055:0,now,dr?.05:.3);
  AU.drift.so.frequency.setTargetAtTime(430+spd*7,now,.1);
 }
 if(AU.wind){AU.wind.g.gain.setTargetAtTime((.01+.028*Math.min(1,spd/40))*(on?.85:0),now,.2);AU.wind.f.frequency.setTargetAtTime(300+spd*6,now,.2)}
 if(now>AU.birdNext){AU.birdNext=now+7+Math.random()*17;if(on)auChirp()}
 AU.pedT-=rdt;
 if(on&&spd>5&&AU.pedT<=0){AU.pedT=.5;
  for(const w of WK){const dx=w.g.position.x-st.x,dz=w.g.position.z-st.z;if(dx*dx+dz*dz<196){if(now-AU.voice.lastT>8)auSay('m');break}}
 }
}
function horn(){auHorn(true);setTimeout(()=>auHorn(false),320)}
$('bH').addEventListener('pointerdown',e=>{e.preventDefault();if(EDIT)return;auInit();auHorn(true)});['pointerup','pointerleave','pointercancel'].forEach(ev=>$('bH').addEventListener(ev,()=>auHorn(false)));
{const MB=$('bMute');if(MB)MB.addEventListener('pointerdown',e=>{e.preventDefault();auInit();AU.muted=!AU.muted;auApply();auSave();auBtn();toast(AU.muted?'الصوت مقفول 🔇':'الصوت شغّال 🔊')});auBtn();}
const toast=t=>{const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.opacity=0,2400)};
function newRoute(){const s=STOPS[st.t];PATH=route(st.x,st.z,s.x,s.z)}
const GD=10.5,GW=6.75,GX=6000,GZ=6000,wrapA=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
function makeDentable(root){root.traverse(m=>{if(!m.isMesh||m.userData.nd)return;for(let a=m;a&&a!==root;a=a.parent)if(a.userData&&(a.userData.pv||a.userData.ov))return;m.geometry=m.geometry.clone();m.userData.dent=1})}
function setVeh(k,prev){const keep=(BINST&&st.veh===k)?st.seated.filter(p=>p.parent===BUS):[];if(!prev){dropSeated();st.pax=0;st.dmg=0}if(!TPL[k])k='micro';st.veh=k;const t=TPL[k];st.cap=t.d.cap;st.vmax=/tuk/.test(k)?14:(k==='isuzu'||k==='maz')?19:25;while(BUS.children.length)BUS.remove(BUS.children[0]);BINST=inst1(k);makeDentable(BINST.g);BUS.add(BINST.g);keep.forEach(p=>BUS.add(p));st.door=0;if(!prev){SAVE.cur=k;save()}}
function doorSet(o){st.door=o;if(!BINST||!BINST.door)return;const T=BINST.t,sx=T.door.x<0?-1:1;BUS.updateMatrixWorld(true);
 BINST.g.traverse(d=>{if(d.name!=='SLIDEDOOR')return;const u=d.userData;if(u.home){const k=Math.min(1,o*4);if(u.hinge)d.rotation.y=o*1.1;else d.position.set(u.home[0]-.1*k,u.home[1],u.home[2]-u.slideLen*o);return}const par=d.parent,a=par.worldToLocal(BUS.localToWorld(new THREE.Vector3())),b=par.worldToLocal(BUS.localToWorld(new THREE.Vector3(sx*.12*Math.min(1,o*4),0,-T.slide*o)));d.position.copy(b.sub(a))})}
const dW=(x,y,z)=>{BUS.updateMatrixWorld(true);return BUS.localToWorld(new THREE.Vector3(x,y,z))};
/* ===== الجراجات في الشارع (نفس فكرة لعبتك التانية) ===== */
function fits(x,z,fx,fz){const px=-fz,pz=fx;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const X=x+fx*a*(GD/2+.8)+px*b*(GW/2+.8),Z=z+fz*a*(GD/2+.8)+pz*b*(GW/2+.8);if(inBld(X,Z,.6)||onRoad(X,Z,.6))return false}
 for(const d of[2.5,5.5,8.5])for(const b of[-2.4,0,2.4]){const X=x+fx*(GD/2+d)+px*b,Z=z+fz*(GD/2+d)+pz*b;if(inBld(X,Z,1.2))return false}return true}
function garSpots(){const cand=[];D.e.forEach(e=>{if(e[2]<8)return;const q=e[3];for(let k=0;k+3<q.length;k+=2){const dx=q[k+2]-q[k],dz=q[k+3]-q[k+1],l=Math.hypot(dx,dz);if(l<24)continue;const tx=dx/l,tz=dz/l;
 for(const sd of[-1,1]){const off=e[2]/2+3.4+GD/2,x=q[k]+dx*.5-tz*off*sd,z=q[k+1]+dz*.5+tx*off*sd,fx=tz*sd,fz=-tx*sd;if(fits(x,z,fx,fz))cand.push({x,z,fx,fz,w:e[2]})}}});
 const out=[];for(let i=0;i<3&&i<STOPS.length;i++){const s=STOPS[i];let best=null,bd=1e9;cand.forEach(c=>{const d=Math.hypot(c.x-s.px,c.z-s.pz);if(d<70||d>280||nearStop(c.x,c.z,30))return;if(out.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<130))return;const sc=Math.abs(d-150);if(sc<bd){bd=sc;best=c}});if(best)out.push(best)}return out}
function stripeTex(){const c=document.createElement('canvas');c.width=64;c.height=256;const q=c.getContext('2d');q.fillStyle='#8a8d94';q.fillRect(0,0,64,256);for(let y=0;y<256;y+=16){q.fillStyle=y%32?'#a7abb3':'#767a82';q.fillRect(0,y,64,12);q.fillStyle='#55585e';q.fillRect(0,y+12,64,4)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function signTex(txt){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle='#1d4f9b';q.fillRect(0,0,512,128);q.strokeStyle='#fff';q.lineWidth=6;q.strokeRect(6,6,500,116);q.fillStyle='#fff';q.font='bold 62px Tahoma';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,256,68);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
let BRICKT=null;
function brickBox(w,h,d,mat){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/1.6,uv.getY(i)*dims[f][1]/1.6)}const m=new THREE.Mesh(g,mat);m.castShadow=true;return m}
function garageShell(G){if(!BRICKT)BRICKT=tex('textures/walls/brick_wall.jpg');const t=.32,H=4.3,mat=new THREE.MeshLambertMaterial({map:BRICKT,color:0xe0a890}),roof=new THREE.MeshLambertMaterial({color:0x4a4d54}),X=GD/2,Z=GW/2;
 const add=(w,h,d,x,y,z,m)=>{const b=brickBox(w,h,d,m||mat);b.position.set(x,y,z);G.add(b)};
 add(t,H,GW+2*t,-(X+t/2),H/2,0);add(GD+2*t,H,t,0,H/2,Z+t/2);add(GD+2*t,H,t,0,H/2,-(Z+t/2));
 const sw=Z+t-2.0;add(t,H,sw,X+t/2,H/2,-(2.0+sw/2));add(t,H,sw,X+t/2,H/2,2.0+sw/2);add(t,H-3.5,4.0,X+t/2,3.5+(H-3.5)/2,0);
 const r=new THREE.Mesh(new THREE.BoxGeometry(GD+2*t+.3,.28,GW+2*t+.3),roof);r.position.set(0,H+.14,0);r.castShadow=true;G.add(r)}
function buildGarage(sp,i){const G=new THREE.Group();G.position.set(sp.x,0,sp.z);G.rotation.y=Math.atan2(-sp.fz,sp.fx);const gl=GM['models3/world/garage_interior'];
 if(gl){const m=gl.scene.clone(true),rm=[];m.traverse(o=>{if(o.isLight)rm.push(o)});rm.forEach(o=>o.parent.remove(o));G.add(m)}garageShell(G);
 const door=new THREE.Mesh(new THREE.BoxGeometry(.14,3.5,4.0),new THREE.MeshLambertMaterial({map:stripeTex()}));door.position.set(GD/2-.2,1.75,0);G.add(door);
 const nm=['جراج الأسطى','جراج النصر','جراج السلام'][i%3],sgn=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshBasicMaterial({map:signTex(nm)}));sgn.position.set(GD/2+.45,5.05,0);sgn.rotation.y=PI/2;G.add(sgn);
 for(const z of[-1.9,1.9]){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,1,.12),new THREE.MeshLambertMaterial({color:0x444444}));p.position.set(GD/2+.1,4.4,z);G.add(p)}
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,5.5,16,1,true),new THREE.MeshBasicMaterial({color:0xff9a1a,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false,fog:false}));beam.position.set(GD/2+4,2.75,0);G.add(beam);S.add(G);
 return{G,door,sp,i,px:sp.x+sp.fx*(GD/2+4),pz:sp.z+sp.fz*(GD/2+4),name:nm,open:0}}
const gSet=(g,o)=>{g.open=o;g.door.scale.y=Math.max(.04,1-o*.96);g.door.position.y=3.5-1.75*g.door.scale.y};
const gdIn=()=>Math.max(-.4,GD/2-(BINST?BINST.l:5.3)/2-1.2);
/* ===== جراج العرض: موديل الجراج الحقيقي من لعبتك + إضاءة وخلفية ومؤثرات ===== */
function radTex(a,b,s){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),gr=q.createRadialGradient(128,128,4,128,128,128);gr.addColorStop(0,a);gr.addColorStop(1,b);q.fillStyle=gr;q.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function buildShow(){const gi=GM['models3/world/garage_interior'];if(!gi)return;gi.scene.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>toLam(m)):toLam(o.material)});
 SH=new THREE.Group();SH.position.set(GX,0,GZ);SH.add(gi.scene);S.add(SH);SH.updateMatrixWorld(true);
 const hit=new THREE.Raycaster(new THREE.Vector3(GX,2.5,GZ),new THREE.Vector3(0,-1,0)).intersectObject(SH,true)[0];SHF=hit?hit.point.y:0;
 // خلفية: سما ليل بمدينة مضيّة
 const bc=document.createElement('canvas');bc.width=1024;bc.height=512;const q=bc.getContext('2d'),gr=q.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#16244a');gr.addColorStop(.5,'#33508f');gr.addColorStop(.78,'#e08a5a');gr.addColorStop(1,'#1a1420');q.fillStyle=gr;q.fillRect(0,0,1024,512);
 for(let x=0;x<1024;x+=16+Math.random()*26){const w=14+Math.random()*34,h=40+Math.random()*160;q.fillStyle='#07080d';q.fillRect(x,340-h,w,h+180);for(let k=0;k<h/14;k++)for(let j=0;j<w/9;j++)if(Math.random()<.3){q.fillStyle=Math.random()<.5?'#ffd27a':'#8fd0ff';q.fillRect(x+3+j*9,340-h+4+k*14,4,6)}}
 const bt=new THREE.CanvasTexture(bc);bt.encoding=THREE.sRGBEncoding;const sky=new THREE.Mesh(new THREE.SphereGeometry(70,32,16),new THREE.MeshBasicMaterial({map:bt,side:THREE.BackSide,fog:false}));sky.position.set(0,SHF+14,0);SH.add(sky);
 const gnd=new THREE.Mesh(new THREE.CircleGeometry(60,48),new THREE.MeshBasicMaterial({map:radTex('#4a4458','#17141f'),fog:false}));gnd.rotation.x=-PI/2;gnd.position.set(0,SHF-.04,0);SH.add(gnd);
 // إضاءة
 const pl=new THREE.PointLight(0xffe2b8,1.0,40);pl.position.set(0,SHF+4.6,0);SH.add(pl);
 const sp=new THREE.SpotLight(0xfff4e0,1.5,26,.55,.6,1);sp.position.set(0,SHF+7,.6);sp.target.position.set(0,SHF,0);SH.add(sp,sp.target);
 const rim=new THREE.PointLight(0x4a8cff,1.1,20);rim.position.set(-4.5,SHF+2.2,-3);SH.add(rim);const rim2=new THREE.PointLight(0xff7a1a,.9,20);rim2.position.set(4.5,SHF+2,-2);SH.add(rim2);
 // منصة دوّارة + نيون
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.4,.08,40),new THREE.MeshLambertMaterial({color:0x1a1c20}));disc.position.set(0,SHF+.04,0);SH.add(disc);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3.3,.05,8,48),new THREE.MeshBasicMaterial({color:0xffb020}));ring.rotation.x=PI/2;ring.position.set(0,SHF+.12,0);SH.add(ring);
 const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.6,.03,8,48),new THREE.MeshBasicMaterial({color:0x2b8cff}));ring2.rotation.x=PI/2;ring2.position.set(0,SHF+.13,0);SH.add(ring2);
 for(const[x,z,c]of[[-5.6,-4.4,0x2b8cff],[5.6,-4.4,0xff7a1a],[-5.6,2.6,0xff7a1a],[5.6,2.6,0x2b8cff]]){const b=new THREE.Mesh(new THREE.BoxGeometry(.07,3.4,.07),new THREE.MeshBasicMaterial({color:c}));b.position.set(x,SHF+1.8,z);SH.add(b)}
 for(const dx of[-1.6,1.6]){const cone=new THREE.Mesh(new THREE.ConeGeometry(2.3,6.2,24,1,true),new THREE.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));cone.position.set(dx,SHF+3.9,.3);SH.add(cone)}
 const N=160,P=new Float32Array(N*3);for(let i=0;i<N;i++){P[i*3]=rnd(-6,6);P[i*3+1]=SHF+rnd(.2,5);P[i*3+2]=rnd(-5,5)}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(P,3));
 SHDUST=new THREE.Points(dg,new THREE.PointsMaterial({color:0xffe9c0,size:.05,transparent:true,opacity:.6,depthWrite:false,fog:false}));SH.add(SHDUST);SH.visible=false}
function envShow(on){if(on){S.background=new THREE.Color(0x1b2547);S.fog=new THREE.Fog(0x1b2547,50,140);HEMI.intensity=.95;sun.intensity=.35;R.toneMappingExposure=1.0;$('vig').style.display='block'}else{S.background=SKY0;S.fog=FOG0;HEMI.intensity=.7;sun.intensity=1.55;R.toneMappingExposure=.95;$('vig').style.display='none'}if(SH)SH.visible=on}
/* ===== واجهة الجراج (اختيار/شراء) ===== */
let GLIST=[],gi=0;
function gRefresh(){const k=GLIST[gi],t=TPL[k];setVeh(k,true);const own=!!SAVE.owned[k];$('gname').textContent=t.d.nm;$('gcap').textContent='السعة: '+t.d.cap+' راكب';$('gprice').textContent=own?(st.veh===SAVE.cur&&SAVE.cur===k?'✔ عربيتك الحالية':'✔ ملكك'):('السعر: '+t.d.price+' ج');$('gmoney').textContent='رصيدك: '+st.money+' ج';$('gbuy').style.display=own?'none':'inline-block';$('gsel').style.display=own&&SAVE.cur!==k?'inline-block':'none'}
function openGarUI(){GLIST=Object.keys(TPL).sort((a,b)=>TPL[a].d.price-TPL[b].d.price);gi=Math.max(0,GLIST.indexOf(SAVE.cur));$('garage').style.display='block';gRefresh()}
$('gL').onclick=()=>{gi=(gi+GLIST.length-1)%GLIST.length;gRefresh()};$('gR').onclick=()=>{gi=(gi+1)%GLIST.length;gRefresh()};
$('gbuy').onclick=()=>{const k=GLIST[gi],t=TPL[k];if(st.money>=t.d.price){st.money-=t.d.price;SAVE.owned[k]=1;SAVE.cur=k;save();toast('اشتريت '+t.d.nm+' 🎉')}else toast('رصيدك مش كفاية');gRefresh()};
$('gsel').onclick=()=>{SAVE.cur=GLIST[gi];save();gRefresh()};
$('gok').onclick=()=>{if(!SAVE.owned[GLIST[gi]]){toast('اشتري العربية الأول');return}SAVE.cur=GLIST[gi];save();setVeh(SAVE.cur);$('garage').style.display='none';if(st.mode==='show')leaveShow();else leaveGarage()};
function enterShow(){st.mode='show';envShow(true);openGarUI()}
function leaveShow(){envShow(false);const g=GARS[0];if(!g){startDrive();return}st.ga={g,pts:null};BUS.rotation.y=0;{const di=gdIn();st.x=g.sp.x+g.sp.fx*di;st.z=g.sp.z+g.sp.fz*di}st.h=Math.atan2(-g.sp.fx,-g.sp.fz);BUS.position.set(st.x,0,st.z);gSet(g,0);st.mode='gwait';st.gt=0;st.gnext='out';$('fade').style.opacity=0}
function garPts_old(g,out){const sp=g.sp,a=[sp.x-sp.fx*.4,sp.z-sp.fz*.4],b=[sp.x+sp.fx*(GD/2+3),sp.z+sp.fz*(GD/2+3)],c=[sp.x+sp.fx*(GD/2+14),sp.z+sp.fz*(GD/2+14)];return out?[a,b,c]:[[st.x,st.z],b,a]}
function garPts(g,out){const sp=g.sp,di=gdIn(),ln=sp.w/4+3.4+GD/2,at=(f,r)=>[sp.x+sp.fx*f-sp.fz*r,sp.z+sp.fz*f+sp.fx*r],a=[sp.x+sp.fx*di,sp.z+sp.fz*di],b=[sp.x+sp.fx*(GD/2+3),sp.z+sp.fz*(GD/2+3)],c=[sp.x+sp.fx*(GD/2+14),sp.z+sp.fz*(GD/2+14)];return out?[a,b,at(ln,3),at(ln,11)]:[[st.x,st.z],b,a]}
function startGarage(g){hudShow(false);if(st.dmg>0){st.dmg=0;st.warned=0;setVeh(st.veh,true);toast('اتصلّحت العربية 🔧')}st.mode='garin';st.ga={g,pts:garPts(g,false),i:1};st.gcool=12}
function leaveGarage(){const g=st.ga.g;st.mode='garout';st.ga.pts=garPts(g,true);st.ga.i=1;st.ga.out=1}
function garMove(dt,sp){const ga=st.ga,p=ga.pts[ga.i],dx=p[0]-st.x,dz=p[1]-st.z,d=Math.hypot(dx,dz);let th=Math.atan2(dx,dz);const last=ga.i===ga.pts.length-1;if(!ga.out&&last)th=Math.atan2(-ga.g.sp.fx,-ga.g.sp.fz);
 st.h+=wrapA(th-st.h)*Math.min(1,dt*3);const stp=Math.min(d,sp*dt);if(d>.05){st.x+=dx/d*stp;st.z+=dz/d*stp}st.v=stp/dt;if(d<.3){if(last)return true;ga.i++}return false}
function garageStep(dt){const ga=st.ga,g=ga.g,sp=g.sp;
 if(st.mode==='garin'){const near=Math.hypot(st.x-g.px,st.z-g.pz)<16;if(near)gSet(g,Math.min(1,g.open+dt));const done=garMove(dt,4.4);
  const cx=g.px+sp.fx*7-sp.fz*6,cz=g.pz+sp.fz*7+sp.fx*6;C.position.lerp(new THREE.Vector3(cx,2.3,cz),1-Math.exp(-3*dt));C.lookAt(st.x,1.2,st.z);
  if(done){st.mode='gwait';st.gnext='ui';st.gt=0;st.v=0}}
 else if(st.mode==='gwait'){st.gt+=dt;const cl=Math.max(0,g.open-dt/.9);gSet(g,st.gnext==='out'?Math.min(1,g.open+dt/.9):cl);const ci=new THREE.Vector3(sp.x+sp.fx*4.6+(-sp.fz)*2.8,1.7,sp.z+sp.fz*4.6+sp.fx*2.8);C.position.lerp(ci,1-Math.exp(-3*dt));C.lookAt(st.x,1,st.z);
  if(st.gnext==='ui'&&cl<=0&&st.gt>1){st.mode='gar';openGarUI()}if(st.gnext==='out'&&g.open>=1){st.mode='garout';st.ga.pts=garPts(g,true);st.ga.i=1;st.ga.out=1;toast('اخرج على الموقف 🚏')}}
 else if(st.mode==='gar'){const a=st.time*.35;BUS.rotation.y=st.h+Math.sin(a)*.5;const ci=new THREE.Vector3(sp.x+sp.fx*4.8+(-sp.fz)*2.6,1.75,sp.z+sp.fz*4.8+sp.fx*2.6);C.position.lerp(ci,1-Math.exp(-3*dt));C.lookAt(st.x,1,st.z);wheelStep(BINST,0,0,dt)}
 else if(st.mode==='garout'){gSet(g,Math.min(1,g.open+dt/.9));if(g.open>.8){const done=garMove(dt,4);const cx=g.px+sp.fx*8-sp.fz*7,cz=g.pz+sp.fz*8+sp.fx*7;C.position.lerp(new THREE.Vector3(cx,2.4,cz),1-Math.exp(-3*dt));C.lookAt(st.x,1.2,st.z);
   if(Math.hypot(st.x-g.px,st.z-g.pz)<4)gSet(g,Math.max(0,g.open-dt*0));if(done){st.mode='drive';st.h=Math.atan2(-sp.fz,sp.fx);st.v=3;st.gcool=14;st.cool=2;startDrive();gSet(g,0)}}else{C.position.lerp(new THREE.Vector3(sp.x+sp.fx*5+(-sp.fz)*2.8,1.7,sp.z+sp.fz*5+sp.fx*2.8),1-Math.exp(-3*dt));C.lookAt(st.x,1,st.z)}}
 BUS.position.set(st.x,Math.hypot(st.x-sp.x,st.z-sp.z)<GD/2+.3?.04:0,st.z);if(st.mode!=='gar')BUS.rotation.y=st.h;if(st.mode==='garin'||st.mode==='garout')wheelStep(BINST,st.v,0,dt);
 if(st.mode==='garout'&&g.open>.95&&Math.hypot(st.x-g.px,st.z-g.pz)<2.5)gSet(g,.999)}
function fitGarage(){const t=TPL[st.veh];if(!BUS||!t)return;BUS.scale.setScalar(st.mode==='show'||st.mode==='gar'?Math.min(1,5.4/t.l,2.5/t.hh):1)}
function showStep(dt){BUS.position.set(GX,SHF+.2,GZ);BUS.rotation.y+=dt*.5;wheelStep(BINST,2,0,dt);C.position.set(GX+3.6+Math.sin(st.time*.3)*.4,SHF+2.3,GZ+5.6);C.lookAt(GX,SHF+.8,GZ);C.fov=60;C.updateProjectionMatrix();
 if(SHDUST){const p=SHDUST.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)+dt*.12);if(p.getY(i)>SHF+5.2)p.setY(i,SHF+.2)}p.needsUpdate=true}}
/* ===== ناس ماشية على الأرصفة ===== */
const WK=[];
function polyAt(ei,s){const cm=ECUM[ei],q=D.e[ei][3];let k=0;while(k<cm.length-2&&cm[k+1]<s)k++;const u=Math.max(0,Math.min(1,(s-cm[k])/((cm[k+1]-cm[k])||1))),x1=q[k*2],z1=q[k*2+1],x2=q[k*2+2],z2=q[k*2+3],l=Math.hypot(x2-x1,z2-z1)||1;return{x:x1+(x2-x1)*u,z:z1+(z2-z1)*u,fx:(x2-x1)/l,fz:(z2-z1)/l}}
function walkPick(w){for(let t=0;t<80;t++){const i=(Math.random()*D.e.length)|0,e=D.e[i];if(e[2]<8)continue;const mx=EMID[i];if(Math.hypot(mx[0]-st.x,mx[1]-st.z)>(t<50?130:450))continue;w.e=i;w.d=Math.random()<.5?1:-1;w.sd=Math.random()<.5?-1:1;w.s=rnd(0,ECUM[i][ECUM[i].length-1]);return}w.e=0;w.s=0}
function spawnWalkers(n){for(let i=0;i<n&&NMC.length;i++){const p=mkPerson();S.add(p);const w={g:p,e:0,s:0,d:1,sd:1,sp:rnd(.9,1.35),ph:rnd(0,6),x:0,z:0};walkPick(w);WK.push(w)}}
function walkStep(w,dt){const L=ECUM[w.e][ECUM[w.e].length-1];w.s+=w.d*w.sp*dt;if(w.s<0||w.s>L){w.d=-w.d;w.s=Math.max(0,Math.min(L,w.s))}
 const P=polyAt(w.e,w.s),off=w.sd*(D.e[w.e][2]/2+1.3);w.x=P.x-P.fz*off;w.z=P.z+P.fx*off;const dd=Math.hypot(w.x-st.x,w.z-st.z);
 if(dd>110||onRoad(w.x,w.z,.3)){w.g.visible=false;if(dd>190)walkPick(w);return}
 w.g.visible=true;w.g.position.set(w.x,SWH,w.z);w.g.rotation.y=Math.atan2(P.fx*w.d,P.fz*w.d);w.ph+=w.sp*dt/1.35*PI*2;if(dd<70)w.g.userData.cw.set(w.ph,.55,0,0)}
/* ===== المحطات والكبائن والناس ===== */
const STN=[]; /* old models2 fixed figures removed: new Instinct characters only */
function staticPerson(st){const g=GM[st.file];if(!g||!g.scene)return null;
 const o=g.scene.clone(true);
 o.traverse(m=>{if(m.isMesh){m.frustumCulled=false;if(m.material){m.material=Array.isArray(m.material)?m.material.map(x=>toLam(x)):toLam(m.material)}}});
 const wrap=new THREE.Group();wrap.add(o);wrap.updateMatrixWorld(true);
 let bb=new THREE.Box3().setFromObject(o),h=bb.max.y-bb.min.y;
 if(h>0.01)o.scale.multiplyScalar(st.h/h);
 wrap.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(o);
 if(isFinite(bb.min.y))o.position.y-=bb.min.y;
 wrap.userData.static=1;wrap.userData.st=st;
 return wrap}
function setupStops(){D.s.forEach(p=>{const h=near(p[0],p[1]);STOPS.push({n:p[2],px:h.x,pz:h.z,tx:h.tx,tz:h.tz,w:D.e[h.e][2],people:[]})});

 STOPS.forEach((s,i)=>{const nx=STOPS[(i+1)%STOPS.length],dot=s.tx*(nx.px-s.px)+s.tz*(nx.pz-s.pz);if(dot<0){s.tx=-s.tx;s.tz=-s.tz}
  const rx=-s.tz,rz=s.tx,off=s.w/2+1.6;s.x=s.px+rx*off;s.z=s.pz+rz*off;s.rx=rx;s.rz=rz;const big=i===0||i===2,offs=big?[-7,0,7]:[-3.8,3.8],bs=GM['models2/p_busstop'];const plen=big?16:13,plw=3.6,pyaw=Math.atan2(s.rx,s.rz)+PI;const _kpg=KM('kit_platform');let _phw=plw/2;if(_kpg&&_kpg.scene){const _bb=new THREE.Box3().setFromObject(_kpg.scene),_sz=_bb.getSize(new THREE.Vector3());_phw=Math.min(_sz.x,_sz.z)/2*(plen/18);}const _marg=0.35;const pxc=s.px+rx*(s.w/2+_marg+_phw),pzc=s.pz+rz*(s.w/2+_marg+_phw);{const kp=KM('kit_platform');
 if(kp&&!kp._cl){kp._cl=1;const rm=[];kp.scene.updateMatrixWorld(true);
  const _st=tex('textures/ground/stone.jpg');_st.repeat.set(6,2);_st.needsUpdate=true;
  kp.scene.traverse(m=>{if(m.isMesh)m.material=new THREE.MeshLambertMaterial({map:_st,color:0xb0aca4})});
  kp.scene.traverse(m=>{if(!m.isMesh||!m.geometry)return;const mt=m.material;if(!mt||!mt.color)return;
   const c=mt.color.getHexString();if(mt.map||c!=='ffffff')return;
   m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,sz=bb.getSize(new THREE.Vector3());
   if(sz.y<0.08&&(sz.x<0.35||sz.z<0.35))rm.push(m)});
  rm.forEach(m=>{if(m.parent)m.parent.remove(m)})}
 inst(KM('kit_platform'),[[pxc,pzc,pyaw,plen/18,0]]);
 const kerb=new THREE.Mesh(new THREE.BoxGeometry(plen+0.3,SWH+0.02,0.34),
   new THREE.MeshLambertMaterial({color:0x9d9a92}));
 kerb.position.set(pxc-rx*(plw/2+0.16),(SWH+0.02)/2,pzc-rz*(plw/2+0.16));
 kerb.rotation.y=pyaw;kerb.receiveShadow=true;S.add(kerb);
 s.pc=[pxc,pzc,pyaw,plen,plw];s.slab=[pxc,pzc,pyaw,plen,plw];}
{const sp=plen/2-1.0,sgn=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshBasicMaterial({map:signTex(s.n),side:THREE.DoubleSide}));const sx=s.x-rx*1.4+s.tx*sp,sz=s.z-rz*1.4+s.tz*sp;sgn.position.set(sx,SWH+2.5,sz);sgn.rotation.y=Math.atan2(-rx,-rz);S.add(sgn);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.45,8),new THREE.MeshLambertMaterial({color:0x8a8a8a}));pole.position.set(sx,SWH+1.22,sz);S.add(pole)}
  offs.forEach((o0,oi)=>{let o=o0;const free=q=>{const X=s.x+s.tx*q,Z=s.z+s.tz*q;for(const u of[-1.9,0,1.9])for(const v of[-.8,.8]){const PX=X+s.tx*u+rx*v,PZ=Z+s.tz*u+rz*v;if(onRoad(PX,PZ,.15)||inBld(PX,PZ,.6))return false}return true};
   if(!free(o)){let f=null;for(let d=1.5;d<=12&&f===null;d+=1.5){if(free(o0+d))f=o0+d;else if(free(o0-d))f=o0-d}if(f!==null)o=f}
   const bx=s.px+rx*(s.w/2+2.5)+s.tx*o,bz=s.pz+rz*(s.w/2+2.5)+s.tz*o;inst(KM('kit_shelter'),[[bx,bz,Math.atan2(rx,rz)+PI,1,0.18]])
   
     STN.forEach((st2,si)=>{const q=staticPerson(st2);if(!q)return;const oo=(si-2.5)*2.2;const x=bx-rx*2.25+s.tx*oo,z=bz-rz*2.25+s.tz*oo;q.position.set(x,SWH,z);q.rotation.y=Math.atan2(s.px-x,s.pz-z);S.add(q)})});
  if(NMC.length){const pool=NMC.slice(),n=pool.length,so=STOPS.indexOf(s)*n;for(let k=0;k<n;k++){const p=mkPersonOf(pool[k],so+k),tt=(offs[0]||0)+(k-(n-1)/2)*1.25,rr=s.w/2+rnd(.55,.95),x=s.px+rx*rr+s.tx*tt,z=s.pz+rz*rr+s.tz*tt;p.position.set(x,SWH,z);const fa=Math.atan2(s.px-x,s.pz-z)+(k%2?rnd(-.75,-.25):rnd(.25,.75))+((k===3)?PI*.55:0);p.rotation.y=fa;p.userData.home=[x,z,fa];S.add(p);s.people.push(p)}}
  STN.forEach((st2,si)=>{const q=staticPerson(st2);if(!q)return;const rr=s.w/2+1.15;let oo=[-5.2,-3.0,4.2][si]||0;const okp=v=>{const X=s.px+rx*rr+s.tx*v,Z=s.pz+rz*rr+s.tz*v;return !onRoad(X,Z,.35)&&!inBld(X,Z,.5)};if(!okp(oo)){let f=null;for(const d of[oo*.55,oo*.3,0,-oo*.55,-oo*.3,oo*.8,-oo*.8]){if(okp(d)){f=d;break}}if(f!==null)oo=f}const x=s.px+rx*rr+s.tx*oo,z=s.pz+rz*rr+s.tz*oo;q.position.set(x,SWH,z);q.rotation.y=Math.atan2(s.px-x,s.pz-z);S.add(q)});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.35,6.4,18,1,true),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false,fog:false}));beam.position.set(s.x,3.2,s.z);beam.visible=false;S.add(beam);s.beam=beam})}
function hailArm(p,on){if(!p.userData.arm){if(!p.getObjectByName)return;const a=p.getObjectByName('RightArm'),h=p.getObjectByName('RightHand');if(!a||!h)return;
 const base=a.rotation.clone(),V=new THREE.Vector3();let best=null,bestY=-1e9;
 const tryRot=(ax,v)=>{a.rotation.copy(base);a.rotation[ax]+=v;p.updateMatrixWorld(true);h.getWorldPosition(V);if(V.y>bestY){bestY=V.y;best=[ax,v]}};
 tryRot('x',1.9);tryRot('x',-1.9);tryRot('z',1.9);tryRot('z',-1.9);tryRot('y',1.9);tryRot('y',-1.9);
 a.rotation.copy(base);p.userData.arm=a;p.userData.arm0=base;p.userData.armAx=best?best[0]:'x';p.userData.armV=best?best[1]:1.9}
 const a=p.userData.arm;if(!a)return;if(on){a.rotation.copy(p.userData.arm0);a.rotation[p.userData.armAx]+=p.userData.armV}else{a.rotation.copy(p.userData.arm0)}}
function peopleUpdate(dt){STOPS.forEach((s,i)=>{const d=Math.hypot(st.x-s.px,st.z-s.pz);if(d>150)return;const on=i===st.t&&st.mode!=='board'&&d<90;const hail=i===st.t&&st.mode!=='board'&&d<60;
 s.people.forEach(p=>{if(!p.visible||p.userData.walk||p.parent===BUS)return;if(!p.userData.cw)return;p.userData.cw.set(0,0,on?2:0,0);hailArm(p,hail)})})}
/* ===== الركوب بالباب الحقيقي ===== */
function seatPerson(p,u){p.scale.y=1;const T=BINST.t,idx=st.seated.length;if(!T.slots||!T.slots[idx]){p.visible=false;u.walk=0;st.seated.push(p);return}
 u.cw.set(0,0,0,1);BUS.attach(p);const sl=T.slots[idx],o=p.children[0];p.position.set(sl.x,T.floorY-(o.position.y+.04),sl.z);p.rotation.set(0,0,0);u.walk=0;st.seated.push(p)}
function dropSeated(){const L=st.seated;st.seated=[];L.forEach(p=>{if(p.parent)p.parent.remove(p);p.visible=false;p.userData.walk=0;setTimeout(()=>{const h=p.userData.home;if(!p.parent)S.add(p);p.position.set(h[0],0,h[1]);p.rotation.set(0,h[2],0);p.visible=true;p.userData.cw.set(0,0,0,0)},35000)})}
function payOff(){let m='';if(st.pax){const g=st.pax*70+40;st.money+=g;m='نزّلت '+st.pax+' ركاب · +'+g+' ج';st.pax=0;save()}dropSeated();return m}
function stopHere(){const s=STOPS[st.t],al=s.people.filter(p=>p.visible);if(!al.length){arrive();return}st.msg=payOff();st.mode='board';hudShow(false);st.vx=st.vz=0;st.bp=0;st.btm=0;const T=BINST&&BINST.t,hw=T?T.w/2:1.15,off=Math.max(.75,s.w/2-.32-hw);st.berth={x:s.px+s.rx*off,z:s.pz+s.rz*off,h:Math.atan2(s.rz,-s.rx)};st.crew=al.slice(0,st.cap);st.crew.forEach((p,i)=>{p.userData.st=0;p.userData.dl=1+i*.5;p.userData.u=0;p.userData.ph=0})}
function arrive(){const s=STOPS[st.t];const m=payOff();toast(m||'وصلت '+s.n);auSay('m');st.t=(st.t+1)%STOPS.length;st.cool=4;newRoute()}
function finishBoard(){auSay('f');let m=st.msg||'';const cr=st.crew;st.pax=cr.length;m+=(m?' — ':'')+'ركب '+st.pax+' 🚐';save();toast(m);hudShow(true);st.t=(st.t+1)%STOPS.length;st.cool=4;st.mode='drive';st.vx=st.vz=0;newRoute()}
function updateBoard(dt){st.btm+=dt;for(const sp of st.seated)if(sp.visible)sp.userData.cw.set(0,0,0,1);const fx=Math.sin(st.h),fz=Math.cos(st.h),T=BINST.t,sx=T.door.x<0?-1:1;
 if(st.bp===0){const B=st.berth;if(!B){st.v=0;st.bp=1;st.btm=0}else{const dx=B.x-st.x,dz=B.z-st.z,d=Math.hypot(dx,dz);let dh=((B.h-st.h+PI*3)%(PI*2))-PI;const sp=Math.min(4.5,Math.max(1.1,d*2.0));if(d>.02){const mv=Math.min(sp*dt,d);st.x+=dx/d*mv;st.z+=dz/d*mv;st.h+=Math.max(-2.6*dt,Math.min(2.6*dt,dh))}st.v=d>.02?sp:0;BUS.position.set(st.x,0,st.z);BUS.rotation.y=st.h;wheelStep(BINST,st.v,0,dt);if((d<.1&&Math.abs(dh)<.05)||st.btm>5){st.x=B.x;st.z=B.z;st.h=B.h;st.v=0;BUS.position.set(st.x,0,st.z);BUS.rotation.y=st.h;st.bp=1;st.btm=0}}}
 else if(st.bp===1){doorSet(Math.min(1,st.door+dt/.8));if(st.door>=1||!BINST.door){st.bp=2;st.btm=0}}
 else if(st.bp===2){let done=0;const out=dW(T.door.x+sx*.95,0,T.door.z),inn=dW(T.door.x-sx*.55,0,T.door.z);
  st.crew.forEach(p=>{const u=p.userData;if(u.st===3){done++;return}if(st.btm<u.dl){p.userData.cw.set(0,0,2,0);return}if(u.st===0){u.st=1;u.walk=1}
   if(u.st===1){const dx=out.x-p.position.x,dz=out.z-p.position.z,d=Math.hypot(dx,dz);if(d<.12){u.st=2;u.u=0}else{const sp=Math.min(1.7*dt,d);p.position.x+=dx/d*sp;p.position.z+=dz/d*sp;p.rotation.y=Math.atan2(dx,dz);u.ph+=sp/1.35*PI*2;u.cw.set(u.ph,.55,0,0)}}
   if(u.st===2){u.u=Math.min(1,u.u+dt*.9);const e=u.u;const low=BINST.t.hh<1.8;p.scale.y=1-(low?.34:.2)*Math.min(1,e*2.5);p.position.set(out.x+(inn.x-out.x)*e,(low?.08:.4)*Math.min(1,e*2.5),out.z+(inn.z-out.z)*e);p.rotation.y=Math.atan2(inn.x-out.x,inn.z-out.z);u.ph+=dt*2.2*PI;u.cw.set(u.ph,.55,0,0);if(e>=1){u.st=3;seatPerson(p,u)}}});
  if(done>=st.crew.length||st.btm>18){st.bp=3;st.btm=0}}
 else{doorSet(Math.max(0,st.door-dt/.8));if(st.door<=0){finishBoard();return}}
 const rx=-fz,rz=fx,dw=dW(T.door.x,1.1,T.door.z),cp=new THREE.Vector3(dw.x-sx*rx*2.1+fx*3.6,2.35,dw.z-sx*rz*2.1+fz*3.6);C.position.lerp(cp,1-Math.exp(-4*dt));C.lookAt(dw.x-sx*rx*.5-fx*.3,1,dw.z-sx*rz*.5-fz*.3)}
/* ===== الزحمة: مسارات + فرامل + تصادم ===== */
const TB=[];function typeBag(){if(TB.length)return TB;for(const k in V3)if(TPL[k]&&!V3[k].nogar)for(let i=0;i<V3[k].w;i++)TB.push(k);for(const k in N2L)if(TPL[k]&&k!=='hiace')TB.push(k);return TB}
function respawn(c,first){for(let t=0;t<80;t++){const i=(Math.random()*D.e.length)|0,e=D.e[i];if(e[2]<8)continue;const mx=EMID[i],d=Math.hypot(mx[0]-st.x,mx[1]-st.z);if(d>(first?30:110)&&d<(first?260:280)){c.e=i;c.d=Math.random()<.5?1:-1;c.s=rnd(0,ECUM[i][ECUM[i].length-1]);c.hold=0;return}}c.e=0;c.s=0}
function spawnCar(){const bag=typeBag(),k=bag[(Math.random()*bag.length)|0],I=inst1(k);S.add(I.g);const c={I,g:I.g,e:0,s:0,d:1,sp0:rnd(6,10),sp:0,r:Math.max(1.3,I.l*.36),hold:0,x:0,z:0,fx:0,fz:1,k};respawn(c,true);cars.push(c);carStep(c,0)}
function carStep(c,dt){const e=D.e[c.e],cum=ECUM[c.e],L=cum[cum.length-1];
 if(c.hold>0){c.hold-=dt;c.sp=0}else{let tv=c.sp0;for(const o of cars){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z,dd=Math.hypot(dx,dz);if(dd<14&&dd>.1){const f=dx*c.fx+dz*c.fz;if(f>0&&f/dd>.75&&Math.abs(dx*c.fz-dz*c.fx)<2.6)tv=Math.min(tv,dd<c.r+o.r+2.5?0:Math.max(0,o.sp))}}
  const dx=st.x-c.x,dz=st.z-c.z,dd=Math.hypot(dx,dz);if(dd<14){const f=dx*c.fx+dz*c.fz;if(f>0&&f/dd>.75&&Math.abs(dx*c.fz-dz*c.fx)<2.6)tv=Math.min(tv,dd<c.r+4?0:Math.abs(st.v))}c.sp+=(tv-c.sp)*Math.min(1,dt*3)}
 c.s+=c.d*c.sp*dt;
 if(c.s<0||c.s>L){const node=c.s>L?e[1]:e[0],opts=(ADJ.get(node)||[]).filter(a=>a[0]!==c.e&&D.e[a[0]][2]>=8);if(!opts.length){c.d=-c.d;c.s=Math.max(0,Math.min(L,c.s))}else{const a=opts[(Math.random()*opts.length)|0];c.e=a[0];const ne=D.e[a[0]];c.d=ne[0]===node?1:-1;c.s=c.d>0?0:ECUM[a[0]][ECUM[a[0]].length-1]}}
 const E=D.e[c.e],cm=ECUM[c.e],q=E[3];let k=0;while(k<cm.length-2&&cm[k+1]<c.s)k++;const u=Math.max(0,Math.min(1,(c.s-cm[k])/((cm[k+1]-cm[k])||1))),x1=q[k*2],z1=q[k*2+1],x2=q[k*2+2],z2=q[k*2+3],l=Math.hypot(x2-x1,z2-z1)||1,fx=(x2-x1)/l*c.d,fz=(z2-z1)/l*c.d,lo=E[2]*.25;
 c.fx=fx;c.fz=fz;c.x=x1+(x2-x1)*u-fz*lo;c.z=z1+(z2-z1)*u+fx*lo;c.g.position.set(c.x,0,c.z);c.g.rotation.y=Math.atan2(fx,fz);if(dt)wheelStep(c.I,c.sp,0,dt)}
function carsCollide(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>8||Math.abs(dz)>8)continue;if(Math.hypot(dx,dz)<(a.r+b.r)*.8){const bh=(dx*a.fx+dz*a.fz)>0?a:b;bh.hold=Math.max(bh.hold,1.2)}}}
/* ===== التخبيط (مشهد سينمائي) ===== */
let SPK=null;const GLW=[],DEB=[];
function glow(x,y,z){let s=GLW.find(q=>!q.visible);if(!s){if(GLW.length>=6)return;s=new THREE.Sprite(new THREE.SpriteMaterial({map:SMT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffb050,fog:false}));GLW.push(s);S.add(s)}s.visible=true;s.position.set(x,y,z);s.userData={t:0};s.scale.setScalar(2.5)}
function sparks(x,y,z,power){if(SPK){S.remove(SPK);SPK=null}power=power||.5;const N=70,P=new Float32Array(N*6),C=new Float32Array(N*6),V=[];for(let i=0;i<N;i++){const k=.6+power;V.push([rnd(-6,6)*k,rnd(1,7)*k,rnd(-6,6)*k]);P.set([x,y,z,x,y,z],i*6)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));SPK=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:1,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));SPK.userData={V,t:0,N};SPK.frustumCulled=false;S.add(SPK);glow(x,y,z)}
function sparkStep(dt){for(const s of GLW){if(!s.visible)continue;const u=s.userData;u.t+=dt;s.scale.setScalar(2.5+u.t*5);s.material.opacity=Math.max(0,1-u.t/.35);if(u.t>.35)s.visible=false}
 if(!SPK)return;const u=SPK.userData,pa=SPK.geometry.attributes.position,co=SPK.geometry.attributes.color;u.t+=dt;const life=Math.max(0,1-u.t/1.3);
 for(let i=0;i<u.N;i++){const v=u.V[i];v[1]-=10*dt;let x=pa.getX(i*2+1)+v[0]*dt,y=pa.getY(i*2+1)+v[1]*dt,z=pa.getZ(i*2+1)+v[2]*dt;if(y<.05){y=.05;v[1]*=-.35;v[0]*=.7;v[2]*=.7}
  pa.setXYZ(i*2+1,x,y,z);pa.setXYZ(i*2,x-v[0]*.045,y-v[1]*.045,z-v[2]*.045);const gg=.55*life+.25,b=.15*life*life;co.setXYZ(i*2,life,gg*life,b);co.setXYZ(i*2+1,1,gg,b)}
 pa.needsUpdate=true;co.needsUpdate=true;SPK.material.opacity=life;if(u.t>1.3){S.remove(SPK);SPK=null}}
function debris(p,power){const N=6+Math.round(power*10);for(let i=0;i<N;i++){const glass=i%3===0;let d=DEB.find(q=>!q.m.visible);if(!d){if(DEB.length>=36)break;const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0x222226}));S.add(m);d={m,v:new THREE.Vector3(),t:0};DEB.push(d)}
 d.m.visible=true;d.m.material.color.set(glass?0xaad4f0:(Math.random()<.5?0x1a1a1d:0x8a8f96));d.m.material.transparent=glass;d.m.material.opacity=glass?.6:1;d.m.scale.set(rnd(.04,.16),rnd(.02,.06),rnd(.04,.16));d.m.position.copy(p);d.m.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));d.v.set(rnd(-4,4),rnd(1.5,5),rnd(-4,4));d.t=0}}
function debStep(dt){for(const d of DEB){if(!d.m.visible)continue;d.t+=dt;d.v.y-=11*dt;d.m.position.addScaledVector(d.v,dt);const h=.05+d.m.scale.y/2;if(d.m.position.y<h){d.m.position.y=h;d.v.y*=-.3;d.v.x*=.6;d.v.z*=.6}d.m.rotation.x+=d.v.z*dt;d.m.rotation.z+=d.v.x*dt;if(d.t>4)d.m.visible=false}}
const _dm=new THREE.Matrix4();
function dent(wp,nx,nz,power){BUS.position.set(st.x,(st.gy||0)+(st.by||0),st.z);BUS.rotation.y=st.h;BUS.updateMatrixWorld(true);const R=.9+1.1*power,dep=.1+.34*power;
 BINST.g.traverse(m=>{if(!m.isMesh||!m.userData.dent)return;const pos=m.geometry.attributes.position,inv=_dm.copy(m.matrixWorld).invert(),pl=wp.clone().applyMatrix4(inv),sc=m.matrixWorld.getMaxScaleOnAxis()||1,Rl=R/sc,dl=dep/sc,dir=new THREE.Vector3(-nx,0,-nz).transformDirection(inv);let ch=false;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),dx=x-pl.x,dy=y-pl.y,dz=z-pl.z,d2=dx*dx+dy*dy+dz*dz;if(d2<Rl*Rl){const f=1-Math.sqrt(d2)/Rl,k=dl*f*f*(.7+.3*Math.sin(i*12.9898));pos.setXYZ(i,x+dir.x*k,y+dir.y*k,z+dir.z*k);ch=true}}
  if(ch){pos.needsUpdate=true;m.geometry.computeVertexNormals()}})}
function impact(rel,nx,nz){const power=Math.min(1,Math.max(.15,(rel-3)/16)),h=st.h,bf=[Math.sin(h),Math.cos(h)],bs=[Math.cos(h),-Math.sin(h)],ext=Math.abs(nx*bs[0]+nz*bs[1])*BINST.w/2+Math.abs(nx*bf[0]+nz*bf[1])*BINST.l/2,P=new THREE.Vector3(st.x+nx*ext,.85,st.z+nz*ext);
 st.dmg=Math.min(1,st.dmg+power*.4);dent(P,nx,nz,power);debris(P,power);sparks(P.x,P.y,P.z,power);if(st.dmg>.5&&!st.warned){st.warned=1;setTimeout(()=>toast('العربية اتبهدلت 😬 — روح أي جراج تتصلح'),1800)}}
function wallCrash(nx,nz,sp){st.bump=2;st.crashT=1.3;st.slow=.25;st.slowT=1;st.cx=st.x-nx*2.2;st.cz=st.z-nz*2.2;st.cnx=-nx;st.cnz=-nz;st.money=Math.max(0,st.money-10);toast('خبطة في المبنى! 💥  -10 ج');impact(sp||8,-nx,-nz);const f=$('flash');f.style.opacity=.6;setTimeout(()=>f.style.opacity=0,140)}
/* تصادم حقيقي: مستطيل العربية ضد مستطيل العربية (بدل الدواير الكبيرة) */
function boxHit(c){const A={x:st.x,z:st.z,fx:Math.sin(st.h),fz:Math.cos(st.h),w:BINST.w*.45,l:BINST.l*.46},B={x:c.x,z:c.z,fx:c.fx,fz:c.fz,w:(c.I.w||1.9)*.45,l:c.I.l*.46};let best=1e9,bx=0,bz=0;const dx=B.x-A.x,dz=B.z-A.z;
 for(const[ax,az]of[[A.fx,A.fz],[A.fz,-A.fx],[B.fx,B.fz],[B.fz,-B.fx]]){const ra=A.l*Math.abs(A.fx*ax+A.fz*az)+A.w*Math.abs(A.fz*ax-A.fx*az),rb=B.l*Math.abs(B.fx*ax+B.fz*az)+B.w*Math.abs(B.fz*ax-B.fx*az),dp=dx*ax+dz*az,ov=ra+rb-Math.abs(dp);
  if(ov<=0)return null;if(ov<best){best=ov;const s=dp<0?-1:1;bx=ax*s;bz=az*s}}return[bx,bz,best]}
function crash(c,closing){const rel=closing||Math.abs(st.v)+c.sp;st.bump=2;st.crashT=1.5;st.slow=.25;st.slowT=1.1;st.cx=(st.x+c.x)/2;st.cz=(st.z+c.z)/2;const dx=c.x-st.x,dz=c.z-st.z,d=Math.hypot(dx,dz)||1;st.cnx=dx/d;st.cnz=dz/d;c.hold=2.6;c.g.rotation.y+=rnd(-.3,.3);
 st.vx*=-.3;st.vz*=-.3;st.v*=-.3;st.money=Math.max(0,st.money-20);toast('خبطة! 💥  -20 ج');impact(rel,st.cnx,st.cnz);const f=$('flash');f.style.opacity=.7;setTimeout(()=>f.style.opacity=0,140)}
/* ===== كابينة القيادة (نفس تابلوه لعبتك التانية: صورة + عدّادات + دركسيون بيلف) ===== */
const CPK={m:getJSON('textures/cockpit/cockpit.json'),cur:'',shown:false,cv:null,g:null};
function cpWheelDraw(cv){const S=512,g=cv.getContext('2d');cv.width=cv.height=S;g.clearRect(0,0,S,S);const c=S/2,R=S/2-2,P2=6.2832;
 g.lineWidth=R*.15;const rg=g.createLinearGradient(0,0,S,S);rg.addColorStop(0,'#303136');rg.addColorStop(.5,'#101113');rg.addColorStop(1,'#2c2d31');g.strokeStyle=rg;g.beginPath();g.arc(c,c,R*.925,0,P2);g.stroke();
 g.strokeStyle='rgba(130,130,140,.3)';g.lineWidth=2;for(let i=0;i<72;i++){const a=i*Math.PI/36,r0=R*.86,r1=R*.995;g.beginPath();g.moveTo(c+Math.cos(a)*r0,c+Math.sin(a)*r0);g.lineTo(c+Math.cos(a)*r1,c+Math.sin(a)*r1);g.stroke()}
 g.fillStyle='#cfd2d8';g.fillRect(c-4,c-R,8,R*.13);
 g.fillStyle='#17181b';for(const a of[Math.PI,0,Math.PI/2]){g.save();g.translate(c,c);g.rotate(a);g.beginPath();g.moveTo(0,-R*.12);g.lineTo(R*.88,-R*.08);g.lineTo(R*.88,R*.08);g.lineTo(0,R*.12);g.closePath();g.fill();g.restore()}
 const hg=g.createRadialGradient(c-R*.1,c-R*.12,R*.05,c,c,R*.37);hg.addColorStop(0,'#383a40');hg.addColorStop(1,'#121315');g.fillStyle=hg;g.beginPath();g.arc(c,c,R*.37,0,P2);g.fill();
 g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=3;g.beginPath();g.arc(c,c,R*.35,3.5,5.0);g.stroke();
 g.fillStyle='#8d9096';for(const sx of[-1,1]){g.beginPath();g.arc(c+sx*R*.54,c,R*.05,0,P2);g.fill()}
 g.strokeStyle='#9aa0a8';g.lineWidth=3;g.beginPath();g.arc(c,c,R*.1,0,P2);g.stroke()}
function cpWheelSet(k){const cv=$('cpw'),w=CPK.m&&CPK.m[k]&&CPK.m[k].w;if(!cv)return;if(!w){cv.style.display='none';return}if(!CPK.wd){CPK.wd=1;cpWheelDraw(cv)}const d=(w.rx+w.ry)/2;cv.style.cssText='display:block;position:absolute;will-change:transform;left:'+((w.cx-d)/15.84)+'%;top:'+((w.cy-d)/6.72)+'%;width:'+(2*d/15.84)+'%;height:'+(2*d/6.72)+'%;transform-origin:50% 50%'}
function cpRot(dt){const cv=$('cpw');if(!cv||cv.style.display==='none')return;CPK.a=(CPK.a||0)+((-st.steer*1.7)-(CPK.a||0))*Math.min(1,dt*14);cv.style.transform='rotate('+CPK.a.toFixed(3)+'rad)'}
function cpDial(g,d,val){const cx=d.x,cy=d.y,r=d.r,P=Math.PI,a0=P*.75,sw=P*1.5,ang=v=>a0+sw*Math.min(1,Math.max(0,v/d.max));g.save();
 g.fillStyle='#15161a';g.beginPath();g.arc(cx,cy,r*1.07,0,6.2832);g.fill();
 const bz=g.createRadialGradient(cx-r*.3,cy-r*.35,r*.1,cx,cy,r);bz.addColorStop(0,'#24272d');bz.addColorStop(1,'#08090b');g.fillStyle=bz;g.beginPath();g.arc(cx,cy,r,0,6.2832);g.fill();
 if(d.k==='rpm'){g.strokeStyle='#d8341f';g.lineWidth=Math.max(1.5,r*.07);g.beginPath();g.arc(cx,cy,r*.9,ang(6.2),ang(8));g.stroke()}
 for(let v=0;v<=d.max+1e-6;v+=d.mn){const a=ang(v),mjr=Math.abs(v/d.mj-Math.round(v/d.mj))<1e-6,r1=r*(mjr?.74:.84);g.strokeStyle=mjr?'#f1ecd8':'#8d8b82';g.lineWidth=mjr?Math.max(1.3,r*.05):Math.max(.8,r*.025);g.beginPath();g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.lineTo(cx+Math.cos(a)*r*.93,cy+Math.sin(a)*r*.93);g.stroke();
  if(mjr&&r>34){g.fillStyle='#e8e3cf';g.font='700 '+Math.round(r*.2)+'px Cairo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(Math.round(v)),cx+Math.cos(a)*r*.58,cy+Math.sin(a)*r*.58)}}
 g.fillStyle='rgba(235,230,210,.8)';g.font='700 '+Math.round(r*.17)+'px Cairo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(d.k==='rpm'?'×1000':'km/h',cx,cy+r*.36);
 const a=ang(val);g.strokeStyle='#ff4a2e';g.lineWidth=Math.max(1.6,r*.07);g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*r*.14,cy-Math.sin(a)*r*.14);g.lineTo(cx+Math.cos(a)*r*.86,cy+Math.sin(a)*r*.86);g.stroke();
 g.fillStyle='#2a2c31';g.beginPath();g.arc(cx,cy,r*.1,0,6.2832);g.fill();
 const gl=g.createLinearGradient(cx-r,cy-r,cx+r*.4,cy+r*.4);gl.addColorStop(0,'rgba(255,255,255,.16)');gl.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gl;g.beginPath();g.arc(cx,cy,r,0,6.2832);g.fill();g.restore()}
function updCockpit(kmh,rpm){const m=CPK.m&&CPK.m[CPK.cur];if(!m)return;const cv=CPK.cv||(CPK.cv=$('cpg')),g=CPK.g||(CPK.g=cv.getContext('2d'));g.clearRect(0,0,cv.width,cv.height);for(const d of m.g)cpDial(g,d,d.k==='rpm'?rpm/1000:kmh);if(m.occ){g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(const p of m.occ){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()}g.restore()}}
function cpSet(on,k){const e=$('cpk');if(!e)return;if(on&&CPK.cur!==k){CPK.cur=k;$('cpi').src='textures/cockpit/'+CPK.m[k].f;cpWheelSet(k)}if(on!==CPK.shown){CPK.shown=on;e.style.display=on?'block':'none'}}
function toggleCp(){st.cp=!st.cp;BUS.visible=!st.cp;if(!st.cp)cpSet(false)}
$('cpbtn').onclick=()=>{if(EDIT)return;if(st.mode==='drive')toggleCp()};
function hudShow(on){document.querySelectorAll('.btn,.hud,#mm,#cpbtn').forEach(b=>b.style.display=on?(b.classList.contains('btn')?'flex':'block'):'none');if(!on)$('dragzone').style.display='none'}
/* ===== الإعدادات: التوجيه (أزرار / إمالة / سحب) + تعديل أماكن وأحجام الأزرار ===== */
const PADS=['bL','bR','bB','bD','bH','bG','bHB','cpbtn','gearbtn'];let TG0=null,TGC=[0,1],SELP=null,DRG=null,DZ=null;
function uiSave(){try{localStorage.setItem('mawqef.ui',JSON.stringify(UIS))}catch(e){}}
function applyUI(){document.documentElement.style.setProperty('--gs',UIS.gs);PADS.forEach(id=>{const e=$(id),l=UIS.lay[id]||{dx:0,dy:0,sc:1};e.style.translate=l.dx+'px '+l.dy+'px';e.style.scale=String((l.sc||1)*UIS.gs)});
 ['bL','bR'].forEach(id=>$(id).classList.toggle('nohide',UIS.mode!=='btn'));$('dragzone').style.display=(UIS.mode==='drag'&&st.mode==='drive')?'block':'none';
 document.querySelectorAll('#sMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===UIS.mode));$('rTilt').style.display=UIS.mode==='tilt'?'flex':'none';$('sSens').value=UIS.sens;$('sScale').value=UIS.gs;$('sInv').classList.toggle('on',!!UIS.inv)}
function onMotion(e){if(UIS.mode!=='tilt')return;const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const n=Math.hypot(a.x,a.y)||1,v=[a.x/n,a.y/n];TGC=v;if(!TG0)TG0=v;const ph=Math.atan2(TG0[0]*v[1]-TG0[1]*v[0],TG0[0]*v[0]+TG0[1]*v[1]);let s=Math.max(-1,Math.min(1,ph/(.55/UIS.sens)));if(Math.abs(s)<.05)s=0;STEER_AX=(UIS.inv?-1:1)*s}
let TILTON=false;function tiltStart(){if(TILTON)return;const go=()=>{TILTON=true;addEventListener('devicemotion',onMotion);setTimeout(()=>{TG0=TGC;toast('اتظبط المركز — امسك الموبايل مستوي')},400)};try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function')DeviceMotionEvent.requestPermission().then(r=>{if(r==='granted')go();else toast('لازم تسمح بالحساسات')}).catch(()=>toast('الحساسات مش متاحة'));else go()}catch(e){toast('الحساسات مش متاحة')}}
function setMode(m){UIS.mode=m;STEER_AX=0;if(m==='tilt')tiltStart();applyUI();uiSave()}
const dz=$('dragzone');dz.addEventListener('pointerdown',e=>{DZ={x:e.clientX};try{dz.setPointerCapture(e.pointerId)}catch(_){}});
dz.addEventListener('pointermove',e=>{if(!DZ)return;const v=Math.max(-1,Math.min(1,(e.clientX-DZ.x)/(innerWidth*.12/UIS.sens)));STEER_AX=-v*(UIS.inv?-1:1)});
['pointerup','pointercancel'].forEach(ev=>dz.addEventListener(ev,()=>{DZ=null;STEER_AX=0}));
function editOn(on){EDIT=on;document.body.classList.toggle('editing',on);$('edbar').style.display=on?'flex':'none';if(on){hudShow(true);$('set').style.display='none';SELP=null;PADS.forEach(i=>$(i).classList.remove('sel'))}applyUI()}
PADS.forEach(id=>{const e=$(id);e.addEventListener('pointerdown',ev=>{if(!EDIT)return;ev.preventDefault();SELP=id;PADS.forEach(i=>$(i).classList.toggle('sel',i===id));DRG={x:ev.clientX,y:ev.clientY};try{e.setPointerCapture(ev.pointerId)}catch(_){}});
 e.addEventListener('pointermove',ev=>{if(!EDIT||!DRG||SELP!==id)return;const l=UIS.lay[id]||(UIS.lay[id]={dx:0,dy:0,sc:1});l.dx+=ev.clientX-DRG.x;l.dy+=ev.clientY-DRG.y;DRG={x:ev.clientX,y:ev.clientY};applyUI()});
 e.addEventListener('pointerup',()=>{if(EDIT&&DRG){DRG=null;uiSave()}})});
const edScale=f=>{if(!SELP)return;const l=UIS.lay[SELP]||(UIS.lay[SELP]={dx:0,dy:0,sc:1});l.sc=Math.max(.5,Math.min(2.5,(l.sc||1)*f));applyUI();uiSave()};
$('edP').onclick=()=>edScale(1.12);$('edM').onclick=()=>edScale(.89);$('edOk').onclick=()=>editOn(false);
$('gearbtn').onclick=()=>{if(EDIT)return;$('set').style.display='flex';applyUI()};$('sClose').onclick=()=>{$('set').style.display='none'};
document.querySelectorAll('#sMode button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('sSens').oninput=e=>{UIS.sens=+e.target.value;uiSave()};$('sScale').oninput=e=>{UIS.gs=+e.target.value;applyUI();uiSave()};
$('sCal').onclick=()=>{TG0=TGC;toast('اتظبط المركز')};$('sInv').onclick=()=>{UIS.inv=!UIS.inv;applyUI();uiSave()};
$('sEdit').onclick=()=>editOn(true);$('sReset').onclick=()=>{UIS.lay={};UIS.gs=1;UIS.mode='btn';STEER_AX=0;applyUI();uiSave()};
applyUI();
/* ===== بدء القيادة ===== */
function startDrive(){st.lx=st.x;st.lz=st.z;st.gy=0;st.by=0;st.byv=0;st.vx=Math.sin(st.h)*st.v;st.vz=Math.cos(st.h)*st.v;['bt','bb'].forEach(i=>$(i).style.display='none');$('sub').style.display='none';$('skip').style.display='none';hudShow(true);st.mode='drive';applyUI();C.fov=55;C.updateProjectionMatrix();newRoute()}

const mm=$('mm'),mx=mm.getContext('2d');let mf=0;
function drawMap(){mx.clearRect(0,0,300,300);const fx=Math.sin(st.h),fz=Math.cos(st.h),sc=.7,P=(x,z)=>{const dx=x-st.x,dz=z-st.z;return[150+(-dx*fz+dz*fx)*sc,150-(dx*fx+dz*fz)*sc]};
 mx.save();mx.beginPath();mx.arc(150,150,148,0,PI*2);mx.clip();mx.strokeStyle='rgba(255,255,255,.7)';mx.lineWidth=3;mx.beginPath();
 const cx=Math.floor(st.x/CS),cz=Math.floor(st.z/CS),seen=new Set();for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(const si of GR.get(key(cx+i,cz+j))||[]){if(seen.has(si))continue;seen.add(si);const s=SEG[si],a=P(s[0],s[1]),b=P(s[2],s[3]);mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1])}mx.stroke();
 mx.font='bold 20px Tahoma';mx.textAlign='center';mx.lineWidth=4;if(mm.clientWidth>=120){const dn=[];LBL.slice().sort((a,b)=>((a.x-st.x)**2+(a.z-st.z)**2)-((b.x-st.x)**2+(b.z-st.z)**2)).forEach(b=>{const dx=b.x-st.x,dz=b.z-st.z;if(dx*dx+dz*dz>40000)return;const p=P(b.x,b.z);if(p[0]<24||p[0]>276||p[1]<24||p[1]>276)return;if(dn.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<46))return;dn.push(p);mx.strokeStyle='rgba(0,0,0,.8)';mx.strokeText(b.n,p[0],p[1]);mx.fillStyle='#fff';mx.fillText(b.n,p[0],p[1])})}
 if(PATH.length){mx.strokeStyle='#ffa31a';mx.lineWidth=5;mx.beginPath();PATH.forEach((p,i)=>{const a=P(p[0],p[1]);i?mx.lineTo(a[0],a[1]):mx.moveTo(a[0],a[1])});mx.stroke()}
 const s=STOPS[(st.t)%STOPS.length],a=P(s.px,s.pz),dd=Math.hypot(a[0]-150,a[1]-150),k=dd>135?135/dd:1;mx.fillStyle='#ffd24a';mx.beginPath();mx.arc(150+(a[0]-150)*k,150+(a[1]-150)*k,9,0,PI*2);mx.fill();
 GARS.forEach(g=>{const a=P(g.sp.x,g.sp.z),dd=Math.hypot(a[0]-150,a[1]-150),k=dd>135?135/dd:1;mx.fillStyle='#ff7a00';mx.fillRect(150+(a[0]-150)*k-7,150+(a[1]-150)*k-7,14,14)});
 mx.restore();mx.fillStyle='#3be26b';mx.beginPath();mx.moveTo(150,134);mx.lineTo(159,160);mx.lineTo(150,154);mx.lineTo(141,160);mx.fill()}
const BM={z:.3,cx:0,cz:0,open:false,pins:[]},bm=$('bm'),bc=bm.getContext('2d');let drag=null;
function drawBig(){const W=bm.width,H=bm.height,z=BM.z,X=x=>(x-BM.cx)*z+W/2,Y=q=>(q-BM.cz)*z+H/2;bc.clearRect(0,0,W,H);bc.lineCap='round';bc.lineJoin='round';
 D.e.forEach(e=>{const q=e[3];if(q.length<4)return;bc.strokeStyle=e[2]>=11?'#e6e6e6':'#8c8c8c';bc.lineWidth=Math.max(1,e[2]*z*.8);bc.beginPath();bc.moveTo(X(q[0]),Y(q[1]));for(let k=2;k<q.length;k+=2)bc.lineTo(X(q[k]),Y(q[k+1]));bc.stroke()});
 if(PATH.length){bc.strokeStyle='#ffa31a';bc.lineWidth=5;bc.beginPath();PATH.forEach((p,i)=>i?bc.lineTo(X(p[0]),Y(p[1])):bc.moveTo(X(p[0]),Y(p[1])));bc.stroke()}
 if(z>=.1){bc.textAlign='center';bc.lineWidth=4;bc.font='bold '+Math.round(Math.max(11,Math.min(17,z*34)))+'px Tahoma';LBL.forEach(b=>{const x=X(b.x),y=Y(b.z);if(x<-50||y<-30||x>W+50||y>H+30)return;let a=b.a;if(a>PI/2)a-=PI;if(a<-PI/2)a+=PI;bc.save();bc.translate(x,y);bc.rotate(a);bc.strokeStyle='rgba(0,0,0,.85)';bc.strokeText(b.n,0,0);bc.fillStyle='#ffe9a8';bc.fillText(b.n,0,0);bc.restore()})}
 BM.pins=[];STOPS.forEach((s,i)=>{const x=X(s.px),y=Y(s.pz);BM.pins.push({x,y,i});bc.fillStyle=i===st.t?'#34d058':'#ffd24a';bc.strokeStyle='#000';bc.lineWidth=3;bc.beginPath();bc.arc(x,y,13,0,PI*2);bc.fill();bc.stroke();bc.fillStyle='#000';bc.font='bold 14px Tahoma';bc.fillText('🚏',x,y+5);
  bc.font='bold 15px Tahoma';bc.lineWidth=4;bc.strokeStyle='#000';bc.strokeText(s.n,x,y-20);bc.fillStyle='#fff';bc.fillText(s.n,x,y-20)});
 GARS.forEach(g=>{const x=X(g.sp.x),y=Y(g.sp.z);bc.fillStyle='#ff7a00';bc.strokeStyle='#000';bc.lineWidth=3;bc.fillRect(x-10,y-10,20,20);bc.strokeRect(x-10,y-10,20,20);bc.font='bold 14px Tahoma';bc.lineWidth=4;bc.strokeStyle='#000';bc.strokeText(g.name,x,y-16);bc.fillStyle='#ffb347';bc.fillText(g.name,x,y-16)});
 bc.save();bc.translate(X(st.x),Y(st.z));bc.rotate(PI-st.h);bc.fillStyle='#3be26b';bc.strokeStyle='#000';bc.lineWidth=2;bc.beginPath();bc.moveTo(0,-14);bc.lineTo(10,12);bc.lineTo(0,7);bc.lineTo(-10,12);bc.closePath();bc.fill();bc.stroke();bc.restore()}
function openMap(){if(st.mode!=='drive')return;BM.open=true;$('bigmap').style.display='block';bm.width=innerWidth;bm.height=innerHeight;BM.cx=st.x;BM.cz=st.z;drawBig()}
function closeMap(){BM.open=false;$('bigmap').style.display='none'}
$('mm').onclick=openMap;$('bmx').onclick=closeMap;$('bmp').onclick=()=>{BM.z=Math.min(2,BM.z*1.4);drawBig()};$('bmm').onclick=()=>{BM.z=Math.max(.08,BM.z/1.4);drawBig()};
bm.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,m:0};try{bm.setPointerCapture(e.pointerId)}catch(_){}};
bm.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);BM.cx-=dx/BM.z;BM.cz-=dy/BM.z;drag.x=e.clientX;drag.y=e.clientY;drawBig()};
bm.onpointerup=e=>{if(drag&&drag.m<10){const r=bm.getBoundingClientRect(),px=(e.clientX-r.left)*bm.width/r.width,py=(e.clientY-r.top)*bm.height/r.height;let hit=-1,bd=1100;BM.pins.forEach(p=>{const d=(p.x-px)**2+(p.y-py)**2;if(d<bd){bd=d;hit=p.i}});if(hit>=0){st.t=hit;newRoute();closeMap();toast('رايح '+STOPS[hit].n)}}drag=null};

/* ===== بناء المدينة ===== */
function ribbon(wf,y,tile,of){const G=newG();D.e.forEach(e=>{const q=e[3],w=wf(e);if(!w||q.length<4)return;const m=q.length/2,sn=[];
 for(let k=0;k<m-1;k++){const dx=q[k*2+2]-q[k*2],dz=q[k*2+3]-q[k*2+1],l=Math.hypot(dx,dz)||1;sn.push([-dz/l,dx/l])}
 const V=[];let L=0;
 for(let k=0;k<m;k++){const a=sn[Math.max(0,k-1)],b=sn[Math.min(sn.length-1,k)];let nx=a[0]+b[0],nz=a[1]+b[1],nl=Math.hypot(nx,nz);if(nl<1e-3){nx=b[0];nz=b[1];nl=1}nx/=nl;nz/=nl;const d=Math.max(.55,nx*b[0]+nz*b[1]),o=w/2/d;
  if(k)L+=Math.hypot(q[k*2]-q[k*2-2],q[k*2+1]-q[k*2-1]);const sh=of?of(e):0;V.push([q[k*2]+nx*(o+sh),q[k*2+1]+nz*(o+sh),q[k*2]-nx*(o-sh),q[k*2+1]-nz*(o-sh),L])}
 const uw=w/tile;for(let k=0;k<m-1;k++){const A=V[k],B=V[k+1];quad(G,[[A[0],y,A[1]],[A[2],y,A[3]],[B[2],y,B[3]],[B[0],y,B[1]]],[0,1,0],[[0,A[4]/tile],[uw,A[4]/tile],[uw,B[4]/tile],[0,B[4]/tile]])}});return G}
const FACN=['n1','n2','n5','n6','n7','n8'];
/* واجهات: صور البلكونات والأسلاك + طوب أحمر */
const CFAC=['n1','b1','n2','b2','n4','b3','n5','f2','n6','b1','n7','f5','n8','b2','n3'];
const bKind=(q,bi)=>q[3]>=11.5&&bi%97===11?'mosque':q[3]>=11&&bi%211===57?'church':'';
function faces(q,cb){const[x,z,r,w,d]=q,th=-r*PI/180,c=Math.cos(th),s=Math.sin(th),hw=w/2,hd=d/2,co=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);
 for(let i=0;i<4;i++){const p1=co[i],p2=co[(i+1)%4],dx=p2[0]-p1[0],dz=p2[1]-p1[1],fw=Math.hypot(dx,dz);let nx=dz/fw,nz=-dx/fw;if(nx*(p1[0]-x)+nz*(p1[1]-z)<0){nx=-nx;nz=-nz}
  const mx=(p1[0]+p2[0])/2,mz=(p1[1]+p2[1])/2;let ux=dx/fw,uz=dz/fw;if(ux*nz-uz*nx<0){ux=-ux;uz=-uz}
  cb({mx,mz,nx,nz,ux,uz,fw,street:[3,5,7,9].some(u=>onRoad(mx+nx*u,mz+nz*u,0))})}}
/* صندوق مدموج: المركز، اتجاه الوش، عرض × ارتفاع × عمق */
function bbox(G,f,off,out,y,w,h,dp){const cx=f.mx+f.ux*off+f.nx*out,cz=f.mz+f.uz*off+f.nz*out,p=(a,b,c)=>[cx+f.ux*a+f.nx*c,y+b,cz+f.uz*a+f.nz*c],UV=[[0,0],[1,0],[1,1],[0,1]],x=w/2,v=h/2,z=dp/2;
 quad(G,[p(-x,-v,z),p(x,-v,z),p(x,v,z),p(-x,v,z)],[f.nx,0,f.nz],UV);quad(G,[p(-x,v,-z),p(-x,v,z),p(x,v,z),p(x,v,-z)],[0,1,0],UV);
 quad(G,[p(-x,-v,-z),p(-x,-v,z),p(-x,v,z),p(-x,v,-z)],[-f.ux,0,-f.uz],UV);quad(G,[p(x,-v,-z),p(x,-v,z),p(x,v,z),p(x,v,-z)],[f.ux,0,f.uz],UV)}
const L2=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
function buildBalconies(){const slab=newG(),rail=newG(),wires=[];
 D.b.forEach((q,bi)=>{const g=(bi*7+(bi>>3))%CFAC.length;if(CFAC[g][0]!=='b'||bKind(q,bi))return;const h=q[5];let done=0;
  faces(q,f=>{if(!f.street||done)return;done=1;for(let y=3.5;y<h-2;y+=3.4)for(const off of[-f.fw*.27,f.fw*.27]){bbox(slab,f,off,.55,y,2.6,.16,1.1);bbox(rail,f,off,1.07,y+1,2.6,.08,.08);for(let k=-1.2;k<=1.21;k+=.4)bbox(rail,f,off+k,1.07,y+.55,.05,.9,.05)}
   if(bi%2===0)for(let n=0;n<3;n++){const y=Math.min(h-1,5+n*1.4),a=[f.mx+f.ux*(n-1)*2+f.nx*.1,y,f.mz+f.uz*(n-1)*2+f.nz*.1],b=[a[0]+f.nx*9+f.ux*3,y-.8,a[2]+f.nz*9+f.uz*3];let p=a;for(let k=1;k<=6;k++){const t=k/6,c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*PI)*.8,a[2]+(b[2]-a[2])*t];wires.push(...p,...c);p=c}}})});
 mk(slab,L2(0xb9aea0),false);mk(rail,L2(0x2b2b2e),false);const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wires,3));S.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0x111111})))}
/* جوامع (قبة ومئذنة) وكنايس (برج وصليب) */
function buildHoly(){const stone=tex('textures/facades/mosque_stone.jpg'),front=tex('textures/facades/fac_mosque.jpg');
 D.b.forEach((q,bi)=>{const k=bKind(q,bi);if(!k)return;const[x,z,r,w,d]=q,G=new THREE.Group(),m=k==='mosque',wall=new THREE.MeshLambertMaterial({map:stone,color:m?0xf0e2c4:0xd9b8a0}),H=m?8:9;
  const add=(geo,mat,px,py,pz)=>{const o=new THREE.Mesh(geo,mat);o.position.set(px,py,pz);G.add(o);return o},green=L2(0x2e7d5b),gold=L2(0xd4a53a),white=L2(0xeee6d2);
  add(new THREE.BoxGeometry(w,H,d),wall,0,H/2,0);
  if(m){for(const[px,pz,ry]of[[0,d/2+.06,0],[0,-d/2-.06,PI],[w/2+.06,0,PI/2],[-w/2-.06,0,-PI/2]])add(new THREE.PlaneGeometry(Math.min(w,d)*.62,H*.95),new THREE.MeshLambertMaterial({map:front}),px,H*.48,pz).rotation.y=ry;
   add(new THREE.SphereGeometry(Math.min(w,d)*.27,20,12,0,PI*2,0,PI/2),green,0,H,0);add(new THREE.ConeGeometry(.15,1.2,8),gold,0,H+Math.min(w,d)*.27+.6,0);
   const tx=w/2-1,tz=d/2-1;add(new THREE.CylinderGeometry(.8,1,20,10),wall,tx,10,tz);add(new THREE.CylinderGeometry(1.35,1.35,.5,10),white,tx,15,tz);add(new THREE.CylinderGeometry(.6,.7,3,10),white,tx,21.5,tz);add(new THREE.ConeGeometry(.85,2.6,10),green,tx,24.3,tz);add(new THREE.TorusGeometry(.4,.09,6,14,PI*1.5),gold,tx,26.2,tz)}
  else{for(const sx of[-1,1]){const tx=sx*(w/2-1.6),tz=d/2-1.6;add(new THREE.BoxGeometry(3,15,3),wall,tx,7.5,tz);add(new THREE.ConeGeometry(2.3,3.2,4),L2(0x8c3b2e),tx,16.6,tz).rotation.y=PI/4;add(new THREE.BoxGeometry(.22,2,.22),gold,tx,19.2,tz);add(new THREE.BoxGeometry(1.2,.22,.22),gold,tx,19.5,tz)}
   add(new THREE.ConeGeometry(Math.min(w,d)*.55,3,4),L2(0x8c3b2e),0,H+1.5,0).rotation.y=PI/4;add(new THREE.BoxGeometry(2,3.2,.2),L2(0x4a2c1a),0,1.6,d/2+.08);add(new THREE.TorusGeometry(1,.14,8,20),gold,0,5.4,d/2+.1);add(new THREE.BoxGeometry(.18,1.7,.1),gold,0,5.4,d/2+.1);add(new THREE.BoxGeometry(1.7,.18,.1),gold,0,5.4,d/2+.1)}
  G.position.set(x,0,z);G.rotation.y=-r*PI/180;S.add(G)})}
/* محلات بيفط على الوشوش اللي على الشارع */
const SHOPS=['market','coffee','pharmacy','barber','butcher','ceramic','electric','library'];
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const OPEN=[];
function buildShops(){const Sg=SHOPS.map(()=>newG()),dark=newG(),wood=newG(),metal=newG(),inCafe=newG(),inMob=newG(),mobSign=newG(),light=newG();let k=0,o=0;
 D.b.forEach((q,bi)=>{if(bKind(q,bi))return;faces(q,f=>{if(f.fw<6||!f.street)return;const n=Math.min(3,Math.floor(f.fw/6)),seg=f.fw/n,UV=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<n;j++){const off=-f.fw/2+seg*(j+.5),sw=Math.min(6.4,seg-.5),Q=(y0,y1,out,wd)=>{const cx=f.mx+f.ux*off+f.nx*out,cz=f.mz+f.uz*off+f.nz*out,a=f.ux*wd/2,b=f.uz*wd/2;return[[cx-a,y0,cz-b],[cx+a,y0,cz+b],[cx+a,y1,cz+b],[cx-a,y1,cz-b]]},N=[f.nx,0,f.nz];
   const open=(k%3===1),mob=open&&(o%2===0);
   if(!open){quad(dark,Q(0,2.55,.05,sw-.6),N,UV);quad(Sg[k%SHOPS.length],Q(2.6,2.6+sw/4,.14,sw),N,UV);k++;continue}k++;o++;
   /* محل مفتوح: خلفية منورة + جنبين + تندة + بنك/ترابيزات */
   quad(mob?inMob:inCafe,Q(.05,2.7,.06,sw-.4),N,UV);for(const e of[-1,1])bbox(dark,f,off+e*(sw/2-.15),.6,1.35,.2,2.7,1.15);bbox(metal,f,off,.75,2.85,sw,.12,1.5);
   quad(mob?mobSign:Sg[1],Q(2.95,2.95+sw/4,.16,sw),N,UV);bbox(light,f,off,1.3,2.74,sw*.8,.07,.08);
   if(mob){bbox(wood,f,off,1,.5,sw*.7,1,.55);for(let p=-sw*.3;p<=sw*.3;p+=.45)bbox(metal,f,off+p,1,1.09,.16,.18,.1)}
   else for(const e of[-sw*.24,sw*.24]){bbox(metal,f,off+e,1.45,.72,.8,.06,.8);bbox(metal,f,off+e,1.45,.36,.08,.72,.08);for(const s2 of[-.62,.62]){bbox(wood,f,off+e+s2,1.45,.45,.42,.07,.42);bbox(wood,f,off+e+s2*1.3,1.45,.75,.07,.6,.42)}}
   OPEN.push({x:f.mx+f.ux*off+f.nx*1.45,z:f.mz+f.uz*off+f.nz*1.45,ux:f.ux,uz:f.uz,h:Math.atan2(f.nx,f.nz),sw,mob})}})});
 const cafe=canvasTex(512,256,g=>{g.fillStyle='#c98a4b';g.fillRect(0,0,512,256);g.fillStyle='#2f6b5e';g.fillRect(0,170,512,86);for(const y of[62,122]){g.fillStyle='#4a2c1a';g.fillRect(20,y,472,8);for(let x=30;x<480;x+=26){g.fillStyle=['#7a1f1f','#d8b26a','#e8e2d0'][(x+y)%3];g.fillRect(x,y-26,14,26)}}g.fillStyle='#fff3c4';g.fillRect(200,8,112,22);g.fillStyle='#4a2c1a';g.font='bold 18px Tahoma';g.textAlign='center';g.fillText('شاي • قهوة • شيشة',256,25)});
 const mobi=canvasTex(512,256,g=>{g.fillStyle='#dfe9f5';g.fillRect(0,0,512,256);for(const y of[30,95,160]){g.fillStyle='#8fa2b8';g.fillRect(12,y+52,488,6);for(let x=24;x<480;x+=40){g.fillStyle='#14161c';g.fillRect(x,y,24,50);g.fillStyle=['#38bdf8','#f472b6','#facc15','#4ade80'][(x+y)%4];g.fillRect(x+3,y+5,18,36)}}});
 const msg=canvasTex(1024,256,g=>{g.fillStyle='#0b3d91';g.fillRect(0,0,1024,256);g.strokeStyle='#ffd24a';g.lineWidth=12;g.strokeRect(10,10,1004,236);g.fillStyle='#fff';g.textAlign='center';g.font='bold 100px Tahoma';g.fillText('📱 موبايلات النجمة',512,130);g.font='bold 52px Tahoma';g.fillStyle='#ffd24a';g.fillText('بيع وصيانة • إكسسوارات • شحن رصيد',512,210)});
 const E=(map,c)=>new THREE.MeshLambertMaterial({map,color:c||0xffffff,emissive:0x333333,side:THREE.DoubleSide});
 Sg.forEach((G,i)=>mk(G,E(tex('textures/shops/'+SHOPS[i]+'.jpg')),false));mk(inCafe,E(cafe),false);mk(inMob,E(mobi),false);mk(mobSign,E(msg),false);
 mk(dark,L2(0x2a211c),false);mk(wood,L2(0x7a4a28),false);mk(metal,L2(0x55606b),false);mk(light,new THREE.MeshBasicMaterial({color:0xfff1b8,side:THREE.DoubleSide}),false)}
function buildCity(){maskBuild();
 const gm=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshLambertMaterial({map:sandTex(),color:0xffffff}));gm.rotation.x=-PI/2;gm.position.set(1500,0,-500);gm.receiveShadow=true;S.add(gm);
 const M=(map,c)=>new THREE.MeshLambertMaterial({map,color:c||0xffffff});
 const stW=m=>{const t=m.material;t.stencilWrite=true;t.stencilRef=1;t.stencilFunc=THREE.AlwaysStencilFunc;t.stencilZPass=THREE.ReplaceStencilOp;m.renderOrder=1},stT=m=>{const t=m.material;t.stencilWrite=true;t.stencilRef=1;t.stencilFunc=THREE.NotEqualStencilFunc;t.stencilFail=t.stencilZFail=t.stencilZPass=THREE.KeepStencilOp;m.renderOrder=2};
 {const _sw=e=>1.75,_so=e=>e[2]/2+0.875,_sm=M(tex('textures/ground/stone.jpg'),0xb0aca4);stT(mk(ribbon(_sw,SWH,3.2,e=>_so(e)),_sm,true));stT(mk(ribbon(_sw,SWH,3.2,e=>-_so(e)),_sm,true));}
 const rd=mk(ribbon(e=>e[2],.05,7),M(tex('textures/ground/asphalt.jpg'),0xbdbdbd),true);rd.material.polygonOffset=true;rd.material.polygonOffsetFactor=-2;rd.material.polygonOffsetUnits=-2;stW(rd);
 const ln=mk(ribbon(e=>e[2]>=11?.35:0,.07,6),new THREE.MeshLambertMaterial({color:0xe8d27a}));ln.material.polygonOffset=true;ln.material.polygonOffsetFactor=-4;ln.material.polygonOffsetUnits=-4;
 const Gs=CFAC.map(()=>newG()),Roof=newG();
 D.b.forEach((q,bi)=>{const[x,z,r,w,d,h]=q,th=-r*PI/180,c=Math.cos(th),s=Math.sin(th),hw=w/2,hd=d/2,kind=bKind(q,bi),G=Gs[(bi*7+(bi>>3))%CFAC.length];
  const co=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);
  for(let i=0;i<4&&!kind;i++){const p1=co[i],p2=co[(i+1)%4],dx=p2[0]-p1[0],dz=p2[1]-p1[1],fw=Math.hypot(dx,dz);let n=[dz/fw,0,-dx/fw];if(n[0]*(p1[0]-x)+n[2]*(p1[1]-z)<0)n=[-n[0],0,-n[2]];
   quad(G,[[p1[0],0,p1[1]],[p2[0],0,p2[1]],[p2[0],h,p2[1]],[p1[0],h,p1[1]]],n,[[0,0],[fw/9,0],[fw/9,h/10.2],[0,h/10.2]])}
  quad(Roof,[[co[0][0],h,co[0][1]],[co[1][0],h,co[1][1]],[co[2][0],h,co[2][1]],[co[3][0],h,co[3][1]]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]])});
 Gs.forEach((G,i)=>mk(G,M(tex('textures/facades/fac_'+CFAC[i]+'.jpg'),0xdcdcdc),false));buildBalconies();buildHoly();buildShops();
 mk(Roof,M(tex('textures/ground/asphalt.jpg'),0x6f6f6f),true);
 {const Apron=newG(),Par=newG(),tanks=[];
  D.b.forEach((q,bi)=>{const[x,z,r,w,d,h]=q,th=-r*PI/180,c=Math.cos(th),sn=Math.sin(th),hw=w/2,hd=d/2,A=3.4,yA=SWH-.03+(bi%9)*.003;
   const co=[[-hw-A,-hd-A],[hw+A,-hd-A],[hw+A,hd+A],[-hw-A,hd+A]].map(([a,b])=>[x+a*c+b*sn,z-a*sn+b*c]);
   quad(Apron,[[co[0][0],yA,co[0][1]],[co[1][0],yA,co[1][1]],[co[2][0],yA,co[2][1]],[co[3][0],yA,co[3][1]]],[0,1,0],co.map(p=>[p[0]/3.2,p[1]/3.2]));
   const k2=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[x+a*c+b*sn,z-a*sn+b*c]);
   for(let i=0;i<4;i++){const p1=k2[i],p2=k2[(i+1)%4],dx=p2[0]-p1[0],dz=p2[1]-p1[1],fw=Math.hypot(dx,dz)||1;let n=[dz/fw,0,-dx/fw];if(n[0]*(p1[0]-x)+n[2]*(p1[1]-z)<0)n=[-n[0],0,-n[2]];
    quad(Par,[[p1[0],h,p1[1]],[p2[0],h,p2[1]],[p2[0],h+.9,p2[1]],[p1[0],h+.9,p1[1]]],n,[[0,0],[fw/3,0],[fw/3,.3],[0,.3]])}
   if(h>9&&Math.random()<.45)tanks.push([x+(Math.random()-.5)*hw*.7,z+(Math.random()-.5)*hd*.7,Math.random()*6.283,.7+Math.random()*.5,h]);
  });
  stT(mk(Apron,M(tex('textures/ground/stone.jpg'),0xc9c4ba),true));
  mk(Par,new THREE.MeshLambertMaterial({color:0x7d7a72}),true);
  {const Tank=newG();
   for(const tk of tanks){const[tx,tz,tr,ts,ty]=tk,w=1.5*ts,d=1.5*ts,hh=1.5*ts,ca=Math.cos(tr),sa=Math.sin(tr),y0=ty+.9;
    const co=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[tx+a*ca+b*sa,tz-a*sa+b*ca]);
    for(let i=0;i<4;i++){const p1=co[i],p2=co[(i+1)%4],dx=p2[0]-p1[0],dz=p2[1]-p1[1],fw=Math.hypot(dx,dz)||1;let n=[dz/fw,0,-dx/fw];if(n[0]*(p1[0]-tx)+n[2]*(p1[1]-tz)<0)n=[-n[0],0,-n[2]];
     quad(Tank,[[p1[0],y0,p1[1]],[p2[0],y0,p2[1]],[p2[0],y0+hh,p2[1]],[p1[0],y0+hh,p1[1]]],n,[[0,0],[1,0],[1,1],[0,1]])}
    quad(Tank,[[co[0][0],y0+hh,co[0][1]],[co[1][0],y0+hh,co[1][1]],[co[2][0],y0+hh,co[2][1]],[co[3][0],y0+hh,co[3][1]]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);
   }
   if(tanks.length)mk(Tank,new THREE.MeshLambertMaterial({color:0x3b4048}),true);
  }
 }
 buildCurbs()}
/* ===== الشجر والإشارات والأغراض ===== */
function placeProps(){const o0=D.s[0],byD=(a,b)=>Math.hypot(a[0]-o0[0],a[1]-o0[1])-Math.hypot(b[0]-o0[0],b[1]-o0[1]),G=k=>GM[k];
 const pc=sampleSides(13,16,1).sort(byD).slice(0,300);['p_palm1','p_palm2','p_palm3'].forEach((k,i)=>inst(G('models2/'+k),pc.filter((_,n)=>n%3===i).map(p=>[p[0],p[1],p[2],rnd(.85,1.25)])));
 inst(G('models3/props/tree'),sampleSides(8,40,.4).sort(byD).slice(0,40).map(p=>[p[0],p[1],p[2],rnd(.6,.85)]));
 inst(G('models2/p_bench'),sampleSides(13,60,.6).sort(byD).slice(0,20).map(p=>[p[0],p[1],Math.atan2(p[3]*Math.cos(p[4]),-p[3]*Math.sin(p[4])),1]));
 inst(G('models2/p_dumpster'),sampleSides(8,45,.5).sort(byD).slice(0,24).map(p=>[p[0],p[1],p[2],1]));
 inst(G('models2/p_cabinet'),sampleSides(8,70,.4).sort(byD).slice(0,12).map(p=>[p[0],p[1],p[2],1]));
 const mh=[];D.e.forEach(e=>{if(e[2]<8)return;const q=e[3];for(let k=0;k+3<q.length;k+=2)if(Math.random()<.06){const x=(q[k]+q[k+2])/2,z=(q[k+1]+q[k+3])/2;if(Math.hypot(x-o0[0],z-o0[1])<700&&!nearStop(x,z,20))mh.push([x,z,Math.random()*6,1,.06])}});inst(G('models2/p_manhole'),mh.slice(0,14));
 const wk=sampleSides(11,60,1).filter(p=>!nearStop(p[0],p[1],45)).sort(byD).filter((p,k)=>k%6===0).slice(0,3),jr=[],cn=[];
 wk.forEach(p=>{const a=p[4],tx=Math.sin(a),tz=Math.cos(a),ix=p[3]*tz,iz=-p[3]*tx;for(let k=0;k<4;k++){const x=p[0]+tx*k*3.25,z=p[1]+tz*k*3.25;if(!onRoad(x,z,.6)&&!inBld(x,z,.5))jr.push([x,z,a-PI/2,1])}
  for(let k=0;k<5;k++){const x=p[0]+tx*(13.4+k*1.7)+ix*(.5+.38*k),z=p[1]+tz*(13.4+k*1.7)+iz*(.5+.38*k);if(!inBld(x,z,.5))cn.push([x,z,0,1])}});
 inst(G('models2/p_jersey'),jr);inst(G('models2/p_cone'),cn);
 const tl=[];ADJ.forEach((a,n)=>{if(a.length<3)return;let bw=0;a.forEach(([ei])=>{bw=Math.max(bw,D.e[ei][2])});if(bw<11)return;const p=D.n[n],f=freeSpot(p[0],p[1],bw/2+3,45,1,.3);if(f&&!nearStop(f[0],f[1],8))tl.push([f[0],f[1],Math.atan2(p[0]-f[0],p[1]-f[1]),1.15])});inst(G('models2/p_tlight'),tl.sort(byD).slice(0,40));
 inst(G('models2/p_kiosk'),STOPS.map(s=>{const f=freeSpot(s.x+s.tx*18,s.z+s.tz*18,0,30,1,.8);return f?[f[0],f[1],Math.atan2(s.px-f[0],s.pz-f[1]),1]:null}).filter(Boolean));
 inst(G('models2/p_pharm'),[0,2].map(i=>{const s=STOPS[i],f=freeSpot(s.x-s.tx*20,s.z-s.tz*20,0,35,1,3.5);return f?[f[0],f[1],Math.atan2(s.px-f[0],s.pz-f[1]),1]:null}).filter(Boolean))}
/* ===== الحلقة الرئيسية ===== */
function setup(){buildCity();BUS=new THREE.Group();S.add(BUS);for(const k in V3){const d=V3[k];if(d.n2)buildTplN2(k,'models2/'+d.n2,d.len,{nm:d.nm,cap:d.cap,price:d.price,cp:d.cp});else buildTplM3(k)}for(const k in N2L){const q=N2SHOP[k];buildTplN2(k,null,null,q?{nm:q[2],cap:q[1],price:q[0],cp:/bus/.test(k)?'bus':/tuk/.test(k)?'tuk':'car'}:null)}
 if(!TPL.micro)throw new Error('موديل الميكروباص مش موجود');
 for(const k in DOORS)if(TPL[k])addDoor(TPL[k]);setupStops();placeProps();buildBumps();buildShow();garSpots().forEach((s,i)=>GARS.push(buildGarage(s,i)));SKY0=S.background;FOG0=S.fog;
 const g0=GARS[0];if(g0){{const di=Math.max(-.4,GD/2-5.3/2-1.2);st.x=g0.sp.x+g0.sp.fx*di;st.z=g0.sp.z+g0.sp.fz*di}st.h=Math.atan2(-g0.sp.fx,-g0.sp.fz)}else{const s0=STOPS[0];st.x=s0.px+s0.rx*s0.w*.2;st.z=s0.pz+s0.rz*s0.w*.2;st.h=Math.atan2(s0.tx,s0.tz)}
 setVeh(SAVE.cur);BUS.position.set(st.x,0,st.z);BUS.rotation.y=st.h;st.t=0;for(let i=0;i<38;i++)spawnCar();spawnWalkers(48);newRoute();st.mode='ready'}
function hud(){if(st.mode!=='drive'&&st.mode!=='board')return;const fx=Math.sin(st.h),fz=Math.cos(st.h),s=STOPS[st.t];rT-=.016;if(rT<=0){rT=4;newRoute()}while(PATH.length>1&&Math.hypot(PATH[0][0]-st.x,PATH[0][1]-st.z)<30)PATH.shift();
 const w=PATH.find(p=>Math.hypot(p[0]-st.x,p[1]-st.z)>40)||[s.px,s.pz],vx=w[0]-st.x,vz=w[1]-st.z,ang=Math.atan2(-vx*fz+vz*fx,vx*fx+vz*fz),dist=Math.hypot(s.px-st.x,s.pz-st.z);
 $('goal').innerHTML='<span id="arrow" style="transform:rotate('+(ang*180/PI)+'deg)">⬆</span> '+s.n+' · '+(dist>1000?(dist/1000).toFixed(1)+' كم':Math.round(dist)+' م');
 $('money').textContent=st.money+' ج';$('pax').textContent='الركاب: '+st.pax+'/'+st.cap;$('spd').textContent=Math.round(Math.abs(st.v)*3.6)+' كم/س';STOPS.forEach((q,i)=>{const dd=Math.hypot(st.x-q.px,st.z-q.pz);q.beam.visible=i===st.t&&dd>26&&dd<85;if(q.beam.visible)q.beam.material.opacity=.18*Math.min(1,(dd-26)/25)*Math.min(1,(85-dd)/20)});if(++mf%3===0)drawMap()}
/* ===== دريفت: دخان وعلامات كاوتش ===== */
const SMK=[],SMT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(235,235,235,.9)');gr.addColorStop(1,'rgba(235,235,235,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function smoke(x,y,z,col,vy){let s=SMK.find(q=>!q.visible);if(!s){if(SMK.length>=46)return;s=new THREE.Sprite(new THREE.SpriteMaterial({map:SMT,transparent:true,depthWrite:false,opacity:.5,color:0xdddddd}));SMK.push(s);S.add(s)}s.visible=true;s.position.set(x,y,z);s.material.color.set(col||0xdddddd);s.userData={t:0,vx:rnd(-.6,.6),vz:rnd(-.6,.6),vy:vy||.8};s.scale.setScalar(.8)}
function smokeStep(dt){for(const s of SMK){if(!s.visible)continue;const u=s.userData;u.t+=dt;s.position.x+=u.vx*dt;s.position.z+=u.vz*dt;s.position.y+=dt*(u.vy||.8);s.scale.setScalar(.8+u.t*2.4);s.material.opacity=Math.max(0,.5*(1-u.t/1.1));if(u.t>1.1)s.visible=false}}
const MRK=[];let mrkI=0;function mark(x,z,h){const k=mrkI++%110;let m=MRK[k];if(!m){m=new THREE.Mesh(new THREE.PlaneGeometry(.34,.9),new THREE.MeshBasicMaterial({color:0x0d0d0d,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));m.rotation.order='YXZ';m.rotation.x=-PI/2;S.add(m);MRK[k]=m}m.position.set(x,.09,z);m.rotation.y=h}
/* ===== تصادم المباني (بيطلّعك برّه المبنى زي الحيطة) ===== */
function satPush(x,z,h,hw,hl,B){const bf=[Math.sin(h),Math.cos(h)],bs=[Math.cos(h),-Math.sin(h)],axes=[B.a,B.b,bf,bs],dx=x-B.x,dz=z-B.z;let best=1e9,bn=null;
 for(const a of axes){const rb=Math.abs(a[0]*B.a[0]+a[1]*B.a[1])*B.ha+Math.abs(a[0]*B.b[0]+a[1]*B.b[1])*B.hb,rc=Math.abs(a[0]*bs[0]+a[1]*bs[1])*hw+Math.abs(a[0]*bf[0]+a[1]*bf[1])*hl,d=dx*a[0]+dz*a[1],ov=rb+rc-Math.abs(d);if(ov<=0)return null;if(ov<best){best=ov;const sg=d<0?-1:1;bn=[a[0]*sg,a[1]*sg]}}
 return[bn[0]*best,bn[1]*best]}
function obbPush(x,z,h,hw,hl){let px=0,pz=0,hit=false;const cx=Math.floor(x/40),cz=Math.floor(z/40);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const bi of BGR.get(key(cx+i,cz+j))||[]){const q=D.b[bi],th=-q[2]*PI/180,c=Math.cos(th),s=Math.sin(th),r=satPush(x,z,h,hw,hl,{x:q[0],z:q[1],a:[c,-s],b:[s,c],ha:q[3]/2,hb:q[4]/2});if(r){px+=r[0];pz+=r[1];hit=true}}
 if(st.mode==='drive')for(const gg of GARS){const sp=gg.sp,r=satPush(x,z,h,hw,hl,{x:sp.x,z:sp.z,a:[sp.fx,sp.fz],b:[-sp.fz,sp.fx],ha:GD/2,hb:GW/2});if(r){px+=r[0];pz+=r[1];hit=true}}
 return hit?[px,pz]:null}
function bldPush(x,z,r){let px=0,pz=0,hit=false;const cx=Math.floor(x/40),cz=Math.floor(z/40);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const bi of BGR.get(key(cx+i,cz+j))||[]){const q=D.b[bi],th=-q[2]*PI/180,c=Math.cos(th),s=Math.sin(th),dx=x-q[0],dz=z-q[1],lx=dx*c-dz*s,lz=dx*s+dz*c,hw=q[3]/2+r,hd=q[4]/2+r;
  if(Math.abs(lx)<hw&&Math.abs(lz)<hd){const ox=hw-Math.abs(lx),oz=hd-Math.abs(lz);let nx=0,nz=0,pen;if(ox<oz){nx=Math.sign(lx)||1;pen=ox}else{nz=Math.sign(lz)||1;pen=oz}px+=(nx*c+nz*s)*pen;pz+=(-nx*s+nz*c)*pen;hit=true}}
 return hit?[px,pz]:null}
/* ===== مطبّات (صناعية حقيقية بخطوط أصفر وأسود) ===== */
const BUMPS=[];
function bumpTex(){const c=document.createElement('canvas');c.width=64;c.height=128;const q=c.getContext('2d');for(let y=0;y<128;y+=32){q.fillStyle='#f2c200';q.fillRect(0,y,64,16);q.fillStyle='#1b1b1b';q.fillRect(0,y+16,64,16)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t}
function buildBumps(){const BT=bumpTex(),o0=D.s[0],nodeNear=(x,z)=>{for(const[n,a]of ADJ)if(a.length>=3){const p=D.n[n];if(Math.hypot(p[0]-x,p[1]-z)<24)return true}return false};let n=0;
 D.e.forEach((e,ei)=>{if(e[2]<8||e[2]>16||n>=26)return;const q=e[3],L=ECUM[ei][ECUM[ei].length-1];if(L<70)return;const s=L*(.3+Math.random()*.4);let k=0;const cm=ECUM[ei];while(k<cm.length-2&&cm[k+1]<s)k++;
  const u=(s-cm[k])/((cm[k+1]-cm[k])||1),x1=q[k*2],z1=q[k*2+1],x2=q[k*2+2],z2=q[k*2+3],l=Math.hypot(x2-x1,z2-z1)||1,tx=(x2-x1)/l,tz=(z2-z1)/l,x=x1+(x2-x1)*u,z=z1+(z2-z1)*u,w=e[2];
  if(Math.hypot(x-o0[0],z-o0[1])>800||nearStop(x,z,40)||nodeNear(x,z)||Math.random()<.35)return;const nx=-tz,nz=tx;
  for(const sd of[-1,1])if(!onRoad(x+nx*sd*(w/2-.8),z+nz*sd*(w/2-.8),0))return;
  const len=w*.94,tt=BT.clone();tt.needsUpdate=true;tt.repeat.set(1,Math.max(2,Math.round(len/.7)));const gm=new THREE.CylinderGeometry(.55,.55,len,14);gm.rotateZ(PI/2);const m=new THREE.Mesh(gm,new THREE.MeshLambertMaterial({map:tt}));
  m.scale.set(1,.2,1);m.position.set(x,.05,z);m.rotation.y=Math.atan2(tx,tz)+PI;m.receiveShadow=true;S.add(m);BUMPS.push({x,z,nx,nz,tx,tz,half:len/2,hit:false});n++})}
function bumpStep(dt){for(const b of BUMPS){const dx=st.x-b.x,dz=st.z-b.z;if(dx*dx+dz*dz>(b.half+4)*(b.half+4))continue;const al=dx*b.tx+dz*b.tz,lt=dx*b.nx+dz*b.nz;
  if(Math.abs(lt)<b.half&&Math.abs(al)<1.1){if(!b.hit&&Math.abs(st.v)>1.5){b.hit=true;st.byv=(st.byv||0)+Math.min(1.4,Math.abs(st.v)*.1);st.shk=Math.min(.35,Math.abs(st.v)*.02)}}else if(Math.abs(al)>2)b.hit=false}
 st.by=st.by||0;st.byv=st.byv||0;st.byv-=(60*st.by+5*st.byv)*dt;st.by+=st.byv*dt;if(st.by<0){st.by=0;st.byv=Math.max(0,st.byv)}if(st.by>.25)st.by=.25}
function driveStep(dt,rdt){const up=K.w||K.arrowup,dn=K.s||K.arrowdown,l=K.a||K.arrowleft,r=K.d||K.arrowright,hb=!!(K.hbk||K[' ']);
 if(st.crashT>0)st.crashT-=dt;let sIn=(l?1:0)-(r?1:0);if(!sIn)sIn=STEER_AX;st.steer+=(sIn-st.steer)*Math.min(1,dt*8);
 let fx=Math.sin(st.h),fz=Math.cos(st.h),lx=Math.cos(st.h),lz=-Math.sin(st.h);let vf=st.vx*fx+st.vz*fz,vl=st.vx*lx+st.vz*lz;
 if(up&&st.crashT<=.9)vf+=(vf<8?12:7)*dt;else if(dn)vf-=(vf>0?24:7)*dt;else vf-=Math.sign(vf)*Math.min(Math.abs(vf),3.5*dt);
 if(hb&&Math.abs(vf)>1)vf-=Math.sign(vf)*Math.min(Math.abs(vf),6*dt);vf=Math.max(-6,Math.min(vf,st.vmax*(1-.12*st.dmg)));
 const dr=(hb&&Math.abs(vf)>5)||(st.drift&&Math.abs(vf)>8&&Math.abs(st.steer)>.25),vx0=fx*vf+lx*vl,vz0=fz*vf+lz*vl,sf=Math.min(1,Math.abs(vf)/5)*Math.sign(vf);
 st.h+=st.steer*dt*1.15*sf*(1-.4*Math.min(1,Math.abs(vf)/25))*(dr?(hb?1.9:1.5):1);
 fx=Math.sin(st.h);fz=Math.cos(st.h);lx=Math.cos(st.h);lz=-Math.sin(st.h);let nf=vx0*fx+vz0*fz,nl=vx0*lx+vz0*lz;nl*=Math.exp(-(dr?(hb?.45:1.3):12)*dt);if(dr)nf*=Math.exp(-.12*dt);
 st.vx=fx*nf+lx*nl;st.vz=fz*nf+lz*nl;st.v=nf;st.sl=nl;st.x+=st.vx*dt;st.z+=st.vz*dt;
 {const hw=BINST.w/2+.05,hl=BINST.l*.3;let gt=0;for(const a of[-1,1])for(const b of[-1,1]){if(swk(st.x+Math.cos(st.h)*hw*a+Math.sin(st.h)*hl*b,st.z-Math.sin(st.h)*hw*a+Math.cos(st.h)*hl*b)){gt=SWH;}}if(st.gprev!==undefined&&gt!==st.gprev&&Math.abs(st.v)>6){st.shk=Math.min(.5,Math.abs(st.v)*.03);st.byv=(st.byv||0)+Math.min(1,Math.abs(st.v)*.06)}st.gprev=gt;st.gy=(st.gy||0)+(gt-(st.gy||0))*Math.min(1,dt*(gt>(st.gy||0)?30:11))}
 bumpStep(dt);
 const pr=Math.max(1.3,BINST.l*.36),bp=obbPush(st.x,st.z,st.h,BINST.w/2*.92,BINST.l/2*.92);
 if(bp){st.x+=bp[0];st.z+=bp[1];const bn=Math.hypot(bp[0],bp[1])||1,nx=bp[0]/bn,nz=bp[1]/bn,vn=st.vx*nx+st.vz*nz;if(vn<0){st.vx-=vn*nx*1.4;st.vz-=vn*nz*1.4;st.v=st.vx*fx+st.vz*fz;if(-vn>5&&st.bump<=0)wallCrash(nx,nz,-vn)}}
 const still=bp&&obbPush(st.x,st.z,st.h,BINST.w/2*.92,BINST.l/2*.92);if(still&&st.lx!==undefined){st.x=st.lx;st.z=st.lz;st.vx*=.2;st.vz*=.2;st.v*=.2}else{st.lx=st.x;st.lz=st.z}
 for(const c of cars){const d=Math.hypot(c.x-st.x,c.z-st.z);if(d<12){const hit=boxHit(c);if(hit){const[nx,nz,pen]=hit;st.x-=nx*pen;st.z-=nz*pen;const closing=(st.vx-c.fx*c.sp)*nx+(st.vz-c.fz*c.sp)*nz;
   if(closing>4&&st.bump<=0)crash(c,closing);else{if(closing>0){st.vx-=nx*closing;st.vz-=nz*closing;st.v=st.vx*fx+st.vz*fz}if(st.bump<=0&&closing>.6){st.bump=.8;if(window.SND)SND.scrape(closing);toast('حكّيت فيه.. خلّي بالك')}}}}if(d>340)respawn(c)}
 st.bump-=dt;st.cool-=dt;st.gcool-=dt;const s=STOPS[st.t];if(st.cool<=0&&Math.hypot(st.x-s.px,st.z-s.pz)<18&&Math.abs(st.v)<3){stopHere();return}
 if(st.gcool<=0)for(const g of GARS){const dx=st.x-g.px,dz=st.z-g.pz;if(dx*dx+dz*dz<121&&Math.abs(st.v)<9&&(Math.sin(st.h)*-g.sp.fx+Math.cos(st.h)*-g.sp.fz)>.5){startGarage(g);return}}
 BUS.position.set(st.x,(st.gy||0)+(st.by||0),st.z);BUS.rotation.y=st.h;BUS.rotation.z=-st.steer*.02*Math.min(1,Math.abs(st.v)/10)-Math.max(-.05,Math.min(.05,nl*.006));wheelStep(BINST,st.v,st.steer,dt);
 if(Math.abs(nl)>2.2&&Math.abs(nf)>4){st.dm=(st.dm||0)-dt;if(st.dm<=0){st.dm=.07;for(const sx of[-1,1]){const w=dW(sx*BINST.w*.4,.1,-BINST.l*.3);smoke(w.x,.2,w.z);if(Math.random()<.5)mark(w.x,w.z,st.h-Math.atan2(nl,Math.abs(nf))*.5)}}}if(st.dmg>.25){st.dsm=(st.dsm||0)-dt;if(st.dsm<=0){st.dsm=st.dmg>.6?.08:.18;const w=dW(0,BINST.t.hh*.45,BINST.l*.4);smoke(w.x,w.y,w.z,st.dmg>.6?0x2a2a2a:0xc4c4c4,1.4)}}smokeStep(dt);
 if(st.cp){const T=BINST.t,k=T.cp,e=dW(k==='tuk'?0:T.w*.22,k==='bus'?2.1:k==='micro'?1.55:k==='tuk'?1.3:1.18,k==='bus'?2.3:k==='micro'?.95:k==='tuk'?.2:.3),a=st.h+st.steer*.14;C.position.copy(e);C.lookAt(e.x+Math.sin(a)*10,e.y-.1,e.z+Math.cos(a)*10);C.fov=70}
 else if(st.crashT>0){const px=-st.cnz,pz=st.cnx,sh=st.crashT*.25;C.position.set(st.cx+px*6.5+rnd(-sh,sh),1.9,st.cz+pz*6.5+rnd(-sh,sh));C.lookAt(st.cx,1,st.cz)}
 else{const cp=new THREE.Vector3(st.x-fx*(BINST.l*1.8),3.9,st.z-fz*(BINST.l*1.8));C.position.lerp(cp,1-Math.exp(-6*dt));C.lookAt(st.x+fx*8+lx*nl*.35,1.7,st.z+fz*8+lz*nl*.35);C.fov=55+Math.abs(st.v)*.5+(dr?4:0)}if(st.shk>0){const s=st.shk*.25;C.position.x+=rnd(-s,s);C.position.y+=rnd(-s,s);st.shk-=dt*1.5}C.updateProjectionMatrix()}
const clock=new THREE.Clock();
let FT=0,FC=0,PRX=R.getPixelRatio();
function perf(rdt){FT+=rdt;if(++FC>=90){const avg=FT/FC;FT=0;FC=0;if(avg>.034&&PRX>1){PRX=Math.max(1,PRX-.25);R.setPixelRatio(PRX);R.setSize(innerWidth,innerHeight)}}}
function loop(){requestAnimationFrame(loop);const raw=Math.min(clock.getDelta(),.2);perf(raw);if(st.mode==='load'||st.mode==='ready')return;if(BM.open&&st.mode==='drive'){R.render(S,C);return}
 if(st.slowT>0){st.slowT-=raw;if(st.slowT<=0)st.slow=1}
 const rdt=Math.min(raw,MAXSTEP),NS=raw>MAXSTEP?Math.min(MAXSUB,Math.max(1,Math.ceil(raw/MAXSTEP-.0001))):1,sdt=Math.min(MAXSTEP,raw/NS);
 for(let _s=0;_s<NS;_s++){const dt=sdt*st.slow;st.time+=dt;
  if(st.mode!=='show'){peopleUpdate(dt);WK.forEach(w=>walkStep(w,dt));cars.forEach(c=>carStep(c,dt));carsCollide();sparkStep(dt);debStep(dt)}
  fitGarage();if(st.mode==='show')showStep(dt);else if(st.mode==='garin'||st.mode==='gwait'||st.mode==='gar'||st.mode==='garout')garageStep(dt);else if(st.mode==='board')updateBoard(dt);else if(st.mode==='drive')driveStep(dt,rdt);
 }
 auUpdate(rdt);
 if(st.mode!=='show'){sun.position.set(st.x-70,90,st.z-50);sun.target.position.set(st.x,0,st.z)}hud();if(st.cp&&st.mode==='drive'){const T=BINST.t,kmh=Math.abs(st.v)*3.6,gear=Math.min(5,1+Math.floor(kmh/26)),rpm=900+((kmh-(gear-1)*26)/26)*3800+(K.w?250:0);cpSet(true,T.cp);updCockpit(kmh,rpm);cpRot(rdt)}else if(CPK.shown)cpSet(false);R.render(S,C)}
async function boot(){try{const paths=[];for(const k in V3){const d=V3[k],p=d.n2?('models2/'+d.n2):('models3/vehicles/'+d.f);if(!paths.includes(p))paths.push(p)}for(const k in N2L){const p='models2/n_'+k;if(!paths.includes(p))paths.push(p)};
 ['p_palm1','p_palm2','p_palm3','p_tlight','p_busstop','p_kiosk','p_bench','p_cabinet','p_cone','p_jersey','p_manhole','p_pharm','p_dumpster'].forEach(k=>paths.push('models2/'+k));
 ['kit_unfinished','kit_balcony','kit_ac','kit_dish','kit_tank','kit_bulkhead','kit_shelter','kit_platform'].forEach(k=>paths.push(k));
 STN.forEach(s2=>paths.push(s2.file));
 paths.push('models3/props/tree','models3/world/garage_interior');UEW.forEach(f=>paths.push('models3/characters/'+f.file));UEO.forEach(f=>{const p='models2/'+f.file;if(!paths.includes(p))paths.push(p)});
 LOADT=paths.length;__prog(35,'بحمّل الموديلات…');await ldAll(paths);__prog(92,'بجهّز الشخصيات…');await setupChars();await loadPeople();__prog(95,'ببني المدينة والجراجات…');await new Promise(r=>setTimeout(r,60));setup();
 if(FAILS.length)__err('موديلات ما اتحمّلتش: '+FAILS.slice(0,8).join(' | '));__prog(100,'جاهز يا أسطى');$('go').style.display='inline-block'}catch(e){__err('خطأ في التحميل: '+(e&&e.message||e));console.error(e)}}
$('go').onclick=()=>{try{auInit();auApply();auBtn();const de=document.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;if(rf&&!document.fullscreenElement&&!document.webkitFullscreenElement){const pr=rf.call(de,{navigationUI:'hide'});if(pr&&pr.catch)pr.catch(()=>{});}if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}catch(e){}$('start').style.display='none';$('fade').style.opacity=1;setTimeout(()=>$('fade').style.opacity=0,60);enterShow()};
loop();boot();
