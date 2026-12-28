/* تثبيت اللعبة وتشغيلها من غير نت */
(()=>{const b=document.getElementById('inst');let ask=null;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
if(!b)return;b.onclick=async()=>{b.disabled=true;
 try{if(ask){ask.prompt();ask=null}
  const list=await(await fetch('offline.json',{cache:'no-store'})).json(),c=await caches.open('mawqef');
  /* نفس الروابط اللي الصفحة بتطلبها (بأرقام النسخ) */
  const html=await(await fetch('index.html',{cache:'no-store'})).text(),ver={};for(const m of html.matchAll(/([\w.]+\.js)(\?v=\d+)/g))ver[m[1]]=m[1]+m[2];
  const urls=['./',...list.map(f=>ver[f]||f)];let n=0,bad=0;
  for(let i=0;i<urls.length;i+=6)await Promise.all(urls.slice(i,i+6).map(async u=>{try{if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}}catch(e){bad++}b.textContent='⬇️ بننزّل اللعبة.. '+Math.round(++n/urls.length*100)+'%'}));
  b.textContent=bad?'⚠️ '+bad+' ملف ما نزلش — دوس تاني':'✅ جاهزة أوفلاين — لو ما ظهرش تثبيت: قايمة المتصفح ← «إضافة للشاشة الرئيسية»';b.disabled=!bad}
 catch(e){b.textContent='⚠️ محتاج نت عشان التنزيل — دوس تاني';b.disabled=false}};
})();
