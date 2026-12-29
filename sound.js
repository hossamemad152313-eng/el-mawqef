/* أصوات العربية بالكود، وأصوات الشارع من تسجيلات حقيقية */
(()=>{
let A=null,M,noise,E,SK,TR=[];
const G=(v,to)=>{const g=A.createGain();g.gain.value=v;g.connect(to||M);return g},F=(type,f,q,to)=>{const n=A.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n};
const osc=(type,f,to)=>{const o=A.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);o.start();return o},nz=to=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;s.connect(to);s.start(0,Math.random());return s};
const set=(p,v,t)=>p.setTargetAtTime(v,A.currentTime,t||.05);
function init(){if(A||!AU.ready)return;A=AU.ctx;M=AU.m;noise=auNoiseBuf();
 /* نسكّت أصوات النغمة القديمة */
 for(const n of[AU.eng&&AU.eng.eg,AU.screech&&AU.screech.g,AU.drift&&AU.drift.g,AU.drift&&AU.drift.sg,AU.engN&&AU.engN.ng])try{n.disconnect()}catch(e){}
 /* محرك ديزل: نبضات الاشتعال + دمدمة */
 const out=G(0),lp=F('lowpass',400,.7,out),sh=A.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(3*x)}sh.curve=cv;sh.connect(lp);
 const am=G(.6,sh),re=new Float32Array([0,1,.7,.55,.3,.35,.15,.2]),o1=osc('sine',40,am),o2=osc('sine',20,am);o1.setPeriodicWave(A.createPeriodicWave(re,new Float32Array(8)));
 const rumble=G(.35,am),rf=F('lowpass',180,1,rumble);nz(rf);const fire=A.createGain();fire.gain.value=.35;fire.connect(am.gain);const fo=osc('square',20,fire);E={out,lp,o1,o2,fo};
 /* تفحيط: احتكاك كاوتش = ضوضاء في رنّات ضيقة بتترعش */
 const sg=G(0),fs=[[980,22,1],[1430,30,.7],[2150,18,.35]].map(([f,q,v])=>{const g=G(v*3.2,sg),b=F('bandpass',f,q,g);nz(b);return[b,f]});const hiss=G(.12,sg),hf=F('highpass',2500,.5,hiss);nz(hf);SK={g:sg,fs};
 /* عربيات حواليك */
 for(let i=0;i<3;i++){const g=G(0),l=F('lowpass',220,1,g),o=osc('sawtooth',55,l);TR.push({g,o})}
 loadRec();street()}
/* صوت الشارع: زحمة بعيدة، عربيات بتعدّي، كلاكسات، موتوسيكلات، ولغط ناس */
let SG=null,VOX=[];
async function street(){SG=G(0);const roar=(f,q,v,type)=>{const g=G(v,SG),b=F(type||'lowpass',f,q,g);nz(b);const l=osc('sine',.07+Math.random()*.11,G(v*.45,g.gain));};roar(240,.4,.55);roar(900,.6,.09,'bandpass');roar(3200,.5,.012,'bandpass');
 for(const n of['m1','m2','m3','f1','f2','f3'])try{const r=await fetch('audio/voice_'+n+'.ogg');VOX.push(await A.decodeAudioData(await r.arrayBuffer()))}catch(e){}
 setInterval(event,420)}
const pan=(x,to)=>{if(!A.createStereoPanner)return to;const p=A.createStereoPanner();p.pan.value=x;p.connect(to);return p};
function honk(t,vol,to){const f=300+Math.random()*170,l=F('lowpass',2100,.8,to),g=A.createGain();g.connect(l);const pat=[[0,.45],[0,.12,.2,.12],[0,.1,.16,.1,.32,.3]][Math.random()*3|0];g.gain.value=0;
 for(let i=0;i<pat.length;i+=2){g.gain.setValueAtTime(0,t+pat[i]);g.gain.linearRampToValueAtTime(vol,t+pat[i]+.015);g.gain.setValueAtTime(vol,t+pat[i]+pat[i+1]);g.gain.linearRampToValueAtTime(0,t+pat[i]+pat[i+1]+.03)}
 for(const m of[1,1.19,2.01]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f*m;o.detune.value=Math.random()*14-7;o.connect(g);o.start(t);o.stop(t+1)}}
function passby(t,moto){const d=moto?3.2:2.4,g=A.createGain(),side=Math.random()<.5?-1:1,p=A.createStereoPanner?A.createStereoPanner():null;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(moto?.11:.2,t+d*.5);g.gain.exponentialRampToValueAtTime(.001,t+d);if(p){p.pan.setValueAtTime(-side,t);p.pan.linearRampToValueAtTime(side,t+d);g.connect(p);p.connect(SG)}else g.connect(SG);
 const f=F('lowpass',moto?900:600,1,g);if(moto){const o=A.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.linearRampToValueAtTime(130,t+d*.5);o.frequency.linearRampToValueAtTime(80,t+d);const am=A.createGain();am.gain.value=.6;const l=A.createOscillator();l.type='square';l.frequency.value=34;const lg=A.createGain();lg.gain.value=.4;l.connect(lg);lg.connect(am.gain);o.connect(am);am.connect(f);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}
 else{const s=A.createBufferSource();s.buffer=noise;s.loop=true;s.connect(f);s.start(t,Math.random());s.stop(t+d)}}
