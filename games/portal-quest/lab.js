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
      hints:['באיזה חודש: מה על הציר?','חודש בציר X. ועל מי השאלה?','גררי "מין" למסנן, לחצי "כלום" ואז עכבר הכיס המדברי (PP).']},
   c:{ask:'מה התשובה לרוזה?', opts:['מיוני עד ספטמבר, כמעט פי עשרה מינואר','בינואר','אין הבדל בין החודשים'], ok:0,
      fb:['נכון. בקיץ, עונת הסופות, יש יותר עכברי כיס, גם במחסן.','בינואר הם כמעט לא נלכדים.','יש הבדל של פי עשרה.']}},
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
      hints:['מה מודדים כשהשאלה היא "כבד"?','משקל ממוצע, לפי חודש.','ומסנן: רק חולדת הקנגורו של מריאם (DM).']},
   c:{ask:'מה התשובה לקפיץ?', opts:['כמעט אין הבדל: בין 42 ל-45 גרם כל השנה','בחורף הן כבדות בהרבה','בקיץ הן כבדות בהרבה'], ok:0,
      fb:['נכון. גם "אין הבדל" היא תוצאה, והיא חוסכת מסקנה שגויה.','ההפרש הגדול הוא 3 גרם. זה לא "בהרבה".','ההפרש הגדול הוא 3 גרם.']}},
  {id:'otgone', lvl:2, need:'ch3done', who:'neta', title:'איפה עכבר החגבים?',
   q:'האם עכבר החגבים הדרומי נעלם מהעמק?',
   b:{fields:['year','species','treatment','caps','rate'], wells:['v','x','f'], vis:['col','line'], need:{v:['rate','caps'], x:['year'], f:{species:['OT']}, vis:['col','line']},
      msgs:{f:'השאלה רק על עכבר החגבים הדרומי (OT).', x:{treatment:'"נעלם" זו שאלה על זמן.'}},
      hints:['"נעלם" זו שאלה על זמן.','שנה בציר X, לכידות לחלקה בסבב בערכים.','ומסנן: רק עכבר החגבים הדרומי (OT).']},
   c:{ask:'מה אפשר לומר?', opts:['מ-2025 לא נלכד. אבל ב-2021 כמעט נעלם, וב-2023 היה בשיא','הוא נכחד','הוא אף פעם לא היה נפוץ בעמק'], ok:0,
      fb:['נכון. לא נלכד זה לא אומר שאיננו, וכבר היו לו שנים כאלה.','"נכחד" זו מסקנה שהנתונים לא מראים.','ב-2023: 1.2 לכידות לחלקה בסבב, השיא שלו בעשור.']}},
  {id:'dofence', lvl:3, need:'ch4done', who:'tamar', title:'גם אורד?',
   q:'האם הגדר עוצרת גם את חולדת הקנגורו של אורד?',
   predict:['כן','לא','אולי חלקית'],
   b:{fields:['year','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','bar','line'], need:{v:['rate'], x:['treatment'], lg:[null], f:{species:['DO']}, vis:['col','bar']},
      msgs:{v:{caps:'מספר החלקות בכל טיפול שונה: 10, 8 ו-6. איזה מדד מתקן?'}, f:'השאלה רק על חולדת הקנגורו של אורד (DO).', lg:{_:'יש מין אחד בשאלה. המקרא לא נחוץ.'}},
      hints:['משווים סוגי חלקות. מה בציר?','טיפול בציר X, לכידות לחלקה בסבב בערכים.','ומסנן: רק חולדת הקנגורו של אורד (DO).']},
   c:{ask:'מה התשובה?', opts:['כן: 0.63 בביקורת, 0.028 בחלקות הניסוי','לא, היא עוברת בחורים','אי אפשר לדעת'], ok:0,
      fb:['נכון. גם היא חולדת קנגורו, וגם היא גדולה מהחורים.','0.028 מול 0.63. הגדר עוצרת אותה.','בניסוי הזה אפשר. משווים לביקורת.']}},
  {id:'pffence', lvl:3, need:'ch4done', who:'sahar', title:'העכבר הקטן ביותר',
   q:'האם עכבר הכיס המשיי נלכד יותר בחלקות הניסוי, שהגדר בהן חוסמת מכרסמים גדולים?',
   predict:['כן, כמו עכבר הכיס של ביילי','לא','אי אפשר לדעת'],
   b:{fields:['species','treatment','caps','rate','wgt'], wells:['v','x','lg','f'], vis:['col','bar','table'], need:{v:['rate'], x:['treatment'], f:{species:['PF']}, vis:['col','bar','table']},
      msgs:{v:{caps:'מספר החלקות בכל טיפול שונה. איזה מדד מתקן?'}, f:'השאלה רק על עכבר הכיס המשיי (PF).'},
      hints:['משווים סוגי חלקות.','טיפול בציר X, לכידות לחלקה בסבב בערכים.','ומסנן: רק עכבר הכיס המשיי (PF).']},
   c:{ask:'מה אפשר לומר?', opts:['נראה שכן: 0.086 מול 0.004. אבל זה רק 101 לכידות, כדאי לבדוק בעוד שנים','לא, אין הבדל','כן, וזו הוכחה חותכת'], ok:0,
      fb:['נכון. כיוון ברור, אבל מדגם קטן. לכן ממשיכים למדוד.','יש הבדל גדול ביחס. השאלה כמה לסמוך עליו.','101 לכידות זה מעט. "חותכת" זו מילה חזקה מדי.']}},
  {id:'dropall', lvl:3, need:'ch5done', who:'gid', title:'הירידה של 2025',
   q:'האם הירידה של 2025 קרתה בכל סוגי החלקות?',
   predict:['רק בחלקות הביקורת','בכל סוגי החלקות','רק בחלקות המגודרות'],
   b:{fields:['year','month','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','line'], need:{v:['rate'], x:['year'], lg:['treatment'], vis:['line','col']},
      msgs:{lg:{none:'השאלה משווה סוגי חלקות. כל סוג צריך צבע.', species:'השאלה על סוגי חלקות, לא על מינים.'}, v:{caps:'מספר החלקות בכל טיפול שונה.'}},
      hints:['שינוי לאורך זמן, בכמה קבוצות.','שנה בציר X, טיפול במקרא.','לכידות לחלקה בסבב בערכים, קו.']},
   c:{ask:'מה התשובה לגדעון?', opts:['כן, בכל שלושת סוגי החלקות. זו ירידה של כל העמק, לא של הגדרות','רק בחלקות הביקורת','רק בחלקות המגודרות'], ok:0,
      fb:['נכון. כשכל הקבוצות יורדות יחד, הסיבה כנראה משותפת לכולן.','גם המגודרות ירדו: מ-14.4 ל-1.8.','גם הביקורת ירדה: מ-14.9 ל-2.1.']}},
  {id:'y2026', lvl:4, need:'ch5done', who:'gid', title:'מוקדם לחגוג?',
   q:'האם 2026 כבר טובה יותר מ-2025?',
   predict:['כן','לא','מוקדם לדעת'],
   b:{fields:['year','month','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','line','table'], need:{v:['rate'], x:['year'], lg:[null], f:{year:[2025,2026], month:[1,2,3,4,5]}, vis:['col','table']},
      msgs:{f:{year:'השאלה על 2025 ו-2026 בלבד.', month:'ב-2026 היו סבבים רק עד מאי. אם משווים את כל 2025, משווים חורף מול קיץ. סנני לאותם חודשים.'}, v:{caps:'ב-2026 היו רק חמישה סבבים. איזה מדד מתקן?'}},
      hints:['כמה חודשים של 2026 כבר נמדדו?','השוואה הוגנת: אותם חודשים בשתי השנים.','מסנן שנה: 2025 ו-2026. מסנן חודש: ינואר עד מאי.']},
   c:{ask:'מה התשובה?', opts:['באותם חודשים 2026 קצת גבוהה: 2.3 מול 1.6. אבל הקיץ עוד לפניה, אז מוקדם לקבוע','2026 כבר הצילה את העמק','2026 גרועה יותר'], ok:0,
      fb:['נכון. השוואה הוגנת, ומסקנה זהירה.','2.3 זה עדיין רחוק מ-12.8 של 2023.','באותם חודשים היא גבוהה יותר.']}},
  {id:'storm', lvl:3, need:'ch3done', who:'dor', run:'storm', title:'אחרי השיטפון',
   q:'דור חושש שהשיטפון הטביע את המכרסמים. האם אחרי יום של גשם כבד נלכדים פחות בסבב הבא?',
   predict:['כן, אחרי סופה נלכדים פחות','אין הבדל עקבי','דווקא יותר']},
  {id:'rain', lvl:4, need:'ch5done', who:'eli', run:'rain', title:'אחרי הגשם',
   q:'אלי טוען: אחרי שנה גשומה, בשנה שאחריה נלכדים יותר מכרסמים. האם הגשם של שנה אחת קשור ללכידות של השנה הבאה?',
   predict:['כן, אחרי שנה גשומה נלכדים יותר','אין קשר','דווקא פחות']}
];
var LVL = ['','קל','בינוני','מאתגר','חוקרת'];
var NEED_HE = {ch2done:'אחרי פרק 2', ch3done:'אחרי פרק 3', ch4done:'אחרי פרק 4', ch5done:'אחרי פרק 5'};
function labState(){ if (!G.lab) G.lab={solved:{}, mine:[], rev:0}; return G.lab; }
function labOpen(r){ return !!G.f[r.need]; }

