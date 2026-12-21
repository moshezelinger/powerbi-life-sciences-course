// Puzzles: a panel over the screen, steps, and the companion's hint ladder.
// Ladder: the clock runs only while the panel is open and the step is unsolved.
// Steps at 15, 30 and 48 seconds; a failed try moves one step, but not sooner than 5 s after the last.
// Solving everything with no failed try and no hint brings praise and a bonus.
// Difficulty grows chapter by chapter: from sorting cards (1), through a guided chart (2),
// to a full chart with legend and filter (4) and a whole dashboard built alone (finale).
var LADDER = [15, 30, 48];
function face(who){ var c=document.createElement('canvas'); c.width=32; c.height=32; var x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage((who==='kaf'||who==='neta')?critter(who,'r',0):person(who,'d',0,false),0,0,16,16,0,0,32,32); return c; }
// A speech bubble whose text types itself out, with the speaker's voice. A click shows it all.
// The rest of the line is laid out but hidden, so the bubble does not grow while it types.
function talk(who, text, off){
  var d=document.createElement('div'); d.className='bub'+(off?' off':''); d.appendChild(face(who));
  var p=document.createElement('p'); p.innerHTML='<b>'+esc(NAMES[who])+(off?' · מחוץ לתמונה':'')+'</b><span class="tw"></span>'; d.appendChild(p);
  var sp=p.querySelector('.tw'), i=0, v=VOICE[who];
  function paint(){ sp.innerHTML=esc(text.slice(0,i))+'<i class="rest">'+esc(text.slice(i))+'</i>'; }
  function all(){ clearTimeout(d._t); i=text.length; paint(); }
  if (FX_CALM){ all(); return d; }
  paint();
  function step(){ if (i>0 && !document.body.contains(d)) return; i=Math.min(text.length, i+2); paint(); if (v&&v[0]&&i%6<2) tone(v[0],v[1],.04,.035); if (i<text.length) d._t=setTimeout(step, 26); }
  d.onclick=all; d._t=setTimeout(step, 80);
  return d;
}
function puzzle(def){
  return new Promise(function(done){
    busy++; var pz=$('pz'), body=$('pzBody'), hint=$('pzHint'), si=0, level=0, tStep=0, lastLevelAt=-99, fails=0, hintsUsed=0, solved=false, timer=null, ladder=def.ladder||LADDER, trk=TRACK.start(def);
    pz.hidden=false; $('pzTitle').textContent=def.title; $('pzWho').textContent=def.sub||'';
    $('pzSheet').className='sheet'+(def.wide?' wide':'');
    function pips(){ var p=$('pzPips'); p.innerHTML=def.steps.length>1? def.steps.map(function(s,i){ return '<i class="'+(i<si?'done':(i===si?'now':''))+'"></i>'; }).join('') : ''; }
    function bubble(who, text, off){ return talk(who, text, off); }
    function showHint(){ var st=def.steps[si], h=st.hints&&st.hints[level-1]; if (!h) return; hintsUsed++; TRACK.ev(trk,'hint',si,{level:level}); hint.innerHTML='';
      if (level<3) hint.appendChild(bubble(def.helper, h)); else { var b=document.createElement('div'); b.className='hintbox'; b.textContent='רמז: '+h; hint.appendChild(b); }
    }
    function setLevel(n){ if (n<=level || n>3) return; level=n; lastLevelAt=tStep; showHint(); }
    timer=setInterval(function(){ if (solved || pz.hidden) return; tStep+=.25; for (var i=0;i<3;i++) if (tStep>=ladder[i] && level<i+1) setLevel(i+1); }, 250);
    var api = {
      body: body, ctx: def.ctx||{},
      helper: def.helper,
      lead: function(who, text){ var b=talk(who, text); b.classList.add('lead'); body.appendChild(b); return b; },
      say: function(who, text, off){ var b=bubble(who,text,off); $('pzTalk').innerHTML=''; $('pzTalk').appendChild(b); b.classList.add('in'); setTimeout(function(){ b.scrollIntoView({block:'nearest', behavior:'smooth'}); },30); },
      fail: function(msg, who){ fails++; TRACK.ev(trk,'fail',si,{err:msg? String(msg).slice(0,140) : ''}); sfx('bad'); if (msg) api.say(who||def.helper, msg); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake'); if (tStep-lastLevelAt>=5 || level===0) setLevel(level+1); },
      ok: function(msg, who, btn){ solved=true; TRACK.ev(trk,'ok',si); sfx('ok'); fxSparkPanel(); hint.innerHTML=''; if (msg) api.say(who||def.helper, msg); var b=document.createElement('button'); b.className='go'; b.textContent=btn||'המשך'; b.onclick=next; $('pzAct').innerHTML=''; $('pzAct').appendChild(b); b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest', behavior:'smooth'}); },
      next: function(){ next(); },
      log: function(kind, extra){ TRACK.ev(trk, kind, si, extra); }
    };
    function next(){ si++; if (si>=def.steps.length) return finish(); run(); }
    function run(){ solved=false; level=0; tStep=0; lastLevelAt=-99; hint.innerHTML=''; $('pzTalk').innerHTML=''; $('pzAct').innerHTML=''; body.innerHTML=''; $('pzScroll').scrollTop=0; pips(); def.steps[si].render(api); var f=body.querySelector('button'); if (f) f.focus({preventScroll:true}); }
    function finish(){ clearInterval(timer); var alone = fails===0 && hintsUsed===0; TRACK.ev(trk,'done',def.steps.length-1,{fails:fails, hints:hintsUsed, alone:alone}); var base = def.coins!=null? def.coins : 5;
      body.innerHTML=''; hint.innerHTML=''; $('pzTalk').innerHTML=''; $('pzAct').innerHTML=''; si=def.steps.length; pips(); fxConfetti();
      if (alone && def.praise){ api.say(def.helper, def.praise); }
      var b=document.createElement('button'); b.className='go'; b.textContent='סגירה'; $('pzAct').appendChild(b); b.focus();
      b.onclick=function(){ pz.hidden=true; busy--; blur(); var n = base + (alone && base>0 ? 2:0); if (n>0) coin(n, alone? 'פתרת לבד':'חידה'); else save(); done({alone:alone, fails:fails}); };
      if (!def.praise || !alone) b.click();
    }
    run();
  });
}
function opts(api, list, ok, onWrong, onOk){
  var w=document.createElement('div'); w.className='opts';
  list.forEach(function(t,i){ var b=document.createElement('button'); b.textContent=t; b.onclick=function(){ if (i===ok){ b.classList.add('ok'); w.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); onOk(); } else { b.classList.add('no'); onWrong(i); } }; w.appendChild(b); });
  api.body.appendChild(w);
}
function more(t, h){ return '<details class="more"><summary>'+esc(t)+'</summary><div>'+h+'</div></details>'; }
function html(api, h){ var d=document.createElement('div'); d.innerHTML=h; api.body.appendChild(d); return d; }
function bars(rows, opt){ opt=opt||{}; var max=Math.max.apply(null, rows.map(function(r){return r[1];}));
  return '<div class="chart">'+(opt.title?'<p class="small">'+esc(opt.title)+'</p>':'')+rows.map(function(r){ return '<div class="row"><span>'+r[0]+'</span><div><i class="'+(r[2]||'')+'" style="width:'+Math.max(1,r[1]/max*100).toFixed(1)+'%"></i></div><b>'+(opt.dec? r[1].toFixed(1) : r[1].toLocaleString('en-US'))+'</b></div>'; }).join('')+'</div>'; }
function chartOf(api, st, mark){ var d=document.createElement('div'); d.className='cbox mini'; api.body.appendChild(d); var s=newState(st); drawChart(d, s, query(s), {mark:mark}); return d; }

/* ---------- chapter 1: the wet rows (easy: drag a card into a basket) ---------- */
function puzzleWet(){
  var bins=['לכידה של חיה','שורה בלי חיה','מחוץ לפרוטוקול'], i=0, naTried=false;
  return puzzle({ title:'השורות הרטובות', sub:'סהר לא יכול ללכת. את ממיינת, הוא מסביר.', helper:'kaf', praise:'הופ הופ! לבד! אפילו בלי לרחרח!',
    steps:[
      { hints:['הופ! תסתכלי קודם בעמודה "מין".','שורה בלי מין, אין בה חיה. ושימי לב לעמודה "סבב".','סבב שלילי: מחוץ לפרוטוקול. מין ריק: שורה בלי חיה. NA הוא מין.'],
        render:function(api){
          function card(){
            var c=WET_CARDS[i]; api.body.innerHTML='';
            if (i===0) api.lead('kaf','הופ! גררי את הכרטיס לסל הנכון.');
            html(api,'<p class="small">'+(i+1)+' / '+WET_CARDS.length+'</p>'+
              '<div class="wet" id="wetCard"><div class="scroll"><table class="row1">'+thead(['recordID','date','period','plot','species','sex','wgt'])+
              '<tr><td>'+c.rid+'</td><td>'+c.date+'</td><td class="'+(c.period<0?'hot':'')+'">'+c.period+'</td><td>'+c.plot+'</td><td>'+(c.sp||'<span class="blank">ריק</span>')+'</td><td>'+(c.sex||'<span class="blank">ריק</span>')+'</td><td>'+(c.wgt===''?'<span class="blank">ריק</span>':c.wgt)+'</td></tr></table></div><span class="drip"></span></div>');
            var w=document.createElement('div'); w.className='bins';
            bins.forEach(function(t,k){ var b=document.createElement('button'); b.className='bin'; b.setAttribute('data-drop',k); b.innerHTML='<i></i>'+esc(t); b.onclick=function(){ pick(k,b); }; w.appendChild(b); });
            api.body.appendChild(w);
            dragify($('wetCard'), function(to, el){ if (to!=null && to!=='') pick(+to, el); });
            function pick(k, el){
              if (k!==c.ans){ if (el){ el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); }
                if (c.na){ if (!naTried){ naTried=true; G.f.naDeleted=1; } api.say('neta','היי! אני לא ריקה! NA זה אני!', true); api.fail(); }
                else if (c.period<0 && k===0) api.fail('הופ... יש בו חיה אמיתית. אבל תסתכלי בעמודה "סבב".');
                else if (!c.sp && k===0) api.fail('הופ? אין כאן שום מין. במה נלכד?');
                else api.fail(c.period<0? 'הופ, לא. יש כאן חיה, אבל תסתכלי על מספר הסבב.' : (c.sp? 'הופ, לא. יש כאן מין, וגם הסבב תקין.' : 'הופ, לא. במין כתוב ריק, אבל הסבב תקין.'));
                return; }
              w.querySelectorAll('button').forEach(function(x){ x.disabled=true; }); if (el) el.classList.add('ok'); $('wetCard').classList.add('gone'); sfx('ok');
              if (c.na && !naTried){ G.f.naKept=1; api.say('neta','...תודה. מעטים שמים לב. NA זו אני: חולדת העצים לבנת הגרון.', true); }
              else if (c.na) api.say('kaf','הופ. NA הוא '+spName('NA')+'. לא חור.');
              else if (c.period<0) api.say('sahar','נכון. חיה אמיתית, אבל לא בסבב הרשמי. לא סופרים.');
              else api.say('kaf', c.ans===0? 'הופ! '+c.sp+' זה '+spName(c.sp)+'!' : 'הופ. בלי חיה.');
              i++; if (i<WET_CARDS.length) setTimeout(card, 800); else setTimeout(function(){ api.ok(null,null,'לסיכום'); }, 400);
            }
          }
          card();
        }},
      { hints:['הופ! לכידה זה לא בהכרח חיה חדשה.','זוכרת את קפיץ? הוא נכנס למלכודת שוב ושוב.','התשובה: 14,492 לכידות. מכרסמים סופרים בפרק אחר.'],
        render:function(api){
          api.lead('sahar','ככה נראה כל הקובץ אחרי אותו מיון. וגדעון אמר: "15,120 מכרסמים".');
          html(api,bars([['כל השורות',DATA.classRows],['בלי סבב שלילי',DATA.afterNeg],['גם בלי שורות ריקות',DATA.captures,'hi']],{title:'מספר שורות בקובץ הכיתה, 2016 עד מאי 2026'})+
            '<p class="ask">מה באמת יש בקובץ?</p>');
          opts(api, ['15,120 מכרסמים','14,492 לכידות','14,492 מכרסמים'], 1,
            function(k){ if (k===0) api.fail('הופ! זה בדיוק מה שמיינו עכשיו.'); else api.fail('לכידות. לא מכרסמים. אותה חיה נלכדת שוב.','sahar'); },
            function(){ api.ok('14,492 לכידות. כמה חיות? את זה נשאל את דור.','sahar'); });
        }}
    ]});
}

