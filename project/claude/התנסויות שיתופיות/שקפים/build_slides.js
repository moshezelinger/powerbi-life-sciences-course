// בונה את שתי שבלונות השקפים של ההתנסויות השיתופיות.
// הרצה: node build_slides.js   (צריך את pptxgenjs)
// את הקבצים מעלים ל-Google Drive ופותחים כ-Google Slides. פירוט ב-README.md שבתיקייה שמעל.
const path = require("path");
const pptxgen = require("pptxgenjs");
const { execFileSync } = require("child_process");

const OUT = __dirname;
const GROUPS = 8;
const COL = { ink: "2B2829", ink2: "5A5758", paper: "F3F5F6", rule: "C9CED2", blue: "0B6A97", tape: "FFCA08", white: "FFFFFF", soft: "E6F0F5" };
const FONT = "Arial";
const R = { align: "right", rtlMode: true, lang: "he-IL", fontFace: FONT };

const ZONES = [
  "קווי עזר על התרשים", "סוגי תרשים חדשים", "התפריט הנסתר של התרשים", "עיצוב שמספר משהו",
  "סינון מתקדם", "Power Query: לסכם ולפצל", "תרשימים שמסבירים", "הדף כולו"
];

function newDeck(title) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9"; // 10 x 5.625
  pres.title = title;
  pres.author = "קורס Power BI";
  pres.rtlMode = true;
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.defineSlideMaster({
    title: "COVER",
    background: { color: COL.ink },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.5, w: 8.8, h: 1.2, fontSize: 40, bold: true, color: COL.white, ...R, valign: "bottom" }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 2.85, w: 8.8, h: 1.2, fontSize: 18, color: "E8E6E6", ...R, valign: "top" }, text: "" } }
    ]
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: COL.white },
    margin: [0.4, 0.4, 0.4, 0.4],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.4, y: 0.2, w: 9.2, h: 0.6, fontSize: 24, bold: true, color: COL.ink, ...R, valign: "middle" }, text: "" } },
      { text: { text: "קורס Power BI, התנסויות שיתופיות", options: { x: 3.6, y: 5.25, w: 6.0, h: 0.3, fontSize: 10, color: COL.ink2, ...R } } }
    ],
    slideNumber: { x: 0.4, y: 5.25, w: 0.6, h: 0.3, fontSize: 10, color: COL.ink2, fontFace: FONT }
  });
  return pres;
}

function cover(pres, title, sub, note) {
  const s = pres.addSlide({ masterName: "COVER" });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { placeholder: "body" });
  s.addShape(pres.shapes.OVAL, { x: 0.6, y: 0.55, w: 0.8, h: 0.8, fill: { color: COL.tape }, line: { color: COL.tape } });
  s.addText("?", { x: 0.6, y: 0.55, w: 0.8, h: 0.8, fontSize: 30, bold: true, color: COL.ink, align: "center", valign: "middle", fontFace: FONT, isTextBox: true });
  if (note) s.addNotes(note);
  return s;
}

// תווית ומתחתיה תיבה למילוי
function field(s, pres, x, y, w, label, boxH, prompt, opts = {}) {
  s.addText(label, { x, y, w, h: 0.28, fontSize: 12, bold: true, color: COL.blue, margin: 0, isTextBox: true, ...R });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y + 0.3, w, h: boxH, rectRadius: 0.06, fill: { color: opts.fill || COL.white }, line: { color: COL.rule, width: 1 } });
  s.addText(prompt || "", { x: x + 0.05, y: y + 0.3, w: w - 0.1, h: boxH, fontSize: 14, color: opts.color || COL.ink2, valign: "top", fit: "shrink", isTextBox: true, ...R });
}

function shotBox(s, pres, x, y, w, h, text) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: COL.paper }, line: { color: COL.blue, width: 1.5, dashType: "dash" } });
  s.addShape(pres.shapes.OVAL, { x: x + w / 2 - 0.35, y: y + h / 2 - 0.75, w: 0.7, h: 0.7, fill: { color: COL.tape }, line: { color: COL.tape } });
  s.addText("+", { x: x + w / 2 - 0.35, y: y + h / 2 - 0.75, w: 0.7, h: 0.7, fontSize: 28, bold: true, color: COL.ink, fontFace: FONT, align: "center", valign: "middle", isTextBox: true });
  s.addText(text, { x: x + 0.3, y: y + h / 2 + 0.05, w: w - 0.6, h: 0.7, fontSize: 14, color: COL.ink2, valign: "top", isTextBox: true, ...R, align: "center" });
}