function runLab(id){
  var r=LAB.filter(function(q){ return q.id===id; })[0];
  if (r.br && !window.BRFSS) return brLoad().then(function(){ return runLab(id); }, function(){ toast('לא הצלחתי לטעון את נתוני BRFSS. נסו שוב.'); });
  var L=labState(), first=!L.solved[id];
  if (r.run) return RELATE[r.run](r, first).then(function(res){ L.solved[id]=Math.max(L.solved[id]||0, res.alone?2:1); save(); });
  var steps=[];
  steps.push({ hints:[], render:function(api){ html(api,'<p class="bq big"><span>שאלת החקר · '+LVL[r.lvl]+'</span>'+esc(r.q)+'</p>'+(r.intro? '<p>'+esc(r.intro)+'</p>' : '')+more('איך ניגשים?','מה מודדים, לפי מה מחלקים, ועל מי מסתכלים. ואחרי הגרף: מה הוא מראה, ומה לא.')); api.ok(null,null,'מתחילים'); } });
  if (r.predict) steps.push(stepPredict({ q:r.q, opts:r.predict }));
  steps.push(stepBuild({ who:r.who, q:r.q, fields:r.b.fields, wells:r.b.wells, vis:r.b.vis, ds:r.b.ds, st:r.b.st, need:r.b.need, msgs:r.b.msgs, hints:r.b.hints, okMsg:'זה הגרף. עכשיו לקרוא אותו.' }));
  steps.push(stepConclude({ predict:r.predict, ask:r.c.ask, opts:r.c.opts, ok:r.c.ok, fb:r.c.fb, okWho:r.who }));
  var ctx={};
  return puzzle({ track:'lab:'+r.id, title:r.title, sub:NAMES[r.who]+' שואל'+(['rosa','tamar','neta'].indexOf(r.who)>=0?'ת':'')+'. מחברת החקר, '+LVL[r.lvl]+'.', helper:r.who, wide:1, ctx:ctx, coins: first? 3+r.lvl : 0, steps:steps })
    .then(function(res){ L.solved[id]=Math.max(L.solved[id]||0, res.alone?2:1);
      if (ctx.built){ L.built=L.built||{}; var b=ctx.built; L.built[id]={ds:b.ds, x:b.x, v:b.v, lg:b.lg, f:b.f, vis:b.vis}; }
      save(); if (first && ctx.built) return pbiCard(id); });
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
      if (n===0) api.lead('gid','מצאתי גרפים בלי כותרת. על מה הם עונים?');
      var d=document.createElement('div'); d.className='cbox mini'; api.body.appendChild(d); drawChart(d, st, query(st));
      html(api,'<p class="ask">על איזו שאלה הגרף עונה?</p>');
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
      api.lead('tamar', st0? 'המסנן כבר מכוון למין. גררי מדד ושדה, ותראי מה יוצא.' : 'בחרי מה שמסקרן אותך. נסי, החליפי ותראי מה משתנה.');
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
  var h='<h3>מחברת החקר: '+done+' מתוך '+LAB.length+' שאלות</h3><p class="small">ניחוש, גרף, מסקנה. שאלות חדשות נפתחות לאורך הסיפור.</p><div class="lab">';
  LAB.forEach(function(r){ var open=labOpen(r), s=L.solved[r.id];
    h+='<button data-lab="'+r.id+'" class="'+(s?'own':'')+'" '+(open?'':'disabled')+'><span class="kind">'+'★'.repeat(r.lvl)+'<i>'+'★'.repeat(4-r.lvl)+'</i> '+LVL[r.lvl]+'</span><b>'+esc(open? r.q : 'שאלה נעולה')+'</b><span>'+(open? esc(NAMES[r.who])+(s? ' · נפתרה'+(s>1?' לבד':'') : '') : 'נפתחת '+NEED_HE[r.need])+'</span></button>'; });
  h+='</div><h3>אימון</h3><div class="lab">'+
    (G.f.ch3done? '<button data-lab="rev"><span class="kind">משחק</span><b>מה הגרף שואל?</b><span>שלושה גרפים בלי כותרת'+(L.rev? ' · שוחק '+L.rev+' פעמים':'')+'</span></button>' : '<button disabled><span class="kind">משחק</span><b>מה הגרף שואל?</b><span>נפתח אחרי פרק 3</span></button>')+
    (G.f.ch4done? '<button data-lab="free"><span class="kind">חופשי</span><b>שאלה משלך</b><span>כל השדות, כל הוויזואלים</span></button>' : '<button disabled><span class="kind">חופשי</span><b>שאלה משלך</b><span>נפתח אחרי פרק 4</span></button>')+'</div>';
  var pb=LAB.filter(function(r){ return L.built && L.built[r.id]; });
  if (pb.length) h+='<h3>אותה שאלה ב-Power BI</h3><p class="small">הגרף שבנית, ואיפה כל בחירה נמצאת בתוכנה.</p><div class="lab">'+pb.map(function(r){ return '<button data-pbi="'+r.id+'"><span class="kind">Power BI</span><b>'+esc(r.title)+'</b></button>'; }).join('')+'</div>';
  if (L.mine.length) h+='<h3>השאלות שלך</h3><ul class="mine">'+L.mine.map(function(q){ return '<li>'+esc(q)+'</li>'; }).join('')+'</ul>';
  h+='<details class="teach"><summary>סיכום להגשה למורה</summary><p class="small">מעתיקים ומדביקים במודל או שולחים למורה. הסיכום נבנה מהדפדפן הזה בלבד, ואין בו שם. כתבו את שמכם מעליו.</p>'+
    '<textarea id="labSum" readonly rows="9" aria-label="סיכום מחברת החקר">'+esc(labSummary())+'</textarea><button class="go" id="labCopy">העתקה</button> <span id="labCopied" class="small" aria-live="polite"></span></details>';
  return h;
}
// A short readable export of the notebook for the teacher (issue #15): no server, no names.
// solved 2 = first try without hints, 1 = solved after a hint or a correction.
function labSummary(){
  var L=labState(), open=LAB.filter(labOpen), solved=LAB.filter(function(r){ return L.solved[r.id]; }), alone=LAB.filter(function(r){ return L.solved[r.id]===2; });
  var d=new Date(), lines=['מחברת החקר, לילות מלכודת · '+d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear(),
    'שאלות שנפתרו: '+solved.length+' מתוך '+LAB.length+' ('+open.length+' פתוחות כרגע). מהן בניסיון ראשון ובלי רמזים: '+alone.length+'.', ''];
  LAB.forEach(function(r){ var s=L.solved[r.id];
    lines.push((s===2? '✓✓ ' : s? '✓ ' : labOpen(r)? '○ ' : '🔒 ')+r.title+' ('+LVL[r.lvl]+'): '+(s===2? 'בניסיון ראשון, בלי רמזים' : s? 'נפתרה אחרי רמז או תיקון' : labOpen(r)? 'עוד לא נפתרה' : 'נעולה')); });
  lines.push('', 'מה הגרף שואל: '+(L.rev? 'שוחק '+L.rev+' פעמים' : 'עוד לא שוחק')+'.');
  lines.push(L.mine.length? 'השאלות שלי:' : 'השאלות שלי: עוד אין.');
  L.mine.forEach(function(q){ lines.push('• '+q); });
  return lines.join('\n');
}
function bindLab(body){
  body.querySelectorAll('[data-lab]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-lab'); closeMenu();
    if (id==='rev') runReverse(); else if (id==='free') runFree(); else runLab(id); }; });
  body.querySelectorAll('[data-pbi]').forEach(function(b){ b.onclick=function(){ closeMenu(); pbiCard(b.getAttribute('data-pbi')); }; });
  var cp=body.querySelector('#labCopy'); if (cp) cp.onclick=function(){ var t=body.querySelector('#labSum'), m=body.querySelector('#labCopied');
    function ok(){ m.textContent='הועתק.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(ok, function(){ t.select(); m.textContent='סמנו והעתיקו ידנית (Ctrl+C).'; });
    else { t.select(); try { document.execCommand('copy'); ok(); } catch(e){ m.textContent='סמנו והעתיקו ידנית (Ctrl+C).'; } } };
}

