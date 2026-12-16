/* ميكروباص هايس مبني بالكود: جسم نضيف + باب سحب حقيقي + عجل منفصل + كراسي من جوا.
   بيرجّع نفس شكل TPL بتاع اللعبة (floorY, slots, g, l, w, hh, door, ...) */
(function (global) {
  'use strict';
  const T = global.THREE, PI = Math.PI;
  const L = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c, side: T.DoubleSide }, o || {}));
  const SPEC = {
    micro:    { paint: 0xf1f2f2, stripe: 0x1f4e9c, trim: 0x2a2c31 },
    portsaid: { paint: 0xf1f2f2, stripe: 0xc62828, trim: 0x2a2c31 },
    grand:    { paint: 0xe3e6ea, stripe: 0x222428, trim: 0x2a2c31 },
    hiace04:  { paint: 0xf4f1e6, stripe: 0xe08a14, trim: 0x2a2c31 }
  };

  const XW = 0.95;            // نص العرض
  const FL = 0.46;            // سطح الأرضية
  const BELT = 1.02;          // خط الشبابيك
  const ROOF = 2.14;          // ارتفاع السقف
  const ZR = -2.62, ZF = 2.62;
  const FA = 1.72, RA = -1.38, WR = 0.345;   // محور العجل الأمامي/الخلفي ونص قطره
  const DZ0 = -0.78, DZ1 = 0.66;             // فتحة الباب
  const ARCH = 0.47;

  function mesh(g, m, o) { const x = new T.Mesh(g, m); x.castShadow = false; x.frustumCulled = false; if (o) Object.assign(x.userData, o); return x; }
  function box(par, w, h, d, m, x, y, z, nd) {
    const b = mesh(new T.BoxGeometry(w, h, d), m, nd === false ? null : { nd: 1 }); b.position.set(x, y, z); par.add(b); return b;
  }
  /* لوح مقسّم على جانب العربية (عشان الخبطات تبان) */
  function sidePanel(par, side, z0, z1, y0, y1, m) {
    const w = z1 - z0, h = y1 - y0;
    const g = new T.PlaneGeometry(w, h, Math.max(1, Math.ceil(w / .3)), Math.max(1, Math.ceil(h / .3)));
    g.rotateY(side > 0 ? PI / 2 : -PI / 2);
    g.translate(side * XW, (y0 + y1) / 2, (z0 + z1) / 2);
    const p = mesh(g, m); par.add(p); return p;
  }
  /* لوح فيه قوس العجلة (مش بيتخبط لكن شكله حقيقي) */
  function archPanel(par, side, za, y0, y1, m) {
    const s = new T.Shape(), z0 = za - ARCH - .06, z1 = za + ARCH + .06, cy = WR, a0 = Math.asin((y0 - cy) / ARCH);
    s.moveTo(z0, y0); s.lineTo(z0, y1); s.lineTo(z1, y1); s.lineTo(z1, y0);
    s.lineTo(za + ARCH * Math.cos(a0), y0);
    s.absarc(za, cy, ARCH, a0, PI - a0, false);
    s.lineTo(z0, y0);
    const g = new T.ShapeGeometry(s, 12);
    g.rotateY(-PI / 2);
    g.translate(side * XW, 0, 0);
    const p = mesh(g, m, { nd: 1 }); par.add(p); return p;
  }
  function glassPoly(par, side, pts, m) {
    const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
    const g = new T.ShapeGeometry(s); g.rotateY(-PI / 2); g.translate(side * (XW + .004), 0, 0);
    const p = mesh(g, m, { nd: 1 }); par.add(p); return p;
  }
  /* شريط ملفوف (سقف/كبوت/قزاز/مؤخرة) من نقاط (z,y) */
  function ribbon(par, path, m, xw) {
    const P = [], I = [], seg = [];
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .35));
      for (let k = 0; k < n; k++) seg.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    seg.push(path[path.length - 1]);
    const NX = 7;
    seg.forEach(q => { for (let j = 0; j <= NX; j++) P.push(-xw + 2 * xw * j / NX, q[1], q[0]); });
    for (let i = 0; i < seg.length - 1; i++) for (let j = 0; j < NX; j++) {
      const a = i * (NX + 1) + j, b = a + 1, c = a + NX + 1, d = c + 1; I.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const r = mesh(g, m); par.add(r); return r;
  }

  let SPOKE = null;
  function wheel(side, front, tire, rim, dark) {
    const h = new T.Group(); h.userData.ov = 1; h.name = 'wheel_' + (front ? 'f' : 'r') + (side < 0 ? 'r' : 'l');
    const wd = .22, tg = new T.CylinderGeometry(WR, WR, wd, 22); tg.rotateZ(PI / 2);
    h.add(mesh(tg, tire, { nd: 1 }));
    const rg = new T.CylinderGeometry(WR * .62, WR * .62, wd + .012, 18); rg.rotateZ(PI / 2);
    h.add(mesh(rg, rim, { nd: 1 }));
    if (!SPOKE) {
      const P = [], N = [];
      for (let i = 0; i < 5; i++) {
        const b = new T.BoxGeometry(.03, WR * .5, .06).toNonIndexed(); b.translate(0, WR * .27, 0); b.rotateX(i * PI * 2 / 5);
        P.push(...b.attributes.position.array); N.push(...b.attributes.normal.array);
      }
      SPOKE = new T.BufferGeometry(); SPOKE.setAttribute('position', new T.Float32BufferAttribute(P, 3)); SPOKE.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    }
    const sp = mesh(SPOKE, dark, { nd: 1 }); sp.position.x = side * (wd / 2 + .008); h.add(sp);
    return h;
  }
  /* نجمّع كل القطع الثابتة حسب الخامة (draw calls أقل) ونسيب الباب والعجل لوحدهم */
  function mergeStatic(out) {
    out.updateMatrixWorld(true);
    const buckets = new Map(), kill = [];
    out.traverse(o => {
      if (!o.isMesh) return;
      for (let a = o; a; a = a.parent) if (a.name === 'SLIDEDOOR' || (a.userData && a.userData.ov)) return;
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
      g.applyMatrix4(o.matrixWorld);
      let b = buckets.get(o.material); if (!b) buckets.set(o.material, b = { P: [], N: [] });
      b.P.push(g.attributes.position.array); b.N.push(g.attributes.normal.array); kill.push(o);
    });
    kill.forEach(o => o.parent.remove(o));
    return buckets;
  }
  function flat(a) { let n = 0; a.forEach(x => n += x.length); const r = new Float32Array(n); let o = 0; a.forEach(x => { r.set(x, o); o += x.length }); return r; }

  function build(k, d) {
    const S = SPEC[k] || SPEC.micro;
    const paint = L(S.paint), stripe = L(S.stripe), trim = L(S.trim), black = L(0x15161a),
      glass = L(0x16232e, { transparent: true, opacity: .78 }), seatM = L(0x4d5565), seatB = L(0x434a58),
      floorM = L(0x2f3034), inner = L(0xb9bbc0), tire = L(0x141416), rim = L(0xb4bac1),
      lampF = L(0xfff2b8, { emissive: new T.Color(0x6a5a20) }), lampR = L(0xb01818, { emissive: new T.Color(0x400808) }),
      chrome = L(0xcfd3d8);
    const out = new T.Group(), body = new T.Group(); out.add(body);

    /* --- الجلد: مؤخرة + سقف + قزاز أمامي + كبوت + مقدمة --- */
    ribbon(body, [[-2.58, .46], [ZR, .62], [ZR, 1.94], [-2.52, 2.1], [-2.38, ROOF], [1.36, ROOF], [2.08, 1.15], [2.2, 1.09], [2.56, 1.02], [ZF, .88], [ZF, .56], [2.58, .46]], paint, XW);
    /* قزاز أمامي وخلفي */
    ribbon(body, [[1.42, 2.06], [2.04, 1.19]].map(p => [p[0] + .01, p[1] + .012]), glass, XW - .08);
    box(body, XW * 2 - .3, .62, .02, glass, 0, 1.52, ZR - .012, true).userData.nd = 1;
    /* --- جوانب: لوح سفلي + قوس العجل + سقف جانبي --- */
    for (const side of [-1, 1]) {
      const lo = .4, hi = BELT;
      sidePanel(body, side, ZR + .02, RA - ARCH - .06, lo, hi, paint);
      sidePanel(body, side, RA + ARCH + .06, side < 0 ? DZ0 : FA - ARCH - .06, lo, hi, paint);
      if (side < 0) sidePanel(body, side, DZ1, FA - ARCH - .06, lo, hi, paint);
      sidePanel(body, side, FA + ARCH + .06, ZF - .02, lo, 1.1, paint);
      for (const za of [RA, FA]) {
        archPanel(body, side, za, lo, za === FA ? 1.13 : hi, paint);   // فوق العجلة
        box(body, .04, .7, ARCH * 2 + .1, black, side * (XW - .1), .55, za); // ضلمة جوا القوس
      }
      /* حزام الألوان */
      sidePanel(body, side, ZR + .05, ZF - .05, .84, .92, stripe).position.x += side * .004;
      /* سقف جانبي (فاشية) */
      sidePanel(body, side, -2.5, 1.4, 1.9, ROOF, paint);
      /* قزاز الجنب */
      if (side > 0) glassPoly(body, side, [[-2.46, BELT - .01], [-2.46, 1.88], [1.36, 1.88], [1.36, 2.1], [2.06, 1.13], [2.06, BELT - .01]], glass);
      else {
        glassPoly(body, side, [[-2.46, BELT - .01], [-2.46, 1.88], [DZ0 - .04, 1.88], [DZ0 - .04, BELT - .01]], glass);
        glassPoly(body, side, [[DZ1 + .04, BELT - .01], [DZ1 + .04, 1.88], [1.36, 1.88], [1.36, 2.1], [2.06, 1.13], [2.06, BELT - .01]], glass);
      }
      /* أعمدة */
      const pz = side < 0 ? [-1.5, DZ0 - .04, DZ1 + .04, 1.0] : [-1.5, -.4, .4, 1.0];
      pz.forEach(z => box(body, .06, .86, .08, paint, side * (XW + .006), 1.45, z));
      /* مراية */
      const mr = box(body, .12, .2, .06, black, side * (XW + .22), 1.32, 2.0); box(body, .22, .03, .03, black, side * (XW + .11), 1.26, 2.02);
      /* كشاف + ضهر */
      box(body, .3, .14, .04, lampF, side * .72, .8, ZF + .006); box(body, .08, .3, .04, lampR, side * (XW - .04), 1.0, ZR - .006);
      box(body, .08, .3, .04, lampR, side * (XW - .04), 1.5, ZR - .006);
    }
    /* حتة فوق الباب (السقف الجانبي اليمين فوق الفتحة) متغطية بالفاشية. نكمل الفاشية للشمال والأمام */
    /* --- مقدمة: شبكة + صدّام --- */
    box(body, 1.1, .22, .03, black, 0, .78, ZF + .02); box(body, .5, .06, .02, chrome, 0, .78, ZF + .04);
    box(body, 1.92, .2, .16, trim, 0, .5, ZF - .04); box(body, 1.92, .22, .14, trim, 0, .5, ZR + .04);
    box(body, .5, .12, .02, L(0xe9e9e1), 0, .62, ZR - .03);   // لوحة العربية
    box(body, .5, .11, .02, L(0xe9e9e1), 0, .62, ZF + .09);

    /* --- الباب السحاب (اليمين) --- */
    const door = new T.Group(); door.name = 'SLIDEDOOR';
    const dx = -(XW + .035), dzc = (DZ0 + DZ1) / 2, dw = DZ1 - DZ0;
    const dp = mesh(new T.BoxGeometry(.05, BELT - .38, dw), paint, { nd: 1 }); dp.position.set(dx, (.38 + BELT) / 2, dzc); door.add(dp);
    const df = mesh(new T.BoxGeometry(.05, 1.9 - BELT, dw), paint, { nd: 1 }); df.position.set(dx, (BELT + 1.9) / 2, dzc); door.add(df);
    const dg = mesh(new T.BoxGeometry(.03, .72, dw - .24), glass, { nd: 1 }); dg.position.set(dx - .012, 1.46, dzc); door.add(dg);
    const ds = mesh(new T.BoxGeometry(.055, .08, dw), stripe, { nd: 1 }); ds.position.set(dx - .002, .88, dzc); door.add(ds);
    const dh = mesh(new T.BoxGeometry(.04, .05, .22), trim, { nd: 1 }); dh.position.set(dx - .04, .98, DZ1 - .22); door.add(dh);
    body.add(door);
    // مدخل الباب: عتبة + سقف الفتحة
    box(body, .5, .08, dw, floorM, -(XW - .22), FL - .04, dzc);
    box(body, .1, .08, dw, black, -(XW - .02), 1.93, dzc);

    /* --- العجل --- */
    for (const side of [-1, 1]) { for (const f of [1, 0]) { const w = wheel(side, f, tire, rim, black); w.position.set(side * (XW - .17), WR, f ? FA : RA); out.add(w); } }

    /* --- الداخل --- */
    box(out, XW * 2 - .12, .05, 4.9, floorM, 0, FL - .025, 0);
    box(out, XW * 2 - .1, .04, 3.7, inner, 0, ROOF - .12, -.6);
    box(out, .04, 1.2, 4.0, inner, XW - .08, FL + .62, -.55);   // بطانة الجنب الشمال (سفلي)
    box(out, 1.8, .3, .1, L(0x3a3c42), 0, 1.0, 2.12);            // تابلوه
    box(out, 1.8, .1, .35, L(0x303238), 0, 1.12, 2.0);
    const sw = mesh(new T.TorusGeometry(.17, .022, 8, 18), black, { nd: 1 }); sw.position.set(.45, 1.15, 1.92); sw.rotation.x = -.9; out.add(sw);
    const slots = [];
    for (const sx of [.45, -.45]) {  // كراسي الكابينة
      box(out, .5, .14, .5, seatM, sx, FL + .38, 1.78); box(out, .5, .7, .1, seatB, sx, FL + .75, 1.52);
    }
    [.76, -.14, -1.04, -1.94].forEach(z => {
      box(out, 1.76, .14, .5, seatM, .0, FL + .38, z); box(out, 1.76, .66, .1, seatB, .0, FL + .74, z - .28);
      for (const sx of [-.58, 0, .58]) slots.push({ x: sx, z: z + .02 });
      box(out, .05, .3, .05, black, -.55, FL + .2, z); box(out, .05, .3, .05, black, .55, FL + .2, z);
    });
    out.updateMatrixWorld(true);
    const bk = mergeStatic(out), merged = new T.Group();
    bk.forEach((b, mat) => {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(flat(b.P), 3)); g.setAttribute('normal', new T.BufferAttribute(flat(b.N), 3));
      const m = mesh(g, mat, mat === paint ? null : { nd: 1 }); if (mat === paint) m.castShadow = true; merged.add(m);
    });
    out.add(merged);
    out.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(out), sz = bb.getSize(new T.Vector3());
    return {
      floorY: FL + .01, slots, g: out, l: ZF - ZR + .1, w: XW * 2, hh: sz.y,
      d, door: new T.Vector3(-XW, 0, dzc), hasDoor: true, ws: 1, wr: WR, cp: d.cp,
      slide: dw, sl: -(dw + .06), key: k, eye: { x: .45, y: 1.58, z: 1.45 }
    };
  }
  global.buildProcMicro = build;
  global.PROC_MICRO = SPEC;
})(window);
