// The research notebook: questions people in the valley ask, sorted by difficulty, unlocked by the story.
// Every question goes the same way as the course planning sheet: a question, a guess,
// a chart built from fields, and a conclusion that says what the chart shows and what it cannot.
// All numbers in the conclusions were computed from cube.js (PortalData 6.109.0).
var LAB = [
  {id:'spcount', lvl:1, need:'ch2done', who:'sahar', title:'מי הכי נפוץ?',
   q:'מאיזה מין יש הכי הרבה לכידות בקובץ הכיתה?',
   predict:['חולדת הקנגורו של מריאם','עכבר כיס מדברי','חולדת העצים לבנת הגרון'],
   b:{fields:['year','species','caps','wgt'], wells:['v','x'], vis:['col','bar'], need:{v:['caps'], x:['species'], vis:['col','bar']},
      msgs:{x:{year:'השאלה על מינים, לא על שנים.'}, v:{wgt:'משקל זה כמה כבד. השאלה כמה פעמים נלכד.'}},
      hints:['השאלה משווה מינים. מה סופרים?','לכידות בערכים, מין בציר X.','עם 12 מינים, "פסים" קל יותר לקריאה.']},
   c:{ask:'מה הגרף מראה?', opts:['עכבר הכיס המדברי: 6,239 לכידות, 43% מכל הלכידות','חולדת הקנגורו של מריאם היא הנפוצה ביותר','יש בעמק 6,239 עכברי כיס מדבריים'], ok:0,
      fb:['נכון. כמעט כל לכידה שנייה.','3,693. מקום שני.','6,239 לכידות. כמה חיות? לזה צריך את "חיות שונות".']}},
  {id:'heavy', lvl:1, need:'ch2done', who:'eli', title:'הכבד בעמק',
   q:'איזה מין הכי כבד?',
   predict:['חולדת העצים לבנת הגרון','חולדת הקנגורו בעלת זנב הדגל','עכבר החגבים הצפוני'],
   b:{fields:['species','treatment','caps','wgt'], wells:['v','x'], vis:['col','bar'], need:{v:['wgt'], x:['species'], vis:['col','bar']},
      msgs:{v:{caps:'זה כמה פעמים נלכד. השאלה על משקל.'}},
      hints:['"כבד" זה משקל. מה מחשבים על המשקל של כל מין?','משקל ממוצע בערכים.','משקל ממוצע בערכים, מין בציר X.']},
   c:{ask:'מה הגרף מראה?', opts:['חולדת העצים לבנת הגרון: כמעט 167 גרם בממוצע','חולדת הקנגורו בעלת זנב הדגל היא הכבדה','כל המינים שוקלים בערך אותו דבר'], ok:0,
      fb:['נכון. פי עשרה מעכבר הכיס המדברי.','104.6 גרם, שנייה. וזה ממוצע של 22 שקילות בלבד: כדאי להיזהר.','מ-7.5 גרם ועד 167. פער עצום.']}},
  {id:'ppmonth', lvl:2, need:'ch2done', who:'rosa', title:'העכברים של המחסן',
   q:'באיזה חודש נלכדים הכי הרבה עכברי כיס מדבריים?',
   predict:['בחורף','בקיץ','כל השנה בערך אותו דבר'],
   b:{fields:['year','month','species','caps','rate'], wells:['v','x','f'], vis:['col','line'], need:{v:['rate','caps'], x:['month'], f:{species:['PP']}, vis:['col','line']},
      msgs:{x:{year:'רוזה שואלת על חודשים בשנה, לא על שנים.'}, f:'השאלה רק על עכבר הכיס המדברי (PP). סנני את השאר.'},
      hints:['באיזה חודש: מה על הציר?','חודש בציר X. ועל מי השאלה?','גררי "מין" למסנן, לחצי "כלום" ואז PP.']},
   c:{ask:'מה התשובה לרוזה?', opts:['מיוני עד ספטמבר, כמעט פי עשרה מינואר','בינואר','אין הבדל בין החודשים'], ok:0,
      fb:['נכון. אחרי המונסון יש יותר עכברי כיס, גם במחסן.','בינואר הם כמעט לא נלכדים.','יש הבדל של פי עשרה.']}},
  {id:'animyear', lvl:2, need:'ch2done', who:'dor', title:'כמה חיות בכל שנה?',
   q:'כמה חיות שונות נלכדו בכל שנה?',
   b:{fields:['year','month','caps','animals','rate'], wells:['v','x'], vis:['col','line'], need:{v:['animals'], x:['year'], vis:['col','line']},
      msgs:{v:{caps:'זה סופר כל שורה. ותיקים ייספרו שוב ושוב.', rate:'זה מדד של לכידות. השאלה על חיות.'}},
      hints:['חיות, לא לכידות.','"חיות שונות" סופר כל מזהה פעם אחת.','"חיות שונות" בערכים, שנה בציר X.']},
   c:{ask:'ב-2020 נלכדו רק 75 חיות. מה אפשר להגיד?', opts:['שכמעט לא היו חיות ב-2020','שכמעט לא חיפשו ב-2020, אז המספר לא משתווה לשנים אחרות','ש-2020 הייתה השנה הגרועה ביותר'], ok:1,
      fb:['שני סבבים בלבד. מי שלא מחפש, לא מוצא.','נכון. גם ספירת חיות תלויה במאמץ.','השפל האמיתי הוא 2025, עם 11 סבבים.']}},
  {id:'dmwinter', lvl:2, need:'ch3done', who:'kaf', title:'הופ! אני כבד בחורף?',
   q:'האם חולדות הקנגורו של מריאם כבדות יותר בחורף?',
   predict:['כבדות יותר בחורף','כבדות יותר בקיץ','כמעט אין הבדל'],
   b:{fields:['month','species','treatment','caps','wgt'], wells:['v','x','f'], vis:['col','line'], need:{v:['wgt'], x:['month'], f:{species:['DM']}, vis:['col','line']},
      msgs:{v:{caps:'זה כמה נלכדו. קפיץ שואל על משקל.'}, f:'השאלה רק על חולדת הקנגורו של מריאם (DM).'},
      hints:['מה מודדים כשהשאלה היא "כבד"?','משקל ממוצע, לפי חודש.','ומסנן: רק DM.']},
   c:{ask:'מה התשובה לקפיץ?', opts:['כמעט אין הבדל: בין 42 ל-45 גרם כל השנה','בחורף הן כבדות בהרבה','בקיץ הן כבדות בהרבה'], ok:0,
      fb:['נכון. גם "אין הבדל" היא תוצאה, והיא חוסכת מסקנה שגויה.','ההפרש הגדול הוא 3 גרם. זה לא "בהרבה".','ההפרש הגדול הוא 3 גרם.']}},
  {id:'otgone', lvl:2, need:'ch3done', who:'neta', title:'איפה עכבר החגבים?',
   q:'האם עכבר החגבים הדרומי נעלם מהעמק?',
   b:{fields:['year','species','treatment','caps','rate'], wells:['v','x','f'], vis:['col','line'], need:{v:['rate','caps'], x:['year'], f:{species:['OT']}, vis:['col','line']},
      msgs:{f:'השאלה רק על עכבר החגבים הדרומי (OT).', x:{treatment:'"נעלם" זו שאלה על זמן.'}},
      hints:['"נעלם" זו שאלה על זמן.','שנה בציר X, לכידות ל-100 לילות בערכים.','ומסנן: רק OT.']},
   c:{ask:'מה אפשר לומר?', opts:['מ-2025 לא נלכד. אבל ב-2021 כמעט נעלם, וב-2023 היה בשיא','הוא נכחד','הוא אף פעם לא היה נפוץ בעמק'], ok:0,
      fb:['נכון. לא נלכד זה לא אומר שאיננו, וכבר היו לו שנים כאלה.','"נכחד" זו מסקנה שהנתונים לא מראים.','ב-2023: 2.5 לכידות ל-100 לילות.']}},
  {id:'dofence', lvl:3, need:'ch4done', who:'tamar', title:'גם אורד?',
   q:'האם הגדר עוצרת גם את חולדת הקנגורו של אורד?',
   predict:['כן','לא','אולי חלקית'],
   b:{fields:['year','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','bar','line'], need:{v:['rate'], x:['treatment'], lg:[null], f:{species:['DO']}, vis:['col','bar']},
      msgs:{v:{caps:'מספר החלקות בכל טיפול שונה: 10, 8 ו-6. איזה מדד מתקן?'}, f:'השאלה רק על חולדת הקנגורו של אורד (DO).', lg:{_:'יש מין אחד בשאלה. המקרא לא נחוץ.'}},
      hints:['משווים סוגי חלקות. מה בציר?','טיפול בציר X, לכידות ל-100 לילות בערכים.','ומסנן: רק DO.']},
   c:{ask:'מה התשובה?', opts:['כן: 1.3 בביקורת, 0.06 בחלקות בלי חולדות קנגורו','לא, היא עוברת בחורים','אי אפשר לדעת'], ok:0,
      fb:['נכון. גם היא חולדת קנגורו, וגם היא גדולה מהחורים.','0.06 מול 1.3. הגדר עוצרת אותה.','בניסוי הזה אפשר. משווים לביקורת.']}},
  {id:'pffence', lvl:3, need:'ch4done', who:'sahar', title:'העכבר הקטן ביותר',
   q:'האם עכבר הכיס המשיי נלכד יותר בחלקות בלי חולדות קנגורו?',
   predict:['כן, כמו עכבר הכיס של ביילי','לא','אי אפשר לדעת'],
   b:{fields:['species','treatment','caps','rate','wgt'], wells:['v','x','lg','f'], vis:['col','bar','table'], need:{v:['rate'], x:['treatment'], f:{species:['PF']}, vis:['col','bar','table']},
      msgs:{v:{caps:'מספר החלקות בכל טיפול שונה. איזה מדד מתקן?'}, f:'השאלה רק על עכבר הכיס המשיי (PF).'},
      hints:['משווים סוגי חלקות.','טיפול בציר X, לכידות ל-100 לילות בערכים.','ומסנן: רק PF.']},
   c:{ask:'מה אפשר לומר?', opts:['נראה שכן: 0.18 מול 0.01. אבל זה רק 101 לכידות, כדאי לבדוק בעוד שנים','לא, אין הבדל','כן, וזו הוכחה חותכת'], ok:0,
      fb:['נכון. כיוון ברור, אבל מדגם קטן. לכן ממשיכים למדוד.','יש הבדל גדול ביחס. השאלה כמה לסמוך עליו.','101 לכידות זה מעט. "חותכת" זו מילה חזקה מדי.']}},
  {id:'dropall', lvl:3, need:'ch5done', who:'gid', title:'הירידה של 2025',
   q:'האם הירידה של 2025 קרתה בכל סוגי החלקות?',
   predict:['רק בחלקות הביקורת','בכל סוגי החלקות','רק בחלקות המגודרות'],
   b:{fields:['year','month','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','line'], need:{v:['rate'], x:['year'], lg:['treatment'], vis:['line','col']},
      msgs:{lg:{none:'השאלה משווה סוגי חלקות. כל סוג צריך צבע.', species:'השאלה על סוגי חלקות, לא על מינים.'}, v:{caps:'מספר החלקות בכל טיפול שונה.'}},
      hints:['שינוי לאורך זמן, בכמה קבוצות.','שנה בציר X, טיפול במקרא.','לכידות ל-100 לילות בערכים, קו.']},
   c:{ask:'מה התשובה לגדעון?', opts:['כן, בכל שלושת סוגי החלקות. זו ירידה של כל העמק, לא של הגדרות','רק בחלקות הביקורת','רק בחלקות המגודרות'], ok:0,
      fb:['נכון. כשכל הקבוצות יורדות יחד, הסיבה כנראה משותפת לכולן.','גם המגודרות ירדו: מ-29.3 ל-3.6.','גם הביקורת ירדה: מ-30.4 ל-4.2.']}},
  {id:'y2026', lvl:4, need:'ch5done', who:'gid', title:'מוקדם לחגוג?',
   q:'האם 2026 כבר טובה יותר מ-2025?',
   predict:['כן','לא','מוקדם לדעת'],
   b:{fields:['year','month','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','line','table'], need:{v:['rate'], x:['year'], lg:[null], f:{year:[2025,2026], month:[1,2,3,4,5]}, vis:['col','table']},
      msgs:{f:{year:'השאלה על 2025 ו-2026 בלבד.', month:'ב-2026 היו סבבים רק עד מאי. אם משווים את כל 2025, משווים חורף מול קיץ. סנני לאותם חודשים.'}, v:{caps:'ב-2026 היו רק חמישה סבבים. איזה מדד מתקן?'}},
      hints:['כמה חודשים של 2026 כבר נמדדו?','השוואה הוגנת: אותם חודשים בשתי השנים.','מסנן שנה: 2025 ו-2026. מסנן חודש: ינואר עד מאי.']},
   c:{ask:'מה התשובה?', opts:['באותם חודשים 2026 קצת גבוהה: 4.6 מול 3.3. אבל הקיץ עוד לפניה, אז מוקדם לקבוע','2026 כבר הצילה את העמק','2026 גרועה יותר'], ok:0,
      fb:['נכון. השוואה הוגנת, ומסקנה זהירה.','4.6 זה עדיין רחוק מ-26.1 של 2023.','באותם חודשים היא גבוהה יותר.']}}
];
var LVL = ['','קל','בינוני','מאתגר','חוקרת'];
var NEED_HE = {ch2done:'אחרי פרק 2', ch3done:'אחרי פרק 3', ch4done:'אחרי פרק 4', ch5done:'אחרי פרק 5'};
function labState(){ if (!G.lab) G.lab={solved:{}, mine:[], rev:0}; return G.lab; }
function labOpen(r){ return !!G.f[r.need]; }