/* ---------- chapter 2: the water that looked shallow (first chart, guided) ---------- */
function puzzleRate(){
  return puzzle({ title:'המים שנראו רדודים', sub:'גדעון על גג הרכב. הגרף שלו נשטף, והיומן של סהר בידיים שלך.', helper:'sahar', praise:'בלי שאלה אחת. אני כמעט מתרגש.',
    steps:[
      stepBuild({ who:'sahar', q:'כמה לכידות היו בכל שנה?', fields:['year','month','caps'], wells:['v','x'], vis:['col'],
        say:'בני את הגרף מחדש: גררי שדה לכל תיבה.', moreT:'מה זה Σ ו-▦?', more:'<b>Σ</b> מדד: מספר שמחשבים, כמו לכידות.<br><b>▦</b> שדה שמחלק לקבוצות, כמו שנה.',
        need:{v:['caps'], x:['year']}, msgs:{x:{month:'גדעון מדבר על שנים, לא על חודשים.', none:'לכידות יש. עכשיו: לפי מה מחלקים? גדעון סופר שנים.'}},
        hints:['מה גדעון סופר? ולפי מה?','"לכידות" הולך לערכים. "שנה" הולך לציר X.','גררי "לכידות" אל ערכים ו"שנה" אל ציר X. אפשר גם ללחוץ על שדה ואז על התיבה.'],
        mark:{2020:1}, okMsg:'זה הגרף שלו. 2020: 95. עכשיו השאלה למה.' }),
      { hints:['כמה חיפשנו בכל שנה?','95 משני סבבים זה לא 95 משנים-עשר סבבים.','ב-2020 היו רק סבבים בינואר ובפברואר. אחר כך הקורונה, והסבב הבא ביוני 2021.'],
        render:function(api){
          chartOf(api, {x:'year', v:'caps'}, {2020:1});
          api.lead('sahar','זה היומן שלי: כמה סבבים היו בכל שנה.');
          html(api,'<p class="small">סבבים בשנה: '+DATA.years.map(function(y,i){ return y+': '+DATA.surveys[i]; }).join(' · ')+'</p><p class="ask">ב-2020 נלכדו רק 95. למה?</p>');
          opts(api, ['המכרסמים כמעט נעלמו','היו רק שני סבבים, ואז הפסקה עד יוני 2021','השנה הייתה חמה במיוחד'], 1,
            function(k){ if (k===0){ api.say('gid','בדיוק! סוף סוף מישהו מסכים.'); api.fail(); } else api.fail('אולי. אבל מה כתוב ביומן על 2020?'); },
            function(){ api.ok('שני סבבים. ספרנו פחות כי חיפשנו פחות.'); });
        }},
      stepBuild({ who:'sahar', q:'איך משווים שנה לשנה בהוגנות, גם כשחיפשו פחות?', fields:['year','caps','animals','rate'], wells:['v','x'], vis:['col'], st:{x:'year', v:'caps'},
        say:'החליפי את המדד, כך שכל שנה תימדד לפי כמה חיפשו בה.',
        need:{v:['rate'], x:['year']}, msgs:{v:{caps:'זה המדד של גדעון. הוא לא יודע כמה חיפשנו.', animals:'גם מספר החיות תלוי בכמה חיפשו. ב-2020 חיפשו רק פעמיים.', none:'ערכים ריקים. איזה מדד מתחשב במאמץ?'}},
        hints:['מה ישווה חיפוש לחיפוש?','לא בכל סבב נבדקו כל 24 החלקות. צריך לחלק במאמץ.','"לכידות לחלקה בסבב": כל בדיקה של חלקה אחת בסבב היא יחידת מאמץ. גררי אותו לערכים במקום "לכידות".'],
        mark:{2020:1}, okMsg:'ככה. ב-2020: 2.6, לא רחוק מ-3.1 של 2019. כל בדיקת חלקה שווה לכל בדיקה אחרת.' }),
      { hints:['עכשיו 2025. כמה סבבים היו בה?','ב-2023 וב-2025 היו 11 סבבים בכל שנה.','אותו מאמץ, ו-1.5 במקום 12.8. זו ירידה אמיתית, גם אם זה עוזר לגדעון.'],
        render:function(api){
          chartOf(api, {x:'year', v:'rate'}, {2023:1, 2025:1});
          html(api,'<p class="ask">ומה עם 2025?</p>');
          opts(api, ['גם זו טעות מדידה','ירידה אמיתית: אותו מאמץ כמו 2023, ו-1.5 במקום 12.8','אי אפשר לדעת שום דבר'], 1,
            function(k){ if (k===0) api.fail('11 סבבים, כמו ב-2023. איפה הטעות?'); else api.fail('אפשר לדעת מה קרה. לא תמיד למה.'); },
            function(){ api.ok('נכון. ו-2025 היא השנה הנמוכה ביותר מאז 1977.'); api.say('gid','אז צדקתי.'); });
        }}
    ]});
}

