// Inquiry layer around the riddles: why the question matters now, a prediction before the graph,
// what is already known in the research, the skills map, and two finale puzzles (moon, next question).
// Sources for every "known" line: docs/portal-game-science-and-pedagogy.md.
var INQUIRY = {
  fence: {
    why:'תמר לא מאשרת לפתוח שער לפני שנדע על מה הוא שומר. צריך להראות לה מה הגדר משנה.',
    ask:'באיזה סוג חלקה יילכדו הכי הרבה מכרסמים לכל חלקה?', opts:['בביקורת','בחלקות הניסוי, בלי חולדות קנגורו','בכולן בערך אותו מספר'], ok:0,
    known:'ארנסט ובראון (2001) מצאו שעכבר הכיס של ביילי, שהגיע לעמק ב-1995, תפס בחלקות הניסוי כמעט את כל מקומן של חולדות הקנגורו. לכן הפער בין הביקורת לניסוי קטן ממה שאפשר לצפות.',
    then:'עכשיו אפשר לומר לתמר על מה הגדר שומרת: על ההשוואה.'},
  feet: {
    why:'חלק מקודי המין נמרחו במים. אם משקל וכף רגל הולכים יחד, אפשר לסמן רישום שנראה חשוד ולבדוק אותו.',
    known:'חולדות קנגורו מזנקות על שתי רגליים, וכף רגל ארוכה עוזרת להן לברוח מנחשים ומינשופים. חולדת העצים רצה על ארבע. לכן לא מספיק לדעת כמה החיה שוקלת, צריך לדעת גם מאיזה מין היא.',
    then:'סהר יכול לסמן כל רישום שכף הרגל בו לא מתאימה למין, ולבדוק אותו מול הדף המקורי.'},
  season: {
    why:'אם לכל מין יש עונה משלו, שנה שדגמו בה רק בחורף תיראה אחרת. זה ישפיע על כל מה שנגיד לגדעון על 2020.',
    ask:'מתי כל אחד משני המינים יהיה בשיא?', opts:['שניהם באותה עונה','כל אחד בעונה אחרת','אין הבדל בין העונות'], ok:1,
    known:'עכבר הכיס המדברי כמעט לא פעיל בחורף ונשאר במחילה. חולדת הקנגורו של מריאם פעילה כל השנה. "לא נלכד בינואר" אינו "לא קיים בינואר".',
    then:'כשמשווים שנים, בודקים קודם אם דגמו באותם חודשים.'},
  neighbors: {
    why:'קפיץ יצא מחלקה 20 ושואל אם הוא זה שמרחיק את השכנים. מהתשובה נדע מה לכתוב בלוח על תפקיד חולדות הקנגורו.',
    ask:'כשיש בחלקה הרבה חולדות קנגורו, מה יקרה לעכבר הכיס של ביילי?', opts:['יהיו פחות ממנו','יהיו יותר ממנו','לא יהיה קשר'], ok:0,
    known:'בלדסו וארנסט (2019) הראו שגם עכבר הכיס המדברי שינה את בחירת החלקות שלו, אחרי שעכבר הכיס של ביילי התבסס בעמק. מי שגר לידך משנה את המקום שבו כדאי לך לגור.',
    then:'בלוח נכתוב שהניסוי תומך בהשפעה, ולא רק שהמספרים הולכים הפוך.'},
  together: {
    why:'גדעון כבר כתב בטיוטת הדוח "מין אחד רודף אחרי השני". אם זה לא מבוסס, כדאי לעצור אותו לפני שהוא חותם.',
    ask:'אם שני מינים עולים יחד, איזה הסבר נראה לך סביר יותר?', opts:['אחד רודף אחרי השני','משהו שלישי משפיע על שניהם','מקרה'], ok:1, open:1,
    known:'במדבר באוסטרליה אוכלוסיות של שני מיני מכרסמים עלו וירדו יחד גם באתרים רחוקים זה מזה, כנראה בגלל גשם משותף. מינים אחרים באותו מדבר לא הגיבו כך (גרינוויל ועמיתיו, 2016).',
    then:'בטיוטה של גדעון נחליף "רודף אחרי" ב"עולים יחד", ונרשום מה עוד צריך לבדוק.'},
  small: {
    why:'דור רוצה להזמין תגים, ותג גדול מדי לא מתאים לחיה קטנה. קודם צריך לדעת אם רוב הלכידות הן של הקטנים.',
    ask:'מי יילכד יותר?', opts:['המינים הקטנים','המינים הגדולים','לא יהיה קשר פשוט'], ok:2,
    known:'ארנסט (2005) בדקה תשע קהילות של יונקים קטנים בצפון אמריקה. באף אחת מהן האנרגיה לא התחלקה שווה בשווה בין גודלי הגוף, ולכן בודקים כל מין לחוד.',
    then:'דור יזמין תגים לפי הלכידות של כל מין, ולא לפי התחושה שהקטנים בכל מקום.'},
  rain: {
    why:'אלי רוצה לחזות את השנה הבאה לפי הגשם של השנה. אם הקשר חלש, גם התחזית תהיה חלשה.',
    ask:'מה יקרה אחרי שנה גשומה?', opts:['יילכדו יותר מכרסמים','יילכדו פחות מכרסמים','לא יהיה קשר'], ok:0,
    known:'בראון וארנסט (2002) הראו שהקשר בין גשם למכרסמים בעמק קיים, אבל הוא לא קו ישר: גם גשם חזק מדי יכול להזיק. תיבו ועמיתיה (2010) מצאו שהתגובה מגיעה באיחור, כי הגשם עובר קודם דרך הצמחים והזרעים.',
    then:'אלי ירשום בתחזית שלו טווח, ולא מספר אחד.'},
  storm: {
    why:'דור עומד לכתוב לקרן שהשיטפון הטביע את כולם. לפני שהוא שולח, נבדוק מה קרה אחרי סופות קודמות.',
    ask:'מה קרה בסבב שאחרי סופות כבדות?', opts:['אחרי כל סופה נלכדו פחות','לפעמים פחות ולפעמים יותר','אחרי כל סופה נלכדו יותר'], ok:1,
    known:'תיבו ובראון (2008) בדקו את השיטפון של אוגוסט 1999. פחות מעשירית מחולדות הקנגורו שרדו, ובשני מינים של עכברי כיס כמעט לא נמצאה פגיעה. מספר המכרסמים חזר לקדמותו בתוך חודשים, אבל הרכב המינים השתנה לאורך זמן.',
    then:'דור לא ישלח את המכתב. בסבב הבא הוא יבדוק לא רק כמה נלכדו, אלא גם מי.'},
  dist: {
    why:'הזמנת המלכודות יוצאת הערב. מלכודת קצרה מדי תפגע בזנב, ומשטח דריכה קשיח מדי לא ייסגר מתחת לחיה קלה.',
    ask:'איך ייראה פיזור המשקלים?', opts:['גבעה אחת באמצע','שתי גבעות','שטוח, בלי גבעה'], ok:1,
    known:'צורה עם יותר מגבעה אחת היא רמז לערבוב של קבוצות. בעמק מסבירים אותה המינים: עכברי הכיס קלים, וחולדות הקנגורו כבדות פי שניים ויותר.',
    then:'קפיץ מזמין מלכודת שמתאימה לשתי הגבעות, ולא למשקל הממוצע שביניהן.'},
  outlier: {
    why:'דור חייב להעביר קובץ נקי לתמר עד הערב. אם ימחק חיה אמיתית, היא לא תחזור לקובץ.',
    ask:'מה דעתך על רישום של 14 גרם?', opts:['טעות הקלדה','חיה צעירה','אי אפשר לדעת לפני שבודקים'], ok:2,
    known:'צוות המחקר בודק כל קובץ חדש בעזרת כללים אוטומטיים לפני שמצרפים אותו לנתונים (יני ועמיתיה, 2019). הכלל מסמן ערך חשוד, ואדם מחליט מה לעשות איתו.',
    then:'הרישום נשאר בקובץ, עם הערה שמסבירה מה נבדק.'},
  share: {
    why:'גדעון רוצה לפתוח את הדוח במילה "השתלטו". מילה כזו תשנה את מה שהקרן תבין.',
    ask:'מה קרה לחלק של חולדת הקנגורו של מריאם ב-2024?', opts:['עלה','ירד','לא השתנה'], ok:0,
    known:'כריסטנסן ועמיתיה (2018) מצאו שהרכב המינים בעמק השתנה כמה פעמים בקפיצות, וכל קפיצה מהירה באה בתקופה של מעט מכרסמים. לכן בודקים חלק יחסי וגם מספר.',
    then:'גדעון מחליף את "השתלטו" בשני מספרים: החלק מהלכידות, ומספר הלכידות.'},
  grain: {
    why:'דור צריך לקבוע תאריך לסיור מבקרים. לפי השנה בלבד הוא עלול להזמין אותם לחודש ריק.',
    ask:'2023 הייתה שנת שיא. האם כל החודשים שלה היו גבוהים?', opts:['כן, כולם','לא, השיא היה בחלק מהחודשים','אי אפשר לדעת'], ok:1,
    known:'צוות המחקר מפרסם תחזיות חודשיות למספר המכרסמים ומעדכן אותן אחרי כל סבב (וייט ועמיתיו, 2019). הם עובדים בחודשים, כי ממוצע שנתי מסתיר את העונה.',
    then:'דור קובע את הסיור לאביב, ומבקש לבדוק שוב אחרי הסבב של מרץ.'}
};
function whyHTML(id){ return '<p class="why"><b>למה עכשיו?</b> '+esc(INQUIRY[id].why)+'</p>'; }

