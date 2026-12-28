/* Mở trang, đi qua mọi trang và mọi câu hỏi, ghi lại tất cả câu có nút nghe vào tools/say.json.
   node tools/collect.js  (cần Playwright) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => fs.readFile(path.join(root, q.url.split('?')[0]), (e, b) => { r.statusCode = e ? 404 : 200; r.setHeader('content-type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(q.url)] || 'application/octet-stream'); r.end(b); })).listen(8124);
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('http://localhost:8124/index.html');
  const list = await p.evaluate(async () => {
    const seen = new Map(), add = r => r.querySelectorAll('[data-say]').forEach(x => { const k = oliver.vkey(x.dataset.say); if (!seen.has(k)) seen.set(k, x.dataset.say); });
    const wait = () => new Promise(r => setTimeout(r));
    for (const u of UNITS) {
      u.words.forEach(w => { for (const t of [w[0], w[1], w[3]]) { const k = oliver.vkey(t); if (!seen.has(k)) seen.set(k, t); } });
      for (const v of ['words', 'learn']) { location.hash = u.id + '-' + v; await new Promise(r => setTimeout(r, 100)); add(document); }
    }
    const x = { exam: true, change() {}, finish() {} };
    for (const a of oliver.acts) for (let i = 0, n = a.gen ? 80 : 1; i < n; i++)
      for (const s of a.steps()) { const c = oliver.make(s, x); await wait(); add(c.el); c.grade(); add(c.el); if (s.yes) seen.has(oliver.vkey(s.yes)) || seen.set(oliver.vkey(s.yes), s.yes); }
    return [...seen.values()];
  });
  fs.writeFileSync(path.join(__dirname, 'say.json'), JSON.stringify(list, null, 1));
  console.log(list.length, 'câu,', list.join(' ').length, 'ký tự'); await b.close(); srv.close();
})();