function event(){if(!A||!SG)return;const out=st.mode==='drive'||st.mode==='board'||st.mode==='cine';set(SG.gain,out?(st.mode==='cine'?.35:.7):0,.6);if(!out)return;const t=A.currentTime,r=Math.random();
 if(r<.07)honk(t,.03+Math.random()*.05,pan(Math.random()*1.8-.9,SG));else if(r<.13)passby(t,false);else if(r<.16)passby(t,true);
 else if(r<.34&&VOX.length){const s=A.createBufferSource(),g=A.createGain();s.buffer=VOX[Math.random()*VOX.length|0];s.playbackRate.value=.85+Math.random()*.3;g.gain.value=.05+Math.random()*.08;s.connect(g);g.connect(pan(Math.random()*2-1,F('lowpass',2600,.5,SG)));s.start(t)}}
/* ضربة قصيرة */
function hit(t,dur,vol,type,f,q,f2,dest){const g=A.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(dest||M);
 if(type==='noise'){const b=F('bandpass',f,q,g),s=A.createBufferSource();s.buffer=noise;s.connect(b);s.start(t,Math.random());s.stop(t+dur)}else{const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.connect(g);o.start(t);o.stop(t+dur)}}
/* تسجيلات شارع حقيقية: أي ملف يتحط في audio/street بالاسم ده بيتشغّل */
const REC={},NAMES=['ambience','horn1','horn2','horn3','crowd','skid','siren'];
async function loadRec(){let list=[];try{list=await(await fetch('audio/street/list.json')).json()}catch(e){}
 for(const f of list){const n=f.replace(/\.\w+$/,'');if(!NAMES.includes(n))continue;try{REC[n]=await A.decodeAudioData(await(await fetch('audio/street/'+f)).arrayBuffer())}catch(e){}}
 for(const n of['ambience','crowd'])if(REC[n]){const s=A.createBufferSource(),g=G(n==='ambience'?.5:.25);s.buffer=REC[n];s.loop=true;s.connect(g);s.start()}}
function play(n,v){const s=A.createBufferSource(),g=G(v);s.buffer=REC[n];s.connect(g);s.start()}
let pv=0,gear=0,horn=3,door=0,last=performance.now(),siren=0;
function tick(){init();if(!A)return;const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;const drive=st.mode==='drive',v=Math.abs(st.v||0),up=K&&(K.w||K.arrowup),dn=K&&(K.s||K.arrowdown),hb=K&&(K.hbk||K[' ']);
 /* غيارات: الدورات بتطلع وتنزل مع كل غيار */
 const gears=[0,6,11,17,40];while(gear<3&&v>gears[gear+1])gear++;while(gear>0&&v<gears[gear]-1.5)gear--;const r=Math.min(1,(v-gears[gear]*.7)/(gears[gear+1]-gears[gear]*.7)),rpm=850+Math.max(0,r)*2200+(up?250:0),f=rpm/28;
 set(E.o1.frequency,f,.08);set(E.o2.frequency,f/2,.08);set(E.fo.frequency,f/2,.08);set(E.lp.frequency,260+rpm*.22+(up?350:0),.1);set(E.out.gain,st.mode==='show'?0:drive?(.11+(up?.09:0)+v*.002):.06,.12);
 /* التفحيط يطلع بس لما الكاوتش يزحف فعلًا */
 let slip=0;if(drive){slip=Math.max(0,(Math.abs(st.sl||0)-2.2)/5);if((dn||hb)&&pv>7&&v<pv-.05)slip=Math.max(slip,Math.min(.8,(pv-7)/12))}pv=v;slip=Math.min(1,slip);
 set(SK.g.gain,slip*.32,slip?.03:.12);for(const[b,base]of SK.fs)set(b.frequency,base*(.9+v*.006+Math.random()*.07),.03);
 const near=drive?cars.map(c=>[Math.hypot(c.x-st.x,c.z-st.z),c]).filter(q=>q[0]<35).sort((a,b)=>a[0]-b[0]).slice(0,3):[];
 TR.forEach((t,i)=>{const q=near[i];set(t.g.gain,q?.09*(1-q[0]/35):0,.15);if(q)set(t.o.frequency,42+q[1].sp*5+i*7,.2)});
 horn-=dt;if(drive&&horn<=0){horn=4+Math.random()*8;const q=near[0],h=['horn1','horn2','horn3'].filter(n=>REC[n]);if(q&&q[0]<30&&h.length)play(h[Math.random()*h.length|0],.6*(1-q[0]/35))}
 /* سرينة الكمين */
 siren-=dt;const kp=window.KAMIN&&KAMIN.near();if(kp!==undefined&&kp!==null&&kp<70&&siren<=0&&st.mode!=='show'){siren=1.1;const t=A.currentTime,vol=.09*(1-kp/80);hit(t,.55,vol,'sawtooth',620,0,950);hit(t+.55,.55,vol,'sawtooth',950,0,620)}
 const d=st.door>.5?1:0;if(d!==door){door=d;const t=A.currentTime;hit(t,.35,.25,'noise',500,1);hit(t+.3,.12,.4,'sine',110,0,60)}}
const draw=R.render.bind(R);R.render=(s,c)=>{if(s===S&&c===C)tick();draw(s,c)};
window.SND={siren(v){if(!A)return;const t=A.currentTime;hit(t,.55,v,'sawtooth',620,0,950);hit(t+.55,.55,v,'sawtooth',950,0,620)},whistle(){if(!A)return;const t=A.currentTime;for(const d of[0,.22]){hit(t+d,.18,.14,'square',2350,0,2500);hit(t+d,.18,.1,'sine',2800)}},get on(){return !!A},
 scrape(p){if(!A)return;const t=A.currentTime;hit(t,.35,Math.min(.5,.15+p*.08),'noise',1800,3);hit(t,.1,.3,'sine',90,0,50)}};
})();