// A guess before the graph. It is never graded and costs nothing; it is shown again at the end, next to the result.
function predictStep(P, state){
  var I=INQUIRY[P.id];
  return {skill:'השערה לפני בדיקה', render:function(api){
    html(api, whyHTML(P.id)+'<p class="big">'+esc(P.q)+'</p><p><b>לפני הגרף, מה את משערת?</b> '+esc(I.ask)+'</p><p class="small">זו השערה ולא מבחן. אין כאן ניקוד ואין טעות. בסוף נשווה אותה לנתונים.</p><p class="small">'+esc(labSub(P))+'</p>');
    api.say(P.giver, P.intro);
    var w=el('div','opts'); I.opts.forEach(function(t,i){ var b=el('button',null,esc(t)); b.type='button'; b.onclick=function(){
      state.guess=i; state.hypothesis=t; w.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); b.classList.add('pick'); api.ok('רשמתי. עכשיו בונים גרף שיבדוק את זה.', P.helper, 'לבניית הגרף'); }; w.appendChild(b); });
    api.body.appendChild(w);
  }};
}
// After the conclusion: the guess against the result, what is known, and what changes in the story.
function knownStep(P, state){
  var I=INQUIRY[P.id];
  return {skill:'חיבור לידע קיים', render:function(api){
    var h='<h4 class="kh">השערה מול נתונים</h4>';
    if (state.guess!=null) h+='<p>שיערת: <b>'+esc(I.opts[state.guess])+'</b>. '+(I.open? 'הגרף לבדו לא מכריע בין ההסברים, וזו תוצאה חשובה בפני עצמה.' : (state.guess===I.ok? 'הנתונים תומכים בהשערה.' : 'הנתונים הראו משהו אחר: <b>'+esc(I.opts[I.ok])+'</b>. השערה שלא התאמתה מלמדת לא פחות.'))+'</p>';
    else if (state.hypothesis) h+='<p>'+esc(state.hypothesis)+'. הגרף הראה: '+esc(joinTiles(CONCLUSIONS[P.id].show))+'.</p>';
    h+='<div class="known"><h4>מה כבר ידוע במחקר</h4><p>'+esc(I.known)+'</p></div><p class="then"><b>ומה זה משנה אצלנו?</b> '+esc(I.then)+'</p>';
    html(api,h); api.ok(null,null,'חזרה למסע');
  }};
}

