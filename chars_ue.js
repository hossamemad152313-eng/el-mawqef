/* شخصيات حقيقية (عمال بخامات) بحركات Mixamo معادة التوجيه على عضمهم.
   نفس واجهة nmChar القديمة: set(ph,amp,wave,sit,sk) / punch() / hand() / mats / g / d
   إضافات: die(t) و revive() و hit() للموت والضرب. الحركات من models3/characters/anims_ue.json */
(function (global) {
  'use strict';
  const T = global.THREE, PI = Math.PI;
  const ARM = /^(clavicle|upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)_/;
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
        if (ARM.test(b) || !scene.getObjectByName(b)) continue;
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

  const V = () => new T.Vector3(), Qn = () => new T.Quaternion();
  const va = V(), vb = V(), vt = V(), qa = Qn(), qb = Qn(), qc = Qn();
  /* يلف العضمة لحد ما تشاور على اتجاه معيّن (في محاور الشخصية) */
  function aim(g, bone, child, x, y, z) {
    bone.updateWorldMatrix(false, true);
    bone.getWorldPosition(va); child.getWorldPosition(vb); vb.sub(va).normalize();
    g.getWorldQuaternion(qa); vt.set(x, y, z).normalize().applyQuaternion(qa);
    qb.setFromUnitVectors(vb, vt); bone.getWorldQuaternion(qc); qb.multiply(qc);
    bone.parent.getWorldQuaternion(qc).invert(); bone.quaternion.copy(qc.multiply(qb));
    bone.updateWorldMatrix(false, true);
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
    const PANTS=[0x2f4a7a,0x2b2b30,0x6b4a2f,0x4a5233,0x55585e,0x8a7a5a,0x5a2f2f],
          SHIRT=[0xffffff,0x9fc4e8,0xd9c79a,0xc25b4e,0x6f9a74,0x8a8d94,0xe8b04a];
    o.traverse(n => {
      if (!n.isSkinnedMesh || !/worksuit/i.test(n.name + ' ' + n.material.name)) return;
      const uP = { value: new T.Color(d.pants || PANTS[ix % PANTS.length]).convertSRGBToLinear() }, uS = { value: new T.Color(d.shirt || SHIRT[(ix * 3 + 1) % SHIRT.length]).convertSRGBToLinear() };
      n.material.onBeforeCompile = sh => {
        sh.uniforms.uPants = uP; sh.uniforms.uShirt = uS;
        sh.fragmentShader = 'uniform vec3 uPants;\nuniform vec3 uShirt;\n' + sh.fragmentShader.replace('#include <map_fragment>',
          '#include <map_fragment>\n  { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3,.59,.11));\n    if (c.b > c.r * 1.2) diffuseColor.rgb = uPants * (.35 + l * 2.6);\n    else if (min(c.r, min(c.g, c.b)) > .35 && max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)) < .12) diffuseColor.rgb = c * uShirt; }');
      };
    });
    const mx = new T.AnimationMixer(o), A = {}, W = {};
    for (const k in d.clips) {
      const a = mx.clipAction(d.clips[k]);
      a.play(); a.setEffectiveWeight(0);
      A[k] = a; W[k] = 0;
    }
    const B = n => o.getObjectByName(n);
    const arms = ['l', 'r'].map(k => ({ k, u: B('upperarm_' + k), f: B('lowerarm_' + k), h: B('hand_' + k), foot: B('foot_' + (k === 'l' ? 'r' : 'l')) }))
      .filter(a => a.u && a.f && a.h);
    const pelvis = B('pelvis');
    g.updateMatrixWorld(true);
    arms.forEach(a => { a.u0 = a.u.quaternion.clone(); a.f0 = a.f.quaternion.clone(); a.s = Math.sign(g.worldToLocal(a.u.getWorldPosition(V())).x) || 1; });
    function poseArms(sit, wave, walking, now) {
      g.updateWorldMatrix(true, true);
      for (const a of arms) {
        a.u.quaternion.copy(a.u0); a.f.quaternion.copy(a.f0);
        const s = a.s, right = a.k === 'r';
        if (sit) { aim(g, a.u, a.f, s * .14, -.9, .35); aim(g, a.f, a.h, -s * .12, -.3, 1); }
        else if (right && wave > 1.5) { aim(g, a.u, a.f, s * .8, .15, .2); aim(g, a.f, a.h, s * .15 + Math.sin(now / 130) * .35, 1, .1); }
        else if (right && wave > .5) { aim(g, a.u, a.f, s * .3, -.35, 1); aim(g, a.f, a.h, s * .1, 0, 1); }
        else {
          let z = 0;
          if (walking && a.foot && pelvis) { z = g.worldToLocal(a.foot.getWorldPosition(va)).z - g.worldToLocal(pelvis.getWorldPosition(vb)).z; z = Math.max(-.45, Math.min(.45, z)); }
          aim(g, a.u, a.f, s * .16, -1, z); aim(g, a.f, a.h, s * .06, -1, z + .22);
        }
      }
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
        poseArms(sit, wave, want === 'Walk' || want === 'Run', now);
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
