/* شخصيات حقيقية (عمال بخامات) بحركات Mixamo معادة التوجيه على عضمهم.
   نفس واجهة nmChar القديمة: set(ph,amp,wave,sit,sk) / punch() / hand() / mats / g / d
   إضافات: die(t) و revive() و hit() للموت والضرب. الحركات من models3/characters/anims_ue.json */
(function (global) {
  'use strict';
  const T = global.THREE, PI = Math.PI;
  const CLIPS = ['Idle', 'Walk', 'Run', 'Punch', 'Kick', 'Hit Reaction', 'Death', 'Pointing', 'Wave', 'Sitting Idle'];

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
      const m = n.material;
      const lm = new T.MeshLambertMaterial({
        map: m.map || null, vertexColors: !!m.vertexColors, skinning: true,
        color: new T.Color(0.92, 0.92, 0.92), emissive: new T.Color(0.05, 0.05, 0.06),
        side: m.side, alphaTest: m.transparent ? 0.5 : (m.alphaTest || 0)
      });
      n.material = lm;
      n.frustumCulled = false;
    });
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

  function make(d, oi) {
    const g = new T.Group(), o = T.SkeletonUtils.clone(d.scene), mats = [];
    o.scale.setScalar(d.k);
    o.position.y = d.yoff || 0;
    o.rotation.y = 0;
    g.add(o);
    o.traverse(n => {
      if (n.isSkinnedMesh) {
        n.castShadow = n.receiveShadow = false;
        n.material = n.material.clone();
        mats.push(n.material);
      }
    });
    const OUT_T=[0xdcd6c8,0x4a6a8a,0x6f7350,0x3f4247,0x7d5f42,0x30405c,0x8a4a4a,0x9a8a66,0x8a7a5a,0x3f6a58],
          OUT_P=[0x2b3a4a,0x26282b,0x6a604a,0x4a4d52,0x5b4a33,0x4a5a70,0x5a5550],
          OUT_S=[0x22252a,0x5a4433,0xd8d5cf,0x8a6f4e],
          SKINT=[1,0.93,0.86,1.04];
    const OUT_B=[0x2b3a55,0x6b4a2f,0x5a2f2f,0x4a5233,0x33363b,0x7a6a4a,0x2f4f4a,0x5b4a63,0x8a6a3a,0x3c4a3a],
          SKINS=[0xffffff,0xf2dcc6,0xe4c8ab,0xd4b191,0xc49a78,0xa87e5c];
    const ix = (typeof oi==='number' && isFinite(oi)) ? Math.abs(oi|0) : ((Math.random()*12)|0);
    const GAL = (ix % 5) === 0;
    const cBody = OUT_B[ix%OUT_B.length], cSkin = SKINS[ix%SKINS.length];
    const cTop=OUT_T[ix%OUT_T.length], cTrs=(GAL?OUT_T[ix%OUT_T.length]:OUT_P[(ix*3+1)%OUT_P.length]), cSho=OUT_S[(ix*2+1)%OUT_S.length], cSk=SKINT[ix%SKINT.length];
    const HAIR=[0x2b2118,0x4a3524,0x1a1a1c,0x6a5a48,0x3a2a1c];
    const cHair=HAIR[ix%HAIR.length];
    let gb=null, bExt=0;
    o.traverse(n=>{ if(!n.isSkinnedMesh) return; const nm2=(n.name||'').toLowerCase();
      if(/worksuit|shirt|jacket/.test(nm2)){ if(!n.geometry.boundingBox) n.geometry.computeBoundingBox(); gb=n.geometry.boundingBox; }
      if(/worker|body/.test(nm2)){ const pa2=n.geometry.attributes.position; let mx2=0;
        for(let i2=0;i2<pa2.count;i2+=3){ const m2=Math.max(Math.abs(pa2.getX(i2)),Math.abs(pa2.getY(i2)),Math.abs(pa2.getZ(i2))); if(m2>mx2)mx2=m2; }
        if(mx2>bExt) bExt=mx2; } });
    o.traverse(n => {
      if (!n.isSkinnedMesh) return;
      const nm = ((n.name||'') + ' ' + (n.material && n.material.name || '')).toLowerCase(), m = n.material;
      if (gb && /short|hair|low-poly|fedora|hat|cap|teeth|tongue/.test(nm)) {
        if (!n.geometry.boundingBox) n.geometry.computeBoundingBox();
        const hb = n.geometry.boundingBox, gy = gb.min.y + 0.62 * (gb.max.y - gb.min.y);
        if (hb.min.y > gy) { m.color.setHex(/teeth|tongue/.test(nm) ? 0xffffff : cHair); return; }
      }
      if (/worksuit|shirt|jacket|abaya|galab/.test(nm)) {
        const g0 = n.geometry, pos0 = g0.attributes.position;
        if (!g0.boundingBox) g0.computeBoundingBox();
        const bb0 = g0.boundingBox, hh0 = Math.max(1e-4, bb0.max.y - bb0.min.y);
        const target0 = bb0.min.y + hh0 * 0.52;
        const yv0 = [];
        for (let i4 = 0; i4 < pos0.count; i4++) yv0.push(pos0.getY(i4));
        yv0.sort((a4, b4) => a4 - b4);
        const rings0 = []; let last0 = null, cnt0 = 0;
        for (const y4 of yv0) {
          if (last0 === null || Math.abs(y4 - last0) > 0.0015) {
            if (last0 !== null && cnt0 >= 6) rings0.push(last0);
            last0 = y4; cnt0 = 1;
          } else cnt0++;
        }
        if (last0 !== null && cnt0 >= 6) rings0.push(last0);
        let lo0 = null, hi0 = null;
        for (const r4 of rings0) { if (r4 <= target0) lo0 = r4; else if (hi0 === null) hi0 = r4; }
        const hip0 = (lo0 !== null && hi0 !== null) ? (lo0 + hi0) / 2 : target0;
        const mT = m.clone(), mB = m.clone();
        mT.map = null; mT.color.setHex(cTop);
        mB.map = null; mB.color.setHex(cTrs);
        const hipTxt = hip0.toFixed(5);
        if (lo0 !== null && hi0 !== null) {
          const bandLo = lo0 - 1e-6, bandHi = hi0 + 1e-6;
          let moved = 0;
          for (let vi = 0; vi < pos0.count; vi++) {
            const yy = pos0.getY(vi);
            if (yy >= bandLo && yy <= bandHi) { pos0.setY(vi, hip0); moved++; }
          }
          if (moved) pos0.needsUpdate = true;
        }
        const mkClip = (mm, above) => {
          mm.onBeforeCompile = (sh) => {
            sh.vertexShader = 'varying float vHY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHY = position.y;');
            sh.fragmentShader = 'varying float vHY;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (vHY ' + (above ? '<' : '>=') + ' ' + hipTxt + ') discard;');
          };
        };
        if (g0.index) {
          const src = g0.index.array, top = [], bot = [];
          for (let f = 0; f + 2 < src.length; f += 3) {
            const a = src[f], b2 = src[f+1], c2 = src[f+2];
            const cy = (pos0.getY(a) + pos0.getY(b2) + pos0.getY(c2)) / 3;
            if (cy > hip0) top.push(a, b2, c2); else bot.push(a, b2, c2);
          }
          const ni = new (src.constructor)(top.length + bot.length);
          ni.set(top, 0); ni.set(bot, top.length);
          const g1 = g0.clone();
          g1.index = new T.BufferAttribute(ni, 1);
          g1.clearGroups();
          g1.addGroup(0, top.length, 0);
          g1.addGroup(top.length, bot.length, 1);
          n.geometry = g1;
          n.material = [mT, mB];
        } else {
          const ps = pos0, cnt = ps.count, arr = new Float32Array(cnt * 3);
          const cT = new T.Color(cTop), cP = new T.Color(cTrs);
          for (let vi = 0; vi < cnt; vi++) {
            const cc = (ps.getY(vi) > hip0) ? cT : cP;
            arr[vi*3] = cc.r; arr[vi*3+1] = cc.g; arr[vi*3+2] = cc.b;
          }
          g0.setAttribute('color', new T.BufferAttribute(arr, 3));
          mT.map = null; mT.color.setHex(0xffffff); mT.vertexColors = true; mT.needsUpdate = true;
          n.material = mT;
        }
      }
      else if (/short|pant|trouser|jeans/.test(nm)) { m.map = null; m.color.setHex(cTrs); }
      else if (/shoe|boot|sandal|sneaker/.test(nm)) { m.map = null; m.color.setHex(cSho); }
      else if (/fedora|hat|cap/.test(nm)) { m.map = null; m.color.setHex(cSho); }
      else if (/worker|body|skin|teeth|tongue/.test(nm)) { m.color.setHex(cSkin); }
    });
    const lim2 = bExt > 0 ? Math.max(0.6, bExt * 2.5) : 0.6;
    o.traverse(n => {
      if (!n.isSkinnedMesh) return;
      const g2 = n.geometry, p2 = g2.attributes.position;
      if (!p2) return;
      let bad = false;
      for (let i3 = 0; i3 < p2.count; i3++) {
        if (Math.abs(p2.getX(i3)) > lim2 || Math.abs(p2.getY(i3)) > lim2 || Math.abs(p2.getZ(i3)) > lim2) { bad = true; break; }
      }
      if (!bad) return;
      const g3 = g2.clone(), p3 = g3.attributes.position;
      for (let i3 = 0; i3 + 2 < p3.count; i3 += 3) {
        let far = false;
        for (let k3 = 0; k3 < 3; k3++) {
          const v3 = i3 + k3;
          if (Math.abs(p3.getX(v3)) > lim2 || Math.abs(p3.getY(v3)) > lim2 || Math.abs(p3.getZ(v3)) > lim2) { far = true; break; }
        }
        if (far) { for (let k3 = 1; k3 < 3; k3++) p3.setXYZ(i3+k3, p3.getX(i3), p3.getY(i3), p3.getZ(i3)); }
      }
      p3.needsUpdate = true;
      n.geometry = g3;
    });
    const mx = new T.AnimationMixer(o), A = {}, W = {};
    for (const k in d.clips) {
      const a = mx.clipAction(d.clips[k]);
      a.play(); a.setEffectiveWeight(0);
      A[k] = a; W[k] = 0;
    }
    const handB = o.getObjectByName(d.hand || 'hand_r');
    const baseY = d.yoff || 0, sitLift = 0.36 * (d.h / 1.78);
    const cw = {
      g, mid: g, mats, d, ue: 1, sit: 0, ph: 0, amp: 0, pt: 0, pa: 0, ht: 0, dead: -1, hold: null, lt: 0,
      set(ph, a2, wave, sit) {
        const now = performance.now();
        const dt = this.lt ? Math.min(0.1, (now - this.lt) / 1000) : 0.016;
        this.lt = now;
        this.ph = ph; this.amp = a2; this.sit = sit ? 1 : 0;
        if (this.dead >= 0) return;
        let want = 'Idle', ts = null, fast = 8;
        if (this.pt) {
          const el = (now - this.pt) / 1000, nm = this.pa ? 'Kick' : 'Punch', du = d.clips[nm] ? d.clips[nm].duration : 1;
          if (el * 2.3 >= du) this.pt = 0; else { want = nm; ts = el * 2.3; fast = 30; }
        }
        if (!this.pt && this.ht) {
          const el = (now - this.ht) / 1000, du = d.clips['Hit Reaction'] ? d.clips['Hit Reaction'].duration : 1;
          if (el * 2.5 >= du) this.ht = 0; else { want = 'Hit Reaction'; ts = el * 2.5; fast = 30; }
        }
        if (want === 'Idle') {
          if (sit) want = 'Sitting Idle';
          else if (wave > 1.5 && d.clips['Wave']) want = 'Wave';
          else if (wave > 0.5) want = 'Pointing';
          else if (a2 >= 0.05) {
            want = a2 < 0.8 ? 'Walk' : 'Run';
            const du = d.clips[want] ? d.clips[want].duration : 1;
            ts = ((((ph * (want === 'Run' ? 0.68 : 1)) / (2 * PI)) % 1) + 1) % 1 * du;
          }
        }
        for (const k in A) {
          const tgt = k === want ? 1 : 0;
          W[k] += Math.max(-fast * dt, Math.min(fast * dt, tgt - W[k]));
          if (W[k] < 0.001 && tgt === 0) { if (A[k].getEffectiveWeight() !== 0) A[k].setEffectiveWeight(0); continue; }
          A[k].setEffectiveWeight(W[k]);
          if (k === want && ts !== null) A[k].time = ts;
          else if (W[k] > 0) A[k].time = (A[k].time + dt) % (d.clips[k].duration || 1);
        }
        o.position.y = baseY + (sit ? sitLift : 0);
        mx.update(0);
      },
      fp(on) {
        if (this._fp === on) return; this._fp = on;
        const hb = o.getObjectByName(d.head || 'head');
        if (hb) hb.scale.setScalar(on ? 0.001 : 1);
      },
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

  global.UE = { setup, make, CLIPS };
})(typeof window !== 'undefined' ? window : globalThis);