function runLab(id){
  var r=LAB.filter(function(q){ return q.id===id; })[0], L=labState(), first=!L.solved[id];
  var steps=[];
  steps.push({ hints:[], render:function(api){ html(api,'<p class="bq big"><span>שאלת החקר · '+LVL[r.lvl]+'</span>'+esc(r.q)+'</p><p class="small">כמו בתכנון במחברת: מה מודדים, לפי מה מחלקים, ועל מי מסתכלים. ואחרי הגרף: מה הוא מראה, ומה לא.</p>'); api.ok(null,null,'מתחילים'); } });
  if (r.predict) steps.push(stepPredict({ q:r.q, opts:r.predict }));
  steps.push(stepBuild({ who:r.who, q:r.q, fields:r.b.fields, wells:r.b.wells, vis:r.b.vis, ds:r.b.ds, st:r.b.st, need:r.b.need, msgs:r.b.msgs, hints:r.b.hints, okMsg:'זה הגרף. עכשיו לקרוא אותו.' }));
  steps.push(stepConclude({ predict:r.predict, ask:r.c.ask, opts:r.c.opts, ok:r.c.ok, fb:r.c.fb, okWho:r.who }));
  return puzzle({ title:r.title, sub:NAMES[r.who]+' שואל'+(['rosa','tamar','neta'].indexOf(r.who)>=0?'ת':'')+'. מחברת החקר, '+LVL[r.lvl]+'.', helper:r.who, wide:1, ctx:{}, coins: first? 3+r.lvl : 0, steps:steps })
    .then(function(res){ L.solved[id]=Math.max(L.solved[id]||0, res.alone?2:1); save(); });
}

