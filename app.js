{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const vi = s => s ? `<p class="vi" lang="vi">${esc(s)}</p>` : '';

/* ---------- tiến độ, lưu trên máy của học sinh ---------- */
const KEY = 'oliver-science-v1';
let S = { best: {}, wrong: {}, vi: true, test: null };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- danh sách hoạt động ---------- */
const ACTS = [];
for (const u of UNITS) {
  const words = [
    { id: 'match', name: 'Match the words', vi: 'Nối từ với nghĩa', steps: () => { const w = shuffle(u.words); return [w.slice(0, 5), w.slice(5, 10)].map(x => ({ t: 'match', words: x })); } },
    { id: 'pic', name: 'Choose the picture', vi: 'Chọn hình đúng nghĩa', steps: () => shuffle(u.words).map(w => step(u, 'pic', w)) },
    { id: 'mean', name: 'Picture and meaning', vi: 'Nhìn hình, chọn nghĩa', steps: () => shuffle(u.words).map(w => step(u, 'mean', w)) },
    { id: 'listen', name: 'Listen and choose', vi: 'Nghe và chọn từ', steps: () => shuffle(u.words).map(w => step(u, 'listen', w)) },
    { id: 'spell', name: 'Spell the words', vi: 'Viết từ theo nghĩa', steps: () => shuffle(u.words).map(w => step(u, 'spell', w)) }
  ];
  for (const a of [...words, ...u.acts]) {
    const act = { ...a, u, key: `${u.id}-${a.id}` };
    if (!a.steps) act.steps = () => shuffle(stepsOf(act));
    ACTS.push(act);
  }
}
function step(u, t, w) { return { t, u, w, key: `${u.id}-${t}-${w[0].replace(/ /g, '_')}` }; }
function stepsOf(a) {
  const out = [];
  for (const t of ['mc', 'tf', 'face', 'bank', 'sort', 'order', 'write'])
    (a[t] || []).forEach((d, i) => out.push({ t, d, u: a.u, key: `${a.key}-${t}-${i}` }));
  return out;
}
const INDEX = {};
for (const a of ACTS) (a.id === 'match' ? [] : a.steps()).forEach(s => INDEX[s.key] = s);
const unitOf = id => UNITS.find(u => u.id === id);

/* ---------- hình vẽ ---------- */
const img = (n, alt = '') => `<img src="emoji/${n}.svg" alt="${esc(alt)}" width="96" height="96">`;
const SPEAK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9zM16 8.2v7.6a4.4 4.4 0 0 0 0-7.6zM16 3.6v2.2a6.6 6.6 0 0 1 0 12.4v2.2a8.8 8.8 0 0 0 0-16.8z"/></svg>';
function face(n) {
  const f = FACES[n], name = n[0].toUpperCase() + n.slice(1);
  const back = { long: `<path d="M24 58C20 18 100 18 96 58l4 58H78V70H42v46H20z" fill="${f.hair}"/>`, bob: `<path d="M23 60C18 16 102 16 97 60l2 26H21z" fill="${f.hair}"/>`, short: '' }[f.len];
  const fringe = f.len === 'short'
    ? `<path d="M27 58C22 14 98 14 93 58c-4-8-7-13-10-17-12 6-34 6-44-2-5 5-9 11-12 19z" fill="${f.hair}"/>`
    : `<path d="M27 60C24 16 96 16 93 60 88 48 78 40 62 36 48 42 34 48 27 60z" fill="${f.hair}"/>`;
  const eye = x => `<ellipse cx="${x}" cy="64" rx="7.5" ry="8" fill="#fff"/><circle cx="${x}" cy="65" r="5.2" fill="${f.eyes}"/><circle cx="${x}" cy="65" r="2.3" fill="#111"/><circle cx="${x + 2}" cy="62.6" r="1.5" fill="#fff"/>`;
  return `<svg class="face" viewBox="0 0 120 140" role="img" aria-label="${name}">${back}
  <path d="M14 140c2-24 20-31 46-31s44 7 46 31z" fill="${f.top}"/><path d="M50 94h20v16c-4 7-16 7-20 0z" fill="${f.skin}"/><path d="M50 99c6 5 14 5 20 0v5c-6 4-14 4-20 0z" opacity=".14"/>
  <circle cx="27" cy="68" r="7" fill="${f.skin}"/><circle cx="93" cy="68" r="7" fill="${f.skin}"/>
  <path d="M28 56c0-42 64-42 64 0v10c0 46-64 46-64 0z" fill="${f.skin}"/>${fringe}${eye(46)}${eye(74)}
  <path d="M39 52q7-4 13 0M68 52q7-4 13 0" fill="none" stroke="${f.hair}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M57 74q3 3 6 0" fill="none" stroke="#0005" stroke-width="2.4" stroke-linecap="round"/><path d="M47 80q13 17 26 0z" fill="#9c3535"/><path d="M50 81.5h20l-2.5 2.5h-15z" fill="#fff"/>
  ${f.glasses ? '<g fill="#ffffff30" stroke="#1b2430" stroke-width="3"><circle cx="46" cy="65" r="12.5"/><circle cx="74" cy="65" r="12.5"/><path d="M58.5 64h3M33 62l-6-2M87 62l6-2"/></g>' : ''}
  ${f.freckles ? '<g fill="#a5552c">' + [[37, 76], [42, 79], [36, 82], [47, 76], [83, 76], [78, 79], [84, 82], [73, 76], [57, 70], [63, 70]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.7"/>`).join('') + '</g>' : ''}</svg>`;
}
/* Hình minh họa cho từng từ vựng */
function wordPic(w) {
  const at = (n, x, y, s) => `<image href="emoji/${n}.svg" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
  const put = (svg, x, y, wd, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${wd}" height="${h}" `).replace(/ role="img" aria-label="[^"]*"/, '');
  const f = (n, x, y, wd) => put(face(n), x, y, wd, wd * 7 / 6);
  const ln = (d, c = '#12293d', k = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const waves = (x, y, c = '#c23f1d', n = 3) => Array(n).fill(0).map((_, i) => ln(`M${x + i * 13} ${y - 12 - i * 9}q${9 + i * 4} ${12 + i * 9} 0 ${24 + i * 18}`, c)).join('');
  const ring = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}22" stroke="${c}" stroke-width="4"/>`;
  const P = {
    similar: () => f('mia', 8, 28, 88) + f('mia', 104, 28, 88),
    different: () => f('mia', 8, 28, 88) + f('leo', 104, 28, 88),
    fingerprint: () => put(print('whorl'), 48, 8, 104, 134),
    identify: () => f('ana', 0, 58, 66) + f('ben', 134, 58, 66) + f('zoe', 64, 34, 72) + `<circle cx="100" cy="72" r="46" fill="#7fd0ff22" stroke="#12293d" stroke-width="7"/>` + ln('M133 106l26 30', '#c23f1d', 13),
    tally: () => put(tallyMarks(10), 14, 42, 172, 62),
    trait: () => f('leo', 46, 20, 108) + ln('M24 36H66', '#c23f1d') + ln('M176 78H130', '#c23f1d') + '<circle cx="20" cy="36" r="8" fill="#c23f1d"/><circle cx="180" cy="78" r="8" fill="#c23f1d"/>',
    height: () => f('ken', 8, 22, 70) + `<rect x="24" y="102" width="38" height="42" fill="#6a4bc4"/>` + f('ana', 122, 74, 60) + `<rect x="86" y="8" width="24" height="136" rx="3" fill="#ffd23f" stroke="#12293d" stroke-width="3"/>` + Array(8).fill(0).map((_, i) => ln(`M88 ${22 + i * 15}h${i % 2 ? 8 : 14}`, '#12293d', 3)).join(''),
    age: () => at('cake', 6, 30, 92) + '<text x="146" y="106" font-size="92" font-weight="800" text-anchor="middle" font-family="Baloo 2,Andika,sans-serif" fill="#c23f1d">8</text>',
    freckles: () => put(face('ben').replace('viewBox="0 0 120 140"', 'viewBox="24 44 72 54"'), 4, 3, 192, 144),
    'skin tone': () => ['#fde2d0', '#eec39a', '#c98d5f', '#8a5534', '#54301f'].map((c, i) => `<rect x="${6 + i * 38}" y="26" width="36" height="98" rx="16" fill="${c}" stroke="#12293d" stroke-width="2.5"/>`).join(''),
    breathe: () => at('lungs', 46, 40, 108) + ln('M70 4v28m-9-10l9 10 9-10', '#2b8fb8') + ln('M130 32V4m-9 10l9-10 9 10', '#c23f1d'),
    sort: () => [['#e8543a', 8], ['#2b8fb8', 72], ['#f2b632', 136]].map(([c, x], i) => { const g = (a, b) => i === 0 ? `<circle cx="${a + 9}" cy="${b + 9}" r="9" fill="${c}"/>` : i === 1 ? `<rect x="${a}" y="${b}" width="18" height="18" fill="${c}"/>` : `<path d="M${a + 9} ${b}l10 18H${a - 1}z" fill="${c}"/>`; return g(x + 7, 62) + g(x + 31, 62) + g(x + 19, 38) + `<path d="M${x} 82h56l-5 50h-46z" fill="#fff" stroke="#12293d" stroke-width="4" stroke-linejoin="round"/>` + g(x + 19, 98); }).join(''),
    group: () => `<ellipse cx="100" cy="76" rx="96" ry="70" fill="#9bdc6a33" stroke="#2b7130" stroke-width="4" stroke-dasharray="10 9"/>` + f('leo', 24, 50, 54) + f('zoe', 122, 50, 54) + f('ana', 72, 24, 54) + f('ken', 73, 74, 54),
    'Venn diagram': () => ring(72, 75, 62, '#2b7130') + ring(128, 75, 62, '#6040bd'),
    'living thing': () => at('monkey', 6, 30, 90) + at('sunflower', 104, 30, 90),
    'in common': () => at('duck', 4, 66, 74) + at('parrot', 122, 66, 74) + at('feather', 74, 4, 52) + ln('M72 34L42 60', '#2b7130') + ln('M128 34l30 26', '#2b7130'),
    habitat: () => `<rect x="4" y="6" width="192" height="138" rx="16" fill="#bfe6fa"/><path d="M4 54q16-12 32 0t32 0 32 0 32 0 32 0 32 0V128a16 16 0 0 1-16 16H20a16 16 0 0 1-16-16z" fill="#2b8fb8"/>` + at('fish', 26, 74, 50) + at('octopus', 118, 70, 56) + ln('M92 142q-8-16 0-28t0-26', '#2b7130', 7),
    fur: () => at('rabbit', 6, 12, 92) + `<circle cx="146" cy="88" r="46" fill="#b98a5e"/>` + Array(34).fill(0).map((_, i) => ln(`M${112 + (i * 23) % 66} ${54 + (i * 17) % 60}q5 7 2 13`, i % 2 ? '#7a5230' : '#e0b98c', 3.5)).join(''),
    feathers: () => at('feather', 8, 22, 104) + at('parrot', 108, 44, 86),
    scales: () => { let p = ''; for (let r = 5; r >= 0; r--) for (let c = -1; c < 6; c++) p += `<circle cx="${c * 24 + (r % 2 ? 12 : 0) + 92}" cy="${r * 19 + 22}" r="14" fill="${(r + c) % 2 ? '#3aa0a8' : '#57bfc0'}" stroke="#12594f" stroke-width="2.5"/>`; return `<clipPath id="sc${++clip}"><circle cx="140" cy="76" r="52"/></clipPath>` + at('fish', 2, 36, 80) + `<g clip-path="url(#sc${clip})">${p}</g><circle cx="140" cy="76" r="52" fill="none" stroke="#12293d" stroke-width="4"/>`; },
    zookeeper: () => f('ken', 0, 32, 96) + '<path d="M20 58c0-34 56-34 56 0z" fill="#2b7130"/><path d="M14 58h74" stroke="#1d4f22" stroke-width="7" stroke-linecap="round"/>' + at('elephant', 92, 40, 102),
    hearing: () => at('ear', 22, 22, 104) + `<g transform="matrix(-1 0 0 1 300 0)">${waves(118, 74, '#6040bd')}</g>`,
    touch: () => at('ice', 62, 74, 72) + `<g transform="rotate(180 98 42)">${at('point', 62, 2, 76)}</g>`,
    loud: () => at('megaphone', 6, 24, 104) + waves(122, 72) + waves(161, 72, '#c23f1d', 1).replace('q9 12 0 24', 'q22 42 0 84').replace('M161 60', 'M163 30'),
    quiet: () => at('whisper', 40, 15, 120),
    sense: () => at('eye', 10, 8, 52) + at('ear', 74, 8, 52) + at('nose', 138, 8, 52) + at('tongue', 38, 82, 54) + at('hand', 108, 82, 54),
    'sense organ': () => f('ana', 46, 18, 108) + [['M12 72H60', 12, 72], ['M188 60H128', 188, 60], ['M188 104H106', 188, 104]].map(([d, x, y]) => ln(d, '#6040bd', 4) + `<circle cx="${x}" cy="${y}" r="7" fill="#6040bd"/>`).join(''),
    sight: () => at('eye', 4, 34, 84) + ln('M92 62L116 48M92 88l24 14', '#6040bd') + at('book', 120, 40, 72),
    smell: () => at('nose', 8, 28, 88) + at('rose', 112, 44, 78) + ln('M104 60q-8-10 2-20t0-22', '#6040bd'),
    taste: () => at('tongue', 6, 44, 92) + at('icecream', 106, 28, 90),
    rough: () => `<path d="M8 138V70l12-22 12 16 10-28 14 30 12-20 12 24 14-34 12 28 14-18 10 22 14-30 12 26 12-20 14 30 12-16 8 12v68z" fill="#a8714a" stroke="#5d3a22" stroke-width="4" stroke-linejoin="round"/>` + [[36, 96], [70, 112], [104, 92], [136, 116], [168, 98], [54, 126], [120, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5d3a22"/>`).join(''),
    smooth: () => `<rect x="8" y="62" width="184" height="76" rx="10" fill="#8fd3f0" stroke="#1d4f6e" stroke-width="4"/>` + ln('M30 82h84', '#fff', 7) + ln('M30 98h40', '#fff', 7) + ln('M156 18v32M140 34h32M146 24l20 20M166 24l-20 20', '#f2b632', 4),
    blindfold: () => f('leo', 40, 8, 120) + '<path d="M66 60q34-8 68 0v22q-34 8-68 0z" fill="#6040bd"/><path d="M134 68l26-8-6 14 8 12-28-8z" fill="#4b2fa0"/>'
  };
  return `<svg class="wp" viewBox="0 0 200 150" aria-hidden="true">${P[w]()}</svg>`;
}
/* 3 từ khác để làm đáp án sai, bỏ những từ có hình dễ nhầm */
const others = (u, w) => { const bad = new Set(CLASH.flatMap(c => c[0] === w ? c : c.includes(w) ? [c[0]] : [])); return shuffle(u.words.filter(x => x[0] !== w && !bad.has(x[0]))).slice(0, 3); };
let clip = 0;
function print(kind) {
  const id = 'fp' + (++clip); let p = '';
  if (kind === 'whorl') for (let r = 4; r < 80; r += 8) p += `<ellipse cx="50" cy="62" rx="${r}" ry="${r * 1.2}"/>`;
  if (kind === 'arch') for (let y = 0; y < 200; y += 9) p += `<path d="M-5 ${y}C30 ${y} 38 ${y - 34} 50 ${y - 34}S70 ${y} 105 ${y}"/>`;
  if (kind === 'loop') { for (let r = 3; r < 90; r += 8) p += `<path d="M${50 - r} 200V58a${r} ${r * 1.15} 0 0 1 ${2 * r} 0V200"/>`; p = `<g transform="rotate(28 50 58)">${p}</g>`; }
  return `<svg class="print" viewBox="0 0 100 128" role="img" aria-label="fingerprint"><clipPath id="${id}"><rect x="4" y="4" width="92" height="120" rx="45"/></clipPath><rect x="4" y="4" width="92" height="120" rx="45" fill="#fff"/><g clip-path="url(#${id})" fill="none" stroke="#12293d" stroke-width="3.6">${p}</g></svg>`;
}
/* Mỗi hoạt động là một đường vân tay, làm xong thì đường đó được tô màu. */
function bigPrint() {
  const R = 10, per = Array(R).fill(0).map((_, i) => i + 2), sum = per.reduce((a, b) => a + b);
  const cnt = per.map(x => Math.floor(x / sum * ACTS.length)); let left = ACTS.length - cnt.reduce((a, b) => a + b);
  for (let i = R - 1; left > 0; i = (i + R - 1) % R, left--) cnt[i]++;
  let k = 0, out = '';
  cnt.forEach((n, i) => {
    const r = 9 + i * 14.5, ry = r * 1.2, gap = Math.min(9, 700 / (2 * Math.PI * r));
    for (let j = 0; j < n; j++) {
      const a = ACTS[k++]; const len = 100 / n - gap;
      const done = S.best[a.key] != null, col = { u1: '#ff8a66', u2: '#9bdc6a', u3: '#c4adff' }[a.u.id];
      out += `<ellipse cx="160" cy="185" rx="${r}" ry="${ry}" pathLength="100" stroke-dasharray="${len} ${100 - len}" stroke-dashoffset="${-(j * 100 / n + i * 17)}" stroke="${done ? col : '#fff'}" opacity="${done ? 1 : .24}"/>`;
    }
  });
  const d = ACTS.filter(a => S.best[a.key] != null).length;
  return `<svg viewBox="0 0 320 370" role="img" aria-label="Fingerprint: ${d} of ${ACTS.length} lines coloured"><g fill="none" stroke-width="8.5" stroke-linecap="round">${out}</g></svg>`;
}
function tallyMarks(n) {
  let p = '', x = 4;
  for (let i = 0; i < n; i++) { if (i % 5 === 4) { p += `<path d="M${x - 40} 30L${x - 2} 6"/>`; x += 14; } else { p += `<path d="M${x} 4v28"/>`; x += 10; } }
  return `<svg viewBox="0 0 ${x + 2} 36" width="${x + 2}" height="36" fill="none" stroke="#12293d" stroke-width="3" stroke-linecap="round" role="img" aria-label="tally marks">${p}</svg>`;
}
function viz(s) {
  if (!s) return '';
  const [t, a] = s.split(':'); let h = '';
  if (t === 'em') h = a.split(',').map(x => img(x)).join('');
  if (t === 'face') h = face('ben');
  if (t === 'faces') h = a.split(',').map(n => `<div>${face(n)}<b style="display:block;text-align:center">${n[0].toUpperCase() + n.slice(1)}</b></div>`).join('');
  if (t === 'print') h = print(a);
  if (t === 'tally') h = `<table class="tallyt">${a.split(',').map(r => { const [n, c] = r.split('='); return `<tr><th>${n}</th><td>${tallyMarks(+c)}</td></tr>`; }).join('')}</table>`;
  if (t === 'sound') h = `<button type="button" class="big" data-sound="${a}">${SPEAK}Play the sound</button>`;
  return `<div class="viz">${h}</div>`;
}

/* ---------- âm thanh ---------- */
function speak(t) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices();
  u.lang = 'en-GB'; u.rate = .85;
  const pick = v.find(x => x.lang.replace('_', '-') === 'en-GB') || v.find(x => x.lang.startsWith('en'));
  if (pick) u.voice = pick;
  speechSynthesis.speak(u);
}
let AC, out;
function synth(ctx, dest, kind, t0) {
  const tone = (f, t, d, g, type = 'sine', f2) => {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(a).connect(dest); o.start(t); o.stop(t + d + .02);
  };
  const noise = (t, d, g, type, freq, q = 1) => {
    const n = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; a.gain.value = g; s.connect(f).connect(a).connect(dest); s.start(t);
  };
  const bell = (t, g) => [[1, 1, 2.2], [2, .6, 1.5], [2.76, .5, 1.1], [5.4, .25, .5]].forEach(([m, a, d]) => tone(660 * m, t, d, g * a));
  if (kind === 'clock') for (let i = 0; i < 8; i++) { noise(t0 + i * .5, .03, 1.6, 'bandpass', i % 2 ? 1900 : 2700, 5); tone(i % 2 ? 900 : 1250, t0 + i * .5, .035, .25); }
  if (kind === 'phone') for (const s of [0, .55, 2]) for (let i = 0; i < 9; i++) tone(i % 2 ? 1500 : 1230, t0 + s + i * .045, .09, .3, 'triangle');
  if (kind === 'heli') for (let i = 0; i < 36; i++) { const t = t0 + i * .085; noise(t, .08, 1.5, 'lowpass', 520); tone(85, t, .075, .4, 'sine', 50); }
  if (kind === 'bell') { bell(t0, .28); bell(t0 + 1.1, .28); }
  if (kind === 'drum') [0, .45, .9, 1.12, 1.35].forEach(x => { tone(170, t0 + x, .3, .75, 'sine', 55); noise(t0 + x, .05, .5, 'lowpass', 1400); });
  if (kind === 'two') { bell(t0, .025); bell(t0 + 2, .34); }
}
function sound(kind) {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  AC.resume(); if (out) out.disconnect();
  out = AC.createGain(); out.gain.value = .8; out.connect(AC.destination); synth(AC, out, kind, AC.currentTime + .05);
}
window.oliverSynth = synth;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say],[data-sound]'); if (!b) return;
  b.dataset.say ? speak(b.dataset.say) : sound(b.dataset.sound);
});