/* ---------- the skills map: what was practised, and what it looks like in Power BI ---------- */
var SKILLS = [
  {name:'לברר מה כל שורה מייצגת', bi:'סינון שורות ב-Power Query', where:'השורות הרטובות', done:function(f){ return f.ch1done; }},
  {name:'להתאים את המדד למאמץ הדגימה', bi:'מדד: לכידות חלקי מספר הסבבים השונים', where:'המים שנראו רדודים', done:function(f){ return f.ch2done; }},
  {name:'להבחין בין לכידה לחיה', bi:'ספירת ערכים ייחודיים (DISTINCTCOUNT) של התג', where:'תגים בקניון', done:function(f){ return f.tagRevealDone; }},
  {name:'לחבר שתי טבלאות', bi:'מיזוג שאילתות (Merge) לפי חלקה, שנה וחודש', where:'החלקה עם החורים הקטנים', done:function(f){ return f.ch4start; }},
  {name:'להשוות טיפול לביקורת', bi:'עמודות לפי סוג גדר, במדד לכל חלקה', where:'הגדר והשכנים', done:function(f,l){ return l.fence; }},
  {name:'לקרוא סדרה של עשרות שנים', bi:'תרשים קו עם ציר שנים', where:'מה קרה בעמק', done:function(f){ return f.ch5done; }},
  {name:'לשער לפני שבודקים', bi:'לכתוב את ההשערה בעמוד לפני שבונים בו תרשים', where:'כל חידה במחברת', done:function(f,l){ return Object.keys(l).length>0; }},
  {name:'להבחין בין קשר לסיבה', bi:'תרשים פיזור, עם הסתייגות כתובה לידו', where:'השכנים, אחרי הגשם, עולים ויורדים יחד', done:function(f,l){ return l.rain||l.neighbors||l.together; }},
  {name:'לבדוק ערך חריג לפני שמוחקים', bi:'תרשים קופסה, ואז מעבר לשורה המקורית', where:'14 גרם?', done:function(f,l){ return l.outlier; }},
  {name:'לתכנן מדידה שאפשר להשוות', bi:'סינון לאותם חודשים ולאותו מאמץ', where:'ספירה בליל ירח מלא', done:function(f){ return f.moonDone; }},
  {name:'לנסח שאלת חקר שאפשר לבדוק', bi:'שאלה, מדד והשוואה בכותרת הדוח', where:'רגליים וגוף, השאלה הבאה', done:function(f,l){ return l.feet||f.nextQ; }}
];
function skillsTab(){
  var n=SKILLS.filter(function(s){ return s.done(G.f,G.lab); }).length;
  return '<h3>המיומנויות שלך: '+n+' מתוך '+SKILLS.length+'</h3><p>בכל חידה מתרגלים דרך חשיבה אחת. מתחת לכל אחת כתוב איך עושים אותה ב-Power BI.</p><ul class="skills">'+SKILLS.map(function(s){ var ok=s.done(G.f,G.lab);
    return '<li class="'+(ok?'ok':'')+'"><b>'+esc(s.name)+'</b><span>ב-Power BI: <bdi>'+esc(s.bi)+'</bdi></span><small>'+(ok? 'תרגלת ב' : 'מחכה לך ב')+'"'+esc(s.where)+'"</small></li>'; }).join('')+'</ul>'+
    (G.f.nextQ? '<h3>שאלת החקר שלך</h3><p class="big">'+esc(G.f.nextQ.q)+'</p><p>'+esc(G.f.nextQ.known)+'</p>' : '');
}

