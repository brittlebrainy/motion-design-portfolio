import * as T from 'three';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
// Full films are served from the GitHub Pages copy, so this host only carries small previews.
const FULL = 'https://brittlebrainy.github.io/motion-design-portfolio/media/';
const films = [
  ['extended', 'Extended: One Margin', 'A glass bubble breaks out of four separate rooms and turns them into one pool of money for every market.', ['Liquid glass', 'Kinetic type', 'Fintech']],
  ['propr', 'Propr: The Black Box', 'A sealed black box cracks open to show a trading firm that publishes its numbers.', ['3D scene', 'Kinetic type', 'Fintech']],
  ['sizeprop', 'SizeProp: Zoom Out', 'Account sizes drawn to scale, from one small block to a full skyline.', ['3D scene', 'Data animation', 'Fintech']],
  ['fundingpips', 'FundingPips', 'One trader’s payout story told through a night city, a coin and a burst of particles.', ['3D scene', 'Particles', 'Fintech']],
  ['gft', 'Goat Funded Trader', 'Gold cards, tickets and confetti for a Christmas offer.', ['3D cards', 'Kinetic type', 'Fintech']],
  ['fundednext', 'FundedNext', 'Product walkthrough with an animated dashboard and one ring that carries every scene.', ['UI animation', 'Kinetic type', 'Fintech']],
  ['phantom', 'Phantom', 'Kinetic type, 3D coins and animated wallet screens.', ['UI animation', '3D coins', 'Web3']],
  ['phantom2', 'Phantom: Spot Scams', 'A second take on the wallet, built around its scam warnings.', ['UI animation', 'Kinetic type', 'Web3']],
  ['avest', 'Avest', 'Problem-to-product story with an animated phone and a logo reveal.', ['UI animation', 'Kinetic type', 'Crypto']],
].map(([id, title, desc, tags]) => ({ id, title, desc, tags }));
const more = [
  ['Feminine Filter', 'Long-form videos and Shorts for a relationship tips channel', 'Video ↗', 'https://www.youtube.com/shorts/61YTOT_mA6w'],
  ['Christ Embassy Irving', 'Event flyers and digital assets', 'Graphic'],
  ['The Beloved Assembly', 'Event flyers, ministry graphics and episode editing', 'Design + film'],
  ['Trade with Avest', 'Social graphics for a crypto and gift card trading brand', 'Brand'],
  ['TinkerPrime Intl', 'Monthly trading signal flyers', 'Social'],
  ['TinkerPrime Intl', 'Product-reveal flyer for a forex trading course', 'Graphic'],
  ['The Beloved Assembly', 'Episodic film series: pacing, colour grading, sound design', 'Film ↗', 'https://www.youtube.com/watch?v=r5rlDfBT3OU'],
];
const N = films.length, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- page content ---------- */
$('#films').innerHTML = '<p class="note">Self-initiated concept ads. Not commissioned by or affiliated with the brands shown.</p>' + films.map((f, i) => `<article class="film"><img class="film-poster" src="media/${f.id}.jpg" alt="" loading="lazy"><div><p class="n">${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}<b>Concept ad</b></p><h2>${f.title}</h2><p class="d">${f.desc}</p><div class="tags">${f.tags.map(t => `<span>${t}</span>`).join('')}</div></div><button class="play" data-film="${i}" aria-label="Play ${f.title}">Play film</button></article>`).join('');
$('#rows').innerHTML = more.map(([a, b, c, url], i) => { const inner = `<b>${a}</b><span>${b}</span><em>${c}</em>`; return url ? `<a class="row" data-i="${i}" href="${url}" target="_blank" rel="noopener">${inner}</a>` : `<button class="row" data-i="${i}">${inner}</button>`; }).join('');
const box = $('#box'), media = $('.media', box);
function show(node, caption) { $('video', media)?.pause(); media.replaceChildren(node); $('p', box).textContent = caption; box.showModal(); }
function playFilm(i) {
  const f = films[i], v = Object.assign(document.createElement('video'), { controls: true, playsInline: true, autoplay: true, poster: `media/${f.id}.jpg`, src: FULL + f.id + '.mp4' });
  show(v, `${f.title}. Concept ad, not affiliated with the brand.`);
}
$$('.play').forEach(b => b.onclick = () => playFilm(+b.dataset.film));
$('.x', box).onclick = () => box.close();
box.onclick = e => { if (e.target === box) box.close(); };
box.addEventListener('close', () => { if (box.open) return; // already showing the next one
  $('video', media)?.pause(); media.replaceChildren(); });
