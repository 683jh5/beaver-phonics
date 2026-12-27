/* 점프맵 화면. 규칙은 game-core.js, 여기서는 그리기와 조작만 한다. */
import * as T from './lib/three.module.min.js';

const WORLD = [
  { sky: 0xbfe4f7, water: 0x4aa3d2, top: 0x7cc36a, side: 0x8a5a34, hop: 0xe0a765, tree: 0x2f8f6b, far: 0x9fd0e8 },  // 강가
  { sky: 0xffd9a8, water: 0x3f8f9b, top: 0xe9a23b, side: 0x7a3f23, hop: 0xf6cf86, tree: 0xd2582c, far: 0xf3b27a },  // 가을 숲
  { sky: 0xd9eeff, water: 0x5b93c9, top: 0xffffff, side: 0x7fa6c9, hop: 0xbfe0f5, tree: 0x3f7f8f, far: 0xb7d6ee },  // 눈 산
  { sky: 0xc9d3ff, water: 0xf2f5ff, top: 0xffb3cf, side: 0x8e79d6, hop: 0xfff0a8, tree: 0xff7fab, far: 0xdfe3ff },  // 하늘 섬
  { sky: 0xffe9c2, water: 0xd98b4a, top: 0xf0c578, side: 0xb8613a, hop: 0xe88f55, tree: 0x4c9a5b, far: 0xe9b983 },  // 사막 협곡
  { sky: 0x1c2350, water: 0x0e1230, top: 0x7fe0d0, side: 0x3b3f86, hop: 0xff9fd0, tree: 0xffd84d, far: 0x2c3472 }   // 별밤
];
const HATS = {
  crown: g => { for (let i = 0; i < 5; i++) box(g, .13, .26, .13, 0xffc93c, Math.sin(i / 5 * 6.283) * .3, 1.92, Math.cos(i / 5 * 6.283) * .3); box(g, .78, .14, .78, 0xffc93c, 0, 1.76, 0); },
  cap: g => { box(g, .84, .24, .8, 0x2f6fde, 0, 1.8, 0); box(g, .7, .07, .42, 0x2f6fde, 0, 1.71, .55); },
  leaf: g => { box(g, .07, .3, .07, 0x4b8f3a, 0, 1.86, 0); box(g, .5, .06, .3, 0x66bb4a, .2, 2.02, 0); },
  helmet: g => { box(g, .92, .34, .92, 0xe8472e, 0, 1.8, 0); box(g, .2, .1, .96, 0xffffff, 0, 1.98, 0); },
  halo: g => { for (let i = 0; i < 10; i++) box(g, .14, .07, .14, 0xfff3a0, Math.sin(i / 10 * 6.283) * .42, 2.2, Math.cos(i / 10 * 6.283) * .42); }
};
const mats = new Map(), mat = c => { let m = mats.get(c); if (!m) mats.set(c, m = new T.MeshLambertMaterial({ color: c })); return m; };
const unit = new T.BoxGeometry(1, 1, 1);
function box(g, w, h, d, c, x, y, z) { const m = new T.Mesh(unit, typeof c === 'number' ? mat(c) : c); m.scale.set(w, h, d); m.position.set(x, y, z); g.add(m); return m; }

function beaver(hat) {
  const g = new T.Group(), b = 0x8f5b34, d = 0x6b4226, c = 0xecd0a6;
  box(g, .78, .72, .56, b, 0, .68, 0); box(g, .5, .5, .06, c, 0, .64, .29); box(g, .86, .16, .66, 0xe0402a, 0, 1.06, 0); box(g, .16, .3, .1, 0xe0402a, .24, .86, .33);
  const head = new T.Group(); g.add(head);
  box(head, .84, .66, .74, b, 0, 1.42, 0); box(head, .54, .3, .14, c, 0, 1.28, .4); box(head, .2, .12, .08, 0x2b1a10, 0, 1.42, .47); box(head, .2, .17, .06, 0xffffff, 0, 1.08, .44);
  for (const s of [-1, 1]) { box(head, .1, .14, .05, 0x1d120b, s * .25, 1.52, .38); box(head, .2, .2, .12, b, s * .36, 1.8, -.05); }
  if (HATS[hat]) HATS[hat](head);
  const part = (x, y, w, h, dd) => { const p = new T.Group(); p.position.set(x, y, 0); box(p, w, h, dd, d, 0, -h / 2, 0); g.add(p); return p; };
  const arm = [part(-.5, .98, .2, .52, .22), part(.5, .98, .2, .52, .22)], leg = [part(-.21, .36, .27, .36, .34), part(.21, .36, .27, .36, .34)];
  const tail = new T.Group(); tail.position.set(0, .45, -.28); box(tail, .46, .12, .8, 0x4d2e1a, 0, 0, -.4); g.add(tail);
  return { g, head, arm, leg, tail };
}