/* ---------- chapter 3: tags in the canyon (from a claim to a research question) ---------- */
function puzzleTags(){
  return puzzle({ title:'תגים בקניון', sub:'דור בטוח שהעמק מתרוקן. הקורא חזר, והקריאות על המסך.', helper:'neta', praise:'אני זוכרת הרבה מבקרים. אותך אזכור.',
    steps:[
      { hints:['"מתרוקן" זו הרגשה. מה אפשר לספור?','שאלה טובה אומרת מה סופרים, לפי מה מחלקים, ועל מי.','"כמה חיות שונות נלכדו בכל שנה" אפשר לבדוק בקובץ. "למה" ו"האם דור צודק" לא.'],
        render:function(api){
          api.lead('dor','העמק מתרוקן. אני בטוח.');
          html(api,'<p class="ask">זו טענה. איזו שאלה אפשר לבדוק בקובץ?</p>'+more('מה זו שאלת חקר טובה?','היא אומרת מה מודדים, לפי מה מחלקים, ועל מי מסתכלים.'));
          opts(api, ['האם העמק מתרוקן?','כמה חיות שונות נלכדו בכל שנה, מ-2016 עד 2026?','למה המכרסמים עוזבים את העמק?','האם דור צודק?'], 1,
            function(k){ api.fail(['מה זה "מתרוקן"? מכרסמים? מינים? לכידות? עוד לא בחרנו מה סופרים.','','השאלה כבר מניחה שהם עוזבים, ושואלת "למה". ספירה לא עונה על "למה".','זו שאלה על דור, לא על הנתונים.'][k]); },
            function(){ api.ok('בדיוק. יש מה לספור, חיות. יש לפי מה לחלק, שנה. ויש על מי, קובץ הכיתה. עכשיו: מה זו "חיה"?'); });
        }},
      { hints:['אני זוכרת כל מבקר. ואת?','אותו תג פעמיים, אותה חיה.','לחצי על תג כדי לראות את כל ההופעות שלו. ספרי תגים שונים, לא שורות.'],
        render:function(api){
          api.lead('neta','חלקה 6, שלושה לילות. 15 קריאות. לחצי על תג.');
          var h='<div class="reads">'+READS.map(function(r){ return '<button class="read" data-t="'+r[2]+'"><span class="d">'+r[0]+'</span><span class="n">'+spTag(r[1])+'</span><code>'+r[2]+'</code></button>'; }).join('')+'</div>';
          var d=html(api,h);
          d.querySelectorAll('.read').forEach(function(b){ b.onclick=function(){ var t=b.getAttribute('data-t'); d.querySelectorAll('.read').forEach(function(x){ x.classList.toggle('sel', x.getAttribute('data-t')===t); }); var n=READS.filter(function(r){return r[2]===t;}).length; tone(1200,'square',.04,.04); api.say('neta', t+(n>1?': '+n+' פעמים. אותה חיה.':': פעם אחת.')); }; });
          html(api,'<p class="ask">כמה חיות שונות נכנסו למלכודות?</p>');
          opts(api, ['15','12','9','4'], 2, function(k){ api.fail(k===0? 'חמש עשרה שורות. כמה פנים?' : 'ספרי שוב, תג אחרי תג.'); },
            function(){ api.ok('תשע חיות. 15 שורות.','dor'); });
        }},
      stepBuild({ who:'neta', q:'כמה חיות שונות יש בקובץ הכיתה?', fields:['caps','animals','wgt'], wells:['v'], vis:['card'], st:{vis:'card'},
        say:'עכשיו בכל הקובץ. איזה מדד סופר חיות?',
        need:{v:['animals'], vis:['card']}, msgs:{v:{caps:'זה 14,492: כל שורה נספרת. ותיק כמו B2B328 ייספר 29 פעמים.', wgt:'זה כמה גרם מכרסם בממוצע, לא כמה מכרסמים.'}},
        hints:['בטבלה יש שורות. בעמודת המזהה יש שמות.','איזה מדד סופר כל מזהה פעם אחת?','"חיות שונות" הוא DISTINCTCOUNT על עמודת המזהה id. גררי אותו לערכים.'],
        onOk:function(api){ api.body.insertAdjacentHTML('beforeend', bars([['לכידות (COUNT)',DATA.captures],['חיות שונות (DISTINCTCOUNT)',DATA.animals,'hi']],{title:'קובץ הכיתה אחרי הניקוי'})); api.ok('6,258 חיות. כל אחת נלכדה בממוצע 2.3 פעמים.','dor'); } }),
      { hints:['מה ההבדל בין "לא ראיתי" לבין "איננו"?','גם ב-2020 "לא ראינו". זוכרת למה?','לא נלכד זה לא אומר שאיננו. אולי פשוט לא נכנס למלכודת.'],
        render:function(api){
          api.lead('dor','BF0CDC נלכד 27 פעמים, מ-2023 עד ספטמבר 2025. מאז, כלום.');
          html(api,'<p class="ask">מה אפשר להסיק?</p>');
          opts(api, ['הוא מת','לא נלכד זה לא אומר שאיננו','הקורא שבור'], 1,
            function(k){ if (k===0){ api.say('dor','זה מה שחשבתי כל הבוקר...'); api.fail(); } else api.fail('הקורא עובד. הוא קרא 15 תגים.'); },
            function(){ api.ok('נכון. ואולי כדאי לבדוק את זה עכשיו.','neta'); });
        }}
    ]});
}