/* ---------- finale, part one: counting under a full moon ---------- */
// First night of each of the 107 official surveys of the class file, in days from the nearest new moon.
var MOON_DIST = [['עד 3 ימים מהמולד',61],['4 עד 7 ימים',35],['8 עד 12 ימים',11],['סביב הירח המלא',0]];
function moonStrip(){ return '<div class="mstrip" aria-hidden="true">'+[0,.12,.25,.38,.5].map(function(p){ return '<canvas width="26" height="26" data-moon="'+p+'"></canvas>'; }).join('')+'</div>'; }
function paintMoons(root){ root.querySelectorAll('[data-moon]').forEach(function(c){ drawMoon(c.getContext('2d'),13,13,11,+c.getAttribute('data-moon')); }); }
function puzzleMoon(){
  return puzzle({ title:'ספירה בליל ירח מלא', sub:'גדעון רוצה לספור הלילה, לאור הירח, ולהחליט מיד. סהר פותח את יומן הסבבים.', helper:'sahar', praise:'בלי רמז. עכשיו את יודעת למה היומן שלי מלא בעיגולים של ירח.',
    steps:[
      { skill:'השוואה הוגנת', hints:['כמה סבבים כתובים בשורה האחרונה?','אם אין אף סבב כזה, הקובץ לא יכול לומר מה קורה בלילה כזה.','הראשונה: אין למה להשוות.'],
        render:function(api){
          var d=html(api, moonStrip()+bars(MOON_DIST.map(function(r,i){ return [r[0],r[1],i===3?'gap':'']; }),{title:'107 הסבבים הרשמיים, 2016 עד מאי 2026: כמה רחוק מהמולד התחיל כל סבב', wide:1})+'<p class="small">מולד הוא הלילה שבו הירח לא נראה. הירח מתמלא בערך 15 ימים אחריו.</p><p><b>מה הגרף אומר על ספירה בליל ירח מלא?</b></p>'); paintMoons(d);
          opts(api,['לא נערך אף סבב כזה, ולכן אין למה להשוות את הלילה','בירח מלא אין מכרסמים בעמק','בירח מלא נלכדים פחות מכרסמים'],0,
            function(k){ api.fail(k===1? 'אפס סבבים, לא אפס מכרסמים. בלילות כאלה פשוט לא ספרנו.' : 'אולי. אבל אין בקובץ אף סבב כזה, אז לא משם תדעי.'); },
            function(){ api.ok('אפס סבבים בעשר שנים. וזה לא במקרה.','sahar'); });
        }},
      { skill:'פירוש זהיר', hints:['מה חולדת קנגורו מרוויחה כשחשוך?','באור ירח ינשוף רואה אותה טוב יותר.','האחרונה: אי אפשר להפריד בין שני ההסברים.'],
        render:function(api){
          html(api,'<div class="known"><h4>מה כבר ידוע במחקר</h4><p>דיילי ועמיתיו (1992) עקבו אחרי חולדות הקנגורו של מריאם בעזרת משדרים. בלילות של ירח מלא הן נשארו יותר במחילה או קרוב אליה.</p></div><p><b>נניח שנספור הלילה ויילכדו מעט. מה נדע?</b></p>');
          opts(api,['שהעמק מתרוקן','שהמלכודות התקלקלו','לא נדע אם יש פחות חיות, או שהן פשוט נשארו בבית'],2,
            function(k){ api.fail(k===0? 'אולי הן במחילה. קפיץ, איפה אתה בירח מלא?' : 'המלכודות בסדר. מה עם החיות?'); },
            function(){ api.ok('הופ. בירח מלא אני בבית. הינשופים רואים הכול.','kaf'); });
        }},
      { skill:'תכנון מדידה', hints:['מה צריך להיות דומה בין הסבבים?','כל הסבבים הקודמים נערכו קרוב למולד.','הלילה הבא שדומה להם הוא 6 בפברואר.'],
        render:function(api){
          html(api,'<p><b>אז איך סופרים כך שאפשר יהיה להשוות?</b></p>');
          opts(api,['סופרים הלילה, וכופלים בשניים','מחכים למולד, ב-6 בפברואר, וסופרים כמו בכל סבב','סופרים הלילה וגם מחר, ועושים ממוצע'],1,
            function(k){ api.fail(k===0? 'למה דווקא שניים? אין לנו ממה לחשב את התיקון.' : 'ממוצע של שני לילות מוארים עדיין לא דומה לסבב במולד.'); },
            function(){ api.ok('אותו חושך, אותן 1,176 עמדות. ככה אפשר להשוות.','tamar'); });
        }}
    ]});
}