function label(text, o = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 120, pad = 44; x.font = `700 ${fs}px Andika, "Trebuchet MS", sans-serif`;
  const w = Math.max(o.min || 200, x.measureText(text).width + pad * 2); c.width = w; c.height = 190;
  x.font = `700 ${fs}px Andika, "Trebuchet MS", sans-serif`; x.fillStyle = o.bg || '#fffaf1'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, w - 8, 182, 34) : x.rect(4, 4, w - 8, 182); x.fill();
  if (o.bd) { x.lineWidth = 12; x.strokeStyle = o.bd; x.stroke(); }
  x.fillStyle = o.fg || '#3a2415'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(text, w / 2, 134);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w / 190, 1), new T.MeshBasicMaterial({ map: t, transparent: true })); m.userData.own = 1; return m;
}

export async function startGame(o) {
  const { makeCourse, Sim, host } = o, W = WORLD[o.stage - 1], V = new Set(o.vowels);
  await Promise.race([document.fonts.load('700 60px Andika', 'abc'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const R = new T.WebGLRenderer({ antialias: devicePixelRatio < 2, powerPreference: 'high-performance' });
  host.append(R.domElement); R.domElement.className = 'gl';
  const S = new T.Scene(); S.background = new T.Color(W.sky); S.fog = new T.Fog(W.sky, 38, 95);
  S.add(new T.HemisphereLight(0xffffff, W.side, 2.1)); const sun = new T.DirectionalLight(0xffffff, 1.9); sun.position.set(-6, 14, 9); S.add(sun);
  const cam = new T.PerspectiveCamera(55, 1, .1, 220);
  const course = makeCourse(o.gates, o.level), sim = new Sim(course);
  const water = new T.Mesh(new T.PlaneGeometry(260, 260), mat(W.water)); water.rotation.x = -Math.PI / 2; S.add(water);

  /* 배경: 블록 나무 섬과 먼 산 */
  const inst = [], put = (c, x, y, z, w, h, d) => inst.push([c, x, y, z, w, h, d]);
  let seed = o.stage * 97 + 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let z = 6; z > course.end - 20; z -= 9) for (const s of [-1, 1]) {
    const x = s * (13 + rnd() * 12), y = -7 + rnd() * 1.5, h = 2 + rnd() * 2.4; put(W.side, x, y, z, 6, 3, 6); put(W.top, x, y + 1.8, z, 6.4, .8, 6.4);
    put(0x6d4526, x, y + 2.2 + h / 2, z, .7, h, .7); put(W.tree, x, y + 2.6 + h, z, 3.2, 1.5, 3.2); put(W.tree, x, y + 3.9 + h, z, 2, 1.3, 2);
    if (rnd() > .5) put(W.far, s * (38 + rnd() * 14), -4, z, 14, 10 + rnd() * 22, 10); if (o.stage < 6 && rnd() > .55) put(0xffffff, s * (6 + rnd() * 20), 11 + rnd() * 6, z, 5 + rnd() * 4, 1.3, 2.6);
    if (o.stage === 6) put(0xfff6c4, s * (4 + rnd() * 26), 9 + rnd() * 12, z, .3, .3, .3);
  }
  const by = {}; inst.forEach(i => (by[i[0]] ||= []).push(i)); const M4 = new T.Matrix4();
  for (const c in by) { const m = new T.InstancedMesh(unit, mat(+c), by[c].length); by[c].forEach((i, k) => m.setMatrixAt(k, M4.makeScale(i[4], i[5], i[6]).setPosition(i[1], i[2], i[3]))); m.frustumCulled = false; S.add(m); }

  /* 발판 */
  const PAD = [0xffd35c, 0x7cc8f2, 0xff9d8a], good = 0x4fc27a;
  for (const p of course.P) {
    const g = new T.Group(); p.g = g; S.add(g); g.visible = false;
    const topC = p.kind === 'hop' ? (p.mv ? 0xffc14d : W.hop) : p.kind === 'pad' ? PAD[p.opt] : p.kind === 'goal' ? 0xffd84d : W.top;
    p.topM = box(g, p.w, .34, p.d, topC, 0, -.17, 0); box(g, p.w * .96, p.h, p.d * .96, p.kind === 'pad' ? 0xf5ead6 : W.side, 0, -.34 - p.h / 2, 0);
    if (p.kind === 'pad') {
      const read = o.gates[p.gate].type === 'read', t = label(read ? '♪ ' + (p.opt + 1) : p.word.w, { min: 260, bd: '#3a2415' }), k = Math.min(1.5, 3.9 / t.geometry.parameters.width); t.scale.setScalar(k); t.position.set(0, 2.5, -p.d / 2 + .1); g.add(t); p.sign = [t];
      p.sign.push(box(g, .14, 1.9, .14, 0x6d4526, 0, .95, -p.d / 2 + .05));
    }
    if (p.kind === 'cp' || p.kind === 'arena') { for (const s of [-1, 1]) { box(g, .2, 2, .2, 0x6d4526, s * (p.w / 2 - .5), 1, p.d / 2 - .5); p.flag = p.flag || []; p.flag.push(box(g, .9, .55, .08, 0xffffff, s * (p.w / 2 - .5) - s * .5, 1.7, p.d / 2 - .5)); } }
    if (p.kind === 'goal') { p.chest = new T.Group(); p.chest.position.set(0, 0, -2.4); g.add(p.chest); box(p.chest, 2, 1, 1.3, 0x9a5b2e, 0, .5, 0); p.lid = new T.Group(); p.lid.position.set(0, 1, -.65); box(p.lid, 2.1, .5, 1.4, 0xb56d38, 0, .2, .65); box(p.lid, .4, .5, .12, 0xffd84d, 0, .05, 1.38); p.chest.add(p.lid); }
  }
  o.gates.forEach((g, i) => { if (!g.cubes) return; for (const c of g.cubes) {
    const grp = new T.Group(); c.m = grp; S.add(grp); grp.visible = false; const sent = g.type === 'sent';
    if (sent) { const l = label(c.g, { min: 190, bd: '#3a2415' }); l.scale.setScalar(Math.min(1.25, 3 / l.geometry.parameters.width)); grp.add(l); box(grp, Math.min(3, l.geometry.parameters.width * 1.2), .2, .5, 0xc98f57, 0, -.75, 0); }
    else { box(grp, 1.25, 1.25, 1.25, 0xe5bd8c, 0, 0, 0); const l = label(c.g, { min: 190, bg: '#e5bd8c', fg: V.has(c.p) ? '#a8210f' : '#3a2415' }); l.scale.setScalar(Math.min(1.05, 1.2 / (l.geometry.parameters.width))); l.position.z = .64; grp.add(l); }
  } });

  const B = beaver(o.wear); S.add(B.g); const shade = new T.Mesh(new T.CircleGeometry(.55, 20), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28 })); shade.rotation.x = -Math.PI / 2; S.add(shade);
  const bits = [], bitM = [0xffd84d, 0xff7a62, 0x7fd6e6, 0xffffff, 0x9adf7b];
  const burst = (x, y, z, n = 22) => { for (let i = 0; i < n; i++) { const m = box(S, .2, .2, .2, bitM[i % 5], x, y, z); bits.push({ m, vx: (Math.random() - .5) * 9, vy: 4 + Math.random() * 7, vz: (Math.random() - .5) * 9, t: 1.2 }); } };

  /* 조작: 왼쪽은 이동 막대, 오른쪽은 점프. 자판은 화살표(WASD)와 스페이스 */
  const inp = { x: 0, y: 0, jump: false }, keys = {}, un = [];
  const on = (el, ev, f, op) => { el.addEventListener(ev, f, op); un.push(() => el.removeEventListener(ev, f, op)); };
  const { stick, knob, jump, act } = o.ui; let sid = null, jumpHeld = 0;
  const mv = e => { const r = stick.getBoundingClientRect(), R0 = r.width / 2; let x = (e.clientX - r.left - R0) / (R0 * .62), y = (e.clientY - r.top - R0) / (R0 * .62); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .14) x = y = 0; inp.x = x; inp.y = y; knob.style.transform = `translate(${x * R0 * .55}px,${y * R0 * .55}px)`; };
  const end = e => { if (e.pointerId !== sid) return; sid = null; inp.x = inp.y = 0; knob.style.transform = ''; };
  on(stick, 'pointerdown', e => { e.preventDefault(); sid = e.pointerId; try { stick.setPointerCapture(sid); } catch (_) {} mv(e); }); on(stick, 'pointermove', e => e.pointerId === sid && mv(e)); on(stick, 'pointerup', end); on(stick, 'pointercancel', end);
  on(jump, 'pointerdown', e => { e.preventDefault(); jumpHeld = 1; }); on(host, 'contextmenu', e => e.preventDefault()); on(host, 'touchmove', e => e.preventDefault(), { passive: false });
  on(act, 'click', () => sim.confirm().forEach(handle));
  on(window, 'keydown', e => { if (/^(Arrow|Key[WASD]|Space|Enter)/.test(e.code)) { if (e.target.closest?.('button') && /Enter|Space/.test(e.code)) e.target.blur(); e.preventDefault(); if (e.code === 'Space' && !e.repeat) jumpHeld = 1; if (e.code === 'Enter' && !act.hidden) act.click(); keys[e.code] = 1; } });
  on(window, 'keyup', e => { delete keys[e.code]; }); on(window, 'blur', () => { for (const k in keys) delete keys[k]; });

  let dead = false, raf = 0, last = 0, chestT = 0, slow = 0, pr = Math.min(devicePixelRatio || 1, 1.75);
  function size() { const w = host.clientWidth || 1, h = host.clientHeight || 1; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; const a = cam.aspect; cam.fov = a < .7 ? 68 : a < 1.1 ? 58 : 50; cam.updateProjectionMatrix(); cam.userData.back = a < .7 ? 12.5 : a < 1.1 ? 11 : 9.5; cam.userData.up = a < .7 ? 7.4 : 5.6; }
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const eye = new T.Vector3(0, 8, 10), look = new T.Vector3(0, 1, -4);

  function handle(e) {
    const p = sim.p;
    if (e.t === 'jump') o.fx('jump'); else if (e.t === 'land') B.sq = .16;
    else if (e.t === 'enter') { const q = course.P.find(q => q.gate === e.gate && q.kind !== 'pad'); q?.flag?.forEach(f => f.material = mat(0xe0402a)); if (e.gate === sim.solved) o.onEnter(e.gate); }
    else if (e.t === 'wrong') { e.pad.topM.material = mat(0x9a9a9a); o.onWrong(e); }
    else if (e.t === 'bump') { o.onWrong(e); if (e.miss >= 3) hint = sim.solved; }
    else if (e.t === 'collect') { burst(e.cube.x, e.cube.y, e.cube.z, 8); e.cube.m.visible = false; o.onCollect(e); }
    else if (e.t === 'listen') o.onListen(e.pad.word); else if (e.t === 'fall') o.fx('fall');
    else if (e.t === 'solve') { if (e.pad) e.pad.topM.material = mat(good); burst(p.x, p.y + 1.4, p.z); hint = -1; const g = o.gates[e.gate]; g.cubes?.forEach(c => { c.on = false; }); o.onSolve(e); }
    else if (e.t === 'goal') { chestT = .001; const q = course.P.at(-1); burst(q.x, q.y + 2, q.z - 2.4, 60); o.onGoal(); }
  }
  let hint = -1;
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (dt > .034) { if (++slow > 60 && pr > 1) { pr = 1; size(); slow = 0; } } else slow = Math.max(0, slow - .3);
    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    const i = { x: kx || inp.x, y: ky || inp.y, jump: !!jumpHeld }; jumpHeld = 0;
    const n = dt > .025 ? 2 : 1; for (let k = 0; k < n; k++) { sim.step(dt / n, i).forEach(handle); i.jump = false; }
    const p = sim.p, sp = Math.hypot(p.vx, p.vz), t = now / 1000;
    for (const q of course.P) { const v = sim.exists(q) && q.z > p.z - 60 && q.z < p.z + 26; if (v && !q.g.visible) q.pop = q.lock ? 0 : 1; q.g.visible = v; if (q.sign && q.gate < sim.solved && p.z < q.z - 1) { q.sign.forEach(x => { x.visible = false; }); q.sign = null; } if (v) { q.pop = Math.min(1, (q.pop ?? 1) + dt * 3); const e = 1 - (1 - q.pop) ** 3; q.g.position.set(q.x, q.y - (1 - e) * 5, q.z); } }
    o.gates.forEach((g, gi) => g.cubes?.forEach(c => { const v = c.on && gi === sim.solved && c.z > p.z - 50; c.m.visible = v; if (v) { c.m.position.set(c.x, c.y + Math.sin(t * 2.4 + c.k) * .12, c.z); const h = hint === gi && c.g === g.items[sim.got]?.g; c.m.rotation.x = g.type === 'sent' ? -.5 : -.42; c.m.scale.setScalar((h ? 1.15 + Math.sin(t * 9) * .12 : 1) * (cam.aspect < .7 ? 1.25 : 1.1)); } }));
    B.g.position.set(p.x, p.y, p.z); let da = p.face - B.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); B.g.rotation.y += da * Math.min(1, dt * 14);
    const sw = p.on ? Math.sin(t * 13) * Math.min(1, sp / 4) * .9 : .7; B.arm[0].rotation.x = p.on ? sw : -2.4; B.arm[1].rotation.x = p.on ? -sw : -2.4; B.leg[0].rotation.x = -sw; B.leg[1].rotation.x = sw; B.tail.rotation.x = Math.sin(t * 5) * .12 + (p.on ? 0 : .5);
    B.sq = Math.max(0, (B.sq || 0) - dt); const q = B.sq * 1.6; B.g.scale.set(1 + q * .6, 1 - q, 1 + q * .6);
    const fl = p.on ? p.on.y : null; shade.visible = fl != null || p.y > -5; let gy = -99; for (const q of course.P) if (q.g.visible && q.pop === 1 && Math.abs(p.x - q.x) < q.w / 2 && Math.abs(p.z - q.z) < q.d / 2 && q.y <= p.y + .3) gy = Math.max(gy, q.y); shade.visible = gy > -50; shade.position.set(p.x, gy + .02, p.z);
    for (let k = bits.length - 1; k >= 0; k--) { const b = bits[k]; b.t -= dt; b.vy -= 18 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; b.m.rotation.x += dt * 8; if (b.t <= 0) { S.remove(b.m); bits.splice(k, 1); } }
    if (chestT) { chestT = Math.min(1, chestT + dt * 1.6); course.P.at(-1).lid.rotation.x = -chestT * 1.9; }
    act.hidden = !(p.on?.kind === 'pad' && p.on.gate === sim.solved && !p.on.sink && o.gates[p.on.gate].type === 'read');
    const ty = p.on ? p.y : Math.min(p.y, look.y + 1.5), arena = o.gates[sim.solved]?.cubes && sim.gate === sim.solved ? 1 : 0;
    eye.lerp(TV.set(p.x * .75, Math.max(ty, -3) + cam.userData.up + arena * 4.6, p.z + cam.userData.back + arena), Math.min(1, dt * 5)); look.lerp(TV.set(p.x * .75, Math.max(ty, -3) + 1.2, p.z - 5 + arena), Math.min(1, dt * 6));
    cam.position.copy(eye); cam.lookAt(look); water.position.set(0, -8, p.z - 40); R.render(S, cam);
  }
  const TV = new T.Vector3(); raf = requestAnimationFrame(frame);
  return { sim, stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); un.forEach(f => f()); S.traverse(m => { if (m.userData?.own) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } }); R.dispose(); R.forceContextLoss?.(); R.domElement.remove(); } };
}
