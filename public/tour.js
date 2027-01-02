// The squad tour: a floodlit ground in 3D, with each player on a giant screen on the pitch. It plays by itself.
// Loaded only when someone presses the button, along with three.js and bloom.js (three.js r128, MIT licence).
// data: { club, goals, line, board, players: [{ name, title, sur, photo, blurb, nums: [[value, label, best]] }] }. open(name) is called to show a player's page.
window.squadTour = async (data, open) => {
const { players, goals } = data, LIME = 0xc6f72f, N = players.length + 2, END = N - 1;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = matchMedia('(pointer:coarse)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const box = document.createElement('dialog'); box.id = 'tour'; box.setAttribute('aria-label', 'Squad tour');
box.innerHTML = `<canvas aria-hidden="true"></canvas><div class="shade"></div>
<section class="stop"><h2>${esc(data.club).split(' ').join('<br>')}</h2><p>${esc(data.line)}</p></section>
${players.map(p => `<section class="stop"><h2>${p.title}</h2>${p.blurb}<div class="nums3">${p.nums.map(([v, l, best]) => `<div class="${best ? 'best' : ''}"><b>${v}</b><span>${l}</span></div>`).join('')}</div><button class="go" data-open="${esc(p.name)}">See full stats</button></section>`).join('')}
<section class="stop"><h2><span class="count">0</span> goals</h2><p>Every goal this season, one ball each.</p><button class="go" data-act="done">Back to the squad</button> <button data-act="again">Watch again</button></section>
<div class="ctl"><button data-act="sound" aria-pressed="false">Sound</button><button data-act="pause" aria-pressed="false">Pause</button><button data-act="done" class="go skip">Skip tour</button></div>
<nav aria-label="Stops">${['Start', ...players.map(p => p.sur), 'Goals'].map((n, i) => `<button data-to="${i}"><span>${esc(n)}</span></button>`).join('')}</nav><p class="warm" role="status">Floodlights warming up…</p>`;
const $ = s => box.querySelector(s); document.body.append(box); box.showModal(); $('.skip').focus(); document.documentElement.style.overflow = 'hidden';
let dead = false, loop = 0, R = null, snd = null; const off = new AbortController(), on = { signal: off.signal };
box.addEventListener('close', () => { dead = true; cancelAnimationFrame(loop); off.abort(); document.documentElement.style.overflow = ''; if (snd) snd.A.close(); if (R) { scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } }); R.dispose(); R.forceContextLoss(); } box.remove(); document.querySelector('#starttour')?.focus({ preventScroll: true }); });
box.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (d?.act === 'done') box.close(); if (d?.open) { box.close(); open(d.open); } });
const fail = text => { $('.warm').textContent = text; box.classList.add('sorry'); };
const here = document.querySelector('script[src*="app.js"]')?.src.split('?')[1] || '', load = f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = f + (here ? '?' + here : ''); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(f)); }; document.body.append(s); });
// Started here because browsers only allow sound straight after a press.
let quiet = false; try { quiet = localStorage.quiet === '1'; } catch {}
const label = () => { const b = $('[data-act=sound]'); b.textContent = quiet ? 'Sound is off' : 'Sound is on'; b.setAttribute('aria-pressed', !quiet); };
sound();
try { if (!window.THREE) await load('three.js'); if (!THREE.UnrealBloomPass) await load('bloom.js'); } catch { return fail('The tour could not load. Check your connection, then try again.'); }
if (dead) return;
try { R = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: !phone, powerPreference: 'high-performance' }); } catch { return fail('The tour needs 3D graphics, which this browser has switched off.'); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .5, 600); scene.fog = new THREE.FogExp2(0x061a18, .0034); R.setClearColor(0x030c0b);
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; };
const wide = (px, w = 800) => `italic ${w} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
const fit = (g, text, px, max, w) => { g.font = wide(px, w); const k = max / g.measureText(text).width; if (k < 1) g.font = wide(px * k, w); };

// ---- Pitch ----
const pitch = tex(canvas(2048, 1344, (g, w, h) => {
  const s = w / 116, X = x => (x + 58) * s, Y = y => (y + 38) * s;
  for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#2a9a48' : '#1f8039'; g.fillRect(i * w / 20, 0, w / 20 + 1, h); }
  for (let i = 0; i < 60000; i++) { g.fillStyle = rnd() > .5 ? '#ffffff0a' : '#00000014'; g.fillRect(rnd() * w, rnd() * h, 2, 5); }
  g.strokeStyle = '#f2fff4'; g.lineWidth = 3.4; const box = (x, y, a, b) => g.strokeRect(X(x), Y(y), a * s, b * s), arc = (x, y, r, a = 0, b = 7) => { g.beginPath(); g.arc(X(x), Y(y), r * s, a, b); g.stroke(); };
  box(-52.5, -34, 105, 68); box(-52.5, -20.2, 16.5, 40.4); box(36, -20.2, 16.5, 40.4); box(-52.5, -9.2, 5.5, 18.4); box(47, -9.2, 5.5, 18.4);
  g.beginPath(); g.moveTo(X(0), Y(-34)); g.lineTo(X(0), Y(34)); g.stroke(); arc(0, 0, 9.15); arc(-41.5, 0, 9.15, -.92, .92); arc(41.5, 0, 9.15, Math.PI - .92, Math.PI + .92);
  const v = g.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, w * .62); v.addColorStop(0, '#00000000'); v.addColorStop(1, '#00100c90'); g.fillStyle = v; g.fillRect(0, 0, w, h);
}));
const flat = (w, h, mat, x, z, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m; };
flat(600, 600, new THREE.MeshBasicMaterial({ color: 0x04100d }), 0, 0, -.1); flat(116, 76, new THREE.MeshBasicMaterial({ map: pitch }), 0, 0);

// Goals
for (const x of [-52.5, 52.5]) { const s = Math.sign(x), post = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const [a, b, c, px, py, pz] of [[.18, 2.6, .18, 0, 1.3, -3.66], [.18, 2.6, .18, 0, 1.3, 3.66], [.18, .18, 7.5, 0, 2.6, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), post); m.position.set(x + px, py, pz); scene.add(m); }
  const net = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.BoxGeometry(2.2, 2.5, 7.3, 6, 7, 20)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16 })); net.position.set(x + s * 1.1, 1.25, 0); scene.add(net); }

// ---- Stands and the crowd ----
const seats = [], hue = ['#c6f72f', '#c6f72f', '#5b22d6', '#7d4dff', '#ffffff', '#ece4ff', '#2b1163', '#e8b894', '#8f5f43', '#3a2a58'].map(c => new THREE.Color(c));
const concrete = new THREE.MeshBasicMaterial({ color: 0x0a1a1d, side: THREE.DoubleSide }), strip = new THREE.MeshBasicMaterial({ color: LIME }), steel = new THREE.MeshBasicMaterial({ color: 0x0c2024, side: THREE.DoubleSide });
function stand(len, rot, off) {
  const g = new THREE.Group(); g.rotation.y = rot; scene.add(g);
  const add = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); return m; };
  for (const [rows, z0, y0, rise] of [[15, 0, 1.6, .62], [17, 15.5, 14, .86]]) {
    const depth = rows * .95, up = rows * rise; add(new THREE.PlaneGeometry(len, Math.hypot(depth, up)), concrete, 0, y0 + up / 2 - .5, -(off + z0 + depth / 2), -Math.atan2(depth, up));
    for (let r = 0; r < rows; r++) for (let x = -len / 2 + .6; x < len / 2; x += phone ? 1.15 : .84) { if (rnd() < .07 || Math.abs(x % 21) < .9) continue; const p = new THREE.Vector3(x + rnd() * .3, y0 + r * rise + .5, -(off + z0 + r * .95)).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); seats.push(p); }
  }
  add(new THREE.BoxGeometry(len, 2.2, .4), new THREE.MeshBasicMaterial({ color: 0x1a0c45 }), 0, 12.6, -(off + 14.6)); add(new THREE.BoxGeometry(len, .22, .5), strip, 0, 13.8, -(off + 14.5));
  add(new THREE.PlaneGeometry(len + 4, 25), steel, 0, 35.5, -(off + 24), Math.PI / 2 - .13); add(new THREE.BoxGeometry(len + 4, .3, .3), strip, 0, 33.8, -(off + 11.6));
}
stand(112, 0, 43); stand(112, Math.PI, 43); stand(74, -Math.PI / 2, 63); stand(74, Math.PI / 2, 63);
const time = { value: 0 }, cheer = { value: 0 }, dpr = { value: 1 };
{ const n = seats.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), rand = new Float32Array(n); seats.forEach((p, i) => { p.toArray(pos, i * 3); const c = hue[Math.floor(rnd() * hue.length)], k = .3 + rnd() * .5; col.set([c.r * k, c.g * k, c.b * k], i * 3); rand[i] = rnd(); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('rand', new THREE.BufferAttribute(rand, 1));
  scene.add(new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: { time, cheer, dpr }, vertexShader: `attribute vec3 color; attribute float rand; uniform float time, cheer, dpr; varying vec3 c; varying float flash;
    void main(){ vec3 p = position; float a = atan(p.z, p.x), wave = pow(max(0., sin(a + time * .9)), 24.);
      p.y += wave * 1.3 + abs(sin(time * (4. + rand * 3.) + rand * 40.)) * (.12 + cheer * .9);
      flash = step(.9965, fract(sin(floor(time * 7. + rand * 50.) * 12.9 + rand * 781.) * 437.5)); c = color * (1. + wave * 1.5 + cheer * .5);
      vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = dpr * (flash > .5 ? 1500. : 900.) / -v.z; }`,
    fragmentShader: `varying vec3 c; varying float flash; void main(){ vec2 q = gl_PointCoord - .5; float head = length((q - vec2(0., -.22)) * vec2(1.25, 1.)), body = length((q - vec2(0., .32)) * vec2(.95, .8)); if (flash > .5) { float d = length(q); if (d > .5) discard; gl_FragColor = vec4(vec3(1.) * (1.2 - d * 2.), 1.); return; } if (head > .2 && body > .32) discard; gl_FragColor = vec4(head < .2 ? c * .6 + vec3(.16, .11, .08) : c, 1.); }` }))); }

// Pitch-side boards with moving text
const boards = tex(canvas(4096, 64, (g, w, h) => { g.fillStyle = '#12063a'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.font = wide(44); let x = 20, i = 0; const line = [data.club.toUpperCase(), `${goals.toLocaleString()} GOALS`, 'EVERY OFFSIDE COSTS 10P', 'NEVER A FOUL']; while (x < w - 500) { g.fillStyle = i % 2 ? '#fff' : '#c6f72f'; g.fillText(line[i % line.length], x, h / 2 + 3); x += g.measureText(line[i++ % line.length]).width + 90; } }));
boards.wrapS = THREE.RepeatWrapping; const boardMat = new THREE.MeshBasicMaterial({ map: boards });
for (const [len, x, z, r] of [[108, 0, -37.5, 0], [108, 0, 37.5, Math.PI], [70, -57, 0, Math.PI / 2], [70, 57, 0, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.5), boardMat); m.position.set(x, .8, z); m.rotation.y = r; scene.add(m); }

// ---- Floodlights ----
const glow = tex(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#dff6ff88'); r.addColorStop(1, '#dff6ff00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const beam = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time }, vertexShader: 'varying vec2 u; varying vec3 n, e; void main(){ u = uv; vec4 v = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-v.xyz); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying vec2 u; varying vec3 n, e; void main(){ float edge = pow(abs(dot(n, e)), 2.2); gl_FragColor = vec4(vec3(.72, .92, 1.) * edge * pow(u.y, 2.6) * .24, 1.); }' });
for (const [x, z] of [[-74, -56], [74, -56], [-74, 56], [74, 56]]) {
  const head = new THREE.Vector3(x, 50, z), pole = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.2, 50, 8), steel); pole.position.set(x, 25, z); scene.add(pole);
  const rig = new THREE.Group(); rig.position.copy(head); rig.lookAt(0, 0, 0); scene.add(rig); const back = new THREE.Mesh(new THREE.BoxGeometry(13, 8, .6), steel); rig.add(back);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(.95, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); l.position.set((i - 2) * 2.4, (j - 1) * 2.4, .4); rig.add(l); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55, fog: false })); s.position.copy(head); s.scale.set(44, 44, 1); scene.add(s);
  const to = new THREE.Vector3(x * -.12, 0, z * -.12), L = head.distanceTo(to), cone = new THREE.Mesh(new THREE.CylinderGeometry(4, 27, L, 40, 1, true), beam); cone.position.copy(head).add(to).multiplyScalar(.5); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), head.clone().sub(to).normalize()); scene.add(cone);
}

// ---- Big screen ----
const big = canvas(1280, 640, () => {}), bigTex = tex(big);
function board() {
  const m = data.board, g = big.getContext('2d'), w = 1280, h = 640, us = data.club.split(' ').at(-1).toUpperCase(); g.fillStyle = '#0a0424'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = !m || m.r === 'W' ? '#c6f72f' : m.r === 'L' ? '#ff3b4e' : '#fff'; g.fillRect(0, 0, w, 92); g.fillStyle = '#0a0424'; g.font = wide(64); g.fillText(m ? { W: us + ' WIN', L: us + ' BEATEN', D: 'ALL SQUARE' }[m.r] : 'WELCOME', w / 2, 50);
  g.fillStyle = '#fff'; if (m) { g.font = wide(400); g.fillText(`${m.gf}–${m.ga}`, w / 2, 318); g.textAlign = 'left'; fit(g, us, 80, 480); g.fillText(us, 50, 560); g.textAlign = 'right'; fit(g, m.opp.toUpperCase(), 80, 680); g.fillText(m.opp.toUpperCase(), w - 50, 560); } else { fit(g, us, 380, 1100); g.fillText(us, w / 2, 360); }
  g.fillStyle = '#0000003a'; for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.6); bigTex.needsUpdate = true;
}
{ const g = new THREE.Group(); g.position.set(-66, 24, 0); g.rotation.y = Math.PI / 2; g.rotation.order = 'YXZ'; g.rotation.x = .1; scene.add(g); const f = new THREE.Mesh(new THREE.BoxGeometry(37.4, 19.4, 1), steel); f.position.z = -.6; g.add(f); g.add(new THREE.Mesh(new THREE.PlaneGeometry(36, 18), new THREE.MeshBasicMaterial({ map: bigTex, fog: false })));
  for (const y of [-9.5, 9.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(37.4, .25, .3), strip); b.position.y = y; g.add(b); } }

// ---- Players on giant screens, standing on the grass ----
// They zigzag down the pitch and leave the centre circle free for the goals.
const SPOT = players.map((_, i) => { const x = players.length > 1 ? -36 + 72 * i / (players.length - 1) : 0, d = i % 2 ? -1 : 1; return [x, -d * (Math.abs(x) < 15 ? 25 : 16), d]; }), W = 10, H = 14.5;
const pools = tex(canvas(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, '#c6f72fb0'); r.addColorStop(.5, '#c6f72f30'); r.addColorStop(1, '#c6f72f00'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }));
const waits = [], people = players.map((p, i) => {
  const [x, z, d] = SPOT[i], g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (d > 0 ? 0 : Math.PI) + (i % 2 ? .16 : -.16); scene.add(g);
  const c = canvas(740, 1073, k => { k.fillStyle = '#5b22d6'; k.fillRect(0, 0, 740, 1073); }), t = tex(c), img = new Image();
  const sign = () => { const k = c.getContext('2d'), v = k.createLinearGradient(0, 700, 0, 1073); v.addColorStop(0, '#0a042400'); v.addColorStop(1, '#0a0424ee'); k.fillStyle = v; k.fillRect(0, 700, 740, 373); k.fillStyle = '#c6f72f'; fit(k, p.sur.toUpperCase(), 230, 660); k.textBaseline = 'alphabetic'; k.fillText(p.sur.toUpperCase(), 36, 1020);
    k.fillStyle = '#00000024'; for (let y = 0; y < 1073; y += 5) k.fillRect(0, y, 740, 1.5); t.needsUpdate = true; };
  waits.push(new Promise(ok => { if (!p.photo) { sign(); return ok(); } img.onload = () => { const k = c.getContext('2d'), s = Math.max(740 / img.width, 1073 / img.height), w = img.width * s, h = img.height * s; k.drawImage(img, (740 - w) / 2, (1073 - h) * .2, w, h); sign(); ok(); }; img.onerror = () => { sign(); ok(); }; img.src = p.photo; }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(W + .7, H + .7, .9), new THREE.MeshBasicMaterial({ color: 0x0a0424 })); body.position.set(0, H / 2 + .6, -.5); g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, fog: false })); face.position.set(0, H / 2 + .6, 0); g.add(face);
  for (const [a, b, px, py] of [[W + .9, .2, 0, H + 1], [W + .9, .2, 0, .25], [.2, H + .9, -W / 2 - .4, H / 2 + .6], [.2, H + .9, W / 2 + .4, H / 2 + .6]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(a, b, 1.1), strip); e.position.set(px, py, -.4); g.add(e); }
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 17), new THREE.MeshBasicMaterial({ map: pools, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .05, 4); g.add(pool);
  return { g, d };
});

// ---- One ball per goal ----
const r = .62, count = Math.min(goals, 2500), R1 = Math.max(6, 11 * Math.cbrt(count / 1041)), spots = []; for (let l = 0; spots.length < count && l < 30; l++) { const R0 = R1 * (1 - l / (R1 * 1.14)), y = r + l * r * 1.63; for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) { const x = (a + b / 2 + (l % 2) * .5) * r * 2, z = (b * .866 + (l % 2) * .289) * r * 2; if (Math.hypot(x, z) < R0) spots.push([x, y, z]); } } spots.length = Math.min(spots.length, count);
const ballGeo = new THREE.IcosahedronGeometry(r, 2), ico = new THREE.IcosahedronGeometry(r, 0).attributes.position, corners = [...Array(ico.count)].map((_, i) => new THREE.Vector3().fromBufferAttribute(ico, i));
{ const p = ballGeo.attributes.position, col = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let f = 0; f < p.count; f += 3) { let dark = false; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, f + k); if (corners.some(c => c.distanceTo(v) < .02)) dark = true; } for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, f + k).normalize(); const light = .5 + .5 * clamp(v.y * .7 + .45); col.set(dark ? [.05, .04, .1] : [light, light, light], (f + k) * 3); } } ballGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
const balls = new THREE.InstancedMesh(ballGeo, new THREE.MeshBasicMaterial({ vertexColors: true }), spots.length); balls.frustumCulled = false; balls.visible = false; scene.add(balls);
const info = spots.map((_, i) => ({ delay: i / spots.length * 5 + rnd() * .3, dx: (rnd() - .5) * 9, dz: (rnd() - .5) * 9, h: 42 + rnd() * 16, spin: new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), q: rnd() * 6 })); let drop = -1, said = -1;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), G = 42;
function pour(t) { let down = 0; spots.forEach((s, i) => { const f = info[i], u = t - f.delay, t1 = Math.sqrt(2 * f.h / G); let y = f.h, k = 0; if (u > 0) { if (u < t1) { y = f.h - G * u * u / 2; k = u / t1; } else { down++; k = 1; let v = G * t1 * .36, w = u - t1; y = 0; for (let b = 0; b < 3; b++) { const air = 2 * v / G; if (w < air) { y = v * w - G * w * w / 2; break; } w -= air; v *= .4; } } }
    Q.setFromAxisAngle(f.spin, f.q + (k < 1 ? k * 9 : 9)); V.set(s[0] + f.dx * (1 - k), u > 0 ? s[1] + y : -50, s[2] + f.dz * (1 - k)); balls.setMatrixAt(i, M.compose(V, Q, one)); }); balls.instanceMatrix.needsUpdate = true; if (down !== said) $('.count').textContent = (said = down) === count ? goals.toLocaleString() : down.toLocaleString(); }

// Confetti for wins
const CN = phone ? 260 : 600, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.34, .2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), CN), bits = [...Array(CN)].map(() => [rnd(), rnd(), rnd(), rnd() * 6 + 2]); conf.frustumCulled = false; scene.add(conf); bits.forEach((_, i) => conf.setColorAt(i, hue[[0, 3, 4][i % 3]])); let party = 0;

// ---- Camera path ----
const P = (x, y, z) => new THREE.Vector3(x, y, z), tall = () => innerWidth / innerHeight < 1;
function keys() { const far = tall() ? 44 : 25;
  return [tall() ? [P(140, 118, 0), P(0, 0, 0)] : [P(0, 84, 108), P(0, 6, 0)], ...people.map(({ g }) => { const f = P(0, 0, 1).applyQuaternion(g.quaternion); return [g.position.clone().addScaledVector(f, far).setY(4.2), g.position.clone().setY(7.9)]; }), [tall() ? P(50, 14, 11) : P(3, 9.5, 33), P(0, 7.5, 0)]]; }
let path = keys(), comp, bloom, quality = phone ? 1.4 : Math.min(devicePixelRatio, 1.75), glowing = true;
function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio, quality)); R.setSize(w, h, false); cam.aspect = w / h; path = keys(); dpr.value = R.getPixelRatio() * h / 900;
  comp = new THREE.EffectComposer(R); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(w, h); comp.addPass(new THREE.RenderPass(scene, cam)); bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), .55, .55, .8); comp.addPass(bloom); }
addEventListener('resize', size, on);

// ---- Crowd: a calm murmur all the way through, and a cheer as each player appears ----
// crowd.mp3 and clap.mp3 are public domain recordings (CC0) from OpenGameArt.
async function crowd() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), get = async f => A.decodeAudioData(await (await fetch(f + (here ? '?' + here : ''))).arrayBuffer());
  snd = { A, ready: false, cheer() {}, hush() {} }; const [voices, claps] = await Promise.all([get('crowd.mp3'), get('clap.mp3')]); if (dead) return;
  const out = A.createGain(), limit = A.createDynamicsCompressor(); out.gain.value = 0; out.connect(limit).connect(A.destination);
  // The echo of a big ground.
  const echo = A.createConvolver(), wet = A.createGain(), tail = A.createBuffer(2, A.sampleRate * 2, A.sampleRate); for (const c of [0, 1]) { const d = tail.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; } echo.buffer = tail; wet.gain.value = .5; echo.connect(wet).connect(out);
  // Blend the end of the recording into its start, so it goes round without a join.
  const sr = voices.sampleRate, src = voices.getChannelData(0), a = sr * .6 | 0, fade = sr * 2 | 0, n = src.length - a * 2 - fade, loopBuf = A.createBuffer(1, n, sr), L = loopBuf.getChannelData(0); for (let i = 0; i < n; i++) { const k = i < fade ? i / fade : 1; L[i] = src[a + i] * Math.sqrt(k) + (k < 1 ? src[a + n + i] * Math.sqrt(1 - k) : 0); }
  const play = (buffer, rate, pan, to, loop, at = 0) => { const s = A.createBufferSource(), p = A.createStereoPanner(); s.buffer = buffer; s.playbackRate.value = rate; s.loop = loop; p.pan.value = pan; s.connect(p).connect(to); s.start(0, at); return s; };
  // Slowed down and muffled, as if it's coming from the far stands.
  const bed = A.createGain(), far = A.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 620; bed.gain.value = .15; far.connect(bed); bed.connect(out); bed.connect(echo); play(loopBuf, .74, -.6, far, true); play(loopBuf, .83, .6, far, true, n / sr * .45);
  let now = null; snd.hush = (t = .5) => { if (!now) return; const { g, list } = now, T = A.currentTime; now = null; g.gain.cancelScheduledValues(T); g.gain.setTargetAtTime(0, T, t / 2); list.forEach(s => s.stop(T + t * 3)); };
  snd.cheer = (big = 1) => { snd.hush(); const g = A.createGain(), T = A.currentTime, hold = big > 1 ? 4.5 : 1.5, end = big > 1 ? 9 : 5; g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(.5 * big, T + .45); g.gain.setValueAtTime(.5 * big, T + hold); g.gain.exponentialRampToValueAtTime(.001, T + end); g.connect(out); g.connect(echo);
    const list = [[1.02, -.7], [1.1, .65], [.94, .1], [1.2, -.2]].map(([r, p]) => play(loopBuf, r * (.97 + Math.random() * .06), p, g, true, Math.random() * n / sr)); const c = A.createGain(); c.gain.value = 1.1; c.connect(g); list.push(play(claps, 1, -.4, c, true, 1 + Math.random() * 4), play(claps, 1.07, .45, c, true, 1 + Math.random() * 4)); list.forEach(s => s.stop(T + end + .1)); now = { g, list }; };
  snd.out = out; snd.ready = true; snd.set();
}
function sound() { label(); if (!snd && !quiet) { crowd().catch(() => {}); snd.set = () => { if (snd.out) snd.out.gain.setTargetAtTime(quiet || document.hidden ? 0 : .9, snd.A.currentTime, .25); }; } if (snd) { snd.A.resume(); snd.set(); } }
document.addEventListener('visibilitychange', () => snd?.set(), on);

// ---- The tour itself: travel to a stop, stay a while, move on ----
const TRAVEL = 2.3, STAY = i => i === 0 ? 1.5 : i === END ? Infinity : 4.6, stops = [...box.querySelectorAll('.stop')], navs = [...box.querySelectorAll('[data-to]')];
let cheered = false, stop = 0, clock = TRAVEL, paused = false, last = 0, slow = 16, mx = 0, my = 0, sx = 0, sy = 0; const a = P(0, 0, 0), look = P(0, 0, 0), a0 = P(0, 0, 0), look0 = P(0, 0, 0); let from = 0, side = 0;
function to(i) { if (snd) snd.hush(1); cheered = false; stop = clamp(i, 0, END); clock = calm ? TRAVEL : 0; a0.copy(a); look0.copy(look); from = side; if (stop === END) { drop = -1.2; said = -1; party = 1; } navs.forEach((b, k) => { b.classList.toggle('on', k === stop); b.classList.toggle('past', k < stop); }); $('.skip').textContent = stop === END ? 'Close' : 'Skip tour'; $('[data-act=pause]').hidden = stop === END; }
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, on);
function frame(now) {
  if (dead) return; loop = requestAnimationFrame(frame); const raw = now - last, dt = Math.min(.05, raw / 1000), real = Math.min(.3, raw / 1000); last = now; if (document.hidden) return; time.value += calm ? 0 : dt;
  // If the device struggles, turn the detail down.
  slow = mix(slow, raw, .05); if (time.value > 1 && slow > 30 && quality > .8) { quality *= .78; if (quality < 1) glowing = false; slow = 16; size(); }
  if (!paused || clock < TRAVEL) clock += real; if (clock > TRAVEL + STAY(stop)) to(stop + 1);
  const t = smooth(clock / TRAVEL), [a1, look1] = path[stop], high = stop === 0 ? t : stop === 1 ? 1 - t : 0;
  a.lerpVectors(a0, a1, t); a.y += Math.sin(t * Math.PI) * (stop > 1 ? 7 : 0); look.lerpVectors(look0, look1, t); cam.position.copy(a);
  sx = mix(sx, mx, .06); sy = mix(sy, my, .06); cam.position[tall() ? 'z' : 'x'] += Math.sin(time.value * .25) * 14 * high; cam.position.x += sx * mix(3, 14, high); cam.position.y = Math.max(1.2, cam.position.y - sy * mix(1.2, 8, high)); cam.lookAt(look);
  // Slide the picture over to leave room for the words.
  side = mix(from, stop ? 1 : 0, t); const w = innerWidth, h = innerHeight; if (tall()) cam.setViewOffset(w, h, 0, h * mix(.12, .2, side), w, h); else cam.setViewOffset(w, h, -w * .2 * side, h * .1 * (1 - side), w, h);
  stops.forEach((s, k) => { const o = k === stop ? clamp((clock / TRAVEL - .6) / .3) : 0; s.style.opacity = o; s.style.transform = `translateY(${(1 - o) * 24}px)`; s.inert = o < .5; s.classList.toggle('on', o > 0); }); navs[stop].style.setProperty('--f', stop === END ? 1 : clamp(clock / (TRAVEL + STAY(stop))));
  boards.offset.x = time.value * .018; cheer.value = mix(cheer.value, stop === END ? 1 : clock < TRAVEL + 1 ? .5 : .12, .04);
  if (stop === END) { balls.visible = true; if (drop < 12) { drop = calm ? 20 : drop + Math.min(.1, real); pour(drop); } } else balls.visible = false;
  party = Math.max(0, party - dt / 11); conf.visible = party > 0 && stop === END && !calm; if (conf.visible) { const T = (1 - party) * 11; bits.forEach(([x, y, z, s], k) => { V.set((x - .5) * 64 + Math.sin(T * 2 + k) * .8, 40 + y * 30 - T * (3 + s), (z - .5) * 50); Q.setFromEuler(new THREE.Euler(T * s, T * s * .7, k)); conf.setMatrixAt(k, M.compose(V, Q, one)); }); conf.instanceMatrix.needsUpdate = true; }
  if (!cheered && stop && clock > TRAVEL * .66 && snd?.ready) { cheered = true; if (!quiet) snd.cheer(stop === END ? 1.5 : 1); }
  if (glowing) comp.render(); else R.render(scene, cam);
}
box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.to) to(+b.dataset.to); if (b.dataset.act === 'again') { to(0); $('.skip').focus(); }
  if (b.dataset.act === 'pause') { paused = !paused; b.setAttribute('aria-pressed', paused); b.textContent = paused ? 'Play' : 'Pause'; }
  if (b.dataset.act === 'sound') { quiet = !quiet; try { localStorage.quiet = quiet ? '1' : ''; } catch {} sound(); } });
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') to(stop + 1); if (e.key === 'ArrowLeft') to(stop - 1); });
await Promise.race([Promise.all([document.fonts.load('italic 800 60px "Barlow Condensed"'), ...waits]), new Promise(r => setTimeout(r, 4000))]); if (dead) return;
label(); board(); size(); a.copy(path[0][0]); a.y += 60; look.copy(path[0][1]); to(0); loop = requestAnimationFrame(t => { last = t; box.classList.add('ready'); frame(t); });
};