/* ---------- reverse: which question does this chart answer? ---------- */
var REV = [
  {x:'year', v:'caps'}, {x:'year', v:'rate'}, {x:'year', v:'animals', vis:'line'}, {x:'species', v:'caps', vis:'bar'}, {x:'species', v:'wgt', vis:'bar'},
  {x:'month', v:'rate', f:{species:['PP']}}, {x:'treatment', v:'rate', f:{species:['DM']}}, {x:'treatment', v:'rate', lg:'species', f:{species:['DM','PB']}},
  {x:'year', v:'rate', f:{species:['OT']}, vis:'line'}, {x:'month', v:'wgt', f:{species:['DM']}, vis:'line'}, {x:'year', v:'rate', lg:'treatment', vis:'line'},
  {v:'animals', vis:'card'}, {v:'caps', vis:'card', f:{treatment:['control']}}, {ds:'long', x:'year', v:'rate', vis:'line'}, {ds:'long', x:'year', v:'caps', f:{species:['DS']}},
  {x:'treatment', v:'rate', f:{species:['PB']}}, {x:'month', v:'rate', f:{species:['DM']}, vis:'line'}, {x:'species', v:'animals', vis:'bar'}
];
function mutate(o){
  var s=JSON.parse(JSON.stringify(o)), k=Math.random();
  var vs = s.ds==='long'? ['caps','rate'] : (s.x==='month'? ['caps','rate','wgt'] : ['caps','rate','animals','wgt']);
  if (k<.4){ s.v = vs.filter(function(v){ return v!==s.v; })[(Math.random()*(vs.length-1))|0]; }
  else if (k<.7 && s.x){ var xs=(s.ds==='long'? ['year','species'] : ['year','month','species','treatment']).filter(function(x){ return x!==s.x && x!==s.lg && !(s.f&&s.f[x]); }); if (xs.length) s.x=xs[(Math.random()*xs.length)|0]; else s.v=vs.filter(function(v){ return v!==s.v; })[0]; }
  else { s.f=s.f||{}; if (s.f.species && s.lg!=='species'){ var o2=['DM','PP','PB','OT','DO','DS','NA'].filter(function(c){ return s.f.species.indexOf(c)<0; }); s.f.species=[o2[(Math.random()*o2.length)|0]]; } else if (!s.f.species && s.x!=='species' && s.lg!=='species'){ s.f.species=[['DM','PP','PB'][(Math.random()*3)|0]]; } else s.v=vs.filter(function(v){ return v!==s.v; })[0]; }
  return s;
}
function runReverse(){
  var L=labState(), pool=REV.slice().sort(function(){ return Math.random()-.5; }).slice(0,3);
  var steps=pool.map(function(t, n){ return { hints:['מה כתוב מתחת לגרף? זה המדד.','מה על הציר? ומה במקרא?','האם יש מסנן? תמונה של מין אחד בלבד, או כל המינים?'],
    render:function(api){
      var st=newState(t), q=questionFor(st), wrong=[], guard=0;
      while (wrong.length<2 && guard++<40){ var m=newState(mutate(t)); if (query(m).err) continue; var mq=questionFor(m); if (mq!==q && wrong.indexOf(mq)<0) wrong.push(mq); }
      html(api,'<p class="small">גרף '+(n+1)+' מתוך 3. גדעון מצא אותו בלי כותרת.</p>');
      var d=document.createElement('div'); d.className='cbox mini'; api.body.appendChild(d); drawChart(d, st, query(st));
      html(api,'<p><b>על איזו שאלה הגרף עונה?</b></p>');
      var all=[q].concat(wrong).sort(function(){ return Math.random()-.5; });
      opts(api, all, all.indexOf(q), function(){ api.fail('הגרף לא מראה את זה. מה המדד, מה בציר, ומי בתמונה?'); }, function(){ api.ok('נכון. ככה קוראים גרף: מדד, ציר, מקרא ומסנן.'); });
    }}; });
  var first = !L.rev;
  return puzzle({ title:'מה הגרף שואל?', sub:'גרפים בלי כותרת. מצאי את השאלה שכל אחד עונה עליה.', helper:'gid', wide:1, coins: first? 4 : 1, steps:steps })
    .then(function(){ L.rev=(L.rev||0)+1; save(); });
}