function rolesLine(s) {
  s.addText("תפקידים:  צילום מסך: ________   תיעוד הפעולות: ________   הצגה לכיתה: ________", { x: 0.4, y: 4.9, w: 9.2, h: 0.32, fontSize: 12, color: COL.ink2, isTextBox: true, ...R });
}

// כרטיסי התפקידים בשקף ההסבר
function roleCards(s, pres, cards) {
  const w = 2.9, gap = 0.25, y = 1.05, h = 2.55;
  cards.forEach((c, i) => {
    const x = 9.6 - w - i * (w + gap); // מימין לשמאל
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: COL.paper }, line: { color: COL.rule, width: 1 } });
    s.addShape(pres.shapes.OVAL, { x: x + w - 0.75, y: y + 0.2, w: 0.55, h: 0.55, fill: { color: COL.tape }, line: { color: COL.tape } });
    s.addText(String(i + 1), { x: x + w - 0.75, y: y + 0.2, w: 0.55, h: 0.55, fontSize: 18, bold: true, color: COL.ink, align: "center", valign: "middle", fontFace: FONT, isTextBox: true });
    s.addText(c.name, { x: x + 0.15, y: y + 0.2, w: w - 1.0, h: 0.55, fontSize: 18, bold: true, color: COL.ink, valign: "middle", isTextBox: true, ...R });
    s.addText(c.tasks.map((t, k) => ({ text: t, options: { breakLine: k < c.tasks.length - 1, paraSpaceAfter: 8 } })),
      { x: x + 0.15, y: y + 0.9, w: w - 0.3, h: h - 1.0, fontSize: 14, color: COL.ink, valign: "top", isTextBox: true, ...R });
  });
}

function rulesBox(s, pres, rules) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.4, y: 3.8, w: 9.2, h: 1.3, rectRadius: 0.08, fill: { color: COL.soft }, line: { color: COL.soft } });
  s.addText(rules.map((t, k) => ({ text: t, options: { breakLine: k < rules.length - 1, paraSpaceAfter: 4 } })),
    { x: 0.6, y: 3.85, w: 8.8, h: 1.2, fontSize: 14, color: COL.ink, valign: "middle", isTextBox: true, ...R });
}

// טבלה מימין לשמאל: הסדר במערך הוא משמאל לימין, ולכן העמודה הראשונה בעברית היא האחרונה במערך
function stepsTable(s, rows, y, rowH) {
  const head = ["למה", "כפתור או פקודה", "מה עשינו", "#"];
  const hdr = head.map(t => ({ text: t, options: { bold: true, color: COL.white, fill: { color: COL.blue }, ...R, align: t === "#" ? "center" : "right" } }));
  const body = rows.map((r, i) => [
    { text: r[2] || "", options: { ...R } },
    { text: r[1] || "", options: { align: "left", fontFace: FONT, lang: "en-US" } },
    { text: r[0] || "", options: { ...R } },
    { text: String(i + 1), options: { align: "center", fontFace: FONT, color: COL.ink2 } }
  ]);
  s.addTable([hdr, ...body], { x: 0.4, y, w: 9.2, colW: [3.0, 2.2, 3.5, 0.5], rowH, fontSize: 12, color: COL.ink, valign: "middle", border: { type: "solid", color: COL.rule, pt: 1 }, fill: { color: COL.white }, margin: 0.04 });
}