/* ---------- chapter 4: the plot with small holes (merge, then a chart with legend and filter) ---------- */
var TONIGHT = [[11,'PP',17],[6,'DM',44],[20,'DM',41],[20,'PB',29]];
function puzzleMerge(){
  return puzzle({ title:'החלקה עם החורים הקטנים', sub:'קפיץ נעלם בין החלקות. לקורא של דור נגמרת הסוללה: אין תגים, רק מין, חלקה ומשקל.', helper:'dor', praise:'בלי רמז אחד. הקורא ואני מצדיעים.',
    steps:[
      { hints:['בטבלת הלכידות אין עמודת טיפול. איפה היא?','בטבלת החלקות יש שורה לכל חלקה בכל חודש. הטיפולים השתנו לאורך השנים.','מחברים לפי שנה, חודש וחלקה יחד. רק כך כל לכידה מקבלת את הטיפול שהיה באותו חודש.'],
        render:function(api){
          api.lead('dor','בלכידות אין עמודת טיפול. היא בטבלת החלקות.');
          html(api,'<p class="small">Portal_plots.csv</p><div class="scroll"><table class="row1">'+thead(['year','month','plot','treatment'])+'<tr><td>2026</td><td>5</td><td>6</td><td>'+TREAT_HE.control+'</td></tr><tr><td>2026</td><td>5</td><td>20</td><td>'+TREAT_HE.exclosure+'</td></tr><tr><td>…</td><td>…</td><td>…</td><td>…</td></tr></table></div><p class="ask">לפי אילו עמודות מחברים (Merge)?</p>');
          opts(api, ['חלקה בלבד','שנה, חודש וחלקה','מין'], 1,
            function(k){ if (k===0) api.fail('היום זה יעבוד. אבל הטיפולים השתנו כמה פעמים מאז 1977, ואז לכידות ישנות יקבלו טיפול שגוי.'); else api.fail('בטבלת החלקות אין בכלל עמודת מין.'); },
            function(){ api.ok('ככה כל לכידה מקבלת את הטיפול של אותו חודש.'); });
        }},
      { hints:['איזו שורה חריגה אחרי החיבור?','חולדת קנגורו לא אמורה להיות בחלקה עם חורים קטנים.','חולדת קנגורו בחלקת ניסוי, עם גדר נגד מכרסמים גדולים, היא החריגה. וקפיץ שוקל בדרך כלל 40 עד 43 גרם.'],
        render:function(api){
          api.lead('dor','ארבע הקריאות של הלילה, אחרי החיבור.');
          html(api,'<div class="scroll"><table class="row1">'+thead(['plot','species','wgt','treatment'])+TONIGHT.map(function(r){ return '<tr><td>'+r[0]+'</td><td class="spc">'+spTag(r[1])+'</td><td>'+r[2]+'</td><td>'+TREAT_HE[DATA.plots[r[0]-1]]+'</td></tr>'; }).join('')+'</table></div><p class="ask">איזו קריאה היא כנראה קפיץ?</p>');
          opts(api, TONIGHT.map(function(r){ return 'חלקה '+r[0]+' · '+spName(r[1])+' · '+r[2]+' גרם'; }), 2,
            function(k){ if (k===1) api.fail('בחלקה 6 חיות הרבה חולדות קנגורו. מה כאן חריג?'); else api.fail('קפיץ הוא חולדת קנגורו של מריאם.'); },
            function(){ api.ok('חלקה 20. חולדת קנגורו בחלקה שהיא לא אמורה להיכנס אליה.'); api.say('sahar','מ-2016: 3.3 לכידות לחלקה בסבב בביקורת, 0.18 בחלקה מגודרת. הוא חריג.'); });
        }}
    ]});
}
function puzzleKeystone(){
  var Q='האם עכבר הכיס של ביילי נלכד יותר בחלקות שאין בהן חולדות קנגורו?', P=['כן, הרבה יותר','בערך אותו דבר','פחות'];
  return puzzle({ title:'מה הגדר מלמדת', sub:'קפיץ בחוץ, ושואל למה בכלל גידרו אותו. הפעם את בונה את הגרף לבד.', helper:'neta', praise:'אני זוכרת את הגדרות האלה מאז שהיו חדשות. הבנת אותן מהר.', wide:1, ctx:{},
    steps:[
      stepPredict({ q:Q, opts:P }),
      stepBuild({ who:'neta', q:Q, fields:['year','species','treatment','caps','rate'], wells:['v','x','lg','f'], vis:['col','bar','line'],
        say:'שני מינים, שלושה סוגי חלקות. תצטרכי מקרא ומסנן.',
        need:{v:['rate'], x:['treatment','species'], lg:['species','treatment'], f:{species:['DM','PB']}, vis:['col','bar']},
        msgs:{ v:{caps:'יש 10 חלקות ביקורת, 8 מגודרות ו-6 בלי מכרסמים. סכום לכידות משווה קבוצות לא שוות. זוכרת את 2020?'},
          x:{year:'השאלה לא על שנים. לפי מה החלקות שונות זו מזו?', none:'לפי מה מחלקים? השאלה משווה סוגי חלקות.'},
          lg:{none:'השאלה משווה שני מינים. שימי את המין במקרא, כך כל מין יקבל צבע.', year:'השאלה לא על שנים.'},
          f:'השאלה על שני מינים: חולדת הקנגורו של מריאם ועכבר הכיס של ביילי. סנני את השאר.', vis:{line:'קו מתאים לשינוי לאורך זמן. כאן משווים קבוצות.'} },
        hints:['מה משווים, ובין מה?','ערכים: לכידות לחלקה בסבב. ציר X: טיפול. מקרא: מין.','גררי "מין" גם למסנן, והשאירי רק את חולדת הקנגורו של מריאם (DM) ואת עכבר הכיס של ביילי (PB). לחצי "כלום" ואז על שניהם.'],
        okMsg:'זה הגרף. עכשיו לקרוא אותו.' }),
      stepConclude({ predict:P, ask:'מה הגדר מלמדת?', opts:['שחולדות הקנגורו מזיקות','שבלעדיהן הקהילה משתנה: עכבר הכיס של ביילי נלכד פי 10','שהגדר לא עובדת'], ok:1,
        fb:['מזיקות למי? תסתכלי מה קורה לעכבר הכיס בלעדיהן.','בדיוק. 1.5 מול 0.15. ובשנות ה-80 גדל שם דשא סמיך. בגלל זה קוראים לכם מין מפתח.','0.18 מול 3.3. היא עובדת לא רע.'],
        hints:['תסתכלי על הצבע של עכבר הכיס של ביילי.','מה קורה לו כשחולדות הקנגורו לא שם?','בחלקות הניסוי, בלי חולדות קנגורו, הוא נלכד פי 10. הן משפיעות על כל הקהילה.'] })
    ]});
}