/* ---------- free: a question of your own ---------- */
function runFree(st0){
  var L=labState(), first=!L.mine.length;
  return puzzle({ title:'שאלה משלך', sub:'כל השדות פתוחים. בני גרף, והמחברת תנסח את השאלה שהוא עונה עליה.', helper:'tamar', wide:1, coins: first? 3 : 0,
    steps:[{ hints:[], render:function(api){
      html(api, st0? '<p>המסנן כבר מכוון למין שבחרת במגדיר. עכשיו גררי מדד לערכים ושדה לציר, ונסי לענות על מה שרצית לדעת.</p>' : '<p>בחרי משהו שמסקרן אותך: מין, עונה, סוג חלקה, שנה. נסי, החליפי ותראי מה משתנה.</p>');
      var b=builder(api.body, {fields:ALL_FIELDS, wells:['v','x','lg','f'], vis:['col','bar','line','card','table'], ds:'both', st:st0});
      var go=document.createElement('button'); go.className='go chk'; go.textContent='זו השאלה שלי'; api.body.appendChild(go);
      go.onclick=function(){ var r=query(b.st); if (r.err){ api.fail(QERR[r.err]||'עוד אין גרף.'); return; }
        var q=questionFor(b.st); if (L.mine.indexOf(q)<0) L.mine.unshift(q); L.mine=L.mine.slice(0,12); save(); go.remove();
        api.ok('"'+q+'" שאלה טובה. עכשיו: מה הגרף עונה? ומה הוא לא יכול לענות?','tamar'); };
    }}]});
}