/* ---------------- התנסות 1 ---------------- */
async function deck1() {
  const pres = newDeck("מגלים כפתורים ב-Power BI");
  cover(pres, "מגלים כפתורים ב-Power BI", "קיר התגליות של הכיתה: כל קבוצה מלמדת את כולם כפתור שלא למדנו בשיעורים",
    "להקרנה בתחילת השיעור. השאלה של היום: מה אפשר לגלות ב-Power BI בלי שמישהו יסביר קודם?");

  let s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("איך ממלאים את השקף של הקבוצה", { placeholder: "title" });
  roleCards(s, pres, [
    { name: "צילום מסך", tasks: ["צילום של המסך המלא, אחרי הלחיצה", "מדביקים במקום המסומן בשקף"] },
    { name: "תיעוד הפעולות", tasks: ["שם הכפתור באנגלית, כמו בתוכנה", "איפה הוא, ומה קרה אחרי הלחיצה"] },
    { name: "הצגה לכיתה", tasks: ["דקה אחת לכל קבוצה", "משפטי פתיחה בהערות הדובר של השקף"] }
  ]);
  rulesBox(s, pres, [
    "כל קבוצה עובדת רק בשקף שלה, ולא מזיזה שקפים של אחרים.",
    "עוד תגלית? כותבים אותה בשורה של הקבוצה בשקף \"קיר התגליות\".",
    "כל השקפים נשארים במצגת, ואפשר לחזור אליהם בכל שיעור."
  ]);

  for (let g = 1; g <= GROUPS; g++) {
    s = pres.addSlide({ masterName: "CONTENT" });
    s.addText(`קבוצה ${g}, אזור ${g}: ${ZONES[g - 1]}`, { placeholder: "title" });
    shotBox(s, pres, 0.4, 1.0, 4.6, 3.75, "הדביקו כאן צילום של המסך המלא, אחרי הלחיצה");
    const x = 5.25, w = 4.35;
    field(s, pres, x, 0.95, w, "הכפתור (באנגלית, כמו בתוכנה)", 0.4, "");
    field(s, pres, x, 1.7, w, "איפה הוא נמצא", 0.4, "");
    field(s, pres, x, 2.45, w, "מה קרה כשלחצנו", 0.55, "");
    field(s, pres, x, 3.35, w, "מה זה מאפשר לעשות בנתונים", 0.55, "");
    field(s, pres, x, 4.25, w, "שאלה שנשארה לנו", 0.4, "");
    rolesLine(s);
    s.addNotes("משפטי פתיחה להצגה, דקה אחת:\nגילינו את הכפתור ___. הוא נמצא ב___.\nכשלחצנו עליו, ___.\nאפשר להשתמש בו כדי ___ בנתונים של ___.\nמה שעוד לא הבנו: ___.");
  }

  s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("קיר התגליות: עוד כפתורים שמצאנו", { placeholder: "title" });
  const hdr = ["מתי נשתמש בו", "מה הוא עושה", "הכפתור", "קבוצה"].map(t => ({ text: t, options: { bold: true, color: COL.white, fill: { color: COL.blue }, ...R } }));
  const rows = [];
  for (let g = 1; g <= GROUPS; g++) rows.push([{ text: "" }, { text: "" }, { text: "", options: { align: "left" } }, { text: String(g), options: { align: "center", color: COL.ink2 } }]);
  s.addTable([hdr, ...rows], { x: 0.4, y: 0.95, w: 9.2, colW: [3.2, 3.2, 2.1, 0.7], rowH: 0.45, fontSize: 12, color: COL.ink, border: { type: "solid", color: COL.rule, pt: 1 }, fill: { color: COL.white }, valign: "middle", ...R });

  s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("מה לקחנו מהקבוצות האחרות?", { placeholder: "title" });
  const qs = ["איזה כפתור של קבוצה אחרת תנסו בפרויקט שלכם?", "איזה כפתור חדש דומה לכפתור שכבר הכרנו? במה?", "מה עדיין לא ברור לכם לגבי אחד הכפתורים?"];
  qs.forEach((q, i) => {
    const y = 1.1 + i * 1.25;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.4, y, w: 9.2, h: 1.0, rectRadius: 0.08, fill: { color: i === 0 ? COL.soft : COL.paper }, line: { color: COL.rule, width: 1 } });
    s.addShape(pres.shapes.OVAL, { x: 8.85, y: y + 0.2, w: 0.6, h: 0.6, fill: { color: COL.tape }, line: { color: COL.tape } });
    s.addText(String(i + 1), { x: 8.85, y: y + 0.2, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: COL.ink, align: "center", valign: "middle", fontFace: FONT, isTextBox: true });
    s.addText(q, { x: 0.6, y, w: 8.1, h: 1.0, fontSize: 18, color: COL.ink, valign: "middle", isTextBox: true, ...R });
  });
  s.addNotes("סיכום של כ-5 דקות אחרי ההצגות. אחר כך כל תלמיד עונה על שאלות הרפלקציה בדוח הלמידה, לשונית התנסות 1, ומעתיק את הסיכום למודל.");

  await pres.writeFile({ fileName: path.join(OUT, "התנסות 1 - מגלים כפתורים.pptx") });
}