/* ---------- chapter 5: layers on the sky island (49 years, and what data cannot say) ---------- */
var EVENTS = [
  [1977,'מתחילים לספור ב-24 חלקות'],
  [1978,'שיא של חולדת הקנגורו בעלת זנב הדגל: 305 לכידות'],
  [1995,'ספטמבר: עכבר הכיס של ביילי נלכד לראשונה'],
  [2010,'שפל: 2.2 לכידות לחלקה בסבב'],
  [2015,'התאוששות: 13.3'],
  [2020,'שני סבבים, ואז שקט עד יוני 2021'],
  [2025,'השנה הנמוכה ביותר: 1.5']
];
function puzzleLayers(){
  var order=EVENTS.slice().sort(function(){ return Math.random()-.5; }), got=0;
  return puzzle({ title:'שכבות באי בשמיים', sub:'תמר תקועה ליד התחנה. הסופה ערבבה את כרטיסי 49 השנים.', helper:'neta', praise:'שכבה מתחת לשכבה, בלי טעות. את קוראת כמו מאורה.', wide:1, ctx:{},
    steps:[
      { hints:['אני זוכרת. שכבה מתחת לשכבה.','הכי ישן קודם. מה קרה ראשון?','לחצי לפי השנים: 1977, 1978, 1995, 2010, 2015, 2020, 2025.'],
        render:function(api){
          api.lead('neta','מהישן לחדש. לחצי לפי הסדר.');
          var d=html(api,'<div class="layers"></div><ol class="placed"></ol>'), L=d.querySelector('.layers'), O=d.querySelector('.placed');
          order.forEach(function(e){ var b=document.createElement('button'); b.textContent=e[1]; b.onclick=function(){ if (e===EVENTS[got]){ got++; b.disabled=true; b.classList.add('ok'); tone(400+got*80,'triangle',.08,.05); var li=document.createElement('li'); li.innerHTML='<b>'+e[0]+'</b> '+esc(e[1]); O.appendChild(li); if (got===EVENTS.length){ chartOf(api, {ds:'long', x:'year', v:'rate', vis:'line'}, {2010:1, 2025:1}); api.ok('ככה זה נראה ביחד. עליות וירידות, שוב ושוב.','tamar'); } } else { api.fail('זה מאוחר יותר. מה קרה לפני?'); } }; L.appendChild(b); });
        }},
      stepBuild({ who:'tamar', q:'מתי נעלמה חולדת הקנגורו בעלת זנב הדגל מהעמק?', ds:'long', st:{ds:'long'}, fields:['year','species','caps','rate'], wells:['v','x','f'], vis:['col','line'],
        say:'הכרטיסים שלי: 49 שנים. רק שנה, מין ולכידות.',
        need:{ds:'long', v:['caps','rate'], x:['year'], f:{species:['DS']}, vis:['line','col']},
        msgs:{ x:{species:'השאלה שואלת "מתי". מה על ציר הזמן?'}, f:'הגרף מראה את כל המינים יחד. השאלה רק על חולדת הקנגורו בעלת זנב הדגל (DS).' },
        hints:['"מתי" זו שאלה על זמן.','שנה בציר X, לכידות בערכים. ועל מי?','גררי "מין" למסנן, לחצי "כלום", ואז רק על חולדת הקנגורו בעלת זנב הדגל (DS).'],
        okMsg:'שיא בסוף שנות ה-70, ואז ירידה. מאז שנות ה-90 כמעט אפס.' }),
      stepConclude({ ask:'מה הנתונים מראים על חולדת הקנגורו בעלת זנב הדגל?', opts:['שהגדרות גרמו לה להיעלם','שהיא כמעט נעלמה מאז שנות ה-90, אבל לא למה','שהיא עברה לחלקות אחרות'], ok:1, okWho:'tamar',
        fb:['היא נעלמה דווקא מחלקות הביקורת, שאין בהן גדר נגדה.','מתי, ולא למה. החוקרים קישרו את זה לשיחים שהתעבו. השערה.','אין לנו ראיה לזה. במה הנתונים בטוחים?'],
        hints:['מה הנתונים מראים, ומה הם לא יכולים להראות?','על זנב הדגל לא נערך ניסוי. אף אחד לא הוציא אותה בכוונה.','הנתונים מראים מתי היא נעלמה, לא למה. השיחים שהתעבו הם השערה.'] }),
      { hints:['על הגדר אפשר לומר "בגלל". למה?','מה עשו בגדר שלא עשו לחולדת זנב הדגל?','בגדר שינו דבר אחד בכוונה והשוו לביקורת. זה ניסוי. בחולדת הקנגורו בעלת זנב הדגל רק צפו.'],
        render:function(api){
          html(api,'<p class="ask">למה על הגדר מותר לומר "בגלל", ועל חולדת הקנגורו בעלת זנב הדגל לא?</p>');
          opts(api, ['כי הגדר חדשה יותר','כי בגדר שינו דבר אחד בכוונה והשוו לחלקות ביקורת','כי עליה יש פחות שורות'], 1,
            function(k){ api.fail(k===0?'הגדרות עומדות מ-1977. זה לא העניין.':'גם עם מיליון שורות, תצפית לבד לא מוכיחה סיבה.'); },
            function(){ api.ok('ניסוי מול תצפית. זה כל הסיפור של המקום הזה.','tamar'); });
        }}
    ]});
}