/* ---------- relationships between phenomena: rain and captures (data outside the cube) ---------- */
// Two questions about how one thing goes with another. Their data come from the weather file too
// (RAIN_YEARS and STORMS in data.js), so they have their own small chart instead of the builder.
function toggles(api, list, on, onChange){
  var w=document.createElement('div'); w.className='fv tg';
  list.forEach(function(t){ var b=document.createElement('button'); b.className='fvb'; b.setAttribute('aria-pressed', !!on[t[0]]); b.textContent=(on[t[0]]?'✓ ':'')+t[1];
    b.onclick=function(){ on[t[0]]=!on[t[0]]; b.setAttribute('aria-pressed', on[t[0]]); b.classList.toggle('on', on[t[0]]); b.textContent=(on[t[0]]?'✓ ':'')+t[1]; tone(on[t[0]]?600:400,'triangle',.04,.04); onChange(); };
    if (on[t[0]]) b.classList.add('on'); w.appendChild(b); });
  api.body.appendChild(w); return w;
}
function seg(api, list, cur, onPick){
  var w=document.createElement('div'); w.className='seg';
  list.forEach(function(t){ var b=document.createElement('button'); b.textContent=t[1]; b.setAttribute('aria-pressed', cur===t[0]);
    b.onclick=function(){ w.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x===b); }); tone(600,'triangle',.05,.04); onPick(t[0]); }; w.appendChild(b); });
  api.body.appendChild(w); return w;
}
// pts: [{x, y, lab, hi}]
function drawScatter(el, pts, xl, yl){
  var W=Math.max(260, Math.min(680, el.clientWidth||520)), H=250, pl=44, pr=14, pt=12, pb=40, pW=W-pl-pr, pH=H-pt-pb;
  var TX=ticks(Math.max.apply(null, pts.map(function(p){ return p.x; }))), TY=ticks(Math.max.apply(null, pts.map(function(p){ return p.y; })));
  var svg='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img">', g;
  for (g=0;g<=TY.n;g++){ var gy=pt+pH-pH*g/TY.n; svg+='<line x1="'+pl+'" y1="'+gy+'" x2="'+(W-pr)+'" y2="'+gy+'" class="grid"/><text x="'+(pl-6)+'" y="'+(gy+4)+'" class="ax" text-anchor="end">'+fmtAx(TY.step*g)+'</text>'; }
  for (g=0;g<=TX.n;g++){ var gx=pl+pW*g/TX.n; svg+='<text x="'+gx+'" y="'+(pt+pH+15)+'" class="ax" text-anchor="middle">'+fmtAx(TX.step*g)+'</text>'; }
  svg+='<text x="'+(pl+pW/2)+'" y="'+(H-4)+'" class="lb" text-anchor="middle" direction="rtl">'+svgEsc(xl)+'</text>';
  pts.forEach(function(p, i){ var px=pl+pW*p.x/TX.max, py=pt+pH-pH*p.y/TY.max;
    svg+='<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="'+(p.hi?5.5:4)+'" fill="'+(p.hi?'#2a1d14':'#257de0')+'" fill-opacity="'+(p.hi?1:.75)+'" stroke="#fff" stroke-width="1.2"><title>'+svgEsc(p.lab+': '+p.x+' מ"מ, '+fmt(p.y,'rate'))+'</title></circle>';
    if (p.hi){ var anc = px>W-60? 'end' : (px<pl+40? 'start' : 'middle'); svg+='<text x="'+px.toFixed(1)+'" y="'+(py-9).toFixed(1)+'" class="vl" text-anchor="'+anc+'">'+svgEsc(p.lab)+'</text>'; } });
  el.innerHTML=svg+'</svg><p class="cunit">כל נקודה היא שנה · גובה: '+esc(yl)+'</p>';
}
function stormLabel(s){ return s[0]+' · '+s[1]+' מ"מ'; }
// rows: STORMS rows. Two bars per storm: the survey before (blue) and the survey after (orange).
function drawStorms(el, rows){
  var W=Math.max(260, Math.min(680, el.clientWidth||520)), rowH=26, L=120, H=rows.length*rowH+26, pw=W-L-40;
  var TK=ticks(Math.max.apply(null, rows.map(function(s){ return Math.max(s[2], s[4]); }))), g;
  var svg='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img">';
  for (g=0;g<=TK.n;g++){ var gx=W-L-pw*g/TK.n; svg+='<line x1="'+gx+'" y1="4" x2="'+gx+'" y2="'+(H-22)+'" class="grid"/><text x="'+gx+'" y="'+(H-8)+'" class="ax" text-anchor="middle">'+fmtAx(TK.step*g)+'</text>'; }
  rows.forEach(function(s, i){ var y=4+i*rowH;
    svg+='<text x="'+(W-4)+'" y="'+(y+rowH/2+4)+'" class="lb" text-anchor="start" direction="rtl">'+svgEsc(stormLabel(s))+'</text>';
    [[s[2],'#257de0','לפני'],[s[4],'#c4572c','אחרי']].forEach(function(b, j){ var bw=pw*b[0]/TK.max, by=y+3+j*10, x0=W-L-bw;
      svg+='<rect x="'+x0.toFixed(1)+'" y="'+by+'" width="'+bw.toFixed(1)+'" height="9" rx="2" fill="'+b[1]+'" class="growx" style="animation-delay:'+(i*30)+'ms"><title>'+svgEsc(s[0]+', '+b[2]+': '+b[0])+'</title></rect>';
      svg+='<text x="'+(x0-3).toFixed(1)+'" y="'+(by+8)+'" class="vl" text-anchor="end">'+b[0]+'</text>'; }); });
  var down=rows.filter(function(s){ return s[4]<s[2]; }).length;
  el.innerHTML='<div class="lgd"><span><i style="background:#257de0"></i>הסבב שלפני הסופה</span><span><i style="background:#c4572c"></i>הסבב שאחרי הסופה</span></div>'+svg+
    '</svg><p class="cunit">לכידות בסבב · '+rows.length+' סופות: אחרי '+down+' נלכדו פחות, אחרי '+(rows.length-down)+' נלכדו יותר</p>';
}
function introStep(r){ return { hints:[], render:function(api){ html(api,'<p class="bq big"><span>שאלת החקר · '+LVL[r.lvl]+' · קשר בין תופעות</span>'+esc(r.q)+'</p>'+more('איך ניגשים?','שני דברים שנמדדו בנפרד: גשם ולכידות. בודקים אם הם משתנים יחד. ואחרי הגרף: האם אחד גורם לשני, או שרק הלכו יחד?')); api.ok(null,null,'מתחילים'); } }; }
function readStep(o){ return { hints:o.hints||[], render:function(api){
  if (o.lead) html(api,'<p class="small">'+esc(o.lead)+'</p>');
  if (o.chart){ var d=document.createElement('div'); d.className='cbox mini'; api.body.appendChild(d); o.chart(d); }
  html(api,'<p class="ask">'+esc(o.ask)+'</p>');
  opts(api, o.opts, o.ok, function(k){ api.fail(o.fb[k], o.who); }, function(){ api.ok(o.fb[o.ok], o.who); });
}}; }
var RAIN_X = { rain:'גשם באותה שנה (מ"מ)', prev:'גשם בשנה הקודמת (מ"מ)' };
function rainPts(c){
  return RAIN_YEARS.filter(function(r){ return !(c.clean.gauge && (c.x==='rain'? r[2] : r[4])>0) && !(c.clean.y2020 && r[0]===2020); })
    .map(function(r){ return {x: c.x==='rain'? r[1] : r[3], y:r[5], lab:String(r[0]), hi:(c.mark||[]).indexOf(r[0])>=0}; });
}
function stormRows(c){ return STORMS.filter(function(s){ return !(c.clean.late && s[6]>60) && !(c.clean.part && (s[3]<24 || s[5]<24)); }); }
var RELATE = {
  rain: function(r, first){
    var cfg={x:null, clean:{gauge:false, y2020:false}};
    return puzzle({ track:'lab:'+r.id, title:r.title, sub:'אלי שואל. מחברת החקר, '+LVL[r.lvl]+'. הנתונים: מד הגשם של התחנה ולכידות לחלקה בסבב, 1990 עד 2025.', helper:'sahar', wide:1, ctx:{}, coins: first? 3+r.lvl : 0, steps:[
      introStep(r),
      stepPredict({ q:r.q, opts:r.predict }),
      { hints:['יש כאן שני מספרים לכל שנה. איזה גרף מראה אם הם הולכים יחד?','קו ועמודות מראים מדד אחד לאורך הזמן.','פיזור: כל שנה נקודה, ציר אחד לגשם וציר אחד ללכידות.'], render:function(api){
        api.lead('eli','שלושים שנה אני רואה את זה אצל הציפורים: שנה של גשם, ובשנה שאחריה הכול מלא. אצל המכרסמים זה אותו דבר?');
        html(api,'<p class="ask">באיזה ויזואל בודקים אם שני מספרים הולכים יחד?</p>');
        opts(api, ['פיזור: כל שנה נקודה, גשם בציר אחד ולכידות בשני','קו: לכידות לפי שנה','עמודות: גשם לפי שנה'], 0,
          function(k){ api.fail(k===1? 'קו מראה מדד אחד לאורך השנים. כאן יש שניים.' : 'עמודות של גשם לא אומרות כלום על המכרסמים.'); },
          function(){ api.ok('פיזור. אם הנקודות עולות משמאל לימין, שני המספרים גדלים יחד.','sahar'); });
      }},
      { hints:['אלי מדבר על השנה שאחרי הגשם. איזה גשם צריך להיות בציר?','גשם בשנה הקודמת. ועכשיו הטבלה: יש שנים שבהן מד הגשם לא מדד חלק מהחודשים.','סמני "להוציא שנים שבהן מד הגשם לא מדד חלק מהחודשים". 2002 לא הייתה יבשה, פשוט לא מדדו.'], render:function(api){
        html(api,'<p class="small">חלק מטבלת הגשם. שורה לכל שנה:</p><div class="scroll"><table class="row1"><tr><th>שנה</th><th>גשם באותה שנה (מ"מ)</th><th>חודשים בלי מדידה</th><th>גשם בשנה הקודמת (מ"מ)</th><th>חודשים בלי מדידה בשנה הקודמת</th><th>לכידות לחלקה בסבב</th></tr>'+
          RAIN_YEARS.filter(function(x){ return x[0]>=2001 && x[0]<=2004; }).map(function(x){ return '<tr><td>'+x[0]+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td><td>'+x[3]+'</td><td>'+x[4]+'</td><td>'+fmt(x[5],'rate')+'</td></tr>'; }).join('')+'<tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr></table></div>');
        html(api,'<p class="ask">ציר X: איזה גשם?</p>');
        seg(api, [['rain',RAIN_X.rain],['prev',RAIN_X.prev]], null, function(k){ cfg.x=k; draw(); });
        html(api,'<p class="ask">ניקוי:</p>');
        toggles(api, [['gauge','להוציא שנים שבהן מד הגשם לא מדד חלק מהחודשים'],['y2020','להוציא את 2020']], cfg.clean, draw);
        var box=document.createElement('div'); box.className='cbox'; api.body.appendChild(box);
        function draw(){ if (!cfg.x){ box.innerHTML='<p class="cmsg">בחרי מה יהיה בציר X.</p>'; return; } cfg.mark=[2003,2007,2025]; drawScatter(box, rainPts(cfg), RAIN_X[cfg.x], 'לכידות לחלקה בסבב'); }
        draw();
        var go=document.createElement('button'); go.className='go chk'; go.textContent='בדיקה: הגרף עונה על השאלה?'; api.body.appendChild(go);
        go.onclick=function(){
          if (!cfg.x) return api.fail('מה בציר X? עוד לא בחרת.');
          if (cfg.x==='rain') return api.fail('זה הגשם של אותה שנה. אלי מדבר על השנה שאחרי: הגשם צריך זמן להפוך לזרעים, והמכרסמים צריכים זמן להתרבות.');
          if (!cfg.clean.gauge) return api.fail('תסתכלי על 2003. לפי הגרף, לפניה ירדו רק 25 מ"מ. אבל ב-2002 מד הגשם לא מדד 11 חודשים. שנה כזו נראית יבשה רק כי לא מדדו.');
          go.remove(); api.body.querySelectorAll('.seg button, .tg button').forEach(function(x){ x.disabled=true; });
          api.ok(cfg.clean.y2020? 'עכשיו כל נקודה היא שנה שבה הגשם נמדד באמת. גם 2020, עם שני סבבים בלבד, בחוץ.' : 'עכשיו כל נקודה היא שנה שבה הגשם נמדד באמת.','sahar');
        };
      }},
      readStep({ chart:function(d){ drawScatter(d, rainPts({x:'prev', clean:cfg.clean, mark:[2007,2013]}), RAIN_X.prev, 'לכידות לחלקה בסבב'); },
        ask:'מה הקשר בין הגשם של השנה הקודמת ללכידות?', opts:['חיובי אבל לא חזק: אחרי שנה גשומה בדרך כלל נלכדים יותר, ויש לא מעט חריגות','חזק כמעט מושלם: כל שנה גשומה מביאה שיא','אין שום קשר'], ok:0,
        fb:['נכון. הענן עולה, אבל מפוזר. 2007 באה אחרי 393 מ"מ והגיעה לשיא של כל השנים, 17.0. ו-2013 באה אחרי 103 מ"מ בלבד, ובכל זאת הייתה מעל רוב השנים.','תסתכלי על 2013: לפניה ירדו רק 103 מ"מ, ובכל זאת 6.3, יותר מרוב השנים.','הענן עולה משמאל לימין. למשל 2007: אחרי 393 מ"מ, 17.0 לכידות לחלקה בסבב.'],
        hints:['לאן הענן הולך משמאל לימין?','עולה, אבל הנקודות רחוקות מקו ישר.','הראשונה.'] }),
      readStep({ lead:'אותו גרף, עם הגשם של אותה שנה במקום הגשם של השנה הקודמת:', chart:function(d){ drawScatter(d, rainPts({x:'rain', clean:cfg.clean, mark:[]}), RAIN_X.rain, 'לכידות לחלקה בסבב'); },
        ask:'מה ההבדל בין שני הגרפים?', opts:['עם הגשם של אותה שנה כמעט אין קשר. הגשם משפיע באיחור של שנה','אין הבדל, זה אותו קשר','עם הגשם של אותה שנה הקשר חזק יותר'], ok:0,
        fb:['נכון. גשם הופך לצמחים, הצמחים לזרעים, והזרעים לגורים. כל זה לוקח חודשים.','תשווי לגרף הקודם. כאן הענן כמעט שטוח.','כאן הענן אפילו יורד קצת. הקשר החזק יותר הוא עם השנה הקודמת.'],
        hints:['השווי את הכיוון של שני העננים.','כאן הענן כמעט שטוח.','הראשונה.'] }),
      readStep({ ask:'אפשר לומר שהגשם גורם לכך שיש יותר מכרסמים?', opts:['יש הסבר סביר, אבל זו תצפית: אף אחד לא שלט בגשם, ויש עוד דברים שמשפיעים','כן, הקשר מוכיח את זה','לא, אין שום דרך לדעת'], ok:0,
        fb:['נכון. כדי לומר "בגלל" צריך ניסוי, כמו הגדרות. כאן רק צפינו, ו-2025 מזכירה שיש עוד גורמים: היא באה אחרי שנה רגילה ונפלה לשפל.','קשר לא מוכיח סיבה. אולי משהו אחר, כמו טמפרטורה, הולך יחד עם הגשם.','אפשר להמשיך לבדוק: עוד שנים, מדידה של זרעים, השוואה בין אזורים. עד אז זו השערה טובה.'],
        hints:['מי קבע כמה גשם ירד?','בגדרות החוקרים קבעו מי נכנס. בגשם אף אחד לא קבע.','הראשונה.'] })
    ]});
  },
  storm: function(r, first){
    var cfg={clean:{late:false, part:false}};
    return puzzle({ track:'lab:'+r.id, title:r.title, sub:'דור שואל. מחברת החקר, '+LVL[r.lvl]+'. הנתונים: 18 הימים הגשומים ביותר מאז 1989, והסבבים שלפניהם ואחריהם.', helper:'dor', wide:1, ctx:{}, coins: first? 3+r.lvl : 0, steps:[
      introStep(r),
      stepPredict({ q:r.q, opts:r.predict }),
      { hints:['השוואה הוגנת: אותו מאמץ לפני ואחרי, וזמן קצר אחרי הסופה.','תסתכלי בטבלה על עמודת הימים ועל עמודות החלקות.','סמני את שני הניקויים: סופות שהסבב אחריהן היה אחרי יותר מחודשיים, וסבבים שלא נבדקו בהם כל 24 החלקות.'], render:function(api){
        api.lead('dor','מאז 1989 היו כאן 18 ימים עם 30 מ"מ גשם ויותר. לכל אחד רשמתי את הסבב שלפניו ואת הסבב שאחריו.');
        html(api,'<div class="scroll"><table class="row1"><tr><th>תאריך</th><th>גשם ביום (מ"מ)</th><th>לכידות לפני</th><th>חלקות לפני</th><th>לכידות אחרי</th><th>חלקות אחרי</th><th>ימים עד הסבב</th></tr>'+
          STORMS.map(function(s){ return '<tr><td>'+s[0]+'</td><td>'+s.slice(1).join('</td><td>')+'</td></tr>'; }).join('')+'</table></div>');
        html(api,'<p class="ask">ניקוי: אילו סופות לא מתאימות להשוואה?</p>');
        toggles(api, [['late','להוציא סופות שאחריהן עברו יותר מחודשיים עד הסבב'],['part','להוציא סופות שבאחד הסבבים שלהן לא נבדקו כל 24 החלקות']], cfg.clean, draw);
        var box=document.createElement('div'); box.className='cbox'; api.body.appendChild(box);
        function draw(){ drawStorms(box, stormRows(cfg)); }
        draw();
        var go=document.createElement('button'); go.className='go chk'; go.textContent='בדיקה: ההשוואה הוגנת?'; api.body.appendChild(go);
        go.onclick=function(){
          if (!cfg.clean.late) return api.fail('תסתכלי על מרץ 2020: הסבב הבא היה רק אחרי 464 ימים, בגלל הקורונה. מה שהשתנה בזמן הזה כבר לא קשור לסופה.');
          if (!cfg.clean.part) return api.fail('בחלק מהסבבים נבדקו רק 12 או 16 חלקות מתוך 24. שם נלכדו פחות כי חיפשו פחות, לא בגלל הסופה.');
          go.remove(); api.body.querySelectorAll('.tg button').forEach(function(x){ x.disabled=true; });
          api.ok('עכשיו כל סופה נמדדת באותו מאמץ, לפני ואחרי.','dor');
        };
      }},
      readStep({ chart:function(d){ drawStorms(d, stormRows(cfg)); }, who:'dor',
        ask:'אחרי סופה כבדה נלכדים פחות?', opts:['לא באופן עקבי: אחרי 7 סופות נלכדו פחות, ואחרי 6 נלכדו יותר','כן, אחרי כל סופה יש ירידה','כן, וככל שהסופה כבדה יותר הירידה גדולה יותר'], ok:0,
        fb:['נכון. סופה אחת לא מסבירה את השינוי.','תסתכלי על אוקטובר 2006: אחרי הסופה נלכדו כמעט פי שניים.','הסופה הכבדה ביותר, 67 מ"מ בספטמבר 2014, הורידה מ-303 ל-235. אחרי 40 מ"מ ביוני 2025 הירידה הייתה גדולה בהרבה: מ-126 ל-34.'],
        hints:['ספרי: אחרי כמה סופות הפס הכתום קצר מהכחול?','מתחת לגרף כתוב כמה ירדו וכמה עלו.','הראשונה.'] }),
      readStep({ who:'dor', ask:'שש מתוך שבע הירידות באו אחרי סופות של אוגוסט עד נובמבר. מה עוד משתנה בחודשים האלה?', opts:['העונה: בסתיו נלכדים פחות עכברי כיס בכל שנה, גם בלי סופה','שום דבר. זו הוכחה שהסופות מזיקות','המלכודות'], ok:0,
        fb:['נכון. כשהעונה משתנה יחד עם הסופה, קשה להפריד ביניהן. משהו שלישי מזיז את המספר.','אם בכל סתיו יש ירידה, גם בלי סופה, אי אפשר לתלות אותה רק בסופה.','המלכודות אותן מלכודות כל השנה.'],
        hints:['זוכרת את השאלה של רוזה על עכברי הכיס?','עכבר הכיס המדברי נלכד הרבה בקיץ ומעט בחורף.','הראשונה.'] }),
      readStep({ who:'dor', ask:'אז מה אפשר לומר על השיטפון של השנה?', opts:['שאחרי סופות קודמות לא הייתה ירידה עקבית. כדי לדעת, מחכים לסבב הבא וסופרים','ברור שהם טבעו','ברור שלא קרה להם כלום'], ok:0,
        fb:['נכון. אז אני לא מתאבל מראש. מחכה לסבב.','"ברור" שוב. מה הנתונים מראים על סופות קודמות?','גם "ברור שלא" זה ניחוש. כל עוד לא ספרנו, לא יודעים.'],
        hints:['מה קרה אחרי הסופות הקודמות?','לפעמים ירידה, לפעמים עלייה.','הראשונה.'] })
    ]});
  }
};

/* ---------- the same question in Power BI (issue #13) ---------- */
// Built from the chart the student actually made. Each choice is mapped to its place in
// Power BI Desktop, with one transfer question chosen to fit the chart. Skippable, no coins.
var PBI_WELL = { v:'ערכים (Y-axis / Values)', x:'ציר X (X-axis)', lg:'מקרא (Legend)', f:'חלונית המסננים (Filters on this visual)' };
var PBI_VIS = { col:'Clustered column chart', bar:'Clustered bar chart', line:'Line chart', card:'Card', table:'Table' };
var PBI_DIM = { year:'year', month:'month', species:'species', treatment:'treatment (אחרי Merge עם Portal_plots)' };
var PBI_MEASURE = {
  caps:{col:'species', how:'גוררים את species לערכים ובוחרים Count. כל שורה עם מין היא לכידה אחת.'},
  animals:{col:'id', how:'גוררים את id לערכים ובוחרים Count (Distinct). חיה שנלכדה כמה פעמים נספרת פעם אחת.'},
  wgt:{col:'wgt', how:'גוררים את wgt לערכים ובוחרים Average. ברירת המחדל היא Sum, וסכום משקלים לא עונה על "כמה כבד".'},
  rate:{col:'species, period, plot', how:'זה לא מדד שנוצר בגרירה אחת. צריך שני חלקים: מספר הלכידות (Count של species) ומספר בדיקות החלקה (צירופים שונים של period ו-plot). את המדד המוכן מקבלים מהמורה. בלעדיו אפשר להציג רק ספירת לכידות, וצריך לזכור שהיא לא מתחשבת בכמה חלקות נבדקו.'}
};
function pbiCard(id){
  var r=LAB.filter(function(q){ return q.id===id; })[0], L=labState(), st=L.built && L.built[id];
  if (!r || !st) return Promise.resolve();
  var rows=[], fl=Object.keys(st.f||{}).filter(function(d){ return st.f[d] && st.f[d].length; });
  rows.push(['מה מודדים', FIELDS[st.v].he, PBI_WELL.v, PBI_MEASURE[st.v].col]);
  if (st.x) rows.push(['לפי מה מחלקים', FIELDS[st.x].he, PBI_WELL.x, PBI_DIM[st.x]]);
  if (st.lg) rows.push(['מה משווים בצבעים', FIELDS[st.lg].he, PBI_WELL.lg, PBI_DIM[st.lg]]);
  fl.forEach(function(d){ var v=st.f[d].map(function(c){ return d==='species'? spName(c)+' ('+c+')' : d==='treatment'? TREAT_HE[c] : d==='month'? MONTHS_HE[c-1] : st.ds==='brfss'? dimLabel(d,c) : c; }).join(', ');
    rows.push(['על מי מסתכלים', FIELDS[d].he+': '+v, PBI_WELL.f, PBI_DIM[d]]); });
  var notes=[];
  if (st.ds==='long') notes.push('הגרף שבנית משתמש בסדרה הארוכה מ-1977. בקובץ הכיתה יש רק את השנים מ-2016, ולכן ב-Power BI הגרף יתחיל ב-2016 ויראה רק את החלק האחרון של הסיפור.');
  if (st.ds==='brfss') notes.push('זה קובץ אחר: BRFSS. בקובץ שמורידים מ-CDC השנה נקראת YearStart, וכל שורה היא אומדן ולא אדם. מסננים StratificationCategory1 לקבוצה אחת, אחרת אותה מדינה נספרת כמה פעמים.');
  if (st.x==='year' && st.ds!=='long' && st.ds!=='brfss') notes.push('2026 היא שנה חלקית בקובץ הכיתה: יש בה רק החודשים הראשונים. עמודה נמוכה של 2026 לא אומרת שנלכדו פחות.');
  if (st.v==='rate') notes.push('המדד "לכידות לחלקה בסבב" דורש הכנה מראש. ההסבר ב"איך מחשבים" למעלה.');
  var quiz;
  if (st.ds==='brfss') quiz={ q:'גררת את Data_Value לערכים ב-Power BI. מה צריך לבדוק?',
    o:['שהחישוב הוא Median ולא Sum, כי סכום של אחוזים ממדינות שונות לא אומר כלום','שום דבר, Power BI יודע שאלה אחוזים','שהמספרים עגולים'], ok:0,
    why:['נכון. ברירת המחדל היא Sum. כאן כל שורה כבר אחוז מחושב.','לא. Power BI רואה מספרים ומחבר אותם, אלא אם משנים.','העיגול לא משנה את המשמעות. החישוב כן.'] };
  else if (st.v==='rate') quiz={ q:'מה יקרה אם ב-Power BI נשים ספירת לכידות במקום לכידות לחלקה בסבב?',
    o:['המספרים יגדלו איפה שבדקו יותר חלקות, וההשוואה כבר לא הוגנת','שום דבר, אלה אותם מספרים','Power BI יחשב לבד את מספר הבדיקות'], ok:0,
    why:['נכון. ספירה גדלה כשבודקים יותר. חלוקה במספר הבדיקות היא מה שמאפשר להשוות בין שנים וחלקות.','לא. הספירה תלויה בכמה חלקות נבדקו, והמדד מחלק בדיוק בזה.','לא. Power BI לא יודע מה זו "בדיקת חלקה" עד שמגדירים לו.'] };
  else if (st.x==='year') quiz={ q:'רוצים להשוות את 2025 ל-2026 בקובץ הכיתה. מה עושים?',
    o:['מסננים את שתי השנים לאותם חודשים','משווים את כל השנה, זה מה שיש','מוחקים את 2026 מהקובץ'], ok:0,
    why:['נכון. ב-2026 נמדדו רק החודשים הראשונים, ולכן משווים חודשים זהים.','השוואה כזו תראה ירידה שנובעת רק מחודשים חסרים.','מחיקה מאבדת מידע. מספיק לסנן בדוח.'] };
  else if (st.v==='wgt') quiz={ q:'גררת את wgt לערכים ב-Power BI והופיעו מספרים ענקיים. למה?',
    o:['ברירת המחדל היא Sum, וצריך להחליף ל-Average','יש טעות בקובץ','צריך להוסיף מסנן'], ok:0,
    why:['נכון. סכום כל המשקלים גדל עם מספר הלכידות. השאלה היא כמה כבדה חיה בממוצע.','הקובץ תקין. הבעיה היא החישוב שנבחר.','מסנן משנה על מי מסתכלים, לא איך מחשבים.'] };
  else quiz={ q:'בגרף שלך יש '+(fl.length? 'מסנן' : 'ציר')+'. איפה שמים ב-Power BI את "על מי מסתכלים"?',
    o:['בחלונית המסננים','בציר X','במקרא'], ok:0,
    why:['נכון. מסנן מצמצם את השורות שהגרף רואה, בלי לחלק את הגרף לקבוצות.','ציר X מחלק את הגרף לעמודות. הוא לא מסתיר שורות.','מקרא צובע קבוצות שונות. הוא לא מסתיר שורות.'] };
  var step={ hints:[], render:function(api){
    html(api,'<p class="bq"><span>שאלת החקר</span>'+esc(r.q)+'</p>'+
      '<div class="scroll"><table class="row1 pbimap"><tr><th>בשאלה</th><th>מה בחרת</th><th>איפה ב-Power BI</th><th>עמודה בקובץ</th></tr>'+
      rows.map(function(x){ return '<tr><td>'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td><bdi dir="ltr">'+esc(x[2])+'</bdi></td><td><bdi dir="ltr">'+esc(x[3])+'</bdi></td></tr>'; }).join('')+
      '</table></div><p class="small">ויזואל: '+esc(VIS[st.vis]||'')+' (<bdi dir="ltr">'+esc(PBI_VIS[st.vis]||'')+'</bdi>).</p>'+
      more('איך מחשבים את "'+FIELDS[st.v].he+'"?', esc(PBI_MEASURE[st.v].how))+
      more('איפה זה בתוכנה?', 'בצד ימין של Power BI Desktop פותחים את חלונית Visualizations ובוחרים ויזואל. מתחת לאייקונים יש שדות: ציר X, ערכים (Y-axis) ומקרא. גוררים אליהם עמודות מחלונית Data. המסננים נמצאים בחלונית Filters, תחת "Filters on this visual".')+
      notes.map(function(n){ return '<p class="small">⚠ '+esc(n)+'</p>'; }).join('')+
      '<p class="ask">'+esc(quiz.q)+'</p>');
    var order=[0,1,2].sort(function(){ return Math.random()-.5; });
    opts(api, order.map(function(i){ return quiz.o[i]; }), order.indexOf(quiz.ok),
      function(k){ api.fail(quiz.why[order[k]]); },
      function(){ var x=$('pzAct').querySelector('.skip'); if (x) x.remove(); api.ok(quiz.why[quiz.ok]+' רוצה לנסות? בנו את אותו גרף ב-Power BI לפי הטבלה.', null, 'סיום'); });
    var sk=document.createElement('button'); sk.className='go skip'; sk.textContent='דילוג, אפשר לחזור מהיומן'; sk.onclick=function(){ api.next(); }; $('pzAct').appendChild(sk);
  }};
  return puzzle({ track:'pbi:'+id, title:'אותה שאלה ב-Power BI', sub:r.title+' · כרטיס קצר, בלי מטבעות', helper:r.who, wide:1, coins:0, steps:[step] });
}
