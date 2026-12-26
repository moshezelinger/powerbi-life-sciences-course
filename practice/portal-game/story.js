// The story: scenes, people, triggers. Lines stay short (up to 42 characters) and answer each other.
var CARD_PLOTS = [4,9,13,16,21,23,2];
function cardTile(n){ var g=gateOf(n); return {x:g.x, y:g.y+1}; }
function cardsGot(){ return CARD_PLOTS.filter(function(n){ return G.cards[n]; }).length; }
var WX48 = 0;

var STORY = {
  restore: function(){
    WX48 = washX(48);
    ['tamar','sahar','dor','gid','neta','rosa','eli'].forEach(hide);
    var f=G.f;
    if (f.started && !f.ch1done) place('sahar',59,32,'d');
    if (f.ch1done && !f.ch2done) place('gid',washX(47),47,'r');
    if (f.ch2done) place('gid',67,52,'l');
    if (f.ch2done && !f.ch3done) place('dor',7,31,'d');
    if (f.ch2done && !f.readerGot) place('neta',7,22,'l');
    if (f.ch4done && !f.ch5done) place('tamar',27,6,'d');
    if (f.ch4start && !f.gate20) { partyLeave('kaf'); place('kaf',58,24,'d'); }
    place('rosa',28,30,'d'); place('eli',16,26,'r');
    if (f.finaleDone){ place('tamar',59,50,'r'); place('sahar',61,50,'l'); place('dor',60,49,'d'); place('neta',62,51,'l'); place('gid',59,51,'r'); G.party=['kaf']; night=.35; }
    if (f.ch5done && !f.finaleDone) night=.55;
    G.party.forEach(function(id){ actor(id).on=true; });
  },
  items: function(){ var a=[]; if (G.f.ch1start && !G.f.ch1done) CARD_PLOTS.forEach(function(n){ if (!G.cards[n]){ var t=cardTile(n); a.push(t); } }); return a; },

  prologue: async function(){
    G.f.started=0; night=.75; busy++;
    player.x=60*16; player.y=51*16; player.tx=60; player.ty=51; player.dir='u';
    place('tamar',59,50,'r'); place('sahar',61,50,'l'); place('dor',60,49,'d');
    cam.x=player.x; cam.y=player.y; G.fade=1;
    for (var i=0;i<20;i++){ G.fade-=.05; await sleep(40); } G.fade=null; busy--;
    await scene([
      ['nar','עמק במדבר צ\'יוואווה, אריזונה. 17 בינואר 2027.'],
      ['tamar','הסבב הרשמי של ינואר כבר נגמר.'],
      ['tamar','הלילה רק אימון. נוי, זה בשבילך.'],
      ['noy','סוף סוף! ואם נתפוס משהו?',{emo:'!'}],
      ['sahar','24 חלקות, 49 עמדות בכל אחת.'],
      ['sahar','מה שנתפוס נרשום עם מספר סבב שלילי.'],
      ['sahar','מה שלא בסבב הרשמי, לא נספר.'],
      ['noy','ולמה הסבב היה דווקא לפני שבוע?',{emo:'?'}],
      ['sahar','היה מולד. חושך מוחלט.'],
      ['tamar','שאלה טובה. תחזיקי אותה.'],
      ['dor','רגע. תראו מי הגיע.',{look:[65,51]}],
      function(){ place('kaf',66,51,'l'); return walk('kaf',[[62,51],[61,51]],60); },
      ['kaf','הופ! הופ!',{emo:'!'}],
      ['noy','הוא לא בורח! יש לו שם?'],
      ['dor','אולי יש לו תג. הקורא כבר ארוז.'],
      ['noy','אז בינתיים: קפיץ. כי הוא קופץ.'],
      ['sahar','מקורי מאוד.'],
      ['tamar','מחר מגיע מבקר מהקרן.'],
      ['tamar','הוא רוצה לדעת אם שווה להמשיך.'],
      ['noy','ברור שכן! יש לנו המון נתונים!'],
      ['tamar','המון שורות. ומה בדיוק ספרנו?'],
      function(){ G.flash=1; sfx('thunder'); rain=.4; return sleep(500); },
      ['sahar','רעם? בינואר?',{look:[30,10],emo:'!'}],
      ['dor','נדיר, אבל קורה. גם בינואר שעבר.'],
      ['tamar','אם היא תתחזק, הוואדי עלול להציף.'],
      ['tamar','אני עולה לכסות את המכשירים בהר.'],
      ['dor','ואני לוקח את קורא התגים לבקתה.'],
      ['sahar','ואני סוגר את המחסן ברשת.'],
      ['tamar','נוי, את שומרת על המחנה. נפגשים בבוקר.'],
      function(){ return Promise.all([walk('tamar',[[59,47],[53,47]],80), walk('dor',[[60,48],[56,48]],80), walk('sahar',[[62,49],[62,44]],80)]); },
      function(){ hide('tamar'); hide('dor'); hide('sahar'); rain=1; night=.85; G.flash=1; sfx('thunder'); return sleep(900); },
      ['nar','בלילה הסופה התחזקה, והגשם לא הפסיק.'],
      ['nar','הוואדי עלה על גדותיו, והצוות התפזר.'],
      async function(){ G.fade=0; for (var i=0;i<20;i++){ G.fade+=.05; await sleep(40);} rain=0; drops=[]; night=0; place('kaf',61,51,'l'); player.dir='r'; for (i=0;i<20;i++){ G.fade-=.05; await sleep(40);} G.fade=null; },
      ['kaf','הופ! את שומעת אותי?',{emo:'?'}],
      ['noy','...אתה מדבר?',{emo:'!',emoOn:'noy'}],
      ['kaf','תמיד דיברתי. אף אחד לא הקשיב.'],
      function(){ place('gid',62,44,'d'); return walk('gid',[[62,48],[61,48],[61,49]],70); },
      ['gid','את מהצוות? איפה כל השאר?'],
      ['noy','נתקעו בסופה. ומי אתה?'],
      ['gid','גדעון, מהקרן. הנה הגרף שלכם.'],
      ['gid','2016: 1,485 לכידות. 2025: רק 390.'],
      ['gid','ו-2020? 95. המכרסמים נעלמים.'],
      ['noy','זה נראה רע, אבל...'],
      ['gid','תני לי מספר אחד שאפשר לסמוך עליו.'],
      ['gid','בקובץ שלכם 15,120 מכרסמים. נכון?'],
      ['noy','אה... כן? נראה לי.'],
      ['gid','פעם מימנתי מחקר בגלל גרף יפה.'],
      ['gid','הגרף היה יפה. הנתונים לא. לא שוב.'],
      ['gid','יש לכם חמישה ימים, עד הירח המלא.'],
      ['gid','אז אני מחליט אם לסגור.'],
      function(){ return walk('gid',[[61,48],[54,48]],80).then(function(){ hide('gid'); }); },
      ['tamar','נוי? שומעת? הקשר קופץ...',{off:true}],
      ['tamar','השביל לתחנה נסחף. אני בסדר.',{off:true}],
      ['tamar','תמצאי את סהר. הוא במחסן שליד החלקות.',{off:true}],
      ['tamar','ונוי, לפני שעונים לו, תשאלי...',{off:true}],
      ['noy','מה בדיוק ספרנו. כן.'],
      ['kaf','הופ! צפונה, בדרך העפר.',{look:[59,32]}]
    ]);
    G.f.started=1; partyJoin('kaf'); place('sahar',59,32,'d'); trail=[[61,51],[61,51]];
    objective('מצאי את סהר במחסן שמתחת לרשת החלקות, צפונה בדרך העפר.',1);
  },

  step: function(x,y){
    var f=G.f;
    // wet cards
    if (f.ch1start && !f.ch1done) CARD_PLOTS.forEach(function(n){ var t=cardTile(n); if (!G.cards[n] && t.x===x && t.y===y){ G.cards[n]=1; sfx('ok'); var c=cardsGot(); toast('כרטיס רטוב '+c+' מתוך 7 · ליד שער חלקה '+n);
      if (c===7) objective('יש לך את כל שבעת הכרטיסים. חזרי לסהר במחסן.'); else save(); } });
    // the wash
    if (Math.abs(x-(WX48+2))<=1 && y>=45 && y<=51 && x>WX48){
      if (!f.ch1done && !f.washNote){ f.washNote=1; scene([['kaf','הופ! המים עמוקים מדי. קודם סהר.']]); }
      if (f.ch1done && !f.ch2done) STORY.ch2();
    }
    // back on the grid for chapter 4
    if (f.ch3done && !f.ch4start && x>=50 && x<=82 && y>=8 && y<=28) STORY.ch4();
    // the fallen pine
    if (f.ch4done && !f.skyOpen && x>=9 && x<=11 && y>=18 && y<=20) STORY.pine();
    if (!f.ch4done && !f.pineNote && x>=9 && x<=11 && y>=18 && y<=19){ f.pineNote=1; scene([['nar','אורן גדול נפל על השביל להר. אין מעבר.'],['noy','תמר שם למעלה. חייבת להיות דרך.']]); }
  },

  talk: async function(id){
    var f=G.f;
    if (id==='sahar' && !f.ch1done) return STORY.ch1(id);
    if (id==='gid' && f.ch1done && !f.ch2done) return STORY.ch2();
    if (id==='dor' && !f.ch3done) return STORY.ch3dor();
    if (id==='neta' && !f.readerGot) return STORY.ch3neta();
    if (id==='tamar' && f.ch4done && !f.ch5done) return STORY.ch5();
    if (id==='gid' && f.ch5done && !f.finaleDone) return STORY.finale();
    if (id==='kaf' && f.ch4start && !f.gate20) return scene([['kaf','הופ... השער נטרק, ואני גדול מדי לחורים.'],['kaf','תפתחי מהשער שלמטה?']]);
    var L = STORY.lines(id); if (L) return scene(L);
  },
  lines: function(id){
    var f=G.f, ch=G.ch;
    if (id==='rosa') return !f.ch2done ? [['rosa','הסופה? ראיתי גרועות ממנה.'],['rosa','אבל לא בוואדי. מי שנכנס לוואדי, נתקע.']]
      : (!f.ch5done ? [['rosa','אחרי סופות הקיץ יש יותר עכברים במחסן.'],['noy','עכברי כיס, מן הסתם. הם שולטים בקיץ.'],['rosa','לא ביקשתי שיעור. אבל תודה.']]
      : [['rosa','שמעתי שהמחקר ממשיך. טוב.'],['rosa','מישהו צריך לזכור מה היה פה.']]);
    if (id==='eli' && f.ch1done && f.eliLab!==1 && LAB.some(function(p){ return !G.lab[p.id]; })){ f.eliLab=1; return [['eli','סהר סיפר לי על המחברת שלו.'],['eli','עשב ודרורים עולים יחד. מי גרם למי?'],['noy','אולי שניהם פשוט אוהבים גשם.'],['eli','אולי. קודם נחשי, ואז תבדקי.'],['eli','זה הסדר. מי שבודק קודם, "תמיד ידע".']]; }
    if (id==='eli') return !f.ch3done ? [['eli','שקט. אני סופר.',{look:[15,25]}],['noy','את הטרוגון? קראתי שהוא גר כאן.'],['eli','בקיץ. עכשיו ינואר, ורובם במקסיקו.'],['eli','אם אספור רק בינואר, מה ארשום?'],['noy','אפס טרוגונים.'],['eli','וזה יהיה נכון. אבל רק לינואר.']]
      : [['eli','חזרת? ראיתי את החולדה שלך על הסלעים.'],['neta','אני לא "של" אף אחד.'],['eli','...היא דיברה?']];
    if (id==='gid' && f.ch2done && !f.ch5done) return [['gid','אני עדיין סופר ימים.'],['gid','והירח מתמלא. תביאו ראיות.']];
    if (id==='gid' && f.finaleDone) return [['gid','לא ידעתי שחושך יכול לעזור למחקר.'],['sahar','הוא לא עוזר. הוא תמיד אותו דבר.'],['sahar','ואת זה אפשר להשוות.']];
    if (id==='kaf'){ if (ch<=1) return [['kaf','הופ! הכרטיסים ליד השערים, בין החלקות.']]; if (ch===2) return [['kaf','הופ! המבקר בוואדי. מערבה בדרך.']]; if (ch===3) return [['kaf','הופ. דור חושב שאני... לא חשוב. לקניון!']]; if (ch===5) return [['kaf','הופ! תמר למעלה, ליד המגדל.']]; return [['kaf','הופ! עוד מלכודת? אני דווקא נהנה מהן.']]; }
    if (id==='sahar'){ if (ch===2) return [['sahar','הוא בוואדי, מערבה מהמחנה.'],['sahar','ואל תיכנסי למים. אחד תקוע מספיק.']]; if (ch===3) return [['sahar','הקניון ממערב לכפר. עברי את הגשר.']]; if (ch===6) return [['sahar','גדעון ליד הג\'יפ שלו במחנה.'],['sahar','ותבדקי שיש לנו מספיק בלוח הסוגיות.']]; return [['sahar','24 חלקות. 49 יתדות. ספרתי פעמיים.']]; }
    if (id==='neta') return [['neta','אני זוכרת את העמק כשהיה בו יותר דשא.'],['neta','הסבתות שלי שמרו זרעים מאז, במאורה.'],['neta','גם אז מישהו אמר "ברור".']];
    if (id==='dor') return [['dor','BF0CDC עדיין פה. אני בודק כל שעה.'],['kaf','הופ. כבר אמרתי, אני חי.']];
    if (id==='tamar') return [['tamar','מה בדיוק ספרנו? זו כל השאלה.']];
    return null;
  },
  door: function(x,y){
    if (x===58&&y===44) return scene([['nar','התחנה. המחשבים כבו בסופה.'],['nar','על הקיר גרף לכידות. מישהו כתב בעיפרון: "לכידות או חיות?"']]);
    if (x===58&&y===31) return scene([['nar','המחסן של סהר: מלכודות, יומנים ושקי זרעים.']]);
    if (x===27&&y===28) return scene([['nar','החנות של הכפר. סגור עד שיתייבש הכביש.']]);
    if (x===33&&y===28) return scene([['nar','הבית עם המאכילים. הדלת סגורה.']]);
    if (x===6&&y===30) return scene([['nar','בקתת התגים. על השולחן יומן קריאות פתוח.']]);
  },
  gate: function(x,y){
    for (var n=1;n<=24;n++){ var g=gateOf(n); if (g.x===x&&g.y===y){
      if (n===20 && G.f.ch4start && !G.f.ch4done) return STORY.gate20();
      var tr=DATA.plots[n-1];
      if (tr==='removal') return scene([['nar','חלקה '+n+': בלי שערי כניסה למכרסמים.'],['nar','את מי שנכנס ונלכד מוציאים מהחלקה.']]);
      var txt=tr==='control'? 'ביקורת (control). שערים גדולים, וכל המכרסמים יכולים להיכנס.' : 'ניסוי: גדר נגד מכרסמים גדולים (exclosure). שערים קטנים: עכברי כיס כן, חולדות קנגורו לא.';
      return scene([['nar','חלקה '+n+'. '+txt]]); } }
  },

  ch1: async function(){
    var f=G.f;
    if (!f.ch1start){
      await scene([
        ['sahar','נוי! תיזהרי, הרצפה רטובה.'],
        ['noy','מה קרה לרגל שלך?'],
        ['sahar','החלקתי על הדפים. אירוני.'],
        ['sahar','דפי השטח נרטבו. הקובץ במחשב,'],
        ['sahar','אבל הדף הוא המקור. בלי מקור אין הוכחה.'],
        ['noy','גדעון אמר שיש 15,120 מכרסמים.'],
        ['sahar','15,120 שורות. זה לא אותו דבר.'],
        ['noy','שורה, מכרסם. מה ההבדל?'],
        ['sahar','שבעה כרטיסים עפו ליד השערים.',{look:[61,18]}],
        ['sahar','תביאי אותם. אני לא יכול ללכת.'],
        ['kaf','הופ! אני מריח נייר רטוב!']
      ]);
      f.ch1start=1; objective('אספי 7 כרטיסים רטובים בשבילים שליד שערי החלקות.',1); return;
    }
    if (cardsGot()<7) return scene([['sahar','עוד '+(7-cardsGot())+' כרטיסים. הם נוצצים ליד השערים.']]);
    await scene([['sahar','יופי. עכשיו כל כרטיס לסל שלו.']]);
    await puzzleWet();
    var L=[
      ['sahar','14,492 לכידות. לא 15,120 מכרסמים.'],
      ['noy','ואני אמרתי לו "נראה לי".'],
      ['sahar','כולם אומרים "נכון" למספר הראשון.']
    ];
    if (f.naDeleted) L.push(['noy','רגע. מי צעקה "NA זה אני"?'],['kaf','הופ. מישהי שזוכרת הכול.']);
    L.push(['sahar','ועוד משהו. זו המחברת שלי.'],['sahar','כל עמוד בה הוא שאלה שמישהו שאל.'],['sahar','קודם משערים. רק אחר כך מסתכלים.'],['noy','אפשר לפתור אותן בדרך?'],['sahar','כן. בשתיים מהן ניתקע אם לא נפתור.'],['sahar','השאר ילוו אותך כשתרצי לחקור עוד.'],
      function(){ toast('ביומן נפתחה לשונית חדשה: חידות'); sfx('ok'); return sleep(600); },
      ['sahar','תני לי יד. אני בא איתך.'],['sahar','והיומן שלי בא איתי.'],['sahar','כתוב בו כמה חיפשנו בכל לילה.'],
      ['gid','הלו? מישהו? הרכב שלי במים!',{off:true}],
      ['sahar','הוואדי. הוא נכנס לוואדי עם הרכב.'],
      ['kaf','הופ! מערבה, מעבר למחנה!']);
    await scene(L);
    f.ch1done=1; partyJoin('sahar'); place('gid',washX(47),47,'r');
    objective('גדעון תקוע עם הרכב בוואדי, מערבה מהמחנה. לכי לגדה.',2);
  },

  ch2: async function(){
    var f=G.f; if (f.ch2busy) return; f.ch2busy=1;
    await scene([
      ['gid','אל תתקרבו! המים עלו בשנייה!',{look:[WX48,47]}],
      ['noy','למה נכנסת לוואדי?'],
      ['gid','לפני רגע הוא היה יבש. ראיתי בעיניים.'],
      ['sahar','רגע אחד הוא לא כל הסיפור.'],
      ['gid','בדיוק כמו הגרף שלכם. 2020: 95!'],
      ['sahar','הכבל מוכן. מחכים שהמים ירדו.'],
      ['sahar','בינתיים נבדוק כמה חיפשנו ב-2020.']
    ]);
    await puzzleRate();
    await scene([
      ['gid','אז 95 הלכידות לא מוכיחות קריסה.'],
      ['noy','נכון. גם 47.5 לסבב מחייב בדיקת עונה.'],
      ['noy','וב-2025 נמדדה ירידה חדה בלכידות.'],
      ['gid','את מודה שצדקתי?'],
      ['noy','בחצי. ככה זה כשסופרים נכון.'],
      ['gid','...הוגן.',{emo:'.'}],
      ['sahar','המים יורדים. תפוס את הכבל!'],
      async function(){ for (var i=0;i<3;i++){ G.flash=.4; await sleep(250); } buildWorld(false); f.ch2done=1; },
      function(){ return walk('gid',[[WX48+2,47],[WX48+2,48]],70); },
      ['gid','תודה. זה לא משנה את ההחלטה.'],
      ['gid','עוד ארבעה ימים. אני במחנה.'],
      ['noy','הוא אמר "הוגן". זו התחלה.'],
      function(){ return walk('gid',[[WX48+6,48]],90).then(function(){ place('gid',67,52,'l'); }); },
      ['kaf','הופ! המים ירדו. אפשר לעבור!'],
      ['sahar','נצא עם אור ראשון. דור בבקתת התגים,'],
      ['sahar','בקניון, ממערב לכפר ומעבר לגשר.',{look:[10,32]}]
    ]);
    f.ch2busy=0; place('dor',7,31,'d'); place('neta',7,22,'l');
    objective('מצאי את דור בבקתת התגים שבקניון, ממערב לכפר.',3);
  },

  ch3dor: async function(){
    var f=G.f;
    if (!f.ch3met){
      await scene([
        ['dor','נוי? איך עברתם את הוואדי?'],
        ['noy','בזהירות. מה קרה?'],
        ['dor','הקורא נעלם. השארתי אותו על אדן החלון.'],
        ['dor','בבוקר נשארו רק עקבות קטנים ומקלות.'],
        ['sahar','חולדת עצים. הן אוספות כל דבר מבריק.'],
        ['dor','וגם ככה, מה הטעם. ב-2025 לא נלכדה'],
        ['dor','אף חולדת קנגורו של אורד.'],
        ['dor','ועכשיו השיטפון. בטח הטביע את כולם.'],
        ['dor','אני כותב לקרן שהכול נגמר.'],
        ['noy','ברור ש...'],
        ['noy','רגע. אני לא יודעת.',{emo:'.',emoOn:'noy'}],
        ['dor','ו-BF0CDC, הוותיק, לא נלכד מאז 2025.'],
        ['kaf','הופ...',{emo:'.'}],
        ['sahar','המקלות מובילים צפונה, אל הסלעים.',{look:[7,22]}]
      ]);
      f.ch3met=1; objective('עקבי אחרי המקלות אל המאורה שבין הסלעים, צפונה מהבקתה.',3); return;
    }
    if (!f.readerGot) return scene([['dor','המקלות מובילים לסלעים בצפון.']]);
    if (!f.tagRevealDone){
      await scene([
        ['dor','הקורא! איך השגת אותו?'],
        ['neta','היא ביקשה יפה.'],
        ['dor','...החולדה מדברת?',{emo:'!'}],
        ['sahar','היום כולם מדברים. תתרגל.'],
        ['dor','המסך תקוע על שלושה לילות מ-2024.'],
        ['dor','15 קריאות. זה מה שאכתוב לגדעון?'],
        ['noy','תלוי. 15 קריאות הן 15 חיות?',{emo:'?'}]
      ]);
      await puzzleTags();
      await scene([
        ['noy','קפיץ, בוא רגע. אף פעם לא סרקנו אותך.'],
        function(){ place('kaf',8,32,'u'); partyLeave('kaf'); sfx('beep'); return sleep(500); },
        ['dor','BF0CDC.',{emo:'!'}],
        ['dor','הוותיק. הוא היה איתך כל הזמן!',{mood:'h'}],
        ['kaf','הופ. פשוט לא נכנסתי למלכודות.'],
        ['dor','אז "לא נלכד" זה לא "איננו".'],
        ['dor','אבל זה גם לא אומר שכולם בסדר.']
      ]);
      partyJoin('kaf');
      f.tagRevealDone=1; save();
    }
    if (!G.lab.storm){
      await scene([
        ['dor','ומה עם המכתב? השיטפון היה אמיתי.'],
        ['noy','לפני ששולחים, נבדוק סופות קודמות.'],
        ['dor','יש רישום שלהן במחברת. לפני ואחרי.']
      ]);
      await labOpen('storm');
    }
    await scene([
      ['noy','אין דפוס קבוע. אבל ב-1999 היה אסון.'],
      ['kaf','לחולדות קנגורו. כמוני.',{emo:'.'}],
      ['dor','אז בסבב הבא נספור כמה, וגם מי.'],
      ['dor','את המכתב אני קורע. ואני בא איתכם.'],
      ['sahar','מחר חוזרים לרשת. נגיע לקראת ערב.']
    ]);
    f.ch3done=1; partyJoin('dor');
    objective('חזרי לרשת החלקות, צפונה מהמחנה. הערב יורד.',4);
  },
  ch3neta: async function(){
    var f=G.f;
    if (!f.ch3met) return scene([['neta','שקט. אני ישנה. בואי מחר.']]);
    var L = f.naDeleted ? [
        ['neta','את זו שזרקה אותי לשורות הריקות.'],
        ['noy','חשבתי ש-NA זה "אין נתון". טעיתי.'],
        ['neta','כולם טועים. מעטים אומרים את זה.'],
        ['neta','...בסדר. קחי את הקופסה המצפצפת.']
      ] : [
        ['neta','את זו שהשאירה אותי בטבלה.'],
        ['neta','NA. כולם חושבים שזה "אין נתון".'],
        ['noy','אבל זו את. חולדת העצים לבנת הגרון.'],
        ['neta','קחי את הקופסה המצפצפת. היא שלכם.']
      ];
    L.push(['neta','המאורה הזו עתיקה. שכבה על שכבה.'],['neta','עלים, זרעים, עצמות. הכול נשמר.'],['noy','זה כמו קובץ. רק בלי טבלה.'],['neta','ואני באה איתכם. לראות מה עוד שוכחים.']);
    await scene(L);
    f.readerGot=1; partyJoin('neta');
    objective('החזירי לדור את קורא התגים, בבקתה.',3);
  },

  ch4: async function(){
    var f=G.f; if (f.ch4busy) return; f.ch4busy=1; night=.45;
    await scene([
      ['eli','תמר ביקשה שנעזור. פתחנו ארבע מלכודות.',{off:true}],
      ['kaf','הופ! מלכודות עם זרעים! אני רץ!',{emo:'!'}],
      function(){ partyLeave('kaf'); var a=actor('kaf'); a.x=player.x; a.y=player.y; return walk('kaf',[[player.tx,27],[58,27]],120).then(function(){ hide('kaf'); }); },
      ['noy','קפיץ! חכה!'],
      ['rosa','כולן נסגרו. רשמנו מין, חלקה ומשקל,',{off:true}],
      ['rosa','ושחררנו כל חיה במקום.',{off:true}],
      ['dor','ומה עם התגים?'],
      ['rosa','הקורא אצלך, דור.',{off:true}],
      ['kaf','הופ... אני לא מצליח לצאת!',{off:true,mood:'!'}],
      ['noy','הוא תקוע באחת החלקות. אבל באיזו?']
    ]);
    await puzzleMerge();
    place('kaf',58,24,'d'); f.ch4start=1; f.ch4busy=0;
    await scene([['noy','חלקה 20. משם הוא לא יכול לצאת לבד.',{look:[58,25]}]]);
    objective('לכי לשער של חלקה 20, בשורה התחתונה של הרשת.',4);
  },
  gate20: async function(){
    var f=G.f;
    if (!f.gate20){
      await scene([
        ['kaf','הופ... שחררו אותי, והשער נטרק.'],
        ['kaf','והחורים קטנים. אני גדול מדי.'],
        ['dor','קפיץ, תתקרב לגדר.'],
        function(){ sfx('beep'); return sleep(350); },
        ['dor','BF0CDC. זה הוא, והוא בסדר.']
      ]);
      var c = await choose('noy','מה עושים?',['לשבור את הגדר','לבקש מסהר את מפתח השערים']);
      if (c===0){ sfx('bad'); return scene([['tamar','נוי, לא! הגדר היא הניסוי.',{off:true}],['tamar','בלעדיה אין עם מה להשוות.',{off:true}],['sahar','לא צריך לשבור. יש לי מפתח.']]); }
      if (!G.lab.fence){
        await scene([
          ['sahar','המפתח אצלי. תמר, אפשר לפתוח?'],
          ['tamar','רגע. על מה השער הזה שומר?',{off:true}],
          ['tamar','מי שלא יודע, משאיר אותו פתוח בטעות.',{off:true}],
          ['tamar','ואז אין לנו יותר למה להשוות.',{off:true}],
          ['noy','תני לנו רגע. קפיץ, אתה מחזיק מעמד?'],
          ['kaf','יש פה זרעים. קחו את הזמן.']
        ]);
        await labOpen('fence');
      }
      await scene([
        ['noy','השער שומר על ההבדל בין החלקות.'],
        ['tamar','בדיוק. פתחו, הוציאו, סגרו. ותרשמו.',{off:true}],
        ['sahar','שעה, חלקה, מי נכנס. שלא יפתיע אף אחד.']
      ]);
      f.gate20=1; sfx('ok');
      await scene([
        function(){ return walk('kaf',[[58,25],[58,26],[58,27]],70); },
        ['kaf','רגע. למה בכלל גידרתם אותנו בחוץ?'],
        ['dor','כדי לראות מה קורה בלעדיכם.'],
        ['kaf','ומה קורה בלעדיי?',{emo:'?'}]
      ]);
    }
    await puzzleKeystone();
    await scene([
      ['kaf','בלעדיי יש ממנו פי עשרה?',{emo:'!'}],
      ['neta','אתה מחזיק את העמק, קפיץ.'],
      ['kaf','אז הגדר היא בעצם... מחמאה?'],
      ['sahar','בערך. מחמאה עם מסמרים.'],
      ['tamar','מצאתי כאן משהו שגדעון חייב לראות.',{off:true}],
      ['tamar','אבל השביל קרס. אני לא יכולה לרדת.',{off:true}],
      ['kaf','הופ! אני מכיר שביל להר.'],
      ['kaf','שביל קטן. מתחת לאורן שנפל.',{look:[10,18]}]
    ]);
    hide('kaf'); partyJoin('kaf'); f.ch4done=1; night=0; place('tamar',27,6,'d'); hud();
    objective('עלי לאי בשמיים. קפיץ יראה מעבר ליד האורן שנפל, צפונה מהקניון.',5);
  },
  pine: async function(){
    var f=G.f; if (f.pineBusy) return; f.pineBusy=1;
    await scene([
      ['kaf','הופ! כאן, מתחת לגזע!'],
      ['noy','אנחנו לא נכנסים לשם, קפיץ.'],
      ['kaf','אני נכנס. ואני מראה לכם מאיפה לעקוף.'],
      function(){ G.flash=.3; f.skyOpen=1; return sleep(300); },
      ['sahar','הוא מצא שביל צד. שביל של חיות.']
    ]);
    f.pineBusy=0; save();
  },

  ch5: async function(){
    var f=G.f;
    await scene([
      ['tamar','הגעתם! איך עליתם?'],
      ['kaf','הופ! שבילים קטנים.'],
      ['tamar','גדעון בטוח שהשפל הזה הוא הראשון.'],
      ['tamar','יש לי כאן כרטיסים מתחילת המחקר.'],
      ['tamar','אם היו שפלים קודם, הוא חייב לדעת.'],
      ['tamar','אבל הסופה ערבבה את הכרטיסים.'],
      ['neta','אצלי במאורה הסדר נשמר לבד.'],
      ['noy','אז נסדר לפי שנים, ונבדוק בגרף.']
    ]);
    await puzzleLayers();
    await scene([
      ['tamar','הנתונים אומרים מתי. לא תמיד למה.'],
      ['noy','אז השפל הזה לא הראשון.'],
      ['tamar','לא. אבל הוא הנמוך ביותר בסדרה.'],
      ['noy','אני אגיד לו את שני הדברים.'],
      ['tamar','ככה מדברים עם נתונים.',{mood:'h'}],
      ['neta','הירח כמעט מלא. הוא מחכה לכם למטה.'],
      ['tamar','בואו נרד. גדעון מחכה.']
    ]);
    f.ch5done=1; night=.55; hide('tamar'); partyJoin('tamar');
    var need = Math.max(0, 4 - Object.keys(G.unlocked).length);
    objective(need? 'חזרי לגדעון במחנה. קודם פתחי בלוח הסוגיות עוד '+need+' פריטים: הם הראיות.' : 'חזרי לגדעון, ליד הג\'יפ במחנה.',6);
  },

  finale: async function(){
    var f=G.f, own=Object.keys(G.unlocked).length;
    if (own<4) return scene([['gid','נו? מספר אחד. נגמרו או לא?'],['tamar','רגע. קודם נכיר את הסיפור של העמק.'],['tamar','בלוח הסוגיות, ליד התחנה.'],['tamar','לפחות ארבעה פריטים. יש לנו '+own+'.']]);
    if (!f.moonDone){
      night=.9;
      await scene([
        ['gid','הלילה הירח מלא. והגיע הזמן להחליט.',{emo:'!'}],
        ['gid','יש אור כמו ביום. נספור עכשיו!'],
        ['gid','נתפוס הרבה? ממשיכים. מעט? סוגרים.'],
        ['noy','רגע. סהר, מתי יוצאים לסבבים?'],
        ['sahar','במולד. תמיד קרוב למולד.'],
        ['noy','זו השאלה שתמר אמרה לי להחזיק!',{emo:'!',emoOn:'noy'}]
      ]);
      await puzzleMoon();
      f.moonDone=1; save();
    }
    night=.9;
    await scene([
      ['gid','אז הלילה לא סופרים.'],
      ['gid','על סמך מה אתם רוצים שאחליט?'],
      ['tamar','נוי, הלוח שלך.'],
      ['noy','ארבע טענות. לכל אחת, הראיה שלה.']
    ]);
    await puzzleBoard();
    var evidence = [];
    if (G.lab.fence) evidence.push(['sahar','כבר בדקנו למה משווים לכידות לחלקה.']);
    if (G.lab.storm) evidence.push(
      ['dor','ובדקנו מה קרה אחרי סופות קודמות.'],
      ['noy','אין ירידה עקבית. נחכה לסבב הבא.']
    );
    if (evidence.length) await scene(evidence);
    var c;
    while (true){
      c = await choose('gid','שורה תחתונה. המדבר מתרוקן?',['ברור שלא! הכול בסדר!','ברור שכן. 390 לכידות.','ב-2020 דגמו רק בחורף; ב-2025 נמדדה ירידה חדה בלכידות']);
      if (c===2) break;
      if (c===0) await scene([['tamar','מה בדיוק ספרנו?',{emo:'?'}],['noy','...35.5 לסבב ב-2025. זה לא "הכול בסדר".']]);
      else await scene([['sahar','כמה חיפשנו?',{emo:'?'}],['noy','נכון. 390 לבד לא אומר כלום.']]);
    }
    await scene([
      ['noy','2025 היא השנה הנמוכה ביותר בסדרה.'],
      ['noy','היו שפלים קודם, ואחרי חלקם באה עלייה.'],
      ['noy','מה יקרה עכשיו? אנחנו לא יודעים.'],
      ['gid','זו התשובה הראשונה שאני מאמין לה.',{emo:'.'}],
      ['gid','אבל קרן לא מממנת "לא יודעים".'],
      ['gid','היא מממנת שאלה. מה השאלה שלכם?']
    ]);
    if (!f.nextQ || !f.nextQ.use) await puzzleNext();
    save();
    await scene([
      ['gid','"'+f.nextQ.q+'"'],
      ['gid','שאלה כזאת לא נגמרת בחמישה ימים.',{emo:'.'}],
      ['gid','המחקר ממשיך. חמש שנים לפחות.',{mood:'h'}],
      ['kaf','הופ! הופ! הופ!',{emo:'!',mood:'h'}],

      async function(){ G.fade=0; for (var i=0;i<20;i++){ G.fade+=.05; await sleep(40);} night=.9; f.epilogue=1; hud();
        G.party=[]; ['kaf','sahar','dor','neta','tamar','gid'].forEach(hide);
        player.x=60*16; player.y=51*16; player.tx=60; player.ty=51; player.dir='u';
        place('tamar',59,50,'r'); place('sahar',61,50,'l'); place('dor',60,49,'d'); place('neta',62,51,'l'); place('kaf',61,51,'l'); place('gid',59,51,'r');
        for (i=0;i<20;i++){ G.fade-=.05; await sleep(40);} G.fade=null; },
      ['nar','6 בפברואר 2027. ליל מולד.'],
      ['noy','לא רואים כלום.'],
      ['sahar','מושלם. בדיוק כמו בכל סבב.'],
      ['gid','אה... אפשר להצטרף ללילה אחד?']
    ]);
    var k = await choose('noy','מה עונים לו?',['בטח. תביא פנס.','רק אם תסחוב מלכודות.']);
    await scene([
      k===0? ['gid','יש לי פנס. יש לי שלושה.'] : ['gid','כמה מלכודות?'],
      ['sahar','1,176 עמדות. סוף סוף עוד ידיים.'],
      ['kaf','הופ! אני אכנס למלכודת לכבודך.'],
      ['dor','אז אני ארשום: BF0CDC, פעם 28.'],
      ['noy','והפעם מספר הסבב חיובי.',{mood:'h'}],
      ['nar','באותו לילה המשיכו לספור.'],
      ['nar','שורה אחרי שורה. מאחורי כל לכידה, חיה.']
    ]);
    f.finaleDone=1; G.party=['kaf'];
    objective('המשחק נגמר. אפשר להמשיך לטייל, למלא את המגדיר ולפתוח את כל הארכיון.',7);
    showEnd();
  }
};
function showEnd(){
  var e=$('end'), seen=Object.keys(G.guide).length, own=Object.keys(G.unlocked).length, marks=Object.keys(G.marks).length;
  $('endQ').innerHTML = G.f.nextQ? '<b>השאלה שהבאת לחמש השנים הבאות</b><span>'+esc(G.f.nextQ.q)+'</span>' : '';
  $('endStats').innerHTML = '<li><b>'+(G.score||0).toLocaleString('en-US')+'</b> נקודות · '+esc(rank().name)+'</li><li><b>'+Object.keys(G.lab).length+'</b> חידות קשר, מתוך '+LAB.length+'</li><li><b>'+seen+'</b> מינים במגדיר, מתוך '+SPECIES.length+'</li><li><b>'+own+'</b> פריטים בארכיון, מתוך '+ARCHIVE.length+'</li><li><b>'+marks+'</b> שלטים בנוף, מתוך '+MARKS.length+'</li><li><b>'+G.coins+'</b> מטבעות ידע שנשארו</li><li><b>'+SKILLS.filter(function(s){ return s.done(G.f,G.lab); }).length+'</b> מיומנויות שתרגלת, מתוך '+SKILLS.length+'</li>';
  e.hidden=false; busy++; $('endGo').focus(); $('endGo').onclick=function(){ e.hidden=true; busy--; blur(); };
}