/* ---------- finale, part two: the next question ---------- */
var CANDIDATES = [
  {q:'האם חיות שכבר תויגו נלכדו שוב פחות ב-2025 מאשר ב-2023?', a:0, fb:'בקובץ יש תג, שנה וסבב לכל לכידה. אפשר לבדוק כבר מחר.'},
  {q:'כמה זרעים אכלו חולדות הקנגורו ב-2025?', a:1, fb:'אף עמודה בקובץ לא מודדת זרעים. צריך לאסוף נתון חדש.'},
  {q:'האם מוצדק ללכוד חיות בר בשביל מחקר?', a:2, fb:'זו שאלה חשובה על ערכים. נתונים יכולים לעזור בדיון, אבל לא להכריע בו.'},
  {q:'האם גשם רב גורם לכך שיהיו יותר מכרסמים?', a:1, fb:'בקובץ אפשר לבדוק קשר. כדי לבדוק "גורם" צריך ניסוי, למשל השקיה של חלק מהחלקות.'}
];
var NQ_BINS = ['אפשר לבדוק בקובץ','צריך נתון חדש או ניסוי','נתונים לא יכריעו בה'];
var NQ = {
  meas:[['ps','בלכידות לסבב'],['pp','בלכידות לחלקה'],['wg','במשקל הממוצע'],['seed','בכמות הזרעים בקרקע']],
  who:[['all','כל המכרסמים'],['DM','חולדת הקנגורו של מריאם'],['PB','עכבר הכיס של ביילי'],['PP','עכבר הכיס המדברי']],
  cmp:[['year','בין השנים'],['fence','בין סוגי הגדר'],['month','בין חודשי השנה'],['storm','לפני סופות ואחריהן'],['full','בין ירח מלא למולד']]
};
var NQ_KNOWN = {
  year:'ידוע שהרכב המינים בעמק השתנה כמה פעמים בקפיצות, ושכל קפיצה מהירה באה בתקופת שפל (כריסטנסן ועמיתיה, 2018). 2025 היא שפל. האם גם עכשיו משהו משתנה?',
  fence:'ידוע שבחלקות הניסוי עכבר הכיס של ביילי מילא את מקומן של חולדות הקנגורו, ושהפיצוי הזה נחלש אחרי 2010 (דיאז וארנסט, 2022). מה קרה מאז?',
  month:'ידוע שעכבר הכיס המדברי כמעט לא פעיל בחורף. האם לוח השנה הזה נשמר גם בשנות שפל?',
  storm:'ידוע שהשיטפון של 1999 פגע במינים שונים בצורה שונה (תיבו ובראון, 2008). האם זה חוזר גם בסופות האחרות?'
};
var NQ_USE = ['נדע איפה ומתי לחפש לפני שמכריזים על ירידה','נדע אם כדאי לשנות משהו במערך הגדרות','נדע על אילו סבבים אסור לוותר, גם כשחסר כסף'];
// Returns a problem to fix, or null when the question can be tested with the class file.
function nextIssue(c){
  if (!c.meas||!c.who||!c.cmp) return 'בחרי חלק מכל שורה: מה מודדים, אצל מי, ובין מה למה משווים.';
  if (c.meas==='seed') return 'אין בקובץ מדידה של זרעים. בחרי מדד שאפשר לחשב מהעמודות שלנו.';
  if (c.cmp==='full') return 'לא נערך אף סבב בירח מלא, ולכן אין מה להשוות. זו שאלה טובה למחקר חדש, לא לקובץ הזה.';
  if (c.cmp==='fence' && c.meas==='ps') return 'יש 10 חלקות ביקורת, 8 חלקות ניסוי ו-6 בלי מכרסמים. בהשוואה בין גדרות, איזה מדד הוגן?';
  if (c.cmp!=='fence' && c.meas==='pp') return 'בכל תקופה נערך מספר אחר של סבבים. איזה מדד מתקן את זה?';
  if (c.meas==='wg' && c.who==='all') return 'ממוצע המשקל של כל המינים יחד משתנה כשההרכב משתנה, גם אם אף חיה לא עלתה במשקל. בחרי מין אחד.';
  return null;
}
function nextText(c){ function t(k){ var r=NQ[k].filter(function(o){ return o[0]===c[k]; })[0]; return r? r[1] : '…'; } return 'מה ההבדל '+t('meas')+' של '+t('who')+' '+t('cmp')+'?'; }
function puzzleNext(){
  return puzzle({ title:'השאלה הבאה', sub:'גדעון לא מממן ספירה סתם. הוא מממן שאלה.', helper:'tamar', praise:'ככה נראית שאלת חקר. אני רושמת אותה ביומן של הצוות.',
    steps:[
      { skill:'בחינת שאלות חקר', hints:['אילו עמודות יש בקובץ? תאריך, סבב, חלקה, מין, זוויג, כף רגל, משקל ותג.','המילה "גורם" דורשת ניסוי. המילה "מוצדק" דורשת דיון.','תגים: בקובץ. זרעים וגשם ש"גורם": נתון חדש או ניסוי. "מוצדק": נתונים לא יכריעו.'],
        render:function(api){
          var left=CANDIDATES.length; html(api,'<p>הצוות זרק ארבע שאלות ללוח. <b>מה אפשר לעשות עם כל אחת?</b></p>');
          CANDIDATES.forEach(function(q){ var box=html(api,'<p class="nq"><b>'+esc(q.q)+'</b></p><div class="chips"></div><p class="small fbk" aria-live="polite"></p>'), ch=box.querySelector('.chips'), fb=box.querySelector('.fbk'); box.className='nqbox';
            NQ_BINS.forEach(function(t,i){ var b=document.createElement('button'); b.type='button'; b.textContent=t; b.onclick=function(){
              if (i!==q.a){ b.classList.add('no'); api.fail(q.a===2? 'אילו עמודות היו מכריעות בזה?' : (i===0? 'חפשי בקובץ עמודה שעונה על זה. יש כזו?' : (i===2? 'אפשר לענות על זה במדידה. בקובץ שלנו, או רק עם נתון חדש?' : 'חפשי שוב. אולי העמודות כבר אצלנו.'))); return; }
              b.setAttribute('aria-pressed','true'); ch.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); fb.textContent=q.fb; sfx('ok'); if (!--left) api.ok('עכשיו תורך לנסח אחת.','tamar'); }; ch.appendChild(b); }); });
        }},
      { skill:'ניסוח שאלת חקר', hints:['התחילי ממה שהכי סקרן אותך במסע.','השוואה בין גדרות צריכה מדד לכל חלקה. השוואה בזמן צריכה מדד לכל סבב.','דוגמה: לכידות לסבב, חולדת הקנגורו של מריאם, בין השנים.'],
        render:function(api){
          var c={meas:null,who:null,cmp:null}, root=html(api,'<p>הרכיבי שאלה שתרצי שהמחקר יבדוק בחמש השנים הבאות. <b>יש יותר משאלה אחת טובה.</b></p>'), out=document.createElement('p'); out.className='big nqout'; out.setAttribute('aria-live','polite');
          [['meas','מה מודדים?'],['who','אצל מי?'],['cmp','בין מה למה משווים?']].forEach(function(g){ var h=document.createElement('h4'); h.textContent=g[1]; root.appendChild(h);
            root.appendChild(chipRow(NQ[g[0]].map(function(o){ return [o[0],o[1]]; }), function(v){ return c[g[0]]===v; }, function(v){ c[g[0]]=v; out.textContent=nextText(c); })); });
          root.appendChild(out); out.textContent=nextText(c);
          var go=document.createElement('button'); go.type='button'; go.className='go'; go.textContent='לבדוק את השאלה'; root.appendChild(go);
          go.onclick=function(){ var issue=nextIssue(c); if (issue){ api.fail(issue,'tamar'); return; } go.remove(); root.querySelectorAll('button').forEach(function(b){ b.disabled=true; });
            G.f.nextQ={q:nextText(c), known:NQ_KNOWN[c.cmp]}; html(api,'<div class="known"><h4>מה כבר ידוע, ומה עוד לא</h4><p>'+esc(NQ_KNOWN[c.cmp])+'</p></div>'); api.ok('שאלה שאפשר לבדוק, עם מדד הוגן.','tamar'); };
        }},
      { skill:'הצדקת שאלת חקר', hints:[],
        render:function(api){
          html(api,'<p class="big">'+esc(G.f.nextQ.q)+'</p><p><b>גדעון שואל: נניח שתמצאו הבדל. מה נעשה אחרת?</b></p><p class="small">כל אחת מהתשובות יכולה להתאים. בחרי את זו שמתאימה לשאלה שלך.</p>');
          var w=document.createElement('div'); w.className='opts'; NQ_USE.forEach(function(t){ var b=document.createElement('button'); b.type='button'; b.textContent=t; b.onclick=function(){ G.f.nextQ.use=t; b.classList.add('ok'); w.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); api.ok('זו סיבה שאני יכול להראות לקרן.','gid'); }; w.appendChild(b); }); api.body.appendChild(w);
        }}
    ]});
}