/* ---------- finale: everyone's board (the hardest: a whole dashboard, built alone) ---------- */
var ALL_FIELDS = ['year','month','species','treatment','caps','animals','wgt','rate'];
var CLAIMS = [
  {c:'ב-2020 לא הייתה קריסה', who:'sahar', line:'זה שלי. כמה חיפשנו, ביחס למה שמצאנו.',
   need:{ds:'class', v:['rate'], x:['year'], lg:[null], vis:['col','line']},
   msgs:{v:{caps:'זה בדיוק הגרף של גדעון.', animals:'גם חיות תלויות בכמה חיפשנו.'}, ds:'השאלה על 2020 מול השנים הסמוכות. קובץ הכיתה מספיק.'},
   hints:['מה הטענה צריכה להראות? כמות, השוואה, או זמן?','הבעיה ב-2020 היא המאמץ. איזה מדד מתחשב בו?','לכידות לחלקה בסבב בערכים, שנה בציר X, בקובץ הכיתה.']},
  {c:'בקובץ יש 6,258 חיות, לא 15,120', who:'dor', line:'וכל אחת מהן עם תג. ככה מכירים חיות.',
   need:{ds:'class', v:['animals'], x:[null], lg:[null], vis:['card']},
   msgs:{v:{caps:'כל ותיק ייספר כמה חיות.'}, vis:'הטענה היא מספר אחד. איזה ויזואל מציג מספר אחד?', x:{_:'מספר אחד לכל הקובץ. אין צורך בציר.'}},
   hints:['כמה מספרים הטענה צריכה?','מספר אחד: כרטיס. ומה סופר חיות?','כרטיס, ו"חיות שונות" בערכים. בלי ציר.']},
  {c:'חולדות הקנגורו משנות את הקהילה', who:'kaf', line:'הופ! זה עליי! טוב, עליי ועל הגדר.',
   need:{ds:'class', v:['rate'], x:['treatment','species'], lg:['species','treatment'], f:{species:['DM','PB']}, vis:['col','bar']},
   msgs:{v:{caps:'מספר החלקות בכל טיפול שונה. איזה מדד מתקן את זה?'}, f:'על אילו שני מינים הסיפור? סנני את השאר.'},
   hints:['איזו השוואה עשינו ליד חלקה 20?','טיפול בציר, מין במקרא, ומסנן לשני מינים.','לכידות לחלקה בסבב, ציר X: טיפול, מקרא: מין, מסנן: חולדת הקנגורו של מריאם (DM) ועכבר הכיס של ביילי (PB), עמודות.']},
  {c:'העמק כבר נפל והתאושש', who:'neta', line:'אני זוכרת את 2010. וזוכרת את 2015.',
   need:{ds:'long', v:['rate'], x:['year'], lg:[null], f:{species:null}, vis:['line','col']},
   msgs:{ds:'בקובץ הכיתה יש רק עשר שנים. איפה רואים את 2010?', f:'הטענה על כל העמק, לא על מין אחד.', v:{caps:'במשך 49 שנה המאמץ השתנה. איזה מדד מתקן את זה?'}},
   hints:['כדי לראות שפל והתאוששות צריך הרבה שנים.','הכרטיסים של תמר: 1977 עד 2025.','החליפי לכרטיסים של תמר, שנה בציר, לכידות לחלקה בסבב בערכים, קו.']}
];
function puzzleBoard(){
  G.board=[];
  var steps = CLAIMS.map(function(cl, n){ return stepBuild({ who:cl.who, q:'"'+cl.c+'"', fields:ALL_FIELDS, wells:['v','x','lg','f'], vis:['col','bar','line','card','table'], ds:'both',
      say: n===0? 'ארבע טענות. ויזואל אחד לכל טענה, בלי הוראות.' : null,
      need:cl.need, msgs:cl.msgs, hints:cl.hints, btn:'הוספה ללוח',
      onOk:function(api, st){ G.board[n]=st; api.ok(cl.line, cl.who); } }); });
  steps.push({ hints:[], render:function(api){
    var g=document.createElement('div'); g.className='dash'; api.body.appendChild(g);
    var boxes = G.board.map(function(st,n){ var t=document.createElement('div'); t.className='tile'; t.innerHTML='<p class="tt">'+esc(CLAIMS[n].c)+'</p>'; var c=document.createElement('div'); c.className='cbox mini'; t.appendChild(c); g.appendChild(t); return c; });
    G.board.forEach(function(st,n){ drawChart(boxes[n], st, query(st)); }); // drawn once the grid has its columns
    api.ok('זה הלוח שתמיד רציתי להראות.','tamar','להראות לגדעון');
  }});
  return puzzle({ title:'הלוח של כולם', sub:'גדעון מחכה למספר אחד. את בונה לו לוח, וכל חבר מביא את החלק שלו.', helper:'tamar', praise:'בלי רמז אחד. זה הלוח שתמיד רציתי להראות.', wide:1, ladder:[25,50,80], ctx:{}, steps:steps });
}