/* ---------- các dạng câu hỏi ----------
   Mỗi dạng trả về { el, max, score(), ready(), grade() }.  live = bấm là chấm ngay. */
const q = (s, title, more = '') => el(`<div class="q"><h2>${title}</h2>${more}</div>`);
const feedback = (box, good, html) => box.append(el(`<div class="fb ${good ? 'good' : ''}" role="status">${html}</div>`));
const T = {
  mc(s, x) {
    const [t, a, wrong, why, pic] = s.d;
    return choice(q(s, esc(t), viz(pic)), shuffle([a, ...wrong]), a, why, x);
  },
  tf(s, x) { return choice(q(s, esc(s.d[0])), ['True', 'False'], s.d[1] ? 'True' : 'False', s.d[2], x); },
  listen(s, x) {
    const o = shuffle(s.u.words.filter(w => w !== s.w)).slice(0, 3).map(w => w[0]);
    const c = choice(q(s, 'Listen. Which word do you hear?', `<div class="viz"><button type="button" class="big" data-say="${esc(s.w[0])}">${SPEAK}Play the word</button></div>`), shuffle([s.w[0], ...o]), s.w[0], `${s.w[0]}: ${s.w[2]}`, x);
    c.shown = () => speak(s.w[0]); return c;
  },
  pic(s, x) {
    const o = shuffle([s.w, ...others(s.u, s.w[0])]), e = q(s, `Which picture shows "${esc(s.w[0])}"?`, `<p style="margin-bottom:12px"><button type="button" class="say" data-say="${esc(s.w[0])}" aria-label="Listen: ${esc(s.w[0])}">${SPEAK}</button></p>`);
    return choice(e, o.map(w => w[0]), s.w[0], '', x, o.map((w, i) => `<span class="sr">Picture ${i + 1}</span>${wordPic(w[0])}`), `<b>${esc(s.w[0])}</b>${esc(s.w[1])}${vi(s.w[2])}`);
  },
  mean(s, x) {
    const o = shuffle([s.w, ...others(s.u, s.w[0])]), e = q(s, 'Look at the picture. Choose the correct meaning.', `<div class="viz one"><div>${wordPic(s.w[0])}<b>${esc(s.w[0])}</b></div></div>`);
    return choice(e, o.map(w => w[1]), s.w[1], `${s.w[0]}: ${s.w[2]}`, x);
  },
  spell(s, x) {
    const w = s.w[0], hint = w.split(' ').map(p => p[0] + ' _'.repeat(p.length - 1)).join('   ');
    const e = q(s, esc(s.w[1]) + '.', `${vi(s.w[2])}<p style="margin:12px 0;letter-spacing:.08em;font-size:22px;white-space:pre-wrap" aria-label="First letter ${w[0]}, ${w.replace(' ', '').length} letters">${hint}</p><input class="type" aria-label="Type the word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`);
    const i = $('input', e), norm = v => v.trim().toLowerCase().replace(/\s+/g, ' '); let n = 0;
    i.oninput = () => x.change(); i.onkeydown = v => { if (v.key === 'Enter' && x.enter) { v.preventDefault(); v.stopPropagation(); x.enter(); } };
    return { el: e, max: 1, score: () => n, ready: () => norm(i.value).length > 0, shown: () => i.focus(), grade() {
      n = norm(i.value) === w.toLowerCase() ? 1 : 0; i.disabled = true; i.classList.add(n ? 'ok' : 'no');
      feedback(e, n, `<b>${n ? 'Correct!' : 'The word is: ' + esc(w)}</b>${esc(s.w[3])}`); if (!x.exam) speak(w);
    } };
  },
  face(s, x) {
    const [n, rows] = s.d, got = rows.map(() => null), nm = n[0].toUpperCase() + n.slice(1);
    const e = q(s, `Look at ${nm}. Choose the correct words.`, `<div class="viz">${face(n)}</div><ul class="list">${rows.map((r, i) => `<li>${esc(r[0])}<span class="pick">${r[1].map(o => `<button type="button" data-r="${i}">${o}</button>`).join('')}</span>${esc(r[3] || '')}</li>`).join('')}</ul>`);
    $$('.pick button', e).forEach(b => b.onclick = () => { got[b.dataset.r] = b.textContent; $$('button', b.parentNode).forEach(o => o.classList.toggle('sel', o === b)); x.change(); });
    const score = () => rows.filter((r, i) => got[i] === r[2]).length;
    return { el: e, max: rows.length, score, ready: () => got.every(Boolean), grade() {
      $$('.pick button', e).forEach(b => { const r = rows[b.dataset.r]; b.disabled = true; const sel = b.classList.contains('sel'); b.classList.remove('sel'); if (b.textContent === r[2]) b.classList.add('ok'); else if (sel) b.classList.add('no'); });
      marks(e, score(), rows.length);
    } };
  },
  bank(s, x) {
    const d = s.d, got = d.s.map(() => null); let cur = 0;
    const words = shuffle([...d.s.map(r => r[1]), ...d.extra]);
    const e = q(s, 'Complete the sentences with the words in the box.', `${vi('Chạm vào một từ để điền vào chỗ trống đang được khoanh. Chạm vào chỗ trống để đổi. Có một từ thừa.')}<div class="tray" style="margin-top:12px">${words.map(w => `<button type="button" class="tok">${esc(w)}</button>`).join('')}</div><ol class="list">${d.s.map((r, i) => { const [a, b] = r[0].split('___'); return `<li>${esc(a)}<button type="button" class="blank" data-i="${i}" aria-label="Blank ${i + 1}"></button>${esc(b)}</li>`; }).join('')}</ol>`);
    const toks = $$('.tok', e), bl = $$('.blank', e);
    const draw = () => { bl.forEach((b, i) => { b.textContent = got[i] || ''; b.classList.toggle('cur', i === cur); b.setAttribute('aria-label', `Blank ${i + 1}: ${got[i] || 'empty'}`); }); toks.forEach(t => t.style.visibility = got.includes(t.textContent) ? 'hidden' : ''); x.change(); };
    bl.forEach((b, i) => b.onclick = () => { got[i] = null; cur = i; draw(); });
    toks.forEach(t => t.onclick = () => { if (cur < 0) return; got[cur] = t.textContent; cur = got.indexOf(null); draw(); });
    const score = () => d.s.filter((r, i) => got[i] === r[1]).length;
    queueMicrotask(draw);
    return { el: e, max: d.s.length, score, ready: () => got.every(Boolean), grade() {
      cur = -1; toks.forEach(t => t.disabled = true);
      bl.forEach((b, i) => { b.disabled = true; b.classList.remove('cur'); const ok = got[i] === d.s[i][1]; b.classList.add(ok ? 'ok' : 'no'); if (!ok) b.after(el(`<b style="color:var(--ok)"> ${esc(d.s[i][1])}</b>`)); });
      marks(e, score(), d.s.length);
    } };
  },
  sort(s, x) {
    const d = s.d, items = shuffle(d.items), at = items.map(() => -1); let sel = -1;
    const pic = k => k[0] === '@' ? face(k.slice(1)) : img(k);
    const e = q(s, esc(d.q), `${vi(d.venn ? 'Chạm vào một hình, rồi chạm vào vùng đúng. Phần giữa là thuộc cả hai nhóm.' : 'Chạm vào một hình, rồi chạm vào nhóm đúng.')}<div class="tray" style="margin-top:12px"></div><div class="bins ${d.venn ? 'venn' : ''}">${d.bins.map((b, i) => `<div class="bin" data-b="${i}"><button type="button">${esc(b)}</button><div class="zone"></div></div>`).join('')}</div>`);
    const toks = items.map((it, i) => { const t = el(`<button type="button" class="tok">${pic(it[0])}${esc(it[1])}</button>`); t.onclick = v => { v.stopPropagation(); if (at[i] >= 0 && sel < 0) { at[i] = -1; } sel = sel === i ? -1 : i; draw(); }; return t; });
    const tray = $('.tray', e), zones = $$('.zone', e);
    const draw = () => { toks.forEach((t, i) => { const home = at[i] < 0 ? tray : zones[at[i]]; if (t.parentNode !== home) home.append(t); t.classList.toggle('sel', i === sel); }); $('.bins', e).classList.toggle('armed', sel >= 0); x.change(); };
    let locked = false;
    $$('.bin', e).forEach((b, i) => b.onclick = () => { if (sel < 0 || locked) return; at[sel] = i; sel = -1; draw(); });
    const score = () => items.filter((it, i) => at[i] === it[2]).length;
    queueMicrotask(draw);
    return { el: e, max: items.length, score, ready: () => at.every(a => a >= 0), grade() {
      locked = true; sel = -1; $('.bins', e).classList.remove('armed'); $$('.bin>button', e).forEach(b => b.disabled = true);
      toks.forEach((t, i) => { t.disabled = true; t.classList.remove('sel'); t.classList.add(at[i] === items[i][2] ? 'ok' : 'no'); });
      const bad = items.filter((it, i) => at[i] !== it[2]).map(it => `${esc(it[1])}: ${esc(d.bins[it[2]])}`).join('. ');
      marks(e, score(), items.length, (bad ? `<span>${bad}.</span>` : '') + vi(d.vi));
    } };
  },
  order(s, x) {
    const d = s.d, got = [], pool = shuffle(d.items);
    const e = q(s, esc(d.q), `${vi('Chạm lần lượt theo thứ tự. Chạm lại vào hình đã xếp để bỏ ra.')}<div class="tray" style="margin-top:12px"></div><div class="bin"><ol class="list"></ol></div>`);
    const toks = pool.map(it => { const t = el(`<button type="button" class="tok">${img(it[0])}${esc(it[1])}</button>`); t.onclick = () => { const k = got.indexOf(it); k < 0 ? got.push(it) : got.splice(k, 1); draw(); }; return t; });
    const draw = () => { const ol = $('ol', e); ol.textContent = ''; toks.forEach((t, i) => { if (!got.includes(pool[i])) $('.tray', e).append(t); }); got.forEach(it => { const li = document.createElement('li'); li.append(toks[pool.indexOf(it)]); ol.append(li); }); x.change(); };
    const score = () => got.filter((it, i) => it === d.items[i]).length;
    queueMicrotask(draw);
    return { el: e, max: d.items.length, score, ready: () => got.length === d.items.length, grade() {
      got.forEach((it, i) => { const t = toks[pool.indexOf(it)]; t.classList.add(it === d.items[i] ? 'ok' : 'no'); }); toks.forEach(t => t.disabled = true);
      marks(e, score(), d.items.length, `<span>${d.items.map(i => esc(i[1])).join(', then ')}.</span>` + vi(d.vi));
    } };
  },
  write(s, x) {
    const [t, model, pts, pic] = s.d;
    const e = q(s, esc(t), `${viz(pic)}<textarea class="type" aria-label="Your answer" autocomplete="off"></textarea>`), a = $('textarea', e);
    a.oninput = () => x.change();
    return { el: e, max: pts.length, score: () => $$('.tick input:checked', e).length, ready: () => a.value.trim().length > 1, grade() {
      a.readOnly = true;
      feedback(e, 1, `<b>One good answer</b>${esc(model)}${vi('So sánh với câu của con rồi tự đánh dấu. Mỗi ý đúng được 1 điểm.')}${pts.map(p => `<label class="tick"><input type="checkbox">${esc(p)}</label>`).join('')}`);
      $$('.tick input', e).forEach(c => c.onchange = () => x.change());
    } };
  },
  match(s, x) {
    const L = shuffle(s.words), R = shuffle(s.words), miss = new Set(); let a = null, b = null, done = 0;
    const e = q(s, 'Match each word with its meaning.', `${vi('Chạm vào một từ, rồi chạm vào nghĩa của từ đó.')}<div class="pairs" style="margin-top:12px"><div>${L.map(w => `<button type="button" class="opt" data-w="${esc(w[0])}"><b>${esc(w[0])}</b></button>`).join('')}</div><div>${R.map(w => `<button type="button" class="opt" data-m="${esc(w[0])}">${esc(w[1])}</button>`).join('')}</div></div>`);
    e.onclick = v => {
      const t = v.target.closest('.opt'); if (!t || t.disabled) return;
      if (t.dataset.w) { a && a.classList.remove('sel'); a = t; speak(t.dataset.w); } else { b && b.classList.remove('sel'); b = t; }
      t.classList.add('sel');
      if (a && b) {
        const p = [a, b], ok = a.dataset.w === b.dataset.m; if (!ok) miss.add(a.dataset.w);
        a = b = null; p.forEach(k => { k.classList.remove('sel'); k.classList.add(ok ? 'ok' : 'no'); if (ok) k.disabled = true; });
        if (ok) done++; else setTimeout(() => p.forEach(k => k.classList.remove('no')), 700);
        if (done === L.length) x.finish();
      }
    };
    return { el: e, auto: 1, max: L.length, score: () => L.length - miss.size, ready: () => done === L.length, grade() { marks(e, L.length - miss.size, L.length); } };
  }
};
function marks(e, n, m, more = '') { feedback(e, n === m, `<b>${n === m ? 'All correct!' : `${n} of ${m} correct`}</b>${more}`); }
function choice(e, opts, right, why, x, html, after) {
  const box = el(`<div class="opts ${html ? 'pics' : ''}">${opts.map((o, i) => `<button type="button" class="opt">${html ? html[i] : esc(o)}</button>`).join('')}</div>`); e.append(box);
  let got = null; const bs = $$('.opt', box);
  bs.forEach((b, i) => b.onclick = () => { got = opts[i]; bs.forEach(k => k.classList.toggle('sel', k === b)); x.exam ? x.change() : x.finish(); });
  return { el: e, auto: 1, max: 1, score: () => got === right ? 1 : 0, ready: () => got !== null, grade() {
    bs.forEach((b, i) => { b.disabled = true; b.classList.remove('sel'); if (opts[i] === right) b.classList.add('ok'); else if (opts[i] === got) b.classList.add('no'); });
    feedback(e, got === right, `<b>${got === right ? 'Correct!' : after ? 'Look at the picture with the tick.' : 'Answer: ' + esc(right)}</b>${after || ''}${vi(why)}`);
  } };
}
const note = (s, c) => { if (!s.key) return; if (c.score() < c.max) S.wrong[s.key] = 1; else delete S.wrong[s.key]; };