/* ---------- the notebook tab ---------- */
function labHTML(){
  var L=labState(), done=LAB.filter(function(r){ return L.solved[r.id]; }).length;
  if (!G.f.ch2done) return '<h3>מחברת החקר</h3><p>המחברת נפתחת אחרי שהמים בוואדי יורדים, בפרק 2. שם בונים את הגרף הראשון.</p>';
  var h='<h3>מחברת החקר: '+done+' מתוך '+LAB.length+' שאלות</h3><p class="small">אנשים בעמק שואלים שאלות. כל שאלה: ניחוש, גרף שבונים מהשדות, ומסקנה. השאלות נפתחות לאורך הסיפור ומתקשות בהדרגה.</p><div class="lab">';
  LAB.forEach(function(r){ var open=labOpen(r), s=L.solved[r.id];
    h+='<button data-lab="'+r.id+'" class="'+(s?'own':'')+'" '+(open?'':'disabled')+'><span class="kind">'+'★'.repeat(r.lvl)+'<i>'+'★'.repeat(4-r.lvl)+'</i> '+LVL[r.lvl]+'</span><b>'+esc(open? r.q : 'שאלה נעולה')+'</b><span>'+(open? esc(NAMES[r.who])+(s? ' · נפתרה'+(s>1?' לבד':'') : '') : 'נפתחת '+NEED_HE[r.need])+'</span></button>'; });
  h+='</div><h3>אימון</h3><div class="lab">'+
    (G.f.ch3done? '<button data-lab="rev"><span class="kind">משחק</span><b>מה הגרף שואל?</b><span>שלושה גרפים בלי כותרת'+(L.rev? ' · שוחק '+L.rev+' פעמים':'')+'</span></button>' : '<button disabled><span class="kind">משחק</span><b>מה הגרף שואל?</b><span>נפתח אחרי פרק 3</span></button>')+
    (G.f.ch4done? '<button data-lab="free"><span class="kind">חופשי</span><b>שאלה משלך</b><span>כל השדות, כל הוויזואלים</span></button>' : '<button disabled><span class="kind">חופשי</span><b>שאלה משלך</b><span>נפתח אחרי פרק 4</span></button>')+'</div>';
  if (L.mine.length) h+='<h3>השאלות שלך</h3><ul class="mine">'+L.mine.map(function(q){ return '<li>'+esc(q)+'</li>'; }).join('')+'</ul>';
  return h;
}
function bindLab(body){
  body.querySelectorAll('[data-lab]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-lab'); closeMenu();
    if (id==='rev') runReverse(); else if (id==='free') runFree(); else runLab(id); }; });
}
