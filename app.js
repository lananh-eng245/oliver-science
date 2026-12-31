{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const SPEAK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9zM16 8.2v7.6a4.4 4.4 0 0 0 0-7.6zM16 3.6v2.2a6.6 6.6 0 0 1 0 12.4v2.2a8.8 8.8 0 0 0 0-16.8z"/></svg>';
/* nút loa đọc chữ t; đặt cạnh nút khác chứ không lồng vào trong */
const say = (t, cls = '') => `<button type="button" class="say ${cls}" data-say="${esc(t)}" aria-label="Listen: ${esc(t)}">${SPEAK}</button>`;
const vi = s => s ? `<p class="vi" lang="vi">${esc(s)}</p>` : '';

/* ---------- tiến độ, lưu trên máy của học sinh ---------- */
const KEY = 'oliver-science-v1';
let S = { best: {}, wrong: {}, vi: true, test: null, stars: 0 };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
S.tests ||= {}; S.seen ||= {};
if (S.test) { S.tests[1] ??= [S.test, 30]; S.test = null; } // điểm đề cũ
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- danh sách hoạt động ---------- */
const ACTS = [];
for (const u of UNITS) {
  const words = [
    { id: 'name', name: 'Name the picture', vi: 'Nhìn hình, chọn từ', steps: () => shuffle(u.words).map(w => step(u, 'name', w)) },
    { id: 'pmatch', name: 'Picture match', vi: 'Nối từ với hình', steps: () => pmSets(u).map(x => ({ t: 'match', words: x, pics: 1 })) },
    { id: 'match', name: 'Match the words', vi: 'Nối từ với nghĩa', steps: () => { const w = shuffle(u.words); return [w.slice(0, 4), w.slice(4, 8), w.slice(-3)].map(x => ({ t: 'match', words: x })); } },
    { id: 'pic', name: 'Choose the picture', vi: 'Chọn hình đúng nghĩa', steps: () => shuffle(u.words).map(w => step(u, 'pic', w)) },
    { id: 'mean', name: 'Picture and meaning', vi: 'Nhìn hình, chọn nghĩa', steps: () => shuffle(u.words).map(w => step(u, 'mean', w)) },
    { id: 'listen', name: 'Listen and choose', vi: 'Nghe và chọn từ', steps: () => shuffle(u.words).map(w => step(u, 'listen', w)) },
    // từ dễ đến khó: điền 1, 2, 3 chữ cái còn thiếu, rồi xếp cả từ
    ...[[1, 'Điền 1 chữ cái còn thiếu'], [2, 'Điền 2 chữ cái còn thiếu'], [3, 'Điền 3 chữ cái còn thiếu']].map(([n, v]) => ({ id: 'spell' + n, name: `Spelling ${n}: ${n} missing ${n === 1 ? 'letter' : 'letters'}`, vi: v, icon: 'abc', d: 'Look, listen and fill in the word.', steps: () => shuffle(u.words).map(w => ({ ...step(u, 'spell' + n, w), t: 'spell', n })) })),
    { id: 'spell', name: 'Spelling 4: the whole word', vi: 'Xếp cả từ', steps: () => shuffle(u.words).map(w => step(u, 'spell', w)) }
  ];
  const games = PICGAMES.filter(g => g.u === u.id).map(g => ({ id: g.id, name: g.name, vi: g.vi, d: g.d, icon: g.icon, gen: 1, steps: () => picSteps(g) }));
  if (u.id === 'u1') games.push(
    { id: 'same', name: 'Similar or different?', vi: 'Giống hay khác nhau?', gen: 1, steps: sameSteps },
    { id: 'finger', name: 'Fingerprint detective', vi: 'Thám tử vân tay', gen: 1, steps: fingerSteps },
    { id: 'marks', name: 'Tally time', vi: 'Đếm vạch', gen: 1, steps: markSteps });
  // các bài có hình trong từng unit được xếp vào nhóm Picture games
  const PIC = ['face', 'pair', 'sort', 'cover', 'plants', 'venn', 'sound', 'organ', 'order'];
  const group = a => words.includes(a) ? 0 : games.includes(a) || PIC.includes(a.id) ? 1 : 2;
  for (const a of [...words, ...games, ...u.acts].sort((a, b) => group(a) - group(b))) {
    const act = { ...a, u, g: group(a), key: `${u.id}-${a.id}` };
    if (!a.steps) act.steps = () => shuffle(stepsOf(act));
    ACTS.push(act);
  }
}
/* ---------- câu hỏi tạo tự động ---------- */
const ask = (q, a, wrong, why, pic, u) => ({ t: 'mc', d: [q, a, wrong, why, pic], u, fixed: 1 });
function picSteps(g) {
  // chia đều các nhóm rồi mới bốc ngẫu nhiên
  const by = g.groups.map(([a, l]) => shuffle(l).map(x => [a, ...(Array.isArray(x) ? x : [x, x])])), pool = [];
  while (pool.length < g.n && by.some(b => b.length)) for (const b of by) if (b.length && pool.length < g.n) pool.push(b.pop());
  const all = g.groups.map(x => x[0]);
  return shuffle(pool).map(([a, k, n]) => ({ ...ask(g.q, a, all.filter(x => x !== a), g.why(n, a), `one:${k}|${n}`, unitOf(g.u)), order: all, yes: g.yes[a], icons: 1 }));
}
function sameSteps() {
  const n = Object.keys(TRAITS), out = [[], []];
  n.forEach((a, i) => n.slice(i + 1).forEach(b => Object.keys(TRAITS[a]).forEach(t => out[TRAITS[a][t] === TRAITS[b][t] ? 0 : 1].push([a, b, t]))));
  const cap = x => x[0].toUpperCase() + x.slice(1);
  return shuffle(out.flatMap((l, k) => shuffle(l).slice(0, 5).map(([a, b, t]) => ({ ...ask(`Look at their ${t}. Is it similar or different?`, k ? 'Different' : 'Similar', [k ? 'Similar' : 'Different'], k ? `${cap(a)}: ${TRAITS[a][t]}. ${cap(b)}: ${TRAITS[b][t]}. Khác nhau.` : `Cả hai bạn đều là ${TRAITS[a][t]}, giống nhau.`, `faces:${a},${b}`, UNITS[0]), order: ['Similar', 'Different'] }))));
}
function fingerSteps() {
  const tip = { loop: 'Loop: đường vân vòng lại rồi đi ra.', whorl: 'Whorl: đường vân xoáy tròn.', arch: 'Arch: đường vân cong lên như ngọn đồi.' }, k = Object.keys(tip);
  return shuffle([...k, ...k, ...k]).map(x => ({ ...ask('Which fingerprint is this?', x, k.filter(y => y !== x), tip[x], 'print:' + x, UNITS[0]), order: k }));
}
function markSteps() {
  return shuffle(Array.from({ length: 15 }, (_, i) => i + 3)).slice(0, 8).map(n => ask('Count the tally marks. How many are there?', String(n), shuffle([n - 2, n - 1, n + 1, n + 2, n + 5]).slice(0, 3).map(String), `Đếm từng bó 5 trước, rồi cộng các vạch lẻ: ${n}.`, 'marks:' + n, UNITS[0]));
}
/* chia từ thành các lượt nối hình, không để hai hình dễ nhầm chung một lượt */
function clash(a, b) { return CLASH.some(c => (c[0] === a && c.includes(b)) || (c[0] === b && c.includes(a))); }
function pmSets(u) {
  const sets = [];
  for (const w of shuffle(u.words)) { const s = sets.find(x => x.length < 5 && !x.some(o => clash(o[0], w[0]))); s ? s.push(w) : sets.push([w]); }
  // lượt chỉ có 1 hoặc 2 từ thì mượn thêm từ khác
  sets.forEach(s => { for (const w of shuffle(u.words)) if (s.length < 3 && !s.includes(w) && !s.some(o => clash(o[0], w[0]))) s.push(w); });
  return sets;
}
function step(u, t, w) { return { t, u, w, key: `${u.id}-${t}-${w[0].replace(/ /g, '_')}` }; }
function stepsOf(a) {
  const out = [];
  for (const t of ['mc', 'tf', 'face', 'bank', 'sort', 'order', 'write', 'fix', 'read'])
    (a[t] || []).forEach((d, i) => out.push({ t, d, u: a.u, key: `${a.key}-${t}-${i}` }));
  return out;
}
const INDEX = {};
for (const a of ACTS) (a.gen || a.id.endsWith('match') ? [] : a.steps()).forEach(s => INDEX[s.key] = s);
const unitOf = id => UNITS.find(u => u.id === id);

/* ---------- hình vẽ ---------- */
const img = (n, alt = '') => `<img src="emoji/${n}.svg" alt="${esc(alt)}" width="96" height="96">`;
function face(n) {
  const f = FACES[n], name = n[0].toUpperCase() + n.slice(1);
  const back = { long: `<path d="M24 58C20 18 100 18 96 58l4 58H78V70H42v46H20z" fill="${f.hair}"/>`, bob: `<path d="M23 60C18 16 102 16 97 60l2 26H21z" fill="${f.hair}"/>`, short: '' }[f.len];
  const fringe = f.len === 'short'
    ? `<path d="M27 58C22 8 98 8 93 58c-4-8-7-13-10-17-12 6-34 6-44-2-5 5-9 11-12 19z" fill="${f.hair}"/>`
    : `<path d="M27 60C22 7 98 7 93 60 88 48 78 40 62 36 48 42 34 48 27 60z" fill="${f.hair}"/>`;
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
function tallyMarks(n) {
  let p = '', x = 4;
  for (let i = 0; i < n; i++) { if (i % 5 === 4) { p += `<path d="M${x - 40} 30L${x - 2} 6"/>`; x += 14; } else { p += `<path d="M${x} 4v28"/>`; x += 10; } }
  return `<svg viewBox="0 0 ${x + 2} 36" width="${x + 2}" height="36" fill="none" stroke="#12293d" stroke-width="3" stroke-linecap="round" role="img" aria-label="tally marks">${p}</svg>`;
}
function viz(s) {
  if (!s) return '';
  const [t, a] = s.split(':'); let h = '';
  if (t === 'em') h = a.split(',').map(x => img(x)).join('');
  if (t === 'one') { const [k, n] = a.split('|'); h = `<div class="onepic">${img(k)}<b>${esc(n)} ${say(n)}</b></div>`; }
  if (t === 'marks') h = `<div class="bigmarks">${tallyMarks(+a)}</div>`;
  if (t === 'face') h = face('ben');
  if (t === 'faces') h = a.split(',').map(n => `<div>${face(n)}<b class="nm">${n[0].toUpperCase() + n.slice(1)} ${say(n)}</b></div>`).join('');
  if (t === 'print') h = print(a);
  if (t === 'tally') h = `<table class="tallyt">${a.split(',').map(r => { const [n, c] = r.split('='); return `<tr><th>${n} ${say(n)}</th><td>${tallyMarks(+c)}</td></tr>`; }).join('')}</table>`;
  if (t === 'sound') h = `<button type="button" class="big" data-sound="${a}">${SPEAK}Play the sound</button>`;
  return `<div class="viz">${h}</div>`;
}

/* ---------- âm thanh ---------- */
/* Giọng đọc thu sẵn (voice/*.mp3, mục lục trong voice.js). Câu nào chưa có thì dùng giọng của máy. */
const vkey = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const packs = {}; let turn = 0, src = null;
const pack = n => packs[n] ||= fetch(`voice/${VOICE_V}-${n}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(e => { delete packs[n]; throw e; });
const audio = () => { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); return AC; };
function hush() { turn++; if (src) { src.onended = null; src.stop(); src = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); $$('.say.on,.big.on').forEach(b => b.classList.remove('on')); }
async function speak(t, btn) {
  hush();
  const me = turn, v = window.VOICE && VOICE[vkey(t)], end = () => btn && btn.classList.remove('on');
  if (btn) btn.classList.add('on');
  try {
    if (!v) throw 0;
    const ctx = audio(), b = await ctx.decodeAudioData((await pack(v[0])).slice(v[1], v[1] + v[2]));
    if (me !== turn) return;
    src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.onended = end; src.start();
  } catch (e) {
    if (me !== turn) return;
    if (!('speechSynthesis' in window)) return end();
    const u = new SpeechSynthesisUtterance(t), l = speechSynthesis.getVoices();
    u.lang = 'en-US'; u.rate = .85; u.pitch = 1.5; u.onend = end;
    const pick = l.find(x => x.lang.replace('_', '-') === 'en-US') || l.find(x => x.lang.startsWith('en')); if (pick) u.voice = pick;
    speechSynthesis.speak(u);
  }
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
  audio(); if (out) out.disconnect();
  out = AC.createGain(); out.gain.value = .8; out.connect(AC.destination); synth(AC, out, kind, AC.currentTime + .05);
}
window.oliver = { synth, acts: ACTS, vkey, make: (s, x) => T[s.t](s, x) }; // cho tools/
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say],[data-sound]'); if (!b) return;
  b.dataset.say ? speak(b.dataset.say, b) : (hush(), sound(b.dataset.sound));
});

/* ---------- các dạng câu hỏi ----------
   Mỗi dạng trả về { el, max, score(), ready(), grade() }.  live = bấm là chấm ngay. */
const q = (s, title, more = '') => el(`<div class="q"><h2><span>${esc(title)}</span> ${say(title)}</h2>${more}</div>`);
const optBox = (o, inner, attr = '') => `<div class="ow"><button type="button" class="opt"${attr}>${inner}</button>${say(o)}</div>`;
const ICON = { 'With flowers': 'tulip', 'Without flowers': 'fern', 'Living thing': 'seedling', 'Non-living thing': 'spoon', Loud: 'megaphone', Quiet: 'whisper', Sight: 'eye', Hearing: 'ear', Smell: 'nose', Taste: 'tongue', Touch: 'hand', 'In water': 'wave', 'On land or in the air': 'tree' };
const feedback = (box, good, html) => box.append(el(`<div class="fb ${good ? 'good' : ''}" role="status">${html}</div>`));
const T = {
  mc(s, x) {
    const [t, a, wrong, why, pic] = s.d;
    return choice(q(s, t, viz(pic)), s.order || shuffle([a, ...wrong]), a, why, x, { yes: s.yes, icons: s.icons });
  },
  tf(s, x) { return choice(q(s, s.d[0]), ['True', 'False'], s.d[1] ? 'True' : 'False', s.d[2], x); },
  listen(s, x) {
    const o = shuffle(s.u.words.filter(w => w !== s.w)).slice(0, 3).map(w => w[0]);
    const c = choice(q(s, 'Listen. Which word do you hear?', `<div class="viz"><button type="button" class="big" data-say="${esc(s.w[0])}">${SPEAK}Play the word</button></div>`), shuffle([s.w[0], ...o]), s.w[0], `${s.w[0]}: ${s.w[2]}`, x, { mute: 1, big: 1, after: say(s.w[0]) });
    c.shown = () => speak(s.w[0]); return c;
  },
  name(s, x) {
    const o = shuffle([s.w, ...others(s.u, s.w[0])]), e = q(s, 'What is the word?', `<div class="viz one"><div>${wordPic(s.w[0])}</div></div>`);
    return choice(e, o.map(w => w[0]), s.w[0], `${s.w[0]}: ${s.w[2]}`, x, { big: 1, yes: s.w[0] });
  },
  pic(s, x) {
    const o = shuffle([s.w, ...others(s.u, s.w[0])]), e = q(s, 'Which picture shows this word?', `<p class="bigword">${esc(s.w[0])} ${say(s.w[0])}</p>`);
    return choice(e, o.map(w => w[0]), s.w[0], '', x, { html: o.map((w, i) => `<span class="sr">Picture ${i + 1}</span>${wordPic(w[0])}`), after: `<p class="ex">${esc(s.w[1])} ${say(s.w[1])}</p>${vi(s.w[2])}` });
  },
  mean(s, x) {
    const o = shuffle([s.w, ...others(s.u, s.w[0])]), e = q(s, 'Look at the picture. Choose the correct meaning.', `<div class="viz one"><div>${wordPic(s.w[0])}<b>${esc(s.w[0])} ${say(s.w[0])}</b></div></div>`);
    return choice(e, o.map(w => w[1]), s.w[1], `${s.w[0]}: ${s.w[2]}`, x);
  },
  /* s.n = số chữ cái còn thiếu; không có n là xếp cả từ */
  spell(s, x) {
    const w = s.w[0], L = [...w], can = L.map((c, i) => c === ' ' ? -1 : i).filter(i => i >= 0);
    const gaps = (s.n ? shuffle(can.slice(1)).slice(0, s.n) : can).sort((a, b) => a - b), got = gaps.map(() => null);
    const extra = s.n ? shuffle([...'aeiourstnlmpd'].filter(c => !w.toLowerCase().includes(c))).slice(0, 3) : [];
    const keys = shuffle([...gaps.map(i => L[i]), ...extra]);
    const e = q(s, s.n === 1 ? 'Fill in the missing letter.' : s.n ? 'Fill in the missing letters.' : 'Spell the word.', `<div class="viz one small"><div>${wordPic(w)}</div></div><p class="hear"><button type="button" class="btn" data-say="${esc(w)}">${SPEAK}Hear the word</button></p><div class="slots" tabindex="0" role="group" aria-label="The word">${w.split(' ').reduce((h, p) => { const at = h.n; h.n += p.length + 1; h.s += `<span class="wd">${[...p].map((c, j) => gaps.includes(at + j) ? `<button type="button" class="slot" data-g="${gaps.indexOf(at + j)}"></button>` : `<b class="slot on">${c}</b>`).join('')}</span>`; return h; }, { n: 0, s: '' }).s}</div><div class="keys">${keys.map(c => `<button type="button" class="key1">${c}</button>`).join('')}</div><p class="mean">${esc(s.w[1])} ${say(s.w[1])}</p>${vi(s.w[2])}`);
    const K = $$('.key1', e), G = $$('[data-g]', e); let done = false;
    const draw = () => { const cur = got.indexOf(null); G.forEach((b, i) => { b.textContent = got[i] === null ? '' : keys[got[i]]; b.classList.toggle('cur', !done && i === cur); b.setAttribute('aria-label', `Letter ${gaps[i] + 1}: ${b.textContent || 'empty'}`); }); K.forEach((b, i) => b.disabled = done || got.includes(i)); x.change(); };
    K.forEach((b, i) => b.onclick = () => { const g = got.indexOf(null); if (g >= 0) { got[g] = i; draw(); } });
    G.forEach((b, i) => b.onclick = () => { got[i] = null; draw(); });
    e.onkeydown = v => {
      if (done || v.ctrlKey || v.metaKey || v.altKey) return;
      if (v.key === 'Backspace') { const g = got.findLastIndex(k => k !== null); if (g >= 0) { got[g] = null; draw(); } v.preventDefault(); }
      else if (v.key === 'Enter' && !v.target.closest('button') && x.enter) { v.preventDefault(); x.enter(); }
      else if (/^[a-z]$/i.test(v.key)) { const k = keys.findIndex((c, i) => !got.includes(i) && c.toLowerCase() === v.key.toLowerCase()); if (k >= 0) K[k].click(); }
    };
    queueMicrotask(draw);
    const good = i => got[i] !== null && keys[got[i]] === L[gaps[i]];
    return { el: e, max: 1, score: () => gaps.every((_, i) => good(i)) ? 1 : 0, ready: () => !got.includes(null), shown: () => { $('.slots', e).focus({ preventScroll: true }); speak(w); }, grade() {
      const n = this.score(); done = true; draw(); G.forEach((b, i) => { b.disabled = true; b.classList.add(good(i) ? 'ok' : 'no'); });
      feedback(e, n, `<b>${n ? 'Correct!' : 'The word is:'}</b><p class="bigword">${esc(w)} ${say(w)}</p><p class="ex">${esc(s.w[3])} ${say(s.w[3])}</p>`); if (!x.exam) setTimeout(() => e.isConnected && speak(w), 450);
    } };
  },
  face(s, x) {
    // dùng chung cho tả người và đọc đoạn văn: mỗi dòng chọn một từ
    const rd = s.t === 'read', [n, rows] = rd ? ['', s.d.rows] : s.d, got = rows.map(() => null);
    const e = q(s, rd ? 'Read. Then choose the correct words.' : `Look at ${n[0].toUpperCase() + n.slice(1)}. Choose the correct words.`, `${rd ? `${viz(s.d.pic)}<div class="text"><h3>${esc(s.d.title)} ${say(s.d.text)}</h3><p>${esc(s.d.text)}</p></div>` : `<div class="viz">${face(n)}</div>`}<ul class="list">${rows.map((r, i) => `<li>${esc(r[0])}<span class="pick">${r[1].map(o => `<span class="tw"><button type="button" class="pk" data-r="${i}">${o}</button>${say(o)}</span>`).join('')}</span>${esc(r[3] || '')}</li>`).join('')}</ul>`);
    $$('.pk', e).forEach(b => b.onclick = () => { got[b.dataset.r] = b.textContent; $$(`[data-r="${b.dataset.r}"]`, e).forEach(o => o.classList.toggle('sel', o === b)); x.change(); });
    const score = () => rows.filter((r, i) => got[i] === r[2]).length;
    return { el: e, max: rows.length, score, ready: () => got.every(Boolean), grade() {
      $$('.list li', e).forEach((l, i) => { const [a, , ok, z] = rows[i]; l.insertAdjacentHTML('beforeend', ' ' + say(`${a} ${ok}${z ? ' ' + z : '.'}`, 'full')); });
      $$('.pk', e).forEach(b => { const r = rows[b.dataset.r]; b.disabled = true; const sel = b.classList.contains('sel'); b.classList.remove('sel'); if (b.textContent === r[2]) b.classList.add('ok'); else if (sel) b.classList.add('no'); });
      marks(e, score(), rows.length);
    } };
  },
  read(s, x) { return T.face(s, x); },
  /* một từ trong phần sau của câu bị sai, chạm vào từ đó */
  fix(s, x) {
    const [a, b, bad, good, why, pic] = s.d, W = b.split(' '), bare = t => t.replace(/[.,!?]/g, ''), right = W.findIndex(t => bare(t) === bad); let got = -1;
    const e = q(s, 'One word is wrong. Tap it.', `${vi('Phần in đậm là đúng. Trong các ô còn lại có một từ sai.')}${viz(pic)}<div class="fixs"><b>${esc(a)}</b>${W.map(t => `<button type="button" class="tok">${esc(t)}</button>`).join('')}${say(a + ' ' + b)}</div>`), B = $$('.tok', e);
    B.forEach((k, i) => k.onclick = () => { got = i; B.forEach(o => o.classList.toggle('sel', o === k)); x.exam ? x.change() : x.finish(); });
    const full = a + ' ' + W.map((t, i) => i === right ? t.replace(bad, good) : t).join(' ');
    return { el: e, auto: 1, max: 1, score: () => got === right ? 1 : 0, ready: () => got >= 0, grade() {
      B.forEach((k, i) => { k.disabled = true; k.classList.remove('sel'); if (i === right) k.classList.add('ok'); else if (i === got) k.classList.add('no'); });
      feedback(e, got === right, `<b>${got === right ? 'Yes!' : 'Look again.'} ${esc(bad)} ➜ ${esc(good)}</b><p class="ex">${esc(full)} ${say(full)}</p>${vi(why)}`); if (!x.exam) setTimeout(() => e.isConnected && speak(full), 450);
    } };
  },
  bank(s, x) {
    const d = s.d, got = d.s.map(() => null); let cur = 0;
    const words = shuffle([...d.s.map(r => r[1]), ...d.extra]);
    const e = q(s, 'Complete the sentences with the words in the box.', `${vi('Chạm vào một từ để điền vào chỗ trống đang được khoanh. Chạm vào chỗ trống để đổi. Có một từ thừa.')}<div class="tray" style="margin-top:12px">${words.map(w => `<span class="tw"><button type="button" class="tok">${esc(w)}</button>${say(w)}</span>`).join('')}</div><ol class="list">${d.s.map((r, i) => { const [a, b] = r[0].split('___'); return `<li>${esc(a)}<button type="button" class="blank" data-i="${i}" aria-label="Blank ${i + 1}"></button>${esc(b)}</li>`; }).join('')}</ol>`);
    const toks = $$('.tok', e), bl = $$('.blank', e);
    const draw = () => { bl.forEach((b, i) => { b.textContent = got[i] || ''; b.classList.toggle('cur', i === cur); b.setAttribute('aria-label', `Blank ${i + 1}: ${got[i] || 'empty'}`); }); toks.forEach(t => t.parentNode.style.visibility = got.includes(t.textContent) ? 'hidden' : ''); x.change(); };
    bl.forEach((b, i) => b.onclick = () => { got[i] = null; cur = i; draw(); });
    toks.forEach(t => t.onclick = () => { if (cur < 0) return; got[cur] = t.textContent; cur = got.indexOf(null); draw(); });
    const score = () => d.s.filter((r, i) => got[i] === r[1]).length;
    queueMicrotask(draw);
    return { el: e, max: d.s.length, score, ready: () => got.every(Boolean), grade() {
      cur = -1; toks.forEach(t => t.disabled = true);
      bl.forEach((b, i) => { b.disabled = true; b.classList.remove('cur'); const ok = got[i] === d.s[i][1]; b.classList.add(ok ? 'ok' : 'no'); b.parentNode.insertAdjacentHTML('beforeend', ' ' + say(d.s[i][0].replace('___', d.s[i][1]), 'full')); if (!ok) b.after(el(`<b style="color:var(--ok)"> ${esc(d.s[i][1])}</b>`)); });
      marks(e, score(), d.s.length);
    } };
  },
  sort(s, x) {
    const d = s.d, items = shuffle(d.items), at = items.map(() => -1); let sel = -1;
    const pic = k => k[0] === '@' ? face(k.slice(1)) : img(k);
    const e = q(s, d.q, `${vi(d.venn ? 'Chạm vào một hình, rồi chạm vào vùng đúng. Phần giữa là thuộc cả hai nhóm.' : 'Chạm vào một hình, rồi chạm vào nhóm đúng.')}<div class="tray" style="margin-top:12px"></div><div class="bins ${d.venn ? 'venn' : ''}">${d.bins.map((b, i) => `<div class="bin" data-b="${i}"><div class="bh"><button type="button">${esc(b)}</button>${say(b)}</div><div class="zone"></div></div>`).join('')}</div>`);
    const toks = items.map((it, i) => { const t = $('.tok', el(`<span class="tw"><button type="button" class="tok">${pic(it[0])}${esc(it[1])}</button>${say(it[1])}</span>`)); t.onclick = v => { v.stopPropagation(); if (at[i] >= 0 && sel < 0) { at[i] = -1; } sel = sel === i ? -1 : i; draw(); }; return t; });
    const tray = $('.tray', e), zones = $$('.zone', e);
    const draw = () => { toks.forEach((t, i) => { const home = at[i] < 0 ? tray : zones[at[i]]; const w = t.parentNode; if (w.parentNode !== home) home.append(w); t.classList.toggle('sel', i === sel); }); $('.bins', e).classList.toggle('armed', sel >= 0); x.change(); };
    let locked = false;
    $$('.bin', e).forEach((b, i) => b.onclick = v => { if (sel < 0 || locked || v.target.closest('.say')) return; at[sel] = i; sel = -1; draw(); });
    const score = () => items.filter((it, i) => at[i] === it[2]).length;
    queueMicrotask(draw);
    return { el: e, max: items.length, score, ready: () => at.every(a => a >= 0), grade() {
      locked = true; sel = -1; $('.bins', e).classList.remove('armed'); $$('.bh>button:first-child', e).forEach(b => b.disabled = true);
      toks.forEach((t, i) => { t.disabled = true; t.classList.remove('sel'); t.classList.add(at[i] === items[i][2] ? 'ok' : 'no'); });
      const bad = items.filter((it, i) => at[i] !== it[2]).map(it => `${esc(it[1])}: ${esc(d.bins[it[2]])}`).join('. ');
      marks(e, score(), items.length, (bad ? `<span>${bad}.</span>` : '') + vi(d.vi));
    } };
  },
  order(s, x) {
    const d = s.d, got = [], pool = shuffle(d.items);
    const e = q(s, d.q, `${vi('Chạm lần lượt theo thứ tự. Chạm lại vào hình đã xếp để bỏ ra.')}<div class="tray" style="margin-top:12px"></div><div class="bin"><ol class="list"></ol></div>`);
    const toks = pool.map(it => { const t = $('.tok', el(`<span class="tw"><button type="button" class="tok">${img(it[0])}${esc(it[1])}</button>${say(it[1])}</span>`)); t.onclick = () => { const k = got.indexOf(it); k < 0 ? got.push(it) : got.splice(k, 1); draw(); }; return t; });
    const draw = () => { const ol = $('ol', e); ol.textContent = ''; toks.forEach((t, i) => { if (!got.includes(pool[i])) $('.tray', e).append(t.parentNode); }); got.forEach(it => { const li = document.createElement('li'); li.append(toks[pool.indexOf(it)].parentNode); ol.append(li); }); x.change(); };
    const score = () => got.filter((it, i) => it === d.items[i]).length;
    queueMicrotask(draw);
    return { el: e, max: d.items.length, score, ready: () => got.length === d.items.length, grade() {
      got.forEach((it, i) => { const t = toks[pool.indexOf(it)]; t.classList.add(it === d.items[i] ? 'ok' : 'no'); }); toks.forEach(t => t.disabled = true);
      marks(e, score(), d.items.length, `<span>${d.items.map(i => esc(i[1])).join(', then ')}.</span>` + vi(d.vi));
    } };
  },
  /* xếp các cụm từ thành câu trả lời; cụm đầu tiên cho sẵn. Đúng hết 2 điểm, đúng một phần 1 điểm */
  write(s, x) {
    const [t, parts, v, pic] = s.d, rest = parts.slice(1), pool = shuffle(rest), got = [];
    if (pool.every((p, i) => p === rest[i])) pool.push(pool.shift());
    const e = q(s, t, `${vi(v)}${viz(pic)}<div class="build"><span class="tw"><b class="tok first">${esc(parts[0])}</b>${say(parts[0])}</span></div>${vi('Chạm vào các cụm từ theo đúng thứ tự để thành câu. Chạm lại để bỏ ra.')}<div class="tray" style="margin-top:12px"></div>`);
    const toks = pool.map(p => { const b = $('.tok', el(`<span class="tw"><button type="button" class="tok">${esc(p)}</button>${say(p)}</span>`)); b.onclick = () => { const k = got.indexOf(p); k < 0 ? got.push(p) : got.splice(k, 1); draw(); }; return b; });
    const draw = () => { toks.forEach((b, i) => { if (!got.includes(pool[i])) $('.tray', e).append(b.parentNode); }); got.forEach(p => $('.build', e).append(toks[pool.indexOf(p)].parentNode)); x.change(); };
    const right = () => got.filter((p, i) => p === rest[i]).length, full = parts.join(' ');
    queueMicrotask(draw);
    return { el: e, max: 2, score: () => right() === rest.length ? 2 : right() ? 1 : 0, ready: () => got.length === rest.length, grade() {
      toks.forEach((b, i) => { b.disabled = true; b.classList.add(got.indexOf(pool[i]) === rest.indexOf(pool[i]) ? 'ok' : 'no'); });
      const ok = right() === rest.length; feedback(e, ok, `<b>${ok ? 'Correct!' : 'The answer is:'}</b><p class="ex">${esc(full)} ${say(full)}</p>`); if (!x.exam) setTimeout(() => e.isConnected && speak(full), 450);
    } };
  },
  match(s, x) {
    const L = shuffle(s.words), R = shuffle(s.words), miss = new Set(); let a = null, b = null, done = 0;
    const e = q(s, s.pics ? 'Tap a word, then tap its picture.' : 'Match each word with its meaning.', `${vi(s.pics ? 'Chạm vào một từ, rồi chạm vào hình của từ đó.' : 'Chạm vào một từ, rồi chạm vào nghĩa của từ đó.')}<div class="pairs" style="margin-top:12px"><div>${L.map(w => optBox(w[0], `${s.pics ? '' : wordPic(w[0])}<b>${esc(w[0])}</b>`, ` data-w="${esc(w[0])}"`)).join('')}</div><div>${R.map(w => s.pics ? `<button type="button" class="opt" data-m="${esc(w[0])}" aria-label="picture">${wordPic(w[0])}</button>` : optBox(w[1], esc(w[1]), ` data-m="${esc(w[0])}"`)).join('')}</div></div>`);
    e.onclick = v => {
      const t = v.target.closest('.opt'); if (!t || t.disabled) return;
      if (t.dataset.w) { a && a.classList.remove('sel'); a = t; speak(t.dataset.w); } else { b && b.classList.remove('sel'); b = t; }
      t.classList.add('sel');
      if (a && b) {
        const p = [a, b], ok = a.dataset.w === b.dataset.m; if (!ok) miss.add(a.dataset.w);
        a = b = null; p.forEach(k => { k.classList.remove('sel'); k.classList.add(ok ? 'ok' : 'no'); if (ok) k.disabled = true; });
        beep(ok); if (ok) { done++; burst(p[1]); } else setTimeout(() => p.forEach(k => k.classList.remove('no')), 700);
        if (done === L.length) x.finish();
      }
    };
    return { el: e, auto: 1, max: L.length, score: () => L.length - miss.size, ready: () => done === L.length, grade() { marks(e, L.length - miss.size, L.length); } };
  }
};
function marks(e, n, m, more = '') { feedback(e, n === m, `<b>${n === m ? 'All correct!' : `${n} of ${m} correct`}</b>${more}`); }
/* o: html = hình thay cho chữ, icons = có hình nhỏ trên chữ, big = chữ to, mute = không cho nghe trước khi trả lời,
   yes = câu tiếng Anh nói khi chấm, after = phần thêm khi chấm */
function choice(e, opts, right, why, x, o = {}) {
  const ic = t => o.icons && ICON[t] ? img(ICON[t]) : '';
  const box = el(`<div class="opts ${o.html ? 'pics' : ''} ${o.big ? 'bigopts' : ''} ${o.icons ? 'icons' : ''}">${opts.map((t, i) => o.html || o.mute ? `<div class="ow"><button type="button" class="opt">${o.html ? o.html[i] : esc(t)}</button></div>` : optBox(t, ic(t) + esc(t))).join('')}</div>`); e.append(box);
  let got = null; const bs = $$('.opt', box);
  bs.forEach((b, i) => b.onclick = () => { got = opts[i]; bs.forEach(k => k.classList.toggle('sel', k === b)); x.exam ? x.change() : x.finish(); });
  return { el: e, auto: 1, max: 1, score: () => got === right ? 1 : 0, ready: () => got !== null, grade() {
    const ok = got === right;
    bs.forEach((b, i) => { b.disabled = true; b.classList.remove('sel'); if (opts[i] === right) b.classList.add('ok'); else if (opts[i] === got) b.classList.add('no'); });
    const head = o.html ? (ok ? 'Correct!' : 'Look at the picture with the tick.') : o.yes ? `${ok ? 'Yes!' : 'Look again.'} ${esc(o.yes)} ${say(o.yes)}` : `${ok ? 'Correct!' : 'Answer:'} ${esc(right)} ${o.after && o.mute ? '' : say(right)}`;
    feedback(e, ok, `<b>${head} ${o.mute ? o.after : ''}</b>${o.mute ? '' : o.after || ''}${vi(why)}`);
    if (!x.exam && (o.yes || o.html)) setTimeout(() => e.isConnected && speak(o.yes || right), 450);
  } };
}
const note = (s, c) => { if (!s.key) return; if (c.score() < c.max) S.wrong[s.key] = 1; else delete S.wrong[s.key]; };

/* ---------- ngôi sao và tiếng báo ---------- */
function addStars(n) { S.stars = (S.stars || 0) + n; save(); $('#stars').textContent = S.stars; }
function beep(ok) {
  try {
    audio();
    (ok ? [660, 880, 1100] : [300, 220]).forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .09; o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .22); });
  } catch (e) {}
}
function burst(e) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const r = e.getBoundingClientRect();
  for (let i = 0; i < 8; i++) { const s = el(img('star')); s.className = 'burst'; s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px'; s.style.setProperty('--x', Math.random() * 240 - 120 + 'px'); s.style.setProperty('--y', -20 - Math.random() * 200 + 'px'); document.body.append(s); setTimeout(() => s.remove(), 950); }
}
/* ---------- làm bài từng câu ---------- */
function play(name, vname, u, steps, back, onEnd) {
  let i = 0, got = 0, max = 0;
  app.innerHTML = `<div class="play narrow ${u ? u.id : ''}"><a class="back" href="#${back}">Back</a><p><b>${esc(name)}</b> <span class="vi">${esc(vname)}</span></p><p class="count" id="count"></p><div class="bar"><i style="width:0"></i></div><div id="stage"></div><div class="next"><button type="button" class="btn" id="go">Check</button></div></div>`;
  const stage = $('#stage'), go = $('#go');
  const show = () => {
    let graded = false, c;
    const finish = () => { if (graded || !c.ready()) return; graded = true; c.grade(); const sc = c.score(); if (steps[i].t !== 'match') { beep(sc === c.max); if (sc) burst($('.ok', c.el) || c.el); } addStars(sc); go.hidden = false; go.disabled = false; go.textContent = i + 1 < steps.length ? 'Next ➜' : 'Finish'; $('.bar i').style.width = (i + 1) / steps.length * 100 + '%'; go.focus({ preventScroll: true }); const f = $('.fb', c.el); f && f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    c = T[steps[i].t](steps[i], { change: () => { if (!graded) go.disabled = !c.ready(); }, finish, enter: finish });
    $('#count').textContent = `Question ${i + 1} of ${steps.length}`;
    stage.replaceChildren(c.el); c.el.classList.add('pop');
    go.textContent = 'Check'; go.hidden = !!c.auto; go.disabled = true;
    go.onclick = () => { if (!graded) return finish(); got += c.score(); max += c.max; note(steps[i], c); save(); if (++i < steps.length) show(); else onEnd(got, max); };
    scrollTo(0, 0); c.shown && c.shown();
  };
  show();
}
function result(got, max, u, again, back) {
  const p = Math.round(got / max * 100);
  app.innerHTML = `<div class="narrow ${u ? u.id : ''}"><div class="result">${img(p >= 80 ? 'trophy' : 'star')}<h1>${p >= 80 ? 'Super scientist!' : p >= 50 ? 'Great job!' : 'Good try!'}</h1><p class="big-score"><b>${got}</b> out of <b>${max}</b> right</p>${p < 100 ? vi('Câu làm sai được lưu trong mục Fix my mistakes để ôn lại.') : ''}<div class="row"><button type="button" class="btn" id="again">Play again</button><a class="btn line" href="#${back}">All games</a></div></div></div>`;
  $('#again').onclick = again; scrollTo(0, 0);
}
function runAct(a) {
  play(a.name, a.vi, a.u, a.steps(), a.u.id, (g, m) => { S.best[a.key] = Math.max(S.best[a.key] || 0, Math.round(g / m * 100)); save(); result(g, m, a.u, () => runAct(a), a.u.id); });
}

/* ---------- các trang ---------- */
const nWrong = () => Object.keys(S.wrong).filter(k => INDEX[k]).length;
const GROUPS = [['Words', 'Từ vựng'], ['Picture games', 'Trò chơi hình ảnh'], ['Test practice', 'Luyện đề']];
const tile = (href, icon, name, v, d, b) => `<li><a class="tile" href="#${href}"><span class="ic">${img(icon)}</span><span><b>${esc(name)}</b><span class="d">${esc(d)}</span><span class="vi">${esc(v)}</span>${b != null ? `<span class="tag">Best: ${b}%</span>` : ''}</span></a></li>`;
const actTile = a => { const [ic, d] = TILE[a.id] || []; return tile(a.key, a.icon || ic, a.name, a.vi, a.d || d, S.best[a.key]); };
const unitBand = u => {
  const all = ACTS.filter(a => a.u === u && !a.hidden), done = all.filter(a => S.best[a.key] != null).length;
  return `<section class="unit ${u.id}" id="unit-${u.id}"><div class="wrap"><div class="head"><div><h2>Unit ${u.no}: ${esc(u.title)}</h2><p class="vi">${esc(u.vi)}</p></div><div class="row"><span class="prog"><b>${done} of ${all.length} games played</b><span class="bar" aria-hidden="true"><i style="width:${done / all.length * 100}%"></i></span></span><a class="btn" href="#${u.id}-learn">Read the lesson</a><a class="btn line" href="#${u.id}-words">Word list</a></div></div>${GROUPS.map(([n, v], g) => `<h3>${n} <span class="vi">${v}</span></h3><ul class="tiles">${g === 0 ? tile(u.id + '-cards', TILE.cards[0], 'Keyword cards', 'Thẻ từ vựng', TILE.cards[1]) : ''}${all.filter(a => a.g === g).map(actTile).join('')}</ul>`).join('')}</div></section>`;
};
const SCENE = [['owl', 38, 28, 34, 'bob'], ['magnifier', 70, 14, 20], ['dog', 5, 60, 23], ['sunflower', 30, 65, 20], ['butterfly', 75, 43, 19, 'bob'], ['fish', 54, 72, 20], ['ear', 80, 70, 15], ['bell', 9, 36, 14]];

function home() {
  const w = nWrong();
  app.innerHTML = `<section class="hero"><div class="wrap"><div><h1>Get ready for the Science test!</h1><p>Look at the pictures, learn the words and play the games. Every right answer gives you a star.</p>${vi('Mỗi câu đúng được một ngôi sao. Bắt đầu với Keyword cards, rồi chơi các game hình ảnh, cuối cùng là đề thi thử.')}<div class="pills">${UNITS.map(u => `<a href="#${u.id}">Unit ${u.no} · ${esc(u.title)}</a>`).join('')}</div></div><div class="scene" aria-hidden="true"><div class="bubble">Scientists <u>group</u> living things to make them easier to study!</div>${SCENE.map(([k, l, t, z, c]) => `<img src="emoji/${k}.svg" alt="" class="${c || ''}" style="left:${l}%;top:${t}%;width:${z}%">`).join('')}</div></div></section>
  <section class="unit all"><div class="wrap"><h2>All three units</h2><ul class="tiles">${tile('quiz', 'trophy', 'Big picture quiz', 'Đố vui bằng hình', '15 picture questions from all units.')}${tile('test', 'memo', 'Mock tests', 'Đề thi thử', `${TESTS.length} tests to try. ${Object.keys(S.tests).length} done.`)}${tile('mistakes', 'pencil', 'Fix my mistakes', 'Ôn câu sai', w ? `${w} ${w === 1 ? 'question' : 'questions'} to try again.` : 'Nothing to fix yet.')}</ul></div></section>${UNITS.map(unitBand).join('')}`;
}
function quiz() {
  const st = UNITS.flatMap(u => { const w = shuffle(u.words); return [step(u, 'name', w[0]), step(u, 'name', w[1]), step(u, 'pic', w[2]), step(u, 'pic', w[3]), shuffle(ACTS.filter(a => a.u === u && a.gen))[0].steps()[0]]; });
  play('Big picture quiz', 'Đố vui bằng hình', null, shuffle(st), 'home', (g, m) => result(g, m, null, quiz, 'home'));
}
function unitPage(u) { app.innerHTML = `${unitBand(u)}`; }
function learn(u) {
  const pics = {
    pair: () => `<figure>${face('mia')}<b class="nm">Mia ${say('Mia')}</b></figure><figure>${face('leo')}<b class="nm">Leo ${say('Leo')}</b></figure>`,
    prints: () => ['loop', 'whorl', 'arch'].map(k => `<figure>${print(k)}<b class="nm">${k} ${say(k)}</b></figure>`).join(''),
    tally: () => `<table class="tallyt"><tr><th>Black hair ${say('Black hair')}</th><td>${tallyMarks(7)}</td><td>7</td></tr><tr><th>Brown hair ${say('Brown hair')}</th><td>${tallyMarks(5)}</td><td>5</td></tr></table>`,
    venn: () => `<svg viewBox="0 0 400 240" role="img" aria-label="Venn diagram: a duck can fly and swim"><g fill="#2b713026" stroke="#2b7130" stroke-width="4"><circle cx="145" cy="125" r="108"/><circle cx="255" cy="125" r="108"/></g>${[['butterfly', 68], ['duck', 172], ['fish', 276]].map(([n, x]) => `<image href="emoji/${n}.svg" x="${x}" y="105" width="56" height="56"/>`).join('')}<g font-family="Andika,sans-serif" font-weight="700" font-size="18" fill="#12293d" text-anchor="middle"><text x="96" y="85">can fly</text><text x="200" y="85">both</text><text x="304" y="85">can swim</text></g></svg>`,
    senses: () => [['eye', 'sight', 'eyes'], ['ear', 'hearing', 'ears'], ['nose', 'smell', 'nose'], ['tongue', 'taste', 'tongue'], ['hand', 'touch', 'skin']].map(([i, a, b]) => `<figure>${img(i)}<b class="nm">${a} ${say(a)}</b><span class="nm">${b} ${say(b)}</span></figure>`).join('')
  };
    app.innerHTML = `<div class="${u.id}"><div class="pagehead"><div class="wrap"><a class="back" href="#${u.id}">All games in Unit ${u.no}</a><h1>${esc(u.title)}</h1></div></div>${u.learn.map(l => `<section class="lesson"><div class="wrap"><div><h2>${esc(l.h)} ${say(l.h)}</h2>${l.p.map(p => `<p>${esc(p)} ${say(p)}</p>`).join('')}${l.list ? `<ul>${l.list.map(p => `<li>${esc(p)} ${say(p)}</li>`).join('')}</ul>` : ''}${vi(l.vi)}</div><div class="pic">${l.pic ? pics[l.pic]() : l.em ? l.em.map(n => `<figure>${img(n)}<b class="nm">${n} ${say(n)}</b></figure>`).join('') : ['mia', 'leo', 'zoe', 'ben'].map(n => `<figure>${face(n)}</figure>`).join('')}</div></div></section>`).join('')}<div class="wrap row" style="margin-block:28px"><a class="btn" href="#${u.id}-cards">Learn the words</a><a class="btn line" href="#${u.id}">Play the games</a></div></div>`;
}
function words(u, cards = false) {
  let k = 0, flip = false;
  const draw = () => {
    const w = u.words[k];
    app.innerHTML = `<div class="${u.id}"><div class="pagehead"><div class="wrap"><h1>Words for Unit ${u.no}</h1><nav class="tabs" aria-label="Units" style="margin-bottom:0">${UNITS.map(o => `<button type="button" data-u="${o.id}" aria-pressed="${o === u}">${o.no}</button>`).join('')}</nav></div></div><div class="wrap"><div class="tabs"><button type="button" data-v="0" aria-pressed="${!cards}">Word list</button><button type="button" data-v="1" aria-pressed="${cards}">Flashcards</button></div>${cards
      ? `<div class="narrow" style="width:100%;margin-bottom:40px"><button type="button" class="card ${flip ? 'back' : ''}" id="card">${flip ? `<h2>${esc(w[0])}</h2><span>${esc(w[1])}</span><b class="vi" lang="vi">${esc(w[2])}</b><em>${esc(w[3])}</em>` : `${wordPic(w[0])}<h2>What's the word?</h2><span class="vi">Nói to từ này, rồi chạm để kiểm tra</span>`}</button>${flip ? `<div class="row listen">${[['Word', w[0]], ['Meaning', w[1]], ['Sentence', w[3]]].map(([n, t]) => `<button type="button" class="btn" data-say="${esc(t)}">${SPEAK}${n}</button>`).join('')}</div>` : ''}<div class="row" style="justify-content:space-between;align-items:center"><button type="button" class="btn line" id="prev">Back</button><span>${k + 1} of ${u.words.length}</span><button type="button" class="btn" id="nx">Next</button></div></div>`
      : `${vi('Từ có nhãn Key word là từ khóa trong slide của cô.')}<ul class="words" style="margin-top:12px">${u.words.map(w => `<li>${wordPic(w[0])}<div class="w"><h3>${esc(w[0])}</h3>${w[4] ? '<span class="key">Key word</span>' : ''}${say(w[0])}</div><p>${esc(w[1])} ${say(w[1])}</p><b class="vi" lang="vi">${esc(w[2])}</b><p class="ex">${esc(w[3])} ${say(w[3])}</p></li>`).join('')}</ul>`}<div class="row" style="margin-bottom:40px"><a class="btn" href="#${u.id}-name">Play Name the picture</a></div></div></div>`;
    $$('[data-u]').forEach(b => b.onclick = () => location.hash = b.dataset.u + (cards ? '-cards' : '-words'));
    $$('[data-v]').forEach(b => b.onclick = () => { cards = b.dataset.v === '1'; k = 0; flip = false; draw(); });
    if (cards) {
      const mv = d => { k = (k + d + u.words.length) % u.words.length; flip = false; draw(); };
      $('#card').onclick = () => { flip = !flip; draw(); $('#card').focus(); if (flip) speak(u.words[k][0]); }; $('#prev').onclick = () => mv(-1); $('#nx').onclick = () => { mv(1); $('#nx').focus(); };
    }
  };
  draw();
}
function mistakes() {
  const keys = shuffle(Object.keys(S.wrong).filter(k => INDEX[k])).slice(0, 12);
  if (!keys.length) { app.innerHTML = `<div class="narrow result"><h1>No mistakes to fix</h1><p>Questions you get wrong are kept here so you can try them again.</p>${vi('Câu làm sai sẽ được lưu ở đây để ôn lại.')}<div class="row"><a class="btn" href="#home">Go to the units</a></div></div>`; return; }
  play('Fix my mistakes', 'Ôn lại câu sai', null, keys.map(k => INDEX[k]), 'home', (g, m) => result(g, m, null, mistakes, 'home'));
}
/* Các phần của đề. Mỗi hàm trả về danh sách câu; một câu có thể nhiều điểm (điểm = c.max). */
const PART = {
  mc: ['Choose the correct answer', 'Mỗi câu 1 điểm'], tf: ['True or false', 'Mỗi câu 1 điểm'], bank: ['Complete the sentences', 'Mỗi chỗ trống 1 điểm'], sort: ['Sort into groups', 'Mỗi hình đúng 1 điểm'],
  venn: ['Venn diagram', 'Mỗi hình đúng 1 điểm'], spell: ['Fill in the missing letters', 'Mỗi từ 1 điểm'], whole: ['Spell the whole word', 'Mỗi từ 1 điểm'], write: ['Build the answer', 'Mỗi câu 2 điểm'],
  name: ['Name the picture', 'Mỗi câu 1 điểm'], pic: ['Choose the picture', 'Mỗi câu 1 điểm'], mean: ['Picture and meaning', 'Mỗi câu 1 điểm'], game: ['Look and answer', 'Mỗi câu 1 điểm'], face: ['Describe the child', 'Mỗi từ đúng 1 điểm'],
  tally: ['Read the tally chart', 'Mỗi câu 1 điểm'], odd: ['Odd one out', 'Mỗi câu 1 điểm'], listen: ['Listen and choose', 'Mỗi câu 1 điểm'], sound: ['Guess the sound', 'Mỗi câu 1 điểm'],
  order: ['Quietest to loudest', 'Mỗi vị trí đúng 1 điểm'], fix: ['Find the mistake', 'Mỗi câu 1 điểm'], read: ['Read and answer', 'Mỗi dòng 1 điểm']
};
/* cấu trúc đề bất ngờ: luôn 30 điểm */
function mixParts() {
  const [a, b, c] = shuffle([['bank', 4], ['read', 4], ['face', 4], ['venn', 4], ['order', 4]]), e = shuffle(['name', 'pic', 'mean', 'listen', 'game', 'tf']), f = shuffle(['fix', 'odd', 'tally', 'sound']);
  return [['mc', 6], [e[0], 4], a, [e[1], 3], b, [f[0], 3], ['spell', 2], ['write', 2]];
}
function pickTest(t) {
  const us = UNITS.filter(u => !t.units || t.units.includes(u.id)), used = new Set();
  const id = s => s.key || JSON.stringify(s.d), txt = s => s.t === 'mc' && !/belong|fingerprint|Listen/.test(s.d[0]) ? s.d[0] : id(s);
  // lấy đều các unit; câu ít gặp nhất ra trước
  const take = (n, of) => {
    const by = shuffle(us).map(u => shuffle(of(u)).sort((a, b) => (S.seen[id(a)] || 0) - (S.seen[id(b)] || 0))), out = [];
    while (out.length < n && by.some(l => l.length)) for (const l of by) { let s; while (out.length < n && (s = l.shift())) if (!used.has(txt(s)) && !used.has(id(s))) { used.add(txt(s)).add(id(s)); out.push(s); break; } }
    return out;
  };
  const pool = (k, f = () => true) => u => ACTS.filter(a => a.u === u && a[k] && f(a)).flatMap(a => stepsOf(a).filter(s => s.t === k));
  const special = s => /^sound/.test(s.d[4] || '') || /belong/.test(s.d[0]) || /^tally/.test(s.d[4] || '');
  const word = (k, n) => take(n, u => u.words.map(w => step(u, k, w)));
  const cut = (s, d) => ({ ...s, d });
  const spell = (n, m) => take(n, u => u.words.filter(w => w[4] || t.units).map(w => step(u, 'spell', w))).map(s => ({ ...s, n: m }));
  const sorts = (n, venn) => take(n, u => pool('sort')(u).filter(s => !s.d.venn === !venn && s.d.items.length >= (venn ? 4 : 5)));
  const make = {
    mc: n => take(n, u => pool('mc')(u).filter(s => !special(s))), tf: n => take(n, pool('tf')), fix: n => take(n, pool('fix')), write: n => take(n, pool('write')),
    bank: () => take(1, pool('bank')).map(s => { const r = shuffle(s.d.s); return cut(s, { s: r.slice(0, 4), extra: [r[4][1]] }); }),
    sort: n => sorts(n / 5).map(s => cut(s, { ...s.d, items: shuffle(s.d.items).slice(0, 5) })), venn: () => sorts(1, 1).map(s => cut(s, { ...s.d, items: s.d.items.length > 4 ? shuffle(s.d.items.filter(i => i[2] !== 1)).slice(0, 3).concat(s.d.items.filter(i => i[2] === 1).slice(0, 1)) : s.d.items })),
    spell: n => spell(n, 2), whole: n => spell(n), name: n => word('name', n), pic: n => word('pic', n), mean: n => word('mean', n), listen: n => word('listen', n),
    game: n => shuffle(ACTS.filter(a => us.includes(a.u) && a.gen)).slice(0, n).map(a => a.steps()[0]), face: () => take(1, pool('face')), read: n => take(n / 4, pool('read')),
    tally: n => take(n, u => pool('mc')(u).filter(s => /^tally/.test(s.d[4] || ''))), odd: n => take(n, u => pool('mc')(u).filter(s => /belong/.test(s.d[0]))), sound: n => take(n, u => pool('mc')(u).filter(s => /^sound/.test(s.d[4] || ''))),
    order: () => take(1, u => pool('order')(u).filter(s => s.d.items.length === 4))
  };
  const out = (t.parts || mixParts()).map(([k, n], i) => [`Part ${'ABCDEFGHIJ'[i]}. ${PART[k][0]}`, PART[k][1], make[k](n)]);
  out.forEach(p => p[2].forEach(s => S.seen[id(s)] = (S.seen[id(s)] || 0) + 1)); save();
  return out;
}
function tests() {
  const best = t => S.tests[t.id] ? `<span class="tag">Best: ${S.tests[t.id][0]} / ${S.tests[t.id][1]}</span>` : '';
  const card = t => `<li><a class="tile" href="#test-${t.id}"><span class="ic">${img(t.icon)}</span><span><b>${esc(t.name)}</b><span class="d">${t.parts ? esc(t.parts.slice(0, 3).map(p => PART[p[0]][0]).join(', ')) + ' and more.' : 'A new mix every time.'}</span><span class="vi">${esc(t.vi)}</span>${best(t)}</span></a></li>`;
  const group = (h, v, l) => `<h3>${h} <span class="vi">${v}</span></h3><ul class="tiles">${l.map(card).join('')}</ul>`;
  app.innerHTML = `<section class="unit all"><div class="wrap"><h2>Mock tests</h2>${vi('Mỗi đề có cấu trúc riêng. Làm lại một đề thì câu hỏi sẽ đổi, câu chưa gặp ra trước.')}${group('All units, 30 marks', 'Cả 3 unit', TESTS.filter(t => !t.units))}${group('One unit, 20 marks', 'Từng unit', TESTS.filter(t => t.units))}</div></section>`;
}
function test(t) {
  const parts = pickTest(t); let total = 0;
  app.innerHTML = `<div class="paper"><div class="narrow"><a class="back" href="#test">All tests</a><h1>${esc(t.name)}</h1><p id="intro"></p>${vi('Đáp án chỉ hiện sau khi nộp bài.')}<div id="parts"></div></div><div class="score"><div class="narrow"><span id="st" role="status"></span><button type="button" class="btn sun" id="hand">Hand in</button></div></div></div>`;
  const cs = []; let done = false, asked = false;
  const upd = () => {
    if (!done) { asked = false; $('#hand').textContent = 'Hand in'; const r = cs.filter(c => c.c.ready()).length; $('#st').textContent = `${r} of ${cs.length} questions done`; }
    else { const g = cs.reduce((a, c) => a + c.c.score(), 0); $('#st').textContent = `${g} out of ${total} marks`; if (!S.tests[t.id] || g > S.tests[t.id][0]) S.tests[t.id] = [g, total]; cs.forEach(c => note(c.s, c.c)); save(); }
  };
  for (const [h, v, st] of parts) {
    const sec = el(`<section><h2>${h}</h2>${vi(v)}</section>`);
    st.forEach(s => { const c = T[s.t](s, { exam: true, change: () => $('#st') && upd(), finish() {} }); cs.push({ s, c }); total += c.max; $('h2 span', c.el).prepend(`${cs.length}. `); sec.append(c.el); });
    $('#parts').append(sec);
  }
  $('#intro').textContent = `${total} marks. Read every question carefully. You see the answers at the end.`;
  upd();
  $('#hand').onclick = () => {
    if (done) return test(t);
    const miss = cs.filter(c => !c.c.ready());
    if (miss.length && !asked) { asked = true; $('#st').textContent = `${miss.length} not finished. Hand in anyway?`; $('#hand').textContent = 'Yes, hand in'; miss[0].c.el.scrollIntoView({ block: 'center' }); return; }
    done = true; cs.forEach(c => c.c.grade()); upd(); addStars(cs.reduce((a, c) => a + c.c.score(), 0)); $('#hand').textContent = 'New test'; scrollTo(0, 0);
    $('.paper h1').textContent = 'Your answers are marked';
    $('#intro').textContent = 'Scroll down to check each answer.';
  };
  scrollTo(0, 0);
}

function route() {
  hush(); if (out) { out.disconnect(); out = null; }
  const h = location.hash.slice(1) || 'home', a = ACTS.find(x => x.key === h), [u, v] = h.split('-'), un = unitOf(u);
  if (a) runAct(a); else if (h === 'test') tests(); else if (u === 'test' && TESTS.some(t => t.id === v)) test(TESTS.find(t => t.id === v)); else if (h === 'quiz') quiz(); else if (h === 'mistakes') mistakes(); else if (h === 'words') words(UNITS[0]);
  else if (un && v === 'learn') learn(un); else if (un && v === 'words') words(un); else if (un && v === 'cards') words(un, true); else if (un) unitPage(un); else home();
  scrollTo(0, 0);
}
const lang = () => { document.body.classList.toggle('novi', !S.vi); $('#lang').setAttribute('aria-pressed', S.vi); };
$('#lang').onclick = () => { S.vi = !S.vi; save(); lang(); };
$('#reset').onclick = e => { const b = e.target; if (b.dataset.y) { S.best = {}; S.wrong = {}; S.tests = {}; S.seen = {}; S.stars = 0; $('#stars').textContent = 0; save(); delete b.dataset.y; b.textContent = 'Xóa tiến độ'; location.hash === '#home' || !location.hash ? route() : location.hash = 'home'; } else { b.dataset.y = 1; b.textContent = 'Bấm lần nữa để xóa hết tiến độ'; setTimeout(() => { delete b.dataset.y; b.textContent = 'Xóa tiến độ'; }, 4000); } };
addEventListener('hashchange', route);
$('#stars').textContent = S.stars || 0; lang(); route();
}
