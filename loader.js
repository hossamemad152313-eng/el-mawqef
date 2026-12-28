/* مشهد التحميل: القاهرة بالليل والميكروباص ماشي (رسم خفيف يشتغل وإحنا بنحمّل) */
(()=>{const cv=document.getElementById('intro3'),g=cv.getContext('2d'),S0=document.getElementById('start');let t=0,last=performance.now();
const rnd=i=>{const x=Math.sin(i*127.1)*43758.5;return x-Math.floor(x)};
function city(W,H,base,speed,h,col,win,seed){const w=W/9;for(let i=-1;i<12;i++){const k=Math.floor(t*speed/w)+i,x=i*w-(t*speed)%w,bh=h*(.45+rnd(k+seed)*.55);g.fillStyle=col;g.fillRect(x,base-bh,w*.92,bh);
 if(win){g.fillStyle=win;for(let a=0;a<4;a++)for(let b=0;b<bh/(H*.05)-1;b++)if(rnd(k*31+a*7+b*3+seed)>.62)g.fillRect(x+w*.1+a*w*.2,base-bh+H*.02+b*H*.05,w*.09,H*.022)}
 if(rnd(k*5+seed)>.82){g.fillStyle=col;g.fillRect(x+w*.4,base-bh-H*.14,w*.1,H*.14);g.beginPath();g.arc(x+w*.45,base-bh-H*.14,w*.1,Math.PI,0);g.fill()}}}
function draw(now){if(!S0||getComputedStyle(S0).display==='none')return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 const W=cv.width=Math.min(1100,innerWidth),H=cv.height=Math.round(W*innerHeight/innerWidth),road=H*.8;
 const sk=g.createLinearGradient(0,0,0,road);sk.addColorStop(0,'#070b22');sk.addColorStop(.65,'#3a1c46');sk.addColorStop(1,'#d8663a');g.fillStyle=sk;g.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+(.3+.5*Math.abs(Math.sin(t+i)))+')';g.fillRect(rnd(i)*W,rnd(i+99)*H*.4,1.5,1.5)}
 g.fillStyle='#ffe9b0';g.beginPath();g.arc(W*.84,H*.17,H*.06,0,7);g.fill();
 city(W,H,road,12,H*.42,'#24143a',null,3);city(W,H,road,45,H*.34,'#120c1c','#ffcf6a',41);
 g.fillStyle='#1b1a1f';g.fillRect(0,road,W,H-road);g.fillStyle='#ffd24a';for(let x=-(t*W*.5)%(W*.14);x<W;x+=W*.14)g.fillRect(x,road+(H-road)*.55,W*.07,H*.012);
 const s=H*.0022,x=W*(.14+.03*Math.sin(t*.7)),y=road+(H-road)*.45+Math.sin(t*14)*s*1.2;g.save();g.translate(x,y);g.scale(s,s);
 const beam=g.createLinearGradient(170,0,430,0);beam.addColorStop(0,'rgba(255,240,180,.55)');beam.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=beam;g.beginPath();g.moveTo(170,-34);g.lineTo(430,-70);g.lineTo(430,16);g.closePath();g.fill();
 g.fillStyle='#eef1f5';g.beginPath();g.moveTo(0,-8);g.lineTo(0,-88);g.quadraticCurveTo(4,-100,22,-100);g.lineTo(128,-100);g.quadraticCurveTo(160,-80,170,-46);g.lineTo(174,-8);g.closePath();g.fill();
 g.fillStyle='#16324c';for(const[a,w]of[[10,32],[48,32],[86,30]])g.fillRect(a,-90,w,34);g.beginPath();g.moveTo(122,-90);g.lineTo(130,-90);g.lineTo(156,-56);g.lineTo(122,-56);g.fill();
 g.fillStyle='#e63946';g.fillRect(0,-46,170,9);g.fillStyle='#ffd24a';g.fillRect(0,-37,172,4);g.fillStyle='#fff2a8';g.fillRect(164,-34,10,11);
 for(const a of[36,136]){g.save();g.translate(a,-6);g.rotate(t*12);g.fillStyle='#0c0c0f';g.beginPath();g.arc(0,0,19,0,7);g.fill();g.fillStyle='#9aa3ad';g.beginPath();g.arc(0,0,8,0,7);g.fill();g.fillStyle='#444';g.fillRect(-8,-1.5,16,3);g.restore()}
 g.restore();g.strokeStyle='rgba(180,200,255,.28)';g.beginPath();for(let i=0;i<70;i++){const rx=(rnd(i)*W+t*-60)%W,ry=(rnd(i+7)*H+t*H*(1+rnd(i)))%H;g.moveTo((rx+W)%W,ry);g.lineTo((rx+W)%W-3,ry+12)}g.stroke();
 requestAnimationFrame(draw)}
requestAnimationFrame(draw)})();