/* ---------------- התנסות 2 ---------------- */
function pathSlide(pres, title, q, pred, rows, stuck, isExample) {
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText(title, { placeholder: "title" });
  const c = isExample ? COL.ink : COL.ink2;
  field(s, pres, 3.95, 0.85, 5.65, "שאלת החקר", 0.45, q, { color: c });
  field(s, pres, 0.4, 0.85, 3.35, "מה ציפינו למצוא", 0.45, pred, { color: c });
  const filled = rows.concat(Array(Math.max(0, 8 - rows.length)).fill(["", "", ""]));
  stepsTable(s, filled, 1.72, 0.29);
  field(s, pres, 0.4, 4.4, 9.2, "איפה נתקענו, ואיך יצאנו מזה", 0.42, stuck, { color: c });
  s.addNotes("משפטי פתיחה להצגה, דקה וחצי לשני השקפים:\nהשאלה שלנו: ___. חשבנו שנמצא ___.\nעשינו ___ צעדים. הצעד החשוב היה ___, כי ___.\nנתקענו ב___, ויצאנו מזה כך: ___.");
  return s;
}
function resultSlide(pres, title, prompts, isExample) {
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText(title, { placeholder: "title" });
  shotBox(s, pres, 0.4, 0.95, 4.9, 3.8, isExample ? "כאן מדביקים את צילום התרשים, במסך מלא" : "הדביקו כאן צילום של המסך המלא, עם התוצאה");
  const x = 5.5, w = 4.1, labels = ["טענה: מה מצאנו", "ראיה: מה רואים בצילום", "נימוק: למה הראיה תומכת בטענה", "מה הנתונים לא מאפשרים להסיק"];
  labels.forEach((l, i) => field(s, pres, x, 0.9 + i * 0.97, w, l, 0.6, prompts[i] || "", { color: isExample ? COL.ink : COL.ink2, fill: isExample ? COL.paper : COL.white }));
  rolesLine(s);
  s.addNotes("משפט פתיחה למסקנה: מצאנו ש___. רואים את זה ב___. אבל מהנתונים אי אפשר לדעת ___.");
  return s;
}

