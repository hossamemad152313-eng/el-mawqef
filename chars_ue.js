/* شخصيات حقيقية (عمال بخامات) بحركات Mixamo معادة التوجيه على عضمهم.
   نفس واجهة nmChar القديمة: set(ph,amp,wave,sit,sk) / punch() / hand() / mats / g / d
   إضافات: die(t) و revive() و hit() للموت والضرب. الحركات من models3/characters/anims_ue.json */
(function (global) {
  'use strict';
  const T = global.THREE, PI = Math.PI;
  const CLIPS = ['Idle', 'Walk', 'Run', 'Punch', 'Kick', 'Hit Reaction', 'Death', 'Pointing', 'Wave', 'Sitting Idle'];


  /* صندوق الجسم الحقيقي في الوضع الحالي: كل رأس بيتحسب بالعضم اللي شايله. */
  function skinnedBox(scene) {
    const box = new T.Box3(), v = new T.Vector3(), t = new T.Vector3(), acc = new T.Vector3(), m = new T.Matrix4();
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!o.isSkinnedMesh || !o.skeleton) return;
      const g = o.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
      if (!pos) return;
      if (!si || !sw) { box.expandByObject(o); return }
      o.skeleton.update();
      const bm = o.skeleton.boneMatrices;
      if (!bm || !bm.length) { box.expandByObject(o); return }
      const sa = si.array, wa = sw.array, sis = si.itemSize, wis = sw.itemSize, pa = pos.array;
      const step = Math.max(1, Math.floor(pos.count / 900));
      for (let i = 0; i < pos.count; i += step) {
        v.set(pa[i * 3], pa[i * 3 + 1], pa[i * 3 + 2]).applyMatrix4(o.bindMatrix);
        acc.set(0, 0, 0);
        for (let k = 0; k < 4; k++) {
          const w = wa[i * wis + k]; if (!w) continue;
          const ji = sa[i * sis + k]; if (ji * 16 >= bm.length) continue;
          m.fromArray(bm, ji * 16);
          acc.addScaledVector(t.copy(v).applyMatrix4(m), w);
        }
        acc.applyMatrix4(o.bindMatrixInverse).applyMatrix4(o.matrixWorld);
        box.expandByPoint(acc);
      }
    });
    if (box.isEmpty()) box.setFromObject(scene);
    return box;
  }

  /* يجهّز شخصية محمّلة: الحجم، الخامات، والـclips بأسماء عضمها */
  function setup(d, gltf, J) {
    const scene = gltf.scene;
    scene.updateMatrixWorld(true);
    if (d.nat) { d.k = d.h / d.nat; d.yoff = 0; }
    else { const box = new T.Box3().setFromObject(scene), size = box.getSize(new T.Vector3());
      d.k = d.h / (size.y || 1.8);
      d.yoff = -box.min.y * d.k; }
    d.scene = scene;
    scene.traverse(n => {
      if (!n.isSkinnedMesh) return;
      const conv = m => new T.MeshLambertMaterial({
        map: m.map || null, vertexColors: false, skinning: true,
        color: m.color ? m.color.clone() : new T.Color(0.92, 0.92, 0.92), emissive: d.embedded ? new T.Color(0, 0, 0) : new T.Color(0.05, 0.05, 0.06),
        side: m.side, alphaTest: 0
      });
      n.material = Array.isArray(n.material) ? n.material.map(conv) : conv(n.material);
      n.frustumCulled = false;
    });
    if (d.embedded) {
      d.clips = Object.fromEntries(gltf.animations.map(clip => [clip.name, clip]));
      return d;
    }
    const PN = d.pel || 'pelvis', pel = scene.getObjectByName(PN);
    const hr = J._hr || [0, 0, 0];
    const rp = pel ? pel.position.clone() : new T.Vector3();
    d.clips = {};
    for (const name of CLIPS) {
      const c = J[name];
      if (!c) continue;
      const times = [];
      for (let i = 0; i < c.n; i++) times.push(Math.min(c.dur, i / c.fps));
      const tracks = [];
      for (const b in c.q) {
        if (!scene.getObjectByName(b)) continue;
        tracks.push(new T.QuaternionKeyframeTrack(b + '.quaternion', times, c.q[b]));
      }
      if (pel && c.hy) {
        const v = [];
        for (let i = 0; i < c.n; i++) v.push(rp.x + (c.hy[i * 3] - hr[0]), rp.y + (c.hy[i * 3 + 1] - hr[1]), rp.z + (c.hy[i * 3 + 2] - hr[2]));
        tracks.push(new T.VectorKeyframeTrack(PN + '.position', times, v));
      }
      d.clips[name] = new T.AnimationClip(name, c.dur, tracks);
    }
    return d;
  }

  function make(d) {
    const g = new T.Group(), o = T.SkeletonUtils.clone(d.scene), mats = [];
    o.scale.setScalar(d.k);
    o.position.y = 0;
    o.rotation.y = 0;
    /* بعض الموديلات جاية Z-up: جسمها بعد الاسكين بيتحسب على محور Z فينام
       على الأرض وميبانش غير الجزء اللي فوق السطح. نلفّها قبل أي قياس. */
    if (d.upx) o.rotation.x = d.upx;
    g.add(o);
    /* تطبيع الطول من الهيكل العضمي: الاسكين بيمدّ الرأس بالعضم، وبعض الموديلات
       هندستها مقياسها غير مقياس عضمها (p3_*) فتطلع عملاق لو قسناها بالبوكس.
       نقيس مسافة العضم بعد التكبير، نظبّطها على d.h، ونحط أقل عضم على y=0 */
    o.updateMatrixWorld(true);
    const boneBox = () => {
      const bb = new T.Box3(), v = new T.Vector3();
      o.traverse(n => { if (n.isSkinnedMesh && n.skeleton) n.skeleton.bones.forEach(b => { b.getWorldPosition(v); bb.expandByPoint(v); }); });
      return bb;
    };
    /* الطول من العضم نفسه مش من بوكس الهندسة: مسافة عظمة الراس عن اقل عظمة في القدم.
       ده مستقل عن وحدة الموديل وعن اسكال الهيكل، فبيظبط أي موديل Mixamo أيا كانت وحدته. */
    /* أسماء العضم في الملف مش زي ما هي بعد التحميل: three.js بيشيل النقطتين من
       mixamorig:LeftFoot فتصبح mixamorigLeftFoot. فبنطابق بالاسم المظبوط،
       وبعد تنضيف الحروف، وبآخر الاسم. من غير ده البحث بيفشل والقياس بيرجع للهندسة. */
    const nrm = (x) => String(x).replace(/[^a-z0-9]/gi, '').toLowerCase();
    const bones = [];
    o.traverse(n => { if (n.isBone) bones.push(n) });
    /* أسماء العضم بتيجي بأرقام في الآخر (LeftFoot_059، Head_052) فالمطابقة
       بالاسم المنضّف لازم تشيل الأرقام من الطرفين، وإلا العضم مش بيتلاقى
       والقياس بيرجع لطريقة غلط وتطلع الشخصية عملاقة. */
    const flat = (x) => nrm(x).replace(/[0-9]+$/, '');
    const findB = (nm) => {
      if (!nm) return null;
      const hit = o.getObjectByName(nm); if (hit) return hit;
      const k = nrm(nm), k2 = flat(nm);
      return bones.find(b => nrm(b.name) === k) || bones.find(b => flat(b.name) === k2)
        || bones.find(b => nrm(b.name).endsWith(k)) || null;
    };
    const gb = (ns) => { for (const n of ns) { const b = findB(n); if (b) return b } return null };
    const headB = gb(['Head', 'head']);
    const footNames = d.feet || ['LeftFoot', 'RightFoot', 'foot_l', 'foot_r', 'LeftToeBase', 'RightToeBase', 'ball_l', 'ball_r'];
    const feetB = footNames.map(n => findB(n)).filter(Boolean);
    const wy = (b) => { const v = new T.Vector3(); b.getWorldPosition(v); return v.y };
    /* الموديلات اللي هندستها وعضمها بوحدتين مختلفتين بيغلط فيها أي قياس
       تلقائي، فبناخد الطول من الجدول على طول (kfix). */
    if (!d.kfix) {
      const gb0 = new T.Box3().setFromObject(o), hh0 = gb0.max.y - gb0.min.y;
      if (hh0 > 1e-4 && Math.abs(hh0 - d.h) > 0.05) {
        o.scale.multiplyScalar(d.h / hh0);
        o.updateMatrixWorld(true);
      }
      if (headB && feetB.length) {
        o.updateMatrixWorld(true);
        const footY = Math.min.apply(null, feetB.map(wy));
        if (isFinite(footY)) { d.yoff = -footY; o.position.y = d.yoff; }
      }
    }
    if (false) {
      let bbB = new T.Box3().setFromObject(o), hb = bbB.max.y - bbB.min.y;
      if (hb > 0.002 && Math.abs(hb - d.h) > 0.05) {
        o.scale.multiplyScalar(d.h / hb);
        o.updateMatrixWorld(true);
        bbB = boneBox();
      }
      if (isFinite(bbB.min.y)) { d.yoff = -bbB.min.y; o.position.y = d.yoff; }
    }
    /* تأكيد إن أقل نقطة في الجسم على الأرض مهما كانت وحدة الهيكل العضمي */
    if (d.kfix) { o.position.y = d.yfix || 0; }
    else {
      o.updateMatrixWorld(true);
      const gbb = new T.Box3().setFromObject(o);
      if (isFinite(gbb.min.y)) o.position.y -= gbb.min.y;
    }
    o.traverse(n => {
      if (n.isSkinnedMesh) {
        n.castShadow = n.receiveShadow = false;
        if (Array.isArray(n.material)) { n.material = n.material.map(m => m.clone()); n.material.forEach(m => mats.push(m)); }
        else { n.material = n.material.clone(); mats.push(n.material); }
      }
    });
    const PAL = d.pal || [[.92,.92,.92],[.84,.9,1],[1,.9,.82],[.88,1,.9],[.95,.85,.95]], TN = PAL[Math.floor(Math.random() * PAL.length)];
    mats.forEach(m => m.color.multiply(new T.Color(TN[0], TN[1], TN[2])));
    const mx = new T.AnimationMixer(o), A = {}, W = {};
    for (const k in d.clips) {
      const a = mx.clipAction(d.clips[k]);
      a.play(); a.setEffectiveWeight(0);
      A[k] = a; W[k] = 0;
    }
    /* القدم على الأرض بعد ما الـidle يشتغل فعلاً: مسار الحوض في كليبات Mixamo
       بيحمل إزاحة رأسية خاصة بيه، فقياس القدم في وضع البايند بيطلع غلط وبيخلّي
       الشخصية عايمة أو غرقانة. بنشغّل الـidle بوزن كامل، بنخطّي فريمين، وبعدين
       بنقيس أقل عظمة قدم ونظبّط yoff عليها. نفس المسار لكل الموديلات. */
    try {
      for (const k in A) { A[k].setEffectiveWeight(k === 'Idle' ? 1 : 0); W[k] = (k === 'Idle') ? 1 : 0; }
      mx.update(0.06); mx.update(0.06);
      g.updateMatrixWorld(true);
      const fbP = footNames.map(n => findB(n)).filter(Boolean);
      if (fbP.length) {
        const vP = new T.Vector3(); let minP = Infinity;
        fbP.forEach(b => { b.getWorldPosition(vP); if (vP.y < minP) minP = vP.y; });
        if (isFinite(minP)) { d.yoff = (d.yoff || 0) - minP; o.position.y = d.yoff; }
      }
    } catch (e) {}
    /* الأرض من هندسة الموديل نفسها: عضم MPFB بوحدة مختلفة عن الميش، فأي ضبط
       على عظمة القدم بيغرق الشخصية. نقيس أقل نقطة في الهندسة بعد الـidle. */
    /* لو الموديل عنده عضم قدم: نقيس على العضم في الـidle وفي دورة المشي كلها،
       مش على بوكس الهندسة (البوكس بيقرا وضع البايند فبيرفع الشخصية فوق الأرض).
       الموديلات اللي بلا عضم بس هي اللي بتتقاس بالهندسة. */
    const footBones = footNames.map(n => findB(n)).filter(Boolean);
    if (footBones.length && !d.kfix) {
      try {
        const vF = new T.Vector3();
        const minFoot = () => { o.updateMatrixWorld(true); let m = Infinity; footBones.forEach(b => { b.getWorldPosition(vF); if (vF.y < m) m = vF.y; }); return m; };
        for (const k in A) A[k].setEffectiveWeight(k === 'Idle' ? 1 : 0);
        mx.update(0.06); mx.update(0.06);
        let lo = minFoot();
        const wc = d.clips && d.clips['Walk'], wa = A['Walk'];
        if (wc && wa) {
          for (const k in A) A[k].setEffectiveWeight(k === 'Walk' ? 1 : 0);
          const N = 8, dur = wc.duration || 1;
          for (let i = 0; i < N; i++) { wa.time = dur * i / N; mx.update(0); const m = minFoot(); if (m < lo) lo = m; }
          wa.time = 0;
        }
        if (isFinite(lo)) { o.position.y = (o.position.y || 0) - lo; d.yoff = o.position.y; }
        for (const k in A) A[k].setEffectiveWeight(k === 'Idle' ? 1 : 0);
        mx.update(0);
      } catch (e) {}
    } else {
      o.updateMatrixWorld(true);
      const gb2 = new T.Box3().setFromObject(o);
      if (isFinite(gb2.min.y)) { o.position.y -= gb2.min.y; d.yoff = o.position.y; }
    }
    const handB = findB(d.hand || 'hand_r');
    /* الأصابع: الراحة اللي جاية من الملف بتبقى مفتوحة، فبنلف كل عضم إصبع
       لفّة خفيفة بعد ما الميكسر يتقدّم، عشان اليد تبان مرتخية مش مفتوحة. */
    const fingerB = [];
    const FAMS = [
      [/^(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)(\d)_/, 'x', {Thumb:0.16,Index:0.34,Middle:0.34,Ring:0.34,Pinky:0.34}],
      [/^mixamorig(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)(\d)$/, 'x', {Thumb:0.16,Index:0.34,Middle:0.34,Ring:0.34,Pinky:0.34}],
      [/^(thumb|f_index|f_middle|f_ring|f_pinky)_(\d+)_([LR])_/, 'z', {thumb:0.16,f_index:0.34,f_middle:0.34,f_ring:0.34,f_pinky:0.34}],
      [/^CC_Base_([LR])_(Index|Middle|Ring|Pinky|Thumb)(\d)_/, 'x', {Thumb:0.16,Index:0.34,Middle:0.34,Ring:0.34,Pinky:0.34}]
    ];
    o.traverse(b => { if (!b.isBone) return;
      for (const [re, ax, amt] of FAMS) { const m = re.exec(b.name); if (!m) continue;
        const part = m[2], idx = +m[3];
        const base = amt[part] || 0.30;
        const k = part === 'Thumb' || part === 'thumb' ? [0.16,0.14,0.10,0.06] : [base, base*0.88, base*0.65, base*0.35];
        fingerB.push([b, ax, k[idx-1] || 0]); break; } });
    const curlHands = () => { for (const [b, ax, amt] of fingerB) {
      if (b.userData.__rb === undefined) b.userData.__rb = b.rotation[ax];
      b.rotation[ax] = b.userData.__rb + amt;
    } };
    const baseY = d.kfix ? ((this.amp >= 0.05) ? 0 : (d.yfix || 0)) : (d.yoff || 0), sitLift = 0.36 * (d.h / 1.78);
    const cw = {
      g, mid: g, mats, d, ue: 1, sit: 0, ph: 0, amp: 0, pt: 0, pa: 0, ht: 0, dead: -1, hold: null, lt: 0,
      set(ph, a2, wave, sit) {
        const now = performance.now();
        const dt = this.lt ? Math.min(0.1, (now - this.lt) / 1000) : 0.016;
        this.lt = now;
        this.ph = ph; this.amp = a2; this.sit = sit ? 1 : 0;
        if (this.dead >= 0) return;
        let want = 'Idle', ts = null, fast = 8;
        if (this.cl !== null && this.cl !== undefined && d.clips['Climb']) {
          const du = d.clips['Climb'].duration || 1.1;
          want = 'Climb'; ts = Math.min(du - 0.02, Math.max(0, this.cl) * du); fast = 30;
        } else if (this.cl !== null && this.cl !== undefined && d.clips['Walk']) {
          /* الموديل ده مفيهوش كليب طلوع: بنجمّد المشي على لحظة رفع الرجل
             وهو طالع على السلم، بدل ما يطلع واقف متخشّب. */
          const du = d.clips['Walk'].duration || 1;
          want = 'Walk'; ts = du * 0.28; fast = 30;
        } else if (this.hl && d.clips['Hail']) { want = 'Hail'; ts = null; fast = 10; }
        if (this.pt) {
          const el = (now - this.pt) / 1000, nm = this.pa ? 'Kick' : 'Punch', du = d.clips[nm] ? d.clips[nm].duration : 1;
          if (el * 2.3 >= du) this.pt = 0; else { want = nm; ts = el * 2.3; fast = 30; }
        }
        if (!this.pt && this.ht) {
          const el = (now - this.ht) / 1000, du = d.clips['Hit Reaction'] ? d.clips['Hit Reaction'].duration : 1;
          if (el * 2.5 >= du) this.ht = 0; else { want = 'Hit Reaction'; ts = el * 2.5; fast = 30; }
        }
        if (want === 'Idle') {
          if (sit) want = d.clips['Sitting Idle'] ? 'Sitting Idle' : (d.clips['sit'] ? 'sit' : 'Idle');
          else if (wave > 1.5 && d.clips['Wave']) want = 'Wave';
          else if (wave > 0.5) want = 'Pointing';
          else if (a2 >= 0.05) {
            want = d.noWalk ? 'Idle' : (a2 < 0.8 ? 'Walk' : 'Run');
            const du = d.clips[want] ? d.clips[want].duration : 1;
            ts = ((((ph * (want === 'Run' ? 0.68 : 1)) / (2 * PI)) % 1) + 1) % 1 * du;
          }
        }
        if (d.embedded && !A[want]) { want = 'Idle'; ts = null; }
        for (const k in A) {
          const tgt = k === want ? 1 : 0;
          W[k] += Math.max(-fast * dt, Math.min(fast * dt, tgt - W[k]));
          if (W[k] < 0.001 && tgt === 0) { if (A[k].getEffectiveWeight() !== 0) A[k].setEffectiveWeight(0); continue; }
          A[k].setEffectiveWeight(W[k]);
          if (k === want && ts !== null) A[k].time = ts;
          else if (W[k] > 0) A[k].time = (A[k].time + dt) % (d.clips[k].duration || 1);
        }
        o.position.y = baseY + (sit ? sitLift : 0);
        /* الميكسر لازم يتقدّم بخطوة صغيرة مش صفر: بعض النسخ بتتجاهل
           التحديث الصفري فالحركة المكتوبة في الملف مابتظهرش. */
        mx.update(0.0001);
        if (fingerB.length) curlHands();
      },
      fp(on) {
        if (this._fp === on) return; this._fp = on;
        const hb = findB(d.head || 'head');
        if (hb) hb.scale.setScalar(on ? 0.001 : 1);
      },
      hail(on) { this.hl = on ? 1 : 0; },
      climb(u) { this.cl = (u === null || u === undefined) ? null : u; },
      punch() { this.pt = performance.now(); this.pa ^= 1; },
      hit() { if (this.dead < 0) this.ht = performance.now(); },
      die(t) {
        const du = d.clips.Death ? d.clips.Death.duration : 3;
        this.dead = Math.max(0, t);
        for (const k in A) { const on = k === 'Death'; W[k] = on ? 1 : 0; A[k].setEffectiveWeight(W[k]); }
        if (A.Death) A.Death.time = Math.min(du - 0.02, this.dead * 2.2);
        o.position.y = baseY;
        mx.update(0);
      },
      revive() { this.dead = -1; this.pt = this.ht = 0; if (A.Death) A.Death.setEffectiveWeight(0); W.Death = 0; },
      hand() {
        const v = new T.Vector3();
        if (handB) { g.updateWorldMatrix(true, false); handB.getWorldPosition(v); }
        return v;
      }
    };
    cw.set(0, 0, 0, 0);
    return cw;
  }


  /* إعادة توجيه كليب من موديل تاني: بنشيل وضع الراحة من كل مفتاح في المصدر
     ونحطّه على وضع راحة الهدف. كده الكليب بيشتغل على عضم مختلف الأسماء
     والاتجاهات، بدل ما ننسخ الدوران على طول فيتكسّر الجسم. */
  function retargetClip(clip, target, source, alias, scale) {
    const nrm = x => String(x).replace(/_\d+$/, '').replace(/[^a-z0-9]/gi, '').toLowerCase().replace(/^mixamorig/, '');
    const sb = {};
    source.traverse(n => { if (n.isBone) { const k = nrm(n.name); if (!sb[k]) sb[k] = n } });
    const al = {}; for (const k in (alias || {})) al[nrm(k)] = nrm(alias[k]);
    const pairs = [];
    const usedS = {};
    target.traverse(n => { if (!n.isBone) return; const k = nrm(n.name); const sk = al[k] || k; if (sb[sk]) { pairs.push([n, sb[sk]]); usedS[sk] = 1 } });
    /* العضم اللي مالوش اسم مطابق في المصدر بيتطابق بالمكان: كل عظمة بتتقاس
       بالنسبة لطول جسمها وبُعدها عن مركزه، فأقرب واحدة في المصدر تاخدها.
       من غير ده أي هيكل بأسماء مختلفة بيفضل واقف في وضع الاستعداد. */
    const geo = sc => { const b = new T.Box3().setFromObject(sc), c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3());
      const hgt = sz.y || 1, list = [];
      sc.traverse(n => { if (!n.isBone) return; const w = n.getWorldPosition(new T.Vector3()); list.push({ n, v: w.sub(c).divideScalar(hgt) }) });
      return list };
    const srcList = geo(source), tgtList = geo(target);
    const free = srcList.filter(e => !usedS[nrm(e.n.name)]);
    for (const te of tgtList) {
      if (pairs.some(pr => pr[0] === te.n)) continue;
      let best = null, bd = 0.32;
      for (let i = 0; i < free.length; i++) { const d2 = free[i].v.distanceTo(te.v); if (d2 < bd) { bd = d2; best = i } }
      if (best !== null) { const s2 = free.splice(best, 1)[0]; pairs.push([te.n, s2.n]) }
    }
    const byName = {}; pairs.forEach(pr => { byName[pr[1].name] = pr });
    const sRest = new T.Quaternion(), tRest = new T.Quaternion(), q = new T.Quaternion(), qd = new T.Quaternion();
    const tracks = [];
    for (const tr of clip.tracks) {
      const dot = tr.name.lastIndexOf('.');
      if (dot < 0) continue;
      const bname = tr.name.slice(0, dot), prop = tr.name.slice(dot + 1);
      const pr = byName[bname]; if (!pr) continue;
      const tb = pr[0], sbn = pr[1];
      if (prop === 'quaternion') {
        sRest.copy(sbn.quaternion).invert(); tRest.copy(tb.quaternion);
        const v = new Float32Array(tr.values.length);
        for (let i = 0; i < tr.values.length; i += 4) {
          q.fromArray(tr.values, i); qd.copy(q).multiply(sRest); q.copy(qd).multiply(tRest); q.toArray(v, i);
        }
        tracks.push(new T.QuaternionKeyframeTrack(tb.name + '.quaternion', Array.from(tr.times), Array.from(v)));
      } else if (prop === 'position') {
        /* مفيش نقل إزاحة خالص: وحدات الإزاحة في هيكل المصدر مش وحدات
           الهدف (سنتيمتر مقابل متر)، فنقلها بيطلّع الجسم مترين فوق أو تحت
           الأرض. الدوران لوحده كفاية، ووقع القدم على الأرض بيتظبط في اللعبة. */
        continue;
      }
    }
    return tracks.length ? new T.AnimationClip(clip.name, clip.duration, tracks) : null;
  }

  global.UE = { setup, make, CLIPS, retargetClip };
})(typeof window !== 'undefined' ? window : globalThis);