/* ---------- làm bài từng câu ---------- */
function play(name, vname, u, steps, back, onEnd) {
  let i = 0, got = 0, max = 0;
  app.innerHTML = `<div class="play narrow ${u ? u.id : ''}"><a class="back" href="#${back}">Back</a><p><b>${esc(name)}</b> <span class="vi">${esc(vname)}</span></p><div class="bar"><i style="width:0"></i></div><div id="stage"></div><div class="next"><button type="button" class="btn" id="go">Check</button></div></div>`;
  const stage = $('#stage'), go = $('#go');
  const show = () => {
    let graded = false, c;
    const finish = () => { if (graded || !c.ready()) return; graded = true; c.grade(); go.hidden = false; go.disabled = false; go.textContent = i + 1 < steps.length ? 'Next' : 'Finish'; $('.bar i').style.width = (i + 1) / steps.length * 100 + '%'; if (steps[i].t !== 'write') go.focus({ preventScroll: true }); const f = $('.fb', c.el); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    c = T[steps[i].t](steps[i], { change: () => { if (!graded) go.disabled = !c.ready(); }, finish, enter: finish });
    stage.replaceChildren(c.el); c.el.classList.add('pop');
    go.textContent = 'Check'; go.hidden = !!c.auto; go.disabled = true;
    go.onclick = () => { if (!graded) return finish(); got += c.score(); max += c.max; note(steps[i], c); save(); if (++i < steps.length) show(); else onEnd(got, max); };
    scrollTo(0, 0); c.shown && c.shown();
  };
  show();
}
function result(got, max, u, again, back) {
  const p = Math.round(got / max * 100);
  app.innerHTML = `<div class="narrow result ${u ? u.id : ''}">${bigPrint()}<h1>${got} out of ${max}</h1><p>${p === 100 ? 'Perfect! Every answer is right.' : p >= 80 ? 'Great work!' : p >= 50 ? 'Good try. Do it once more to get a higher score.' : 'Read the lesson again, then try once more.'}</p>${vi('Vân tay đã có thêm màu. Câu sai được lưu trong mục Fix my mistakes.')}<div class="row"><button type="button" class="btn" id="again">Try again</button><a class="btn line" href="#${back}">Continue</a></div></div>`;
  $('#again').onclick = again; scrollTo(0, 0);
}
function runAct(a) {
  play(a.name, a.vi, a.u, a.steps(), a.u.id, (g, m) => { S.best[a.key] = Math.max(S.best[a.key] || 0, Math.round(g / m * 100)); save(); result(g, m, a.u, () => runAct(a), a.u.id); });
}

/* ---------- các trang ---------- */
const nWrong = () => Object.keys(S.wrong).filter(k => INDEX[k]).length;
const actList = u => `<ul class="acts">${ACTS.filter(a => a.u === u).map(a => { const b = S.best[a.key]; return `<li><a href="#${a.key}"><span class="dot ${b != null ? 'done' : ''}">${b != null ? b + '%' : ''}</span><span><b>${esc(a.name)}</b><span class="vi">${esc(a.vi)}</span></span></a></li>`; }).join('')}</ul>`;
const unitBand = u => `<section class="unit ${u.id}"><div class="wrap"><div class="head"><div><h2><a href="#${u.id}">Unit ${u.no}: ${esc(u.title)}</a></h2><p class="vi">${esc(u.vi)}</p></div><div class="row"><a class="btn" href="#${u.id}-learn">Read the lesson</a><a class="btn line" style="color:var(--c)" href="#${u.id}-words">Learn ${u.words.length} words</a></div></div>${actList(u)}</div></section>`;

function home() {
  const next = ACTS.find(a => S.best[a.key] == null), d = ACTS.filter(a => S.best[a.key] != null).length, w = nWrong();
  app.innerHTML = `<section class="hero"><div class="wrap"><div><h1>Oliver Science</h1><p>Get ready for the Unit Test. Every activity you finish colours one line of your fingerprint.</p>${vi('Làm xong mỗi bài, một đường vân tay được tô màu. Tô kín là sẵn sàng đi thi.')}<p class="count">${d} of ${ACTS.length} lines coloured</p><div class="row">${next ? `<a class="btn sun" href="#${d ? next.key : 'u1-learn'}">${d ? 'Next: ' + esc(next.name) : 'Start with Unit 3.4'}</a>` : '<a class="btn sun" href="#test">Take the mock test</a>'}${w ? `<a class="btn line" href="#mistakes">Fix my mistakes (${w})</a>` : ''}</div></div>${bigPrint()}</div></section>${UNITS.map(unitBand).join('')}<section class="band"><div class="wrap"><div><h2>Mock test</h2><p>30 marks from all three units. New questions every time.</p>${vi('Đề thi thử 30 điểm, mỗi lần làm là một đề khác.')}${S.test ? `<p><b>Best score: ${S.test} out of 30</b></p>` : ''}</div><div class="row"><a class="btn sun" href="#test">Start the test</a></div></div></section>`;
}
function unitPage(u) { app.innerHTML = `<div class="wrap"><a class="back" href="#home">All units</a></div>${unitBand(u)}`; }
function learn(u) {
  const pics = {
    pair: () => `<figure>${face('mia')}Mia</figure><figure>${face('leo')}Leo</figure>`,
    prints: () => ['loop', 'whorl', 'arch'].map(k => `<figure>${print(k)}${k}</figure>`).join(''),
    tally: () => `<table class="tallyt"><tr><th>Black hair</th><td>${tallyMarks(7)}</td><td>7</td></tr><tr><th>Brown hair</th><td>${tallyMarks(5)}</td><td>5</td></tr></table>`,
    venn: () => `<svg viewBox="0 0 400 240" role="img" aria-label="Venn diagram: a duck can fly and swim"><g fill="#2b713026" stroke="#2b7130" stroke-width="4"><circle cx="145" cy="125" r="108"/><circle cx="255" cy="125" r="108"/></g>${[['butterfly', 68], ['duck', 172], ['fish', 276]].map(([n, x]) => `<image href="emoji/${n}.svg" x="${x}" y="105" width="56" height="56"/>`).join('')}<g font-family="Andika,sans-serif" font-weight="700" font-size="18" fill="#12293d" text-anchor="middle"><text x="96" y="85">can fly</text><text x="200" y="85">both</text><text x="304" y="85">can swim</text></g></svg>`,
    senses: () => [['eye', 'sight', 'eyes'], ['ear', 'hearing', 'ears'], ['nose', 'smell', 'nose'], ['tongue', 'taste', 'tongue'], ['hand', 'touch', 'skin']].map(([i, a, b]) => `<figure>${img(i)}<b style="display:block">${a}</b>${b}</figure>`).join('')
  };
  const first = ACTS.find(a => a.u === u);
  app.innerHTML = `<div class="${u.id}"><div class="pagehead"><div class="wrap"><a class="back" href="#${u.id}">Back to Unit ${u.no}</a><h1>${esc(u.title)}</h1></div></div>${u.learn.map(l => `<section class="lesson"><div class="wrap"><div><h2>${esc(l.h)} <button type="button" class="say" aria-label="Listen" data-say="${esc([l.h, ...l.p, ...(l.list || [])].join('. '))}">${SPEAK}</button></h2>${l.p.map(p => `<p>${esc(p)}</p>`).join('')}${l.list ? `<ul>${l.list.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}${vi(l.vi)}</div><div class="pic">${l.pic ? pics[l.pic]() : l.em ? l.em.map(n => `<figure>${img(n, n)}</figure>`).join('') : ['mia', 'leo', 'zoe', 'ben'].map(n => `<figure>${face(n)}</figure>`).join('')}</div></div></section>`).join('')}<div class="wrap row" style="margin-block:28px"><a class="btn" href="#${u.id}-words">Learn the words</a><a class="btn line" href="#${first.key}">Start practising</a></div></div>`;
}
function words(u) {
  let cards = false, k = 0, flip = false;
  const draw = () => {
    const w = u.words[k];
    app.innerHTML = `<div class="${u.id}"><div class="pagehead"><div class="wrap"><h1>Words for Unit ${u.no}</h1><nav class="tabs" aria-label="Units" style="margin-bottom:0">${UNITS.map(o => `<button type="button" data-u="${o.id}" aria-pressed="${o === u}">${o.no}</button>`).join('')}</nav></div></div><div class="wrap"><div class="tabs"><button type="button" data-v="0" aria-pressed="${!cards}">Word list</button><button type="button" data-v="1" aria-pressed="${cards}">Flashcards</button></div>${cards
      ? `<div class="narrow" style="width:100%;margin-bottom:40px"><button type="button" class="card" id="card">${flip ? `<span>${esc(w[1])}</span><b lang="vi">${esc(w[2])}</b><span><em>${esc(w[3])}</em></span>` : `${wordPic(w[0])}<h2>${esc(w[0])}</h2><span class="vi">Chạm để xem nghĩa</span>`}</button><div class="row" style="justify-content:space-between;align-items:center"><button type="button" class="btn line" id="prev">Back</button><span>${k + 1} of ${u.words.length}</span><button type="button" class="btn" id="nx">Next</button></div></div>`
      : `${vi('Từ có nhãn Key word là từ khóa trong slide của cô.')}<ul class="words" style="margin-top:12px">${u.words.map(w => `<li>${wordPic(w[0])}<div class="w"><h3>${esc(w[0])}</h3>${w[4] ? '<span class="key">Key word</span>' : ''}<button type="button" class="say" data-say="${esc(w[0])}" aria-label="Listen: ${esc(w[0])}">${SPEAK}</button></div><p>${esc(w[1])}</p><b class="vi" lang="vi">${esc(w[2])}</b><i>${esc(w[3])}</i></li>`).join('')}</ul>`}<div class="row" style="margin-bottom:40px"><a class="btn" href="#${u.id}-match">Practise these words</a></div></div></div>`;
    $$('[data-u]').forEach(b => b.onclick = () => location.hash = b.dataset.u + '-words');
    $$('[data-v]').forEach(b => b.onclick = () => { cards = b.dataset.v === '1'; k = 0; flip = false; draw(); });
    if (cards) {
      const mv = d => { k = (k + d + u.words.length) % u.words.length; flip = false; draw(); speak(u.words[k][0]); };
      $('#card').onclick = () => { flip = !flip; draw(); $('#card').focus(); }; $('#prev').onclick = () => mv(-1); $('#nx').onclick = () => { mv(1); $('#nx').focus(); };
    }
  };
  draw();
}
function mistakes() {
  const keys = shuffle(Object.keys(S.wrong).filter(k => INDEX[k])).slice(0, 12);
  if (!keys.length) { app.innerHTML = `<div class="narrow result"><h1>No mistakes to fix</h1><p>Questions you get wrong are kept here so you can try them again.</p>${vi('Câu làm sai sẽ được lưu ở đây để ôn lại.')}<div class="row"><a class="btn" href="#home">Go to the units</a></div></div>`; return; }
  play('Fix my mistakes', 'Ôn lại câu sai', null, keys.map(k => INDEX[k]), 'home', (g, m) => result(g, m, null, mistakes, 'home'));
}
function test() {
  const all = t => ACTS.filter(a => a[t]), pool = (t, u) => ACTS.filter(a => a.u === u && a[t]).flatMap(a => stepsOf(a).filter(s => s.t === t));
  const take = (t, n) => UNITS.flatMap(u => shuffle(pool(t, u).filter(s => !String(s.d[4] || '').startsWith('sound'))).slice(0, n));
  const bank = shuffle(UNITS.flatMap(u => pool('bank', u)))[0], sorts = shuffle(UNITS.flatMap(u => pool('sort', u)).filter(s => s.d.items.length >= 5))[0];
  const cut = (s, f) => ({ ...s, key: null, d: f(s.d) });
  // 9 + 6 + 4 + 5 + 2 + 4 = 30 điểm
  const spells = shuffle(UNITS).slice(0, 2).map(u => step(u, 'spell', shuffle(u.words.filter(w => w[4]))[0]));
  const parts = [
    ['Part A. Choose the correct answer', 'Mỗi câu 1 điểm', take('mc', 3)],
    ['Part B. True or false', 'Mỗi câu 1 điểm', take('tf', 2)],
    ['Part C. Complete the sentences', '4 điểm', [cut(bank, d => { const s = shuffle(d.s); return { s: s.slice(0, 4), extra: [s[4][1]] }; })]],
    ['Part D. Sort into groups', '5 điểm', [cut(sorts, d => ({ ...d, items: shuffle(d.items).slice(0, 5) }))]],
    ['Part E. Write the word', 'Mỗi từ 1 điểm', spells],
    ['Part F. Write your answer', 'Mỗi câu 2 điểm, tự chấm theo đáp án mẫu', shuffle(UNITS).slice(0, 2).map(u => shuffle(pool('write', u))[0])]
  ];
  app.innerHTML = `<div class="paper"><div class="narrow"><h1 style="font-size:44px;margin-top:28px">Mock test</h1><p>30 marks. Read every question carefully. You see the answers at the end.</p>${vi('Đáp án chỉ hiện sau khi nộp bài.')}<div id="parts"></div></div><div class="score"><div class="narrow"><span id="st" role="status"></span><button type="button" class="btn sun" id="hand">Hand in</button></div></div></div>`;
  const cs = []; let done = false, asked = false;
  const upd = () => {
    if (!done) { asked = false; $('#hand').textContent = 'Hand in'; const r = cs.filter(c => c.c.ready()).length; $('#st').textContent = `${r} of ${cs.length} questions done`; }
    else { const g = cs.reduce((a, c) => a + c.c.score(), 0); $('#st').textContent = `${g} out of 30 marks`; S.test = Math.max(S.test || 0, g); cs.forEach(c => note(c.s, c.c)); save(); }
  };
  for (const [h, v, st] of parts) {
    const sec = el(`<section><h2>${h}</h2>${vi(v)}</section>`);
    st.forEach(s => { const c = T[s.t](s, { exam: true, change: () => $('#st') && upd(), finish() {} }); cs.push({ s, c }); $('h2', c.el).prepend(`${cs.length}. `); sec.append(c.el); });
    $('#parts').append(sec);
  }
  upd();
  $('#hand').onclick = () => {
    if (done) return test();
    const miss = cs.filter(c => !c.c.ready());
    if (miss.length && !asked) { asked = true; $('#st').textContent = `${miss.length} not finished. Hand in anyway?`; $('#hand').textContent = 'Yes, hand in'; miss[0].c.el.scrollIntoView({ block: 'center' }); return; }
    done = true; cs.forEach(c => c.c.grade()); upd(); $('#hand').textContent = 'New test'; scrollTo(0, 0);
    $('.paper h1').textContent = 'Your answers are marked';
    $('.paper .narrow p').textContent = 'Scroll down to check each answer. In Part F, read the model answer and tick what you wrote.';
  };
  scrollTo(0, 0);
}

function route() {
  if ('speechSynthesis' in window) speechSynthesis.cancel(); if (out) { out.disconnect(); out = null; }
  const h = location.hash.slice(1) || 'home', a = ACTS.find(x => x.key === h), [u, v] = h.split('-'), un = unitOf(u);
  if (a) runAct(a); else if (h === 'test') test(); else if (h === 'mistakes') mistakes(); else if (h === 'words') words(UNITS[0]);
  else if (un && v === 'learn') learn(un); else if (un && v === 'words') words(un); else if (un) unitPage(un); else home();
  scrollTo(0, 0);
}
const lang = () => { document.body.classList.toggle('novi', !S.vi); $('#lang').setAttribute('aria-pressed', S.vi); };
$('#lang').onclick = () => { S.vi = !S.vi; save(); lang(); };
$('#reset').onclick = e => { const b = e.target; if (b.dataset.y) { S.best = {}; S.wrong = {}; S.test = null; save(); delete b.dataset.y; b.textContent = 'Xóa tiến độ'; location.hash === '#home' || !location.hash ? route() : location.hash = 'home'; } else { b.dataset.y = 1; b.textContent = 'Bấm lần nữa để xóa hết tiến độ'; setTimeout(() => { delete b.dataset.y; b.textContent = 'Xóa tiến độ'; }, 4000); } };
addEventListener('hashchange', route);
lang(); route();
}