async function deck2() {
  const pres = newDeck("מסלולים לשאלת חקר");
  cover(pres, "מסלולים לשאלת חקר", "אוסף המסלולים של הכיתה לקראת המבחן המעשי: שאלה, רצף פעולות, תוצאה ומסקנה",
    "להקרנה בתחילת השיעור. השאלה של היום: איך מגיעים משאלת חקר לתשובה ב-Power BI, ואילו דרכים שונות יש לשם?");

  let s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("שני שקפים לכל קבוצה", { placeholder: "title" });
  roleCards(s, pres, [
    { name: "צילום מסך", tasks: ["התוצאה הסופית, במסך מלא", "צעד חשוב אחד בדרך"] },
    { name: "תיעוד הפעולות", tasks: ["כל צעד: מה עשינו, באיזה כפתור, ולמה", "גם צעד שלא עבד"] },
    { name: "הצגה לכיתה", tasks: ["שאלה, מסלול ומסקנה בדקה וחצי", "גם איפה נתקעתם"] }
  ]);
  rulesBox(s, pres, [
    "שקף \"המסלול\": השאלה, מה ציפיתם למצוא, ורצף הצעדים עם שמות הכפתורים באנגלית.",
    "שקף \"התוצאה\": צילום מלא, ומסקנה כטענה, ראיה ונימוק.",
    "העכבר עובר לחבר אחר בקבוצה כל 5 דקות."
  ]);

  pathSlide(pres, "דוגמה: כך נראה מסלול",
    "האם המשקל הממוצע של DM שונה בין זכרים לנקבות?",
    "נראה לנו שהזכרים כבדים יותר.",
    [
      ["טוענים את קובץ הלכידות", "Get data, Text/CSV", "כדי להביא את הנתונים"],
      ["פותחים את העורך", "Transform data", "לבדוק את הנתונים לפני הדוח"],
      ["בודקים ריקים בעמודה wgt", "Column quality", "לדעת כמה פרטים לא נשקלו"],
      ["בודקים אילו ערכים יש ב-sex", "Column distribution", "לדעת אילו קבוצות נשווה"],
      ["טוענים לדוח", "Close & Apply", "השינויים עוברים לדוח"],
      ["sex בציר, wgt בערכים", "Clustered column chart", "להשוות שתי קבוצות"],
      ["משנים את הסיכום לממוצע", "Average", "סכום תלוי במספר הפרטים"],
      ["בוחרים רק DM", "Slicer", "משווים בתוך אותו מין"]
    ],
    "בהתחלה הופיע Sum of wgt, והעמודות הראו סכום. החלפנו ל-Average.", true);
  resultSlide(pres, "דוגמה: כך נראה שקף התוצאה", [
    "משפט אחד שעונה על השאלה.",
    "אילו עמודות רואים, ומה הערך של כל אחת.",
    "למשל: השווינו ממוצע ולא סכום, ולכן ___.",
    "למשל: הנתונים לא מסבירים למה יש הבדל."
  ], true);

  for (let g = 1; g <= GROUPS; g++) {
    pathSlide(pres, `קבוצה ${g}: המסלול`, "", "", [], "", false);
    resultSlide(pres, `קבוצה ${g}: התוצאה`, [], false);
  }

  s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("ארגז הכלים שלנו לבחינה", { placeholder: "title" });
  s.addText("ממלאים יחד בסוף השיעור: פעולות שהופיעו אצל כמה קבוצות", { x: 0.4, y: 0.8, w: 9.2, h: 0.35, fontSize: 14, color: COL.ink2, isTextBox: true, ...R });
  const hdr = ["מה קורה אם מדלגים עליה", "למה היא נחוצה", "באיזה שלב", "הפעולה"].map(t => ({ text: t, options: { bold: true, color: COL.white, fill: { color: COL.blue }, ...R } }));
  const rows = [];
  for (let i = 0; i < 6; i++) rows.push([{ text: "" }, { text: "" }, { text: "" }, { text: "", options: { align: "left" } }]);
  s.addTable([hdr, ...rows], { x: 0.4, y: 1.25, w: 9.2, colW: [2.8, 2.8, 1.6, 2.0], rowH: 0.52, fontSize: 12, color: COL.ink, border: { type: "solid", color: COL.rule, pt: 1 }, fill: { color: COL.white }, valign: "middle", ...R });
  s.addNotes("השאלות על כל פעולה: מה היא עושה? למה ביצענו אותה כאן? מה היה קורה בלעדיה? אחר כך כל תלמיד עונה על שאלות הרפלקציה בדוח הלמידה, לשונית התנסות 2, ומעתיק את הסיכום למודל.");

  await pres.writeFile({ fileName: path.join(OUT, "התנסות 2 - מסלולים לשאלת חקר.pptx") });
}

// בלי רשומות תיקייה בתוך ה-ZIP: קבצים כאלה נכשלים לפעמים בפתיחה דרך Google Drive
function stripDirs(file) { try { execFileSync("zip", ["-dq", file, "*/"]); } catch (e) { /* אין רשומות תיקייה */ } }

(async () => {
  await deck1(); await deck2();
  stripDirs(path.join(OUT, "התנסות 1 - מגלים כפתורים.pptx"));
  stripDirs(path.join(OUT, "התנסות 2 - מסלולים לשאלת חקר.pptx"));
  console.log("done");
})();
