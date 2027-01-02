// בדיקת מגע לדפי התלמידים, במסך טלפון ברוחב 390. הרצה: node tests/touch_ui.cjs
// שולחת אירועי מגע אמיתיים (CDP), ולא לחיצות עכבר, כי עכבר מסתיר תקלות של טלפון.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const REPORT = "project/claude/שבוע 1/אפליקציות/לתלמיד - דוח למידה PBI מס' 1.html";
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
let failed = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) failed++; };
const mid = async l => { const r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
// תוכן שיוצא מגבול המסך. scrollWidth אינו מספיק, כי הדף חותך את העודף בלי לגלול.
const cut = p => p.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const inScroller = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/auto|scroll|hidden/.test(s.overflowX) || s.position === 'fixed') return true; } return false; };
  return [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && r.left > -900 && (r.left < -2 || r.right > W + 2) && s.position !== 'fixed' && s.visibility !== 'hidden' && !inScroller(e); }).slice(0, 3).map(e => e.tagName + '.' + e.className);
});
(async () => {
  const srv = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0]));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, r));
  const base = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch();
  async function phone(url) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p = await c.newPage(), cdp = await c.newCDPSession(p);
    p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, url + ' JS: ' + e.message));
    p.drag = async ([x1, y1], [x2, y2], hold = 0) => {
      const s = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await s('touchStart', x1, y1); if (hold) await p.waitForTimeout(hold);
      for (let i = 1; i <= 10; i++) { await s('touchMove', x1 + (x2 - x1) * i / 10, y1 + (y2 - y1) * i / 10); await p.waitForTimeout(16); }
      await s('touchEnd'); await p.waitForTimeout(150);
    };
    await p.goto(base + encodeURI(url)); await p.waitForTimeout(900); return p;
  }
  async function chartGame(p, f, name) {
    for (let n = 0; n < 8; n++) {
      const i = await f.evaluate(() => { const q = document.querySelector('.question.active'); q.scrollIntoView({ block: 'center' }); return q.dataset.i; });
      await p.waitForTimeout(80);
      const tile = f.locator(`.tile[data-i="${i}"]`);
      if (n % 2) await tile.tap(); else await p.drag(await mid(tile), await mid(f.locator('.question.active .drop')));
      await p.waitForTimeout(80);
    }
    await f.locator('#check').tap(); ok((await f.locator('#result').textContent()).startsWith('8 '), name + ': 8 התאמות בגרירה ובלחיצה');
  }
  const jobs = [
    async () => {
      const p = await phone('practice/research-question-charts.html'); await chartGame(p, p, 'תרגול הגרפים');
      ok(await p.locator('.drop').evaluateAll(d => d.length === 8 && d.every(e => { const b = e.getBoundingClientRect(), i = e.querySelector('img').getBoundingClientRect(); return b.width / b.height < 1.5 && i.width / b.width > .7; })), 'המשבצת בצורת הגרף');
      for (let i = 0; i < 5; i++) {
        const c = p.locator('.case').nth(i); await c.locator('summary').tap();
        for (let k = 0; k < 3; k++) { const s = c.locator('.case-step').nth(k); for (let j = 0; j < 3 && !await s.locator('.ok').count(); j++) await s.locator('button').nth(j).tap(); }
      }
      ok(/סיימתם/.test(await p.locator('.case-count').textContent()), 'חמשת המקרים'); ok(!(await cut(p)).length, 'תרגול הגרפים ברוחב טלפון');
    },
    async () => {
      const p = await phone(REPORT); await p.locator('#picker summary').tap(); await p.locator('#tab-10').tap(); await p.waitForTimeout(900);
      const f = p.frames().find(x => /research-question/.test(x.url())); await chartGame(p, f, 'בתוך הדוח');
      const bad = await f.locator('a[href^=http]').evaluateAll(a => a.filter(x => x.target !== '_blank').length); ok(!bad, 'מקורות נפתחים בלשונית חדשה');
    },
    async () => {
      const p = await phone(REPORT);
      for (let i = 1; i <= 9; i++) { await p.evaluate(n => document.getElementById('tab-' + n).click(), i); await p.waitForTimeout(250); const c = await cut(p); ok(!c.length, 'לשונית ' + i + ' ברוחב טלפון ' + c); }
      await p.evaluate(() => document.getElementById('tab-4').click()); await p.waitForTimeout(300);
      const R = p.locator('.assembly-result').first(); await R.evaluate(e => e.scrollIntoView({ block: 'end' })); await p.evaluate(() => scrollBy(0, 60)); await p.waitForTimeout(100);
      await p.drag(await mid(p.locator('.assembly-piece').last()), await mid(R), 260); ok(await p.locator('.assembly-item').count() === 1, 'שיעור 4: לחיצה ארוכה וגרירה');
    },
    async () => {
      const p = await phone('practice/research-question-charts.html'), swap = { 2: 3, 3: 2 };
      for (let n = 0; n < 8; n++) { const i = await p.locator('.question.active').getAttribute('data-i'); await p.locator(`.tile[data-i="${swap[i] ?? i}"]`).tap(); await p.waitForTimeout(80); }
      await p.locator('#check').tap(); ok(/^6 .*שאלה 1 שאלה 6$/.test(await p.locator('#result').textContent()), 'תרגול הגרפים: הבדיקה מציינת אילו שאלות לתקן');
      await p.locator('.fix-link').first().tap();
      for (const i of ['3', '2']) { await p.waitForTimeout(150); const q = p.locator('.question.active'), r = await q.locator('.drop').boundingBox(); ok(await q.getAttribute('data-i') === i && r.y >= 0 && r.y < 844, 'התיקון מוביל לשאלה השגויה הבאה, והיא על המסך'); await p.locator(`.tile[data-i="${i}"]`).tap(); }
      await p.locator('#check').tap(); ok(/^8 .*כל הכבוד/.test(await p.locator('#result').textContent()) && !await p.locator('.fix-link').count(), 'הודעת סיום בלי הזמנה לתקן');
    },
    async () => {
      // שיעור 8 עם כל המשפטים פתורים, כדי להגיע ישר לחלונות ההצלחה
      const src = fs.readFileSync(path.join(ROOT, REPORT), 'utf8'), ans = {};
      for (const m of src.matchAll(/id: "(l8-[\w-]+)",\s*type: "sentence"[\s\S]*?frame: "([^\n]*)",/g)) ans[m[1]] = m[2].replace(/[{}]/g, '');
      const p = await phone(REPORT); await p.evaluate(a => localStorage.setItem('pbi-week1-student-v1', JSON.stringify({ ans: a, l8mastery: a, l8v: 3, l8read: { 0: true, 1: true, 2: true, 3: true }, l8points: {}, lesson: 8, lessonCount: 8 })), ans);
      await p.reload(); await p.waitForTimeout(900);
      const D = p.locator('#l8Reward'), tile = t => D.locator('.word-tile', { hasText: t }), spots = D.locator('.l8-spot');
      const stage = k => p.locator('#stageBar button').nth(k), goBtn = p.locator('#l8Go');
      ok(await stage(4).getAttribute('aria-current') === 'step' && await p.locator('.l8-station:visible').count() === 1, 'שיעור 8: התקדמות שמורה נפתחת בשלב הבא, ורק הוא מוצג');
      ok(await p.locator('.btn.go:visible').count() === 1, 'כפתור ראשי אחד בלבד');
      const openWindow = async k => { await stage(k).tap(); await p.waitForTimeout(200); await (await p.locator('#l8Again').isVisible() ? p.locator('#l8Again') : goBtn).tap(); await p.waitForTimeout(400); };
      await openWindow(0);
      await tile('L08_DimSpecies').tap(); ok(await spots.count() === 2 && await tile('L08_DimSpecies').getAttribute('aria-pressed') === 'true', 'שיעור 8: לחיצה על חלק רק מסמנת אותו');
      await spots.nth(1).tap(); ok(await spots.count() === 2 && /לכידה/.test(await D.locator('.l8-play-status').textContent()), 'מקום שגוי מציג משוב');
      await spots.nth(0).tap(); await spots.first().tap(); await tile('L08_FactCaptures').tap(); ok(/כך זה אמור/.test(await D.locator('.l8-play-status').textContent()), 'חלק ואז מקום, או מקום ואז חלק');
      await p.keyboard.press('Escape'); await openWindow(4);
      const box = await D.boundingBox(), low = await spots.evaluateAll(a => a.map(e => e.getBoundingClientRect().top + 24)); ok(low.every(y => y < box.y + box.height), 'שלב 5: המקומות הריקים נראים בלי גלילה');
      await D.evaluate(e => { e.scrollTop = 300; }); await p.waitForTimeout(100); const t = await tile('מסנן סיווג').boundingBox(); ok(t.y >= box.y && t.y < box.y + 80, 'החלקים נשארים על המסך בזמן גלילה');
      await p.drag(await mid(tile('גרף עמודות')), await mid(spots.last())); ok(await spots.count() === 1, 'גרירה למקום אחרי גלילה');
    },
    async () => {
      // אחרי ניקוי אפשר לענות שוב. קודם המשפטים נשארו נעולים בלי תשובה מאחוריהם.
      const p = await phone(REPORT), a = 'לפתוח את Power Query בעזרת הפקודה Transform data.';
      await p.evaluate(a => localStorage.setItem('pbi-week1-student-v1', JSON.stringify({ ans: { 'l8-next-tool': a }, l8mastery: { 'l8-next-tool': a }, l8locked: { 'l8-next-tool': [true, true] }, l8v: 3, l8read: {}, lesson: 8, lessonCount: 8 })), a);
      await p.reload(); await p.waitForTimeout(700); await p.locator('#resetBtn').tap(); await p.locator('#confirmYes').tap(); await p.waitForTimeout(300);
      ok(await p.locator('[data-question-id="l8-next-tool"] .frame-gap').count() === 2, 'שיעור 8: אחרי ניקוי אפשר לענות מחדש');
    },
    async () => {
      const p = await phone('games/portal-quest/index.html'); await p.evaluate(() => { busy = 0; puzzleWet(); }); await p.waitForTimeout(900);
      const first = await p.locator('#wetCard').innerText();
      for (let i = 0; i < 3 && await p.locator('#wetCard').innerText() === first; i++) { await p.drag(await mid(p.locator('#wetCard')), await mid(p.locator('.bin').nth(i))); await p.waitForTimeout(950); }
      ok(await p.locator('#wetCard').innerText() !== first, 'Portal Quest: מיון כרטיס באצבע');
    },
    async () => {
      // פתיחה וסגירה לא מזיזות את הלחצן, והגדלת צילום מחזירה לאותו מקום
      const p = await phone(REPORT); await p.evaluate(() => document.getElementById('tab-8').click()); await p.waitForTimeout(300);
      const t = p.locator('.l8-act .l8-toggle', { hasText: 'צילום' }).first(), y = async () => Math.round((await t.boundingBox()).y); await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(100);
      const a = await y(); await t.tap(); await p.waitForTimeout(150); const o = await y(); await t.tap(); await p.waitForTimeout(150); ok(a === o && o === await y(), 'שיעור 8: הלחצן נשאר במקומו בפתיחה ובסגירה');
      await t.tap(); await p.locator('.l8-thumb:visible').first().tap(); await p.waitForTimeout(300); const s = await p.evaluate(() => scrollY);
      ok(await p.locator('.l8-zoom').isVisible(), 'הצילום נפתח בהגדלה'); await p.locator('.zoom-head .btn').first().tap(); await p.waitForTimeout(200); ok(!await p.locator('.l8-zoom').count() && s === await p.evaluate(() => scrollY), 'סגירת ההגדלה חוזרת לאותו מקום');
    },
    async () => {
      for (const [w, h] of [[320, 568], [844, 390], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]) {
        const p = await phone(REPORT); await p.setViewportSize({ width: w, height: h });
        for (const n of [5, 8]) { await p.evaluate(n => document.getElementById('tab-' + n).click(), n); await p.waitForTimeout(200); const c = await cut(p); ok(!c.length, 'שיעור ' + n + ' ברוחב ' + w + ' ' + c); }
      }
    },
    async () => { for (const u of ['practice/legend-portal.html', 'practice/legend-brfss.html', 'practice/semantic-consistency.html', 'practice/correct-display.html']) { const p = await phone(u), c = await cut(p); ok(!c.length, u + ' ברוחב טלפון ' + c); } },
    async () => {
      const list = require('child_process').execFileSync('git', ['-C', ROOT, 'grep', '-lE', '--', 'ondragstart|draggable ?= ?true|draggable="true"', ':(exclude)tests', ':(exclude)*.md'], { encoding: 'utf8' }).trim();
      ok(false, 'draggable של HTML5 נמצא ב: ' + list);
    }
  ];
  await Promise.all(jobs.map(j => j().catch(e => { if (e.status === 1) ok(true, 'אין draggable של HTML5'); else ok(false, e.message.slice(0, 200)); })));
  await b.close(); srv.close(); process.exit(failed ? 1 : 0);
})();