const peek = $('#peek');
$$('.row').forEach(r => {
  const src = `media/w${r.dataset.i}.jpg`;
  if (r.tagName === 'BUTTON') r.onclick = () => show(Object.assign(new Image(), { src, alt: more[r.dataset.i][0] }), more[r.dataset.i].slice(0, 2).join('. '));
  r.onpointermove = e => { if (e.pointerType !== 'mouse') return; peek.src = src; peek.hidden = false; peek.style.transform = `translate(${Math.min(e.clientX + 30, innerWidth - 290)}px,${Math.max(10, Math.min(e.clientY - 130, innerHeight - 300))}px)`; };
  r.onpointerleave = () => peek.hidden = true;
});

/* ---------- 3D ---------- */
const K = [[-1, -1.2], [-.4, -1.2], [-.4, -.58], [-.14, -.27], [.46, -1.2], [1.18, -1.2], [.29, .18], [1.14, 1.2], [.41, 1.2], [-.4, .2], [-.4, 1.2], [-1, 1.2]];
let gl;
try { gl = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('nogl'); }
if (gl) start();

async function start() {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  let ratio = Math.min(devicePixelRatio, 1.5); const floor = Math.min(ratio, .85);
  gl.setPixelRatio(ratio); gl.transmissionResolutionScale = .6;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 80);
  const CZ = 4.7, R = 6; // centre and radius of the curve the films sit on

  // Textures stay in sRGB and are decoded in the shaders, so stills and video match.
  const loader = new T.TextureLoader(), poster = src => { const t = loader.load(src); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t; };
  // Same average brightness for every film, with stronger colour: dark films still light the wall, white ones do not flood it.
  const balance = g => { const im = g.getImageData(0, 0, 24, 14), d = im.data, lum = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; let s = 0; for (let i = 0; i < d.length; i += 4) s += lum(i); const k = 88 / Math.max(14, s / 336); for (let i = 0; i < d.length; i += 4) { const l = lum(i); for (let j = 0; j < 3; j++) d[i + j] = (l + (d[i + j] - l) * 1.9) * k; } g.putImageData(im, 0, 0); };
  films.forEach(f => {
    // A tiny copy of each still gives the wall its soft colour for one texture read.
    const c = Object.assign(document.createElement('canvas'), { width: 24, height: 14 }); f.soft = new T.CanvasTexture(c);
    f.tex = loader.load(`media/${f.id}.jpg`, t => { const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t.image, 0, 0, 24, 14); balance(g); f.soft.needsUpdate = true; }); f.tex.colorSpace = T.NoColorSpace; f.tex.anisotropy = 4;
  });
  const dark = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); dark.needsUpdate = true;
  let current;
  function clip(f) { // only one preview plays at a time
    if (current !== f) { current?.el?.pause(); current = f; }
    if (!f) return;
    if (!f.el) { f.el = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: `media/p/${f.id}.mp4` }); f.vid = new T.VideoTexture(f.el); f.vid.colorSpace = T.NoColorSpace; f.fade = 0; }
    if (f.el.paused && !calm && !box.open) f.el.play().catch(() => {});
    if (box.open) f.el.pause();
  }

  const out = `gl_FragColor=vec4(pow(max(c,0.),vec3(2.2)),a);\n#include <colorspace_fragment>\n`;
  const vert = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const bend = (w, h, r, s = 48) => { const g = new T.PlaneGeometry(w, h, s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r; p.setX(i, Math.sin(a) * r); p.setZ(i, -Math.cos(a) * r); } return g; };

  // Wall of screens
  const wall = new T.Mesh(bend(34, 20, 10, 80), new T.ShaderMaterial({
    uniforms: { A: { value: films[0].soft }, B: { value: films[1].soft }, m: { value: 0 }, L: { value: 0 }, glow: { value: 1 }, ptr: { value: new T.Vector2(.5, .5) } }, vertexShader: vert,
    fragmentShader: `varying vec2 vUv;uniform sampler2D A,B;uniform float m,L,glow;uniform vec2 ptr;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float line(vec2 p,float w){vec2 d=abs(fract(p-.5)-.5)/fwidth(p);return 1.-clamp(min(d.x,d.y)-w,0.,1.);}
void main(){vec2 S=vec2(34.,20.),p=vUv*S/2.,id=floor(p),f=fract(p);float r=h(id);
vec2 big=(p-S/4.)/vec2(6.5,3.7)+.5;                       // one film spread over the whole wall
vec2 tile=(id+.5-S/4.)/vec2(6.5,3.7)+.5+(f-.5)*(.1+.35*r)+(r-.5)*.25;
vec2 u=clamp(mix(big,tile,.6),.02,.98);
float k=smoothstep(r*.6,r*.6+.4,m);
vec3 c=mix(texture2D(A,u).rgb,texture2D(B,u).rgb,k);
c/=1.+.7*dot(c,vec3(.3,.5,.2));
float d=length((vUv-.5)*vec2(2.3,2.6));
c*=glow*(.2+.42*r)*(1.-smoothstep(.2,1.15,d));
c+=c*1.2*(1.-smoothstep(0.,.16,length((vUv-ptr)*vec2(1.7,1.))));
c*=1.-.92*line(p,1.6);
c+=.055*line(p*8.,.0)*(1.-d*.7);
vec2 q=abs(fract(p-.5)-.5)*2.;float plus=step(min(q.x,q.y),.012)*step(max(q.x,q.y),.075);
c+=plus*.55*(1.-d*.6);
vec3 pale=vec3(.885,.905,.91)-.05*line(p*8.,0.)-.1*d-plus*.45;
c=mix(c,pale,L);float a=1.;${out}}` }));
  wall.position.z = CZ; scene.add(wall);

  // Giant name behind the glass. Custom blending keeps it in the opaque pass, so the glass refracts it.
  await Promise.race([document.fonts.load('800 200px Archivo'), new Promise(r => setTimeout(r, 2500))]);
  const c2 = Object.assign(document.createElement('canvas'), { width: 2400, height: 440 }), x = c2.getContext('2d');
  x.font = '800 400px Archivo, Arial Black, sans-serif'; const w0 = x.measureText('KENNEDY').width; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.setTransform(2380 / w0, 0, 0, 1.4, 10, 0); x.fillText('KENNEDY', 0, 300);
  const nameTex = new T.CanvasTexture(c2); nameTex.anisotropy = 8;
  const blend = { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false };
  const name = new T.Mesh(new T.PlaneGeometry(8.1, 1.485), new T.ShaderMaterial({ ...blend, uniforms: { t: { value: nameTex }, o: { value: 1 } }, vertexShader: vert, fragmentShader: `varying vec2 vUv;uniform sampler2D t;uniform float o;void main(){vec3 c=vec3(1.);float a=texture2D(t,vUv).a*o;${out}}` }));
  name.renderOrder = 1; scene.add(name);

  // Films on the curve
  const filmFrag = `varying vec2 vUv;uniform sampler2D t,v;uniform float f,b,o;void main(){vec3 c=mix(texture2D(t,vUv).rgb,texture2D(v,vUv).rgb,f)*b;float a=o;${out}}`;
  const filmMat = tex => new T.ShaderMaterial({ ...blend, depthWrite: true, side: T.DoubleSide, uniforms: { t: { value: tex }, v: { value: dark }, f: { value: 0 }, b: { value: 1 }, o: { value: 1 } }, vertexShader: vert, fragmentShader: filmFrag });
  const curve = bend(4.7, 4.7 * 9 / 16, R);
  const panels = films.map((f, i) => { const m = new T.Mesh(curve, filmMat(f.tex)); m.position.z = CZ; m.renderOrder = 2; m.userData.i = i; scene.add(m); return m; });
  // Slanted screens for the services part
  const svcTex = [films[1], films[5], null], flyer = poster('media/w3-wide.jpg');
  const screens = svcTex.map((f, i) => { const m = new T.Mesh(new T.PlaneGeometry(4.1, 2.306), filmMat(f ? f.tex : flyer)); m.renderOrder = 2; m.userData.f = f; scene.add(m); return m; });

  // The glass K
  const shape = new T.Shape(K.map(p => new T.Vector2(...p)));
  const env = new T.Scene(), lamp = (col, k, sx, sy, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(sx, sy), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  lamp('#ffffff', 9, 1.2, 9, -6, 2, 3); lamp('#dfeaff', 6, 7, 1, 1, 7, 1); lamp('#ff6a1f', 9, .8, 7, 6.5, 0, 1); lamp('#6f8cff', 4, 3, 3, 2, -6, 3); lamp('#ffffff', 5, 1, 6, 3, 1, -7);
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(env, .02).texture;
  const glass = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: .5, bevelEnabled: true, bevelThickness: .045, bevelSize: .04, bevelSegments: 3 }).translate(-.05, 0, -.25), new T.MeshPhysicalMaterial({ transmission: 1, roughness: .05, thickness: 1.3, ior: 1.32, dispersion: 5, iridescence: .5, iridescenceIOR: 1.4, color: '#ffffff', envMapIntensity: 1.7 }));
  const k3 = new T.Group(); k3.add(glass); scene.add(k3);
  // The same K as a drawing, filled stroke by stroke with film
  const ink = new T.Group(); k3.add(ink);
  ink.add(new T.LineSegments(new T.EdgesGeometry(new T.ExtrudeGeometry(shape, { depth: .5, bevelEnabled: false }).translate(-.05, 0, -.25)), new T.LineBasicMaterial({ color: '#0b0c0d' })));
  const strokes = [[[-1, -1.2], [-.4, -1.2], [-.4, 1.2], [-1, 1.2]], [[-.4, -.58], [.29, .18], [1.14, 1.2], [.41, 1.2], [-.4, .2]], [[-.14, -.27], [.46, -1.2], [1.18, -1.2], [.29, .18]]].map(pts => {
    const g = new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p)))).translate(-.05, 0, .251), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / 4.4, .5 + p.getY(i) / 2.5);
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: { value: films[0].tex }, v: { value: dark }, f: { value: 0 }, p: { value: 0 } }, vertexShader: vert, fragmentShader: `varying vec2 vUv;uniform sampler2D t,v;uniform float f,p;void main(){if(vUv.y>.02+p*.98)discard;vec3 c=mix(texture2D(t,vUv).rgb,texture2D(v,vUv).rgb,f);float a=1.;${out}}` }));
    ink.add(m); return m;
  });

  /* ---------- layout and input ---------- */
  let W, H, S = {}, fit = 1, tall = false;
  const secs = $$('main>section');
  function size() {
    W = innerWidth; H = innerHeight; gl.setSize(W, H, false); cam.aspect = W / H; tall = cam.aspect < .9;
    cam.position.z = -1.3 + Math.max(7.3, 5 / (.63 * cam.aspect)); cam.updateProjectionMatrix();
    fit = Math.min(1, .63 * (cam.position.z + 1.2) * cam.aspect * .92 / 8.1);
    secs.forEach(s => S[s.id] = [s.offsetTop, s.offsetHeight]);
  }
  size(); addEventListener('resize', size); new ResizeObserver(size).observe($('main'));
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 }, ray = new T.Raycaster(), v2 = new T.Vector2();
  let spin = 0, vel = 0, drag = false, moved = 0;
  addEventListener('pointermove', e => { ptr.x = e.clientX / W * 2 - 1; ptr.y = 1 - e.clientY / H * 2; if (drag) { vel = e.movementX * .006; spin += vel; moved += Math.abs(e.movementX); } });
  $('#top').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.target.closest('a') === null) { drag = true; e.preventDefault(); } });
  addEventListener('pointerup', () => drag = false);
  let live = -1;
  const hit = e => { v2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(v2, cam); const o = ray.intersectObjects(panels.filter(p => p.visible))[0]; return o ? o.object.userData.i : -1; };
  $('#work').addEventListener('click', e => { if (e.target.closest('button')) return; const i = hit(e); if (i < 0) return; if (i === live) playFilm(i); else goFilm(i); });
  $('#work').addEventListener('pointermove', e => $('#work').style.cursor = hit(e) >= 0 ? 'pointer' : '');
  const goFilm = i => scrollTo({ top: S.work[0] + (S.work[1] - H) * i / (N - 1), behavior: calm ? 'auto' : 'smooth' });
  addEventListener('keydown', e => { if (box.open || live < 0) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); goFilm(clamp(live + d, 0, N - 1)); } });
  // A link such as /#propr opens on that film.
  const linked = films.findIndex(f => '#' + f.id === location.hash); if (linked >= 0) scrollTo(0, S.work[0] + (S.work[1] - H) * linked / (N - 1));

  /* ---------- opening drawing ---------- */
  const intro = $('#intro');
  if (scrollY > H * .5) intro.classList.add('done');
  else {
    const px = H / (.63 * cam.position.z) * 1.22 * (tall ? .95 : 1), X = p => W / 2 + (p[0] - .05) * px, Y = p => H / 2 - (p[1] + .02) * px; let s = '';
    K.forEach((a, i) => { const b = K[(i + 1) % K.length], dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy), e = Math.max(W, H) / l; s += `<path pathLength="1" style="animation-delay:${i * 35}ms" d="M${X(a) - dx * e} ${Y(a) - dy * e}L${X(b) + dx * e} ${Y(b) + dy * e}"/>`; });
    for (const r of [1.2, 1.7]) s += `<circle pathLength="1" cx="${W / 2}" cy="${H / 2}" r="${r * px}"/>`;
    $('svg', intro).innerHTML = s; setTimeout(() => intro.classList.add('done'), calm ? 0 : 1500);
  }

  /* ---------- every frame ---------- */
  const filmsEl = $$('.film'), beats = $$('.beat'), svcs = $$('.svc'), note = $('.note'), tick = $('#ruler i'), label = $('#ruler span'), tc = $('#tc'), U = wall.material.uniforms;
  const on = (list, i) => list.forEach((e, j) => e.classList.toggle('on', i === j));
  let kx = 0, y = scrollY, last = performance.now(), slow = 0, seen = 0, wallNow = 0, wallNext = 0, wallM = 0;
  const feed = (u, f, dt) => { const ok = f.el && f === current && f.el.readyState > 2 && !f.el.paused; f.fade = clamp((f.fade || 0) + (ok ? dt * 3 : 0)); if (f.vid) u.v.value = f.vid; u.f.value = f.fade; };
  const texOf = i => films[i].soft;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); const raw = now - last; last = now;
    y = calm ? scrollY : mix(y, scrollY, 1 - Math.exp(-dt * 9)); if (Math.abs(y - scrollY) < .3) y = scrollY;
    const t = now / 1000, [wT, wH] = S.work, [aT, aH] = S.about, [sT, sH] = S.services, [cT, cH] = S.contact, [mT, mH] = S.more;
    // HUD
    const max = document.documentElement.scrollHeight - H, g = clamp(y / max); tick.style.top = g * 100 + '%'; label.style.top = g * 100 + '%';
    const sec = secs.findLast(s => S[s.id][0] <= y + H * .5) || secs[0]; if (label.textContent !== sec.dataset.name) label.textContent = sec.dataset.name;
    const fr = Math.round(y / 6), z2 = n => String(Math.floor(n)).padStart(2, '0'); tc.textContent = `00:${z2(fr / 1800)}:${z2(fr / 30 % 60)}:${z2(fr % 30)}`;
    if (y > mT + 4 && y + H < mT + mH - 4) { clip(null); live = -1; on(filmsEl, -1); on(svcs, -1); document.body.classList.remove('light'); document.body.classList.add('solid'); return; } // canvas fully covered

    const heroOut = ss(0, H * .75, y), back = ss(cT - H * .6, cT - H * .1, y), hero = Math.max(1 - heroOut, back);
    const wIn = ss(wT - H * .75, wT, y), wOut = ss(wT + wH - H, wT + wH - H * .35, y), wp = clamp((y - wT) / (wH - H)) * (N - 1), base = Math.floor(wp), idx = base + ss(.22, .78, wp - base);
    const L = ss(aT - H * .6, aT - H * .05, y) * (1 - ss(aT + aH - H * .95, aT + aH - H * .4, y)), ap = clamp((y - aT) / (aH - H)) * 3;
    const sIn = ss(sT - H * .4, sT, y), sp = clamp((y - sT) / (sH - H)) * 3, sIdx = Math.min(2, Math.floor(sp));
    live = wIn > .85 && wOut < .15 ? Math.round(idx) : -1;
    on(filmsEl, live); note.classList.toggle('on', live >= 0);
    on(beats, L > .8 ? Math.min(2, Math.floor(ap)) : -1); on(svcs, sIn > .7 && y < mT ? sIdx : -1);
    document.body.classList.toggle('light', L > .5); document.body.classList.toggle('solid', y > mT - 40 && y < mT + mH - 60);

    // Wall colours follow whatever is on stage
    const want = wIn > .2 && wOut < 1 ? Math.round(idx) : sIn > .1 && y < mT ? films.indexOf(svcTex[sIdx] || films[8]) : Math.floor(t / 4) % N;
    if (wallM >= 1) { wallNow = wallNext; wallM = 0; } if (want !== wallNext && wallM === 0) wallNext = want; if (wallNext !== wallNow) wallM = Math.min(1, wallM + dt * 1.6);
    U.A.value = texOf(wallNow); U.B.value = texOf(wallNext); U.m.value = wallM; U.L.value = L; U.glow.value = mix(1.35, 1.15, wIn * (1 - wOut));
    ptr.sx = mix(ptr.sx, ptr.x, dt * 4); ptr.sy = mix(ptr.sy, ptr.y, dt * 4); U.ptr.value.set(.5 + ptr.sx * .14, .5 + ptr.sy * .16);
    cam.position.x = calm ? 0 : ptr.sx * .12; cam.position.y = calm ? 0 : ptr.sy * .08; cam.lookAt(0, 0, 0);

    // Name
    name.visible = hero > .01; name.material.uniforms.o.value = hero; name.scale.setScalar(fit * mix(1.25, 1, hero)); name.position.set(0, back * .3, -1.2);

    // Films
    const shift = (1 - wIn) * 1.5 - wOut * 1.7, step = 1.0;
    panels.forEach((p, i) => { const a = (i - idx) * step + shift; p.visible = Math.abs(a) < 1.45 && wIn > .01 && wOut < .99; p.rotation.y = -a; p.position.y = tall ? .9 : .22; const u = p.material.uniforms, near = 1 - clamp(Math.abs(a) / step); u.b.value = mix(.45, 1, near); u.o.value = wIn * (1 - wOut); feed(u, films[i], dt); });

    // Services
    screens.forEach((m, i) => { const d = sp - i - .5, far = i === 0 && d < 0 ? 0 : i === 2 && d > 0 ? 0 : d; m.visible = sIn > .01 && y < mT + 4 && Math.abs(far) < .95; m.rotation.set(0, tall ? .18 : .38, 0); const e = Math.sign(far) * ss(.28, .85, Math.abs(far)); m.position.set(tall ? 0 : -1.4, (tall ? 1.5 : .05) + e * 3.6 - (1 - sIn) * 3, tall ? -1 : -.6); const u = m.material.uniforms; u.o.value = sIn; if (m.userData.f) feed(u, m.userData.f, dt); });

    // K
    if (!drag) { spin += vel; vel *= .94; if (!calm) spin = mix(spin, Math.round(spin / Math.PI / 2) * Math.PI * 2, dt * 1.2); }
    const stage = wIn * (1 - wOut), flip = L < .5 ? L * Math.PI : (L - 1) * Math.PI, sway = calm ? 0 : Math.sin(t * .6) * .16 * (1 - L);
    glass.visible = L < .5 && !(sIn > .98 && back === 0); ink.visible = L >= .5;
    k3.rotation.set(calm ? 0 : -ptr.sy * .12 * (1 - L), spin + sway + flip + ptr.sx * .25 * (1 - L) + clamp((y - H * .1) / (wT + wH - H * .35)) * Math.PI * 4, 0);
    kx = mix(kx, tall ? 0 : L * (Math.floor(clamp(ap, 0, 2.9)) === 1 ? -1.35 : 1.35), 1 - Math.exp(-dt * 5));
    k3.position.set(kx, (tall ? .55 : .02) + back * .22 + stage * .5, -3.2 * stage - (back ? 0 : 5 * sIn));
    k3.scale.setScalar((tall ? 1.1 : 1.22 - back * .17) * (back || !sIn ? 1 : 1 - sIn * .95));
    strokes.forEach((s, i) => { s.material.uniforms.p.value = ss(i + .05, i + .8, ap + (i === 2 ? .15 : 0)); if (ink.visible) feed(s.material.uniforms, films[0], dt); });

    clip(live >= 0 ? films[live] : L > .5 ? films[0] : sIn > .3 && y < mT ? svcTex[sIdx] : null);
    gl.render(scene, cam);

    // Slower machines get fewer pixels instead of dropped frames.
    if (document.visibilityState === 'visible' && raw < 400 && t > 0) { seen++; slow += raw; if (seen === 50) { if (slow / seen > 26 && ratio > floor) { ratio = Math.max(floor, ratio * .85); gl.setPixelRatio(ratio); gl.transmissionResolutionScale = .4; size(); } seen = slow = 0; } }
  }
  requestAnimationFrame(frame);
}
