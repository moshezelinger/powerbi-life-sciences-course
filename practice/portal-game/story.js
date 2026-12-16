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
      ['nar','עמק במדבר צ\'יוואווה, אריזונה. ינואר 2027.'],
      ['nar','בכל חודש הצוות יוצא לבדוק את המלכודות.'],
      ['tamar','עוד לילה של מלכודות. מי מתרגש?'],
      ['noy','אני! ברור שאני!'],
      ['sahar','24 חלקות, 49 עמדות מלכודת בכל אחת.'],
      ['sahar','1,176 עמדות. ואני מתרגש פחות.'],
      ['dor','רגע. תראו מי הגיע.',{look:[65,51]}],
      function(){ place('kaf',66,51,'l'); return walk('kaf',[[62,51],[61,51]],60); },
      ['kaf','הופ! הופ!',{emo:'!'}],
      ['dor','BF0CDC. אני מכיר אותו לפי התג.'],
      ['noy','יש לו שם?'],
      ['dor','רק מספר. רוצה לתת לו?'],
      ['noy','קפיץ. כי הוא קופץ.'],
      ['sahar','מקורי מאוד.'],
      ['tamar','מחר מגיע מבקר מהקרן.'],
      ['tamar','הוא רוצה לדעת אם שווה להמשיך.'],
      ['noy','ברור שכן! יש לנו המון נתונים!'],
      ['tamar','המון שורות. השאלה מה בדיוק ספרנו.'],
      function(){ G.flash=1; sfx('thunder'); rain=.4; return sleep(500); },
      ['sahar','רעם. סופת גשמים בדרך.',{look:[30,10]}],
      ['tamar','אם היא תתחזק, הוואדי עלול להציף.'],
      ['tamar','המכשירים בתחנת מזג האוויר. אני עולה.'],
      ['dor','ואני לוקח את קורא התגים לבקתה.'],
      ['sahar','ואני סוגר את המחסן ברשת.'],
      ['tamar','נוי, את שומרת על המחנה. נפגשים בבוקר.'],
      function(){ return Promise.all([walk('tamar',[[59,47],[53,47]],80), walk('dor',[[60,48],[56,48]],80), walk('sahar',[[62,49],[62,44]],80)]); },
      function(){ hide('tamar'); hide('dor'); hide('sahar'); rain=1; night=.85; G.flash=1; sfx('thunder'); return sleep(900); },
      ['nar','בלילה הסופה התחזקה, והגשם לא הפסיק.'],
      ['nar','הוואדי עלה על גדותיו, והקשר נותק.'],
      async function(){ G.fade=0; for (var i=0;i<20;i++){ G.fade+=.05; await sleep(40);} rain=0; drops=[]; night=0; place('kaf',61,51,'l'); player.dir='r'; for (i=0;i<20;i++){ G.fade-=.05; await sleep(40);} G.fade=null; },
      ['kaf','הופ! את שומעת אותי?',{emo:'?'}],
      ['noy','...אתה מדבר?',{emo:'!',emoOn:'noy'}],
      ['kaf','תמיד דיברתי. אף אחד לא הקשיב.'],
      function(){ place('gid',62,44,'d'); return walk('gid',[[62,48],[61,48],[61,49]],70); },
      ['gid','את מהצוות? איפה כל השאר?'],
      ['noy','נתקעו בסופה. ומי אתה?'],
      ['gid','גדעון, מהקרן. הבאתי את הגרף שלכם.'],
      ['gid','2016: 1,485 לכידות. 2025: רק 390.'],
      ['gid','ו-2020? 95. המכרסמים נעלמים.'],
      ['noy','זה נראה רע, אבל...'],
      ['gid','תני לי מספר אחד שאפשר לסמוך עליו.'],
      ['gid','בקובץ שלכם 15,120 מכרסמים. נכון?'],
      ['noy','אה... כן? נראה לי.'],
      ['gid','בעוד חמישה ימים אני מחליט אם לסגור.'],
      ['gid','פעם כבר האמנתי לגרף יפה. לא שוב.'],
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
    if (id==='eli' && f.ch1done && f.eliLab!==1 && LAB.some(function(p){ return !G.lab[p.id]; })){ f.eliLab=1; return [['eli','סהר סיפר לי על המחברת שלו.'],['eli','עשב ודרורים עולים יחד. העשב לא קורא להם.'],['noy','אולי שניהם פשוט אוהבים גשם.'],['eli','בדיוק. את זה תבדקי ביומן, בלשונית החידות.']]; }
    if (id==='eli') return !f.ch3done ? [['eli','שקט. טרוגון על הדולב.',{look:[15,25]}],['eli','אני סופר ציפורים כאן שלושים שנה.'],['noy','ומה למדת?'],['eli','שיום אחד של ספירה לא אומר כלום.']]
      : [['eli','חזרת? ראיתי את החולדה שלך על הסלעים.'],['neta','אני לא "של" אף אחד.'],['eli','...היא דיברה?']];
    if (id==='gid' && f.ch2done && !f.ch5done) return [['gid','אני עדיין סופר ימים.'],['gid','תביאו את כולם, ותביאו ראיות.']];
    if (id==='gid' && f.finaleDone) return [['gid','מחר בערב? אני מביא פנס.'],['sahar','1,176 מלכודות. תביא שניים.']];
    if (id==='kaf'){ if (ch<=1) return [['kaf','הופ! הכרטיסים ליד השערים, בין החלקות.']]; if (ch===2) return [['kaf','הופ! המבקר בוואדי. מערבה בדרך.']]; if (ch===3) return [['kaf','הופ. דור חושב שאני... לא חשוב. לקניון!']]; if (ch===5) return [['kaf','הופ! תמר למעלה, ליד המגדל.']]; return [['kaf','הופ! עוד מלכודת? אני דווקא נהנה מהן.']]; }
    if (id==='sahar'){ if (ch===2) return [['sahar','הוא בוואדי, מערבה מהמחנה.'],['sahar','ואל תיכנסי למים. אחד תקוע מספיק.']]; if (ch===3) return [['sahar','הקניון ממערב לכפר. עברי את הגשר.']]; if (ch===6) return [['sahar','גדעון ליד הג\'יפ שלו במחנה.'],['sahar','ותבדקי שיש לנו מספיק בלוח הסוגיות.']]; return [['sahar','24 חלקות. 49 יתדות. ספרתי פעמיים.']]; }
    if (id==='neta') return [['neta','אני זוכרת את העמק כשהיה בו יותר דשא.'],['neta','גם אז מישהו אמר "ברור".']];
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
        ['sahar','דפי הלכידות נרטבו. אם יתייבשו ככה,'],
        ['sahar','הם יידבקו לגוש אחד, ונאבד אותם.'],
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
      ['noy','ואני כמעט אמרתי לו "נכון".'],
      ['sahar','כולם אומרים "נכון" למספר הראשון.']
    ];
    if (f.naDeleted) L.push(['noy','רגע. מי צעקה "NA זה אני"?'],['kaf','הופ. מישהי שזוכרת הכול.']);
    L.push(['sahar','ועוד משהו. זו המחברת שלי.'],['sahar','שמונה חידות של "מה הולך עם מה".'],['sahar','כל אחת שווה נקודות.'],['noy','אפשר לפתור אותן בדרך?'],['sahar','כן. שתיים יעזרו לנו להתקדם במסע.'],['sahar','השאר מחכות לך כשתרצי לחקור עוד.'],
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
      function(){ return walk('gid',[[WX48+6,48]],90).then(function(){ place('gid',67,52,'l'); }); },
      ['kaf','הופ! המים ירדו. אפשר לעבור!'],
      ['sahar','דור הלך לבקתת התגים בקניון.'],
      ['sahar','ממערב לכפר, מעבר לגשר.',{look:[10,32]}]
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
        ['dor','וגם ככה, מה הטעם.'],
        ['dor','ב-2025 לא נלכדה אף חולדת קנגורו של אורד.'],
        ['dor','ואף עכבר חגבים. אולי הם פשוט נגמרו.'],
        ['dor','ועכשיו השיטפון. אולי הוא הטביע אותם.'],
        ['noy','ברור ש...'],
        ['noy','רגע. אני לא יודעת.',{emo:'.',emoOn:'noy'}],
        ['dor','ו-BF0CDC לא נלכד מספטמבר.'],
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
        ['dor','בחלקה 6, שלושה לילות ב-2024.'],
        ['dor','15 קריאות. גדעון יגיד: 15 חיות.']
      ]);
      await puzzleTags();
      await scene([
        ['dor','רגע. תעמידי אותו ליד הקורא.'],
        function(){ place('kaf',8,32,'u'); partyLeave('kaf'); sfx('beep'); return sleep(500); },
        ['dor','BF0CDC.',{emo:'!'}],
        ['dor','הוא חי. הוא היה איתך כל הזמן.'],
        ['kaf','הופ. פשוט לא נכנסתי למלכודות.'],
        ['dor','לא נלכד זה לא אומר שאיננו.'],
        ['dor','אולי גם האחרים פשוט שם, בחושך.']
      ]);
      partyJoin('kaf');
      f.tagRevealDone=1; save();
    }
    if (!G.lab.storm){
      await scene([
        ['dor','עוד שאלה. מה קרה אחרי סופות קודמות?'],
        ['noy','נשווה סבבים לפני ואחרי כל סופה.'],
        ['dor','הרישומים במחברת, ב״אחרי השיטפון״.']
      ]);
      await labOpen('storm');
    }
    await scene([
      ['noy','אחרי סופות היו גם עליות וגם ירידות.'],
      ['dor','אז נבדוק שוב בשטח לפני שנכריע.'],
      ['dor','אני בא. ואני לוקח את הקורא.'],
      ['sahar','חוזרים לרשת. עד הערב נגיע.']
    ]);
    f.ch3done=1; partyJoin('dor');
    objective('חזרי לרשת החלקות שליד המחנה. הערב יורד.',4);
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
    L.push(['neta','המאורה שלי עתיקה. שכבה על שכבה.'],['neta','אני זוכרת הכול.'],['neta','ואני באה איתכם. לראות מה עוד שוכחים.']);
    await scene(L);
    f.readerGot=1; partyJoin('neta');
    objective('החזירי לדור את קורא התגים, בבקתה.',3);
  },

  ch4: async function(){
    var f=G.f; if (f.ch4busy) return; f.ch4busy=1; night=.45;
    await scene([
      ['kaf','הופ! אני רץ לבדוק משהו!',{emo:'!'}],
      function(){ partyLeave('kaf'); var a=actor('kaf'); a.x=player.x; a.y=player.y; return walk('kaf',[[player.tx,27],[58,27]],120).then(function(){ hide('kaf'); }); },
      ['noy','קפיץ! חכה!'],
      ['dor','הקורא קולט ארבע קריאות.'],
      ['dor','הסוללה חלשה. אין תגים.'],
      ['dor','רק מין, חלקה ומשקל.'],
      ['sahar','איפה כדאי להתחיל לחפש את קפיץ?']
    ]);
    await puzzleMerge();
    place('kaf',58,24,'d'); f.ch4start=1; f.ch4busy=0;
    await scene([['noy','נבדוק קודם את חלקה 20.',{look:[58,25]}]]);
    objective('לכי לשער של חלקה 20, בשורה התחתונה של הרשת.',4);
  },
  gate20: async function(){
    var f=G.f;
    if (!f.gate20){
      await scene([
        ['kaf','הופ... השער נטרק אחריי.'],
        ['kaf','והחורים קטנים. אני גדול מדי.'],
        ['dor','החלפתי סוללה. קפיץ, תתקרב לגדר.'],
        function(){ sfx('beep'); return sleep(350); },
        ['dor','BF0CDC. זה קפיץ.']
      ]);
      var c = await choose('noy','מה עושים?',['לשבור את הגדר','לבקש מסהר את מפתח השערים']);
      if (c===0){ sfx('bad'); return scene([['tamar','נוי, לא! הגדר היא הניסוי.',{off:true}],['tamar','בלעדיה אין עם מה להשוות.',{off:true}],['sahar','לא צריך לשבור. יש לי מפתח.']]); }
      if (!G.lab.fence){
        await scene([
          ['sahar','יש לי מפתח. קפיץ, יש לך מקום לעמוד?'],
          ['kaf','כן. אבל למה יש פה פתחים קטנים?'],
          ['sahar','מכאן רואים שלושה סוגי גדר.'],
          ['noy','נבדוק מה נלכד בכל סוג, ביחס לחלקה.'],
          ['sahar','פתחי במחברת את ״הגדר והשכנים״.']
        ]);
        await labOpen('fence');
      }
      await scene([
        ['noy','גם בחלקות בלי מכרסמים היו לכידות.'],
        ['sahar','נכון. לכן נרשום שקפיץ נכנס לחלקה.'],
        ['sahar','אני פותח במפתח, והגדר נשארת שלמה.']
      ]);
      f.gate20=1; sfx('ok');
      await scene([
        function(){ return walk('kaf',[[58,25],[58,26],[58,27]],70); },
        ['kaf','למה בכלל גידרתם אותנו בחוץ?'],
        ['dor','כדי לראות מה קורה בלעדיכם.']
      ]);
    }
    await puzzleKeystone();
    await scene([
      ['kaf','בלעדיי פי עשרה לכידות לחלקה?',{emo:'!'}],
      ['neta','אתה חשוב יותר ממה שחשבת, קפיץ.'],
      ['kaf','אז הגדר היא בעצם... מחמאה?'],
      ['sahar','בערך. מחמאה עם מסמרים.'],
      ['tamar','...אני בתחנה למעלה... השביל קרס...',{off:true}],
      ['kaf','הופ! אני מכיר שביל להר.'],
      ['kaf','שביל קטן. מתחת לאורן שנפל.',{look:[10,18]}]
    ]);
    hide('kaf'); partyJoin('kaf'); f.ch4done=1; night=0; place('tamar',27,6,'d');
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
      ['tamar','אספתי כרטיסים עם אירועים מתולדות המחקר.'],
      ['tamar','רציתי להראות לגדעון את כל הסיפור.'],
      ['tamar','אבל הסופה ערבבה אותם.'],
      ['neta','אני זוכרת מתי כל דבר קרה.'],
      ['tamar','גם ביומן שלי יש תאריכים. נבדוק יחד.']
    ]);
    await puzzleLayers();
    await scene([
      ['tamar','הנתונים אומרים מתי. לא תמיד למה.'],
      ['tamar','ניסוי הגדרות תומך בטענת השפעה.'],
      ['tamar','בזנב הדגל ראינו שינוי. את הסיבה לא בדקנו.'],
      ['noy','וזו בדיוק הסיבה לא לסגור.'],
      ['tamar','ב-2010 הלכידות לסבב ירדו לשפל.'],
      ['tamar','ב-2015 הן עלו ל-320.1 לסבב.'],
      ['tamar','מה יקרה כעת? נצטרך להמשיך לדגום.'],
      ['tamar','בואו נרד. גדעון מחכה.']
    ]);
    f.ch5done=1; hide('tamar'); partyJoin('tamar');
    var need = Math.max(0, 4 - Object.keys(G.unlocked).length);
    objective(need? 'חזרי לגדעון במחנה. קודם פתחי בלוח הסוגיות עוד '+need+' פריטים: הם הראיות.' : 'חזרי לגדעון, ליד הג\'יפ במחנה.',6);
  },

  finale: async function(){
    var f=G.f, own=Object.keys(G.unlocked).length;
    if (own<4) return scene([['gid','נו? מספר אחד. נגמרו או לא?'],['tamar','רגע. חסרות לנו ראיות.'],['tamar','בלוח הסוגיות, ליד התחנה.'],['tamar','לפחות ארבעה פריטים. יש לנו '+own+'.']]);
    await scene([
      ['gid','נו? מספר אחד. נגמרו או לא?'],
      ['tamar','נוי, הלוח שלך.'],
      ['noy','הכנו כמה תצוגות. נעבור על הראיות.']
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
      ['noy','2025 בשפל של לכידות לסבב בסדרה.'],
      ['noy','אבל ב-2010 היה שפל, ובא אחריו שיא.'],
      ['noy','מה יקרה עכשיו? רק אם נמשיך לספור.'],
      ['gid','זו התשובה הראשונה שאני מאמין לה.',{emo:'.'}],
      ['gid','בלי "ברור". רק מה שספרתם.'],
      ['gid','המחקר ממשיך. חמש שנים לפחות.'],
      async function(){ G.fade=0; for (var i=0;i<20;i++){ G.fade+=.05; await sleep(40);} night=.5;
        G.party=[]; ['kaf','sahar','dor','neta','tamar','gid'].forEach(hide);
        player.x=60*16; player.y=51*16; player.tx=60; player.ty=51; player.dir='u';
        place('tamar',59,50,'r'); place('sahar',61,50,'l'); place('dor',60,49,'d'); place('neta',62,51,'l'); place('kaf',61,51,'l'); place('gid',59,51,'r');
        for (i=0;i<20;i++){ G.fade-=.05; await sleep(40);} G.fade=null; },
      ['gid','אה... ועוד דבר.'],
      ['gid','אפשר להצטרף ללילה אחד של מלכודות?']
    ]);
    var k = await choose('noy','מה עונים לו?',['בטח. תביא פנס.','רק אם תסחוב מלכודות.']);
    await scene([
      k===0? ['gid','יש לי פנס. יש לי שלושה.'] : ['gid','כמה מלכודות?'],
      ['sahar','1,176 עמדות. סוף סוף עוד ידיים.'],
      ['kaf','הופ! אני אכנס למלכודת לכבודך.'],
      ['dor','אז אני ארשום: BF0CDC, פעם 28.'],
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
  $('endStats').innerHTML = '<li><b>'+(G.score||0).toLocaleString('en-US')+'</b> נקודות · '+esc(rank().name)+'</li><li><b>'+Object.keys(G.lab).length+'</b> חידות קשר, מתוך '+LAB.length+'</li><li><b>'+seen+'</b> מינים במגדיר, מתוך '+SPECIES.length+'</li><li><b>'+own+'</b> פריטים בארכיון, מתוך '+ARCHIVE.length+'</li><li><b>'+marks+'</b> שלטים בנוף, מתוך '+MARKS.length+'</li><li><b>'+G.coins+'</b> מטבעות ידע שנשארו</li>';
  e.hidden=false; busy++; $('endGo').focus(); $('endGo').onclick=function(){ e.hidden=true; busy--; blur(); };
}
