// Puzzles: a panel over the screen, steps, and the companion's hint ladder.
// Ladder: the clock runs only while the panel is open and the step is unsolved.
// Steps at 15, 30 and 48 seconds; a failed try moves one step, but not sooner than 5 s after the last.
// Solving everything with no failed try and no hint brings praise and a bonus.
var LADDER = [15, 30, 48];
function puzzle(def){
  return new Promise(function(done){
    busy++; var pz=$('pz'), body=$('pzBody'), hint=$('pzHint'), si=0, level=0, tStep=0, lastLevelAt=-99, fails=0, hintsUsed=0, solved=false, timer=null, trk=TRACK.start(def);
    pz.hidden=false; $('pzTitle').textContent=def.title; $('pzWho').textContent=def.sub||'';
    function face(who){ var c=document.createElement('canvas'); c.width=32; c.height=32; var x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage((who==='kaf'||who==='neta')?critter(who,'r',0):person(who,'d',0,false),0,0,16,16,0,0,32,32); return c; }
    function bubble(who, text, off){ var d=document.createElement('div'); d.className='bub'+(off?' off':''); d.appendChild(face(who)); var p=document.createElement('p'); p.innerHTML='<b>'+esc(NAMES[who])+(off?' · מחוץ לתמונה':'')+'</b>'+esc(text); d.appendChild(p); return d; }
    function showHint(){ var st=def.steps[si], h=st.hints&&st.hints[level-1]; if (!h) return; hintsUsed++; TRACK.ev(trk,'hint',si,{level:level}); hint.innerHTML='';
      if (level<3) hint.appendChild(bubble(def.helper, h)); else { var b=document.createElement('div'); b.className='hintbox'; b.textContent='רמז: '+h; hint.appendChild(b); }
      var v=VOICE[def.helper]; if (v) tone(v[0],v[1],.08); }
    function setLevel(n){ if (n<=level || n>3) return; level=n; lastLevelAt=tStep; showHint(); }
    var lad=def.ladder||LADDER; timer=setInterval(function(){ if (solved || pz.hidden) return; tStep+=.25; for (var i=0;i<3;i++) if (tStep>=lad[i] && level<i+1) setLevel(i+1); }, 250);
    var api = {
      body: body,
      say: function(who, text, off){ var b=bubble(who,text,off); $('pzTalk').innerHTML=''; $('pzTalk').appendChild(b); var v=VOICE[who]; if (v&&v[0]) tone(v[0],v[1],.1); },
      fail: function(msg, who){ fails++; TRACK.ev(trk,'fail',si,{err:msg? String(msg).slice(0,140) : ''}); sfx('bad'); if (msg) api.say(who||def.helper, msg); body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake'); if (tStep-lastLevelAt>=5 || level===0) setLevel(level+1); },
      ok: function(msg, who, btn){ solved=true; TRACK.ev(trk,'ok',si); sfx('ok'); if (msg) api.say(who||def.helper, msg); var b=document.createElement('button'); b.className='go'; b.textContent=btn||'המשך'; b.onclick=next; body.appendChild(b); b.focus(); },
      next: function(){ next(); }
    };
    function next(){ si++; if (si>=def.steps.length) return finish(); run(); }
    function run(){ solved=false; level=0; tStep=0; lastLevelAt=-99; hint.innerHTML=''; $('pzTalk').innerHTML=''; body.innerHTML=''; body.scrollTop=0; def.steps[si].render(api); var f=body.querySelector('button'); if (f) f.focus(); }
    function finish(){ clearInterval(timer); var alone = fails===0 && hintsUsed===0; TRACK.ev(trk,'done',def.steps.length-1,{fails:fails, hints:hintsUsed, alone:alone});
      body.innerHTML=''; hint.innerHTML=''; $('pzTalk').innerHTML='';
      if (alone && def.praise){ api.say(def.helper, def.praise); }
      var b=document.createElement('button'); b.className='go'; b.textContent='סגירה'; body.appendChild(b); b.focus();
      b.onclick=function(){ pz.hidden=true; busy--; blur(); var rw = def.reward ? def.reward(fails, hintsUsed, alone) : {coins:5+(alone?2:0), pts:Math.max(20, 60-10*fails-5*hintsUsed)+(alone?20:0), why: alone? 'פתרת לבד':'חידה'}; coin(rw.coins, rw.why, rw.pts); done({alone:alone, fails:fails}); };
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
function html(api, h){ var d=document.createElement('div'); d.innerHTML=h; api.body.appendChild(d); return d; }
function bars(rows, opt){ opt=opt||{}; var max=Math.max.apply(null, rows.map(function(r){return r[1];}));
  return '<div class="chart'+(opt.wide?' wide':'')+'">'+(opt.title?'<p class="small"><bdi>'+esc(opt.title)+'</bdi></p>':'')+rows.map(function(r){ return '<div class="row"><span>'+r[0]+'</span><div><i class="'+(r[2]||'')+'" style="width:'+Math.max(1,r[1]/max*100).toFixed(1)+'%"></i></div><b>'+(opt.dec? r[1].toFixed(1) : r[1].toLocaleString('en-US'))+'</b></div>'; }).join('')+'</div>'; }

/* ---------- chapter 1: the wet rows ---------- */
function puzzleWet(){
  var bins=['לכידה של חיה','שורה בלי חיה','מחוץ לפרוטוקול'], i=0, naTried=false;
  return puzzle({ title:'השורות הרטובות', sub:'סהר לא יכול ללכת. את ממיינת, הוא מסביר.', helper:'kaf', praise:'הופ הופ! לבד! אפילו בלי לרחרח!',
    steps:[
      { hints:['הופ! תסתכלי קודם בעמודת המין.','שורה בלי מין, אין בה חיה. ושימי לב למספר הסבב.','מספר סבב שלילי: מחוץ לפרוטוקול. מין ריק: שורה בלי חיה. NA הוא מין.'],
        render:function(api){
          function card(){
            var c=WET_CARDS[i]; api.body.innerHTML='';
            html(api,'<p class="small">כרטיס '+(i+1)+' מתוך '+WET_CARDS.length+'. לאיזה סל הוא שייך?</p>'+
              '<div class="scroll"><table class="row1"><tr><th>מספר רשומה</th><th>תאריך</th><th>סבב</th><th>חלקה</th><th>מין</th><th>זוויג</th><th>משקל (גרם)</th></tr>'+
              '<tr><td>'+c.rid+'</td><td>'+c.date+'</td><td class="'+(c.period<0?'hot':'')+'">'+c.period+'</td><td>'+c.plot+'</td><td>'+(c.sp||'<span class="blank">ריק</span>')+'</td><td>'+(c.sex? ({M:'זכר',F:'נקבה'})[c.sex] : '<span class="blank">ריק</span>')+'</td><td>'+(c.wgt===''?'<span class="blank">ריק</span>':c.wgt)+'</td></tr></table></div>');
            opts(api, bins, c.ans, function(k){
              if (c.na){ if (!naTried){ naTried=true; G.f.naDeleted=1; } api.say('neta','היי! אני לא ריקה! NA זה אני!', true); api.fail(); }
              else if (c.period<0 && k===0) api.fail('הופ... יש בו חיה אמיתית. אבל תסתכלי על מספר הסבב.');
              else if (!c.sp && k===0) api.fail('הופ? אין כאן שום מין. במה נלכד?');
              else api.fail(c.period<0? 'הופ, לא. יש כאן חיה, אבל תסתכלי על מספר הסבב.' : (c.sp? 'הופ, לא. יש כאן מין, וגם הסבב תקין.' : 'הופ, לא. במין כתוב ריק, אבל הסבב תקין.'));
            }, function(){
              if (c.na && !naTried){ G.f.naKept=1; api.say('neta','...תודה. מעטים שמים לב.', true); }
              else if (c.period<0) api.say('sahar','נכון. חיה אמיתית, אבל לא בסבב הרשמי. לא סופרים.');
              else api.say('kaf', c.ans===0?'הופ! חיה!':'הופ. בלי חיה.');
              i++; if (i<WET_CARDS.length) setTimeout(card, 650); else api.ok(null,null,'לסיכום');
            });
          }
          card();
        }},
      { hints:['הופ! לכידה זה לא בהכרח חיה חדשה.','זוכרת את קפיץ? הוא נכנס למלכודת שוב ושוב.','התשובה: 14,492 לכידות. מכרסמים סופרים בפרק אחר.'],
        render:function(api){
          html(api,'<p>ככה נראה כל הקובץ, אחרי אותו מיון:</p>'+bars([['כל השורות',DATA.classRows],['בלי סבב שלילי',DATA.afterNeg],['גם בלי שורות ריקות',DATA.captures,'hi']],{title:'מספר שורות בקובץ הכיתה, 2016 עד מאי 2026'})+
            '<p><b>גדעון אמר: "15,120 מכרסמים". מה באמת יש בקובץ?</b></p>');
          opts(api, ['15,120 מכרסמים','14,492 לכידות','14,492 מכרסמים'], 1,
            function(k){ if (k===0) api.fail('הופ! זה בדיוק מה שמיינו עכשיו.'); else api.fail('לכידות. לא מכרסמים. אותה חיה נלכדת שוב.','sahar'); },
            function(){ api.ok('14,492 לכידות. כמה חיות? את זה נשאל את דור.','sahar'); });
        }}
    ]});
}

/* ---------- chapter 2: the water that looked shallow ---------- */
function samplingCalendar(){
  var rows = [2019,2020].map(function(year){
    var months = FIELD.surv[year-2016].map(function(count, i){ return count? MONTHS_HE[i] : null; }).filter(Boolean);
    var surveys = DATA.surveys[DATA.years.indexOf(year)];
    return '<tr><td>'+year+'</td><td>'+surveys+'</td><td>'+months.map(esc).join(', ')+'</td></tr>';
  });
  return '<div class="scroll"><table class="row1 sampling"><caption>מיומן הדגימה של סהר</caption><tr><th>שנה</th><th>מספר סבבים</th><th>חודשים שבהם נערכה דגימה</th></tr>'+rows.join('')+'</table></div>';
}

function puzzleRate(){
  var measure='caps';
  function chart(){
    var rows = DATA.years.map(function(y,i){ var v = measure==='caps'? DATA.caps[i] : DATA.perSurv[i]; return [y, v, y===2020?'gap':(y===2025?'low':'')]; });
    var t = measure==='caps'?'לכידות בשנה':'לכידות לסבב: מספר הלכידות בשנה חלקי מספר הסבבים';
    return bars(rows,{title:t, dec: measure!=='caps'}) + '<p class="small">יומן המאמץ של סהר: סבבים בשנה · '+DATA.years.map(function(y,i){ return y+': '+DATA.surveys[i]; }).join(' · ')+'</p>';
  }
  function toggle(api){
    var d=document.createElement('div'), box=document.createElement('div'); d.className='seg';
    [['caps','לכידות'],['surv','לכידות לסבב']].forEach(function(m){ var b=document.createElement('button'); b.textContent=m[1]; b.setAttribute('aria-pressed', measure===m[0]); b.onclick=function(){ measure=m[0]; box.innerHTML=chart(); d.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x===b); }); }; d.appendChild(b); });
    api.body.appendChild(d); box.innerHTML=chart(); api.body.appendChild(box); return box;
  }
  return puzzle({ title:'המים שנראו רדודים', sub:'גדעון על גג הרכב. הגרף שלו בידיים, והיומן של סהר בידיים שלך.', helper:'sahar', praise:'בלי שאלה אחת. אני כמעט מתרגש.',
    steps:[
      { hints:['כמה חיפשנו בכל שנה?','95 משני סבבים זה לא 95 משנים-עשר סבבים.','ב-2020 היו רק סבבים בינואר ובפברואר. אחר כך הקורונה, והסבב הבא ביוני 2021.'],
        render:function(api){
          html(api,'<p>הגרף של גדעון. אפשר להחליף מדד:</p>'); toggle(api);
          html(api,samplingCalendar()+'<p><b>איזה פרט ביומן חשוב לפירוש 95 הלכידות ב-2020?</b></p>');
          opts(api, ['המכרסמים כמעט נעלמו','נערכו רק שני סבבים, בינואר ובפברואר','השנה הייתה חמה במיוחד'], 1,
            function(k){ if (k===0){ api.say('gid','בדיוק! סוף סוף מישהו מסכים.'); api.fail(); } else api.fail('אולי. אבל מה כתוב ביומן על 2020?'); },
            function(){ api.ok('שני סבבים בלבד מסבירים חלק מהפער במספר הלכידות השנתי. את מצב המכרסמים צריך לבדוק בנפרד.'); });
        }},
      { hints:['מה ישווה חיפוש לחיפוש?','ביומן כתוב כמה סבבים היו בכל שנה.','מחלקים את הלכידות במספר הסבבים. כל סבב נספר פעם אחת, גם אם יש בו מאות שורות.'],
        render:function(api){
          html(api,'<p>נסי את שני המדדים בגרף.</p>'); toggle(api);
          html(api,'<p><b>איזה מדד הוא צעד ראשון להשוואה בין שנים?</b></p>');
          opts(api, ['מספר הלכידות בשנה','לכידות לסבב: הלכידות חלקי מספר הסבבים','לכידות לחודש: הלכידות חלקי 12'], 1,
            function(k){ if (k===2) api.fail('ב-2020 חיפשו רק בשני חודשים. חלוקה ב-12 מניחה שחיפשו כל השנה.'); else api.fail('זה המדד של גדעון. הוא לא יודע כמה חיפשנו.'); },
            function(){ api.ok('47.5 לסבב ב-2020 מול 73.7 ב-2019. עדיין נמדדה ירידה, אך רק בחורף 2020: צריך לבדוק גם חודשים דומים ומאמץ מלכודות.'); });
        }},
      { hints:['עכשיו 2025. כמה סבבים היו בה?','ב-2023 וב-2025 היו 11 סבבים בכל שנה. אבל מספר לילות המלכודת שונה.','בדקי גם לכידות ל-100 לילות מלכודת: ב-2023 26.1, וב-2025 3.0.'],
        render:function(api){
          measure='surv'; toggle(api);
          html(api,'<p>ב-2023 נבדקו '+DATA.trapNights[2023].toLocaleString('en-US')+' לילות מלכודת, וב-2025 '+DATA.trapNights[2025].toLocaleString('en-US')+'. בהתאמה ל-100 לילות מלכודת: '+(DATA.caps[7]/DATA.trapNights[2023]*100).toFixed(1)+' מול '+(DATA.caps[9]/DATA.trapNights[2025]*100).toFixed(1)+' לכידות.</p><p><b>מה אפשר להסיק על הלכידות ב-2025?</b></p>');
          opts(api, ['זו רק טעות בגלל מספר סבבים שונה','נמדדה ירידה חדה בלכידות, גם לאחר התאמה למאמץ מלכודות','אי אפשר לדעת שום דבר'], 1,
            function(k){ if (k===0) api.fail('בשתי השנים נערכו 11 סבבים, ויחס הלכידות ל-100 לילות מלכודת עדיין ירד.'); else api.fail('אפשר לתאר את הירידה בלכידות; סיבתה ומה יקרה בהמשך אינם ידועים.'); },
            function(){ api.ok('נכון. 2025 היא שנת השפל בסדרת הלכידות לסבב עד 2025. הממצא מעיד על לכידות מעטות, לא על היעלמות החיות.'); api.say('gid','אז צדקתי לגבי הירידה בלכידות.'); });
        }}
    ]});
}

/* ---------- chapter 3: tags in the canyon ---------- */
function puzzleTags(){
  return puzzle({ title:'תגים בקניון', sub:'דור בטוח שהעמק מתרוקן. הקורא חזר, והקריאות על המסך.', helper:'neta', praise:'אני זוכרת הרבה מבקרים. אותך אזכור.',
    steps:[
      { hints:['אני זוכרת כל מבקר. ואת?','אותו תג פעמיים, אותה חיה.','לחצי על תג כדי לראות את כל ההופעות שלו. ספרי תגים שונים, לא שורות.'],
        render:function(api){
          var h='<p>חלקה 6, שלושה לילות ב-2024. 15 קריאות. לחצי על תג:</p><div class="reads">'+READS.map(function(r,i){ return '<button class="read" data-t="'+r[2]+'"><span>'+r[0]+'</span><b>'+esc(spName(r[1]))+'</b><code>'+r[2]+'</code></button>'; }).join('')+'</div>';
          var d=html(api,h);
          d.querySelectorAll('.read').forEach(function(b){ b.onclick=function(){ var t=b.getAttribute('data-t'); d.querySelectorAll('.read').forEach(function(x){ x.classList.toggle('sel', x.getAttribute('data-t')===t); }); var n=READS.filter(function(r){return r[2]===t;}).length; api.say('neta', 'התג \u2066'+t+'\u2069'+(n>1?' מופיע '+n+' פעמים. זו אותה חיה.':' מופיע פעם אחת.')); }; });
          html(api,'<p><b>כמה חיות שונות נכנסו למלכודות?</b></p>');
          opts(api, ['15','12','9','4'], 2, function(k){ api.fail(k===0? 'חמש עשרה שורות. כמה פנים?' : 'ספרי שוב, תג אחרי תג.'); },
            function(){ api.ok('תשע חיות. 15 שורות.','dor'); });
        }},
      { hints:['אחרי הניקוי, כל שורה שנותרה היא לכידה. וכל חיה?','לכל חיה יש תג משלה. מה קורה לתג של ותיק?','סופרים כל תג פעם אחת, גם אם הוא הופיע 29 פעמים.'],
        render:function(api){
          html(api,'<p>בכל קובץ הכיתה יש '+DATA.captures.toLocaleString('en-US')+' לכידות.</p><p><b>איך יודעים כמה חיות שונות יש בהן?</b></p>');
          opts(api, ['סופרים את השורות','סופרים כמה תגים שונים יש','מחברים את כל המשקלים'], 1,
            function(k){ api.fail(k===0?'וכל ותיק ייספר כמה חיות.':'סכום משקלים? זה כמה גרם מכרסם יש, לא כמה מכרסמים.'); },
            function(){ api.body.insertAdjacentHTML('beforeend', bars([['לכידות (שורות)',DATA.captures],['חיות (תגים שונים)',DATA.animals,'hi']],{title:'קובץ הכיתה אחרי הניקוי'})); api.ok('6,258 חיות. כל אחת נלכדה בממוצע 2.3 פעמים.','dor'); });
        }},
      { hints:['מה ההבדל בין "לא ראיתי" לבין "איננו"?','גם ב-2020 "לא ראינו". זוכרת למה?','לא נלכד זה לא אומר שאיננו. אולי פשוט לא נכנס למלכודת.'],
        render:function(api){
          html(api,'<p>התג BF0CDC נלכד 27 פעמים, מינואר 2023 עד ספטמבר 2025, תמיד בחלקות 5 ו-6. מאז לא נלכד.</p><p><b>מה אפשר להסיק?</b></p>');
          opts(api, ['הוא מת','לא נלכד זה לא אומר שאיננו','הקורא שבור'], 1,
            function(k){ if (k===0){ api.say('dor','זה מה שחשבתי כל הבוקר...'); api.fail(); } else api.fail('הקורא עובד. הוא קרא 15 תגים.'); },
            function(){ api.ok('נכון. ואולי כדאי לבדוק את זה עכשיו.','neta'); });
        }}
    ]});
}

/* ---------- chapter 4: the plot with small holes ---------- */
// Fictional night in January 2027: these four readings drive the plot, not the research dataset.
var TONIGHT = [[11,'PP',17],[6,'DM',44],[20,'DM',41],[20,'PB',29]];
function puzzleMerge(){
  return puzzle({ title:'החלקה עם החורים הקטנים', sub:'אירוע עלילתי: קפיץ נעלם בין החלקות. לקורא של דור נגמרת הסוללה: אין תגים, רק מין, חלקה ומשקל.', helper:'dor', praise:'בלי רמז אחד. הקורא ואני מצדיעים.',
    steps:[
      { hints:['ברשימת הלכידות לא כתוב איזו גדר הייתה. איפה כן?','ברשימת החלקות יש שורה לכל חלקה בכל חודש, כי הגדרות השתנו לאורך השנים.','מחפשים את אותה חלקה, באותה שנה ובאותו חודש. רק כך כל לכידה מקבלת את הגדר שהייתה אז.'],
        render:function(api){
          html(api,'<p>את סוג הגדר מצרפים לרשימת הלכידות מתוך יומן החלקות. הנה דוגמה מרישומי המחקר במאי 2026:</p><div class="scroll"><table class="row1"><tr><th>שנה</th><th>חודש</th><th>חלקה</th><th>גדר</th></tr><tr><td>2026</td><td>5</td><td>6</td><td>ביקורת</td></tr><tr><td>2026</td><td>5</td><td>20</td><td>'+PT_HE.exclosure+'</td></tr><tr><td>…</td><td>…</td><td>…</td><td>…</td></tr></table></div><p><b>כדי לדעת איזו גדר הייתה בכל לכידה, מה צריך להתאים בין שתי הרשימות?</b></p>');
          opts(api, ['רק את מספר החלקה','את מספר החלקה, השנה והחודש','את המין'], 1,
            function(k){ if (k===0) api.fail('היום זה יעבוד. אבל הגדרות הוחלפו כמה פעמים מאז 1977, ואז לכידות ישנות יקבלו גדר שגויה.'); else api.fail('ברשימת החלקות בכלל לא כתוב מין. הגדר שייכת לחלקה, לא לחיה.'); },
            function(){ api.ok('ככה כל לכידה מקבלת את הגדר שהייתה באותו חודש.'); });
        }},
      { hints:['עכשיו כשיודעים את הגדר, איזו שורה חריגה?','חולדת קנגורו לא אמורה להיות בחלקה עם חורים קטנים.','חולדת קנגורו של מריאם בחלקת ניסוי, עם גדר נגד מכרסמים גדולים, היא החריגה. וקפיץ שוקל בדרך כלל 40 עד 43 גרם.'],
        render:function(api){
          html(api,'<p>קפיץ הוא חולדת קנגורו של מריאם. במדידות האחרונות הוא שקל 40 עד 43 גרם. חפשי רישום שמתאים לו וגם חריג ביחס לסוג הגדר.</p><p>רישומי הלילה, עם סוג הגדר לפי יומן החלקות של הצוות:</p><p class="small">ארבעת הרישומים הם חלק מהאירוע הבדיוני בינואר 2027.</p><div class="scroll"><table class="row1"><tr><th>חלקה</th><th>מין</th><th>משקל (גרם)</th><th>גדר</th></tr>'+TONIGHT.map(function(r){ return '<tr><td>'+r[0]+'</td><td class="sp">'+esc(spName(r[1]))+'</td><td>'+r[2]+'</td><td>'+PT_HE[DATA.plots[r[0]-1]]+'</td></tr>'; }).join('')+'</table></div><p><b>באיזו חלקה כדאי להתחיל לחפש את קפיץ?</b></p>');
          opts(api, TONIGHT.map(function(r){ return 'חלקה '+r[0]+' · '+spName(r[1])+' · '+r[2]+' גרם'; }), 2,
            function(k){ if (k===1) api.fail('בחלקה 6 חיות הרבה חולדות קנגורו. מה כאן חריג?'); else api.fail('קפיץ הוא חולדת קנגורו של מריאם. חפשי אותה בטבלה.'); },
            function(){ api.ok('נתחיל בחלקה 20. המין והמשקל מתאימים לקפיץ, והלכידה חריגה בחלקת ניסוי. כשנגיע, נבדוק את התג שלו.','sahar'); });
        }}
    ]});
}
function puzzleKeystone(){
  return puzzle({ title:'מה הגדר מלמדת', sub:'קפיץ בחוץ, ושואל למה בכלל גידרו אותו.', helper:'neta', praise:'אני זוכרת את הגדרות האלה מאז שהיו חדשות. הבנת אותן מהר.',
    steps:[
      { hints:['תסתכלי על שתי השורות של עכבר הכיס של ביילי.','מה קורה לעכבר הכיס של ביילי כשחולדות הקנגורו לא שם?','בחלקות הניסוי, בלי חולדות קנגורו, עכבר הכיס של ביילי נלכד פי 10. הן משפיעות על כל הקהילה.'],
        render:function(api){
          html(api, bars([[spLabel('DM')+' · ביקורת',DATA.byTreat.DM.control],[spLabel('DM')+' · '+PT_HE.exclosure,DATA.byTreat.DM.exclosure],[spLabel('PB')+' · ביקורת',DATA.byTreat.PB.control,'b'],[spLabel('PB')+' · '+PT_HE.exclosure,DATA.byTreat.PB.exclosure,'b']].map(function(r){ r[0]='<bdi>'+esc(r[0])+'</bdi>'; return r; }),{title:'לכידות לחלקה, 2016 עד 2026', wide:1})+
            '<p class="small">גם בניסוי טוב יש חריגים: ב-2025 חולדת קנגורו אחת, 79FAF9, נלכדה 9 פעמים בחלקה 20. לכן רושמים כל שורה.</p><p><b>מה הגדר מלמדת?</b></p>');
          opts(api, ['שחולדות הקנגורו מזיקות','שבלעדיהן הקהילה משתנה: עכבר הכיס של ביילי נלכד פי 10','שהגדר לא עובדת'], 1,
            function(k){ api.fail(k===0? 'מזיקות למי? תסתכלי מה קורה בלעדיהן.' : '18 מול 330. היא עובדת לא רע.'); },
            function(){ api.ok('בדיוק. בחלקות שהרחיקו מהן חולדות קנגורו נלכדו יותר עכברי כיס של ביילי. הניסוי מסייע לבדוק את השפעת ההרחקה.'); });
        }}
    ]});
}

/* ---------- chapter 5: the valley's timeline ---------- */
var EVENTS = [
  [1977,'מתחילים לספור ב-24 חלקות'],
  [1978,'שיא של חולדת הקנגורו בעלת זנב הדגל: 305 לכידות'],
  [1995,'עכבר הכיס של ביילי נלכד לראשונה בספטמבר'],
  [2010,'שפל: 53.9 לכידות לסבב'],
  [2015,'עלייה ל-320.1 לכידות לסבב'],
  [2020,'שני סבבים, ואחריהם הפסקת דגימה עד יוני 2021'],
  [2025,'שפל בסדרת הלכידות לסבב: 35.5']
];
function historyJournal(){
  return '<details class="history-journal" open><summary>מיומן המחקר של תמר</summary><ul>'+EVENTS.map(function(event){
    return '<li><b>'+event[0]+'</b> '+esc(event[1])+'</li>';
  }).join('')+'</ul></details>';
}

function historyChart(){
  return bars(Object.keys(DATA.long).map(function(year){
    return [year, DATA.long[year], +year===2025?'low':(+year===2010?'low2':'')];
  }),{title:'לכידות לסבב, 1977 עד 2025', dec:1});
}

function puzzleLayers(){
  var order=EVENTS.slice().sort(function(){ return Math.random()-.5; }), got=0;
  return puzzle({ title:'מה קרה בעמק, ובאיזה סדר?', sub:'הסופה ערבבה את הכרטיסים של תמר. היעזרי ביומן כדי לסדר אותם, ואז בדקי מה השתנה בלכידות לאורך השנים.', helper:'neta', praise:'סידרת את האירועים. עכשיו אפשר לראות איך הלכידות השתנו לאורך השנים.',
    steps:[
      { hints:['ביומן של תמר יש תאריך לכל אירוע.','חפשי ביומן את האירוע המוקדם ביותר שעדיין לא הוספת.','לחצי לפי השנים: 1977, 1978, 1995, 2010, 2015, 2020, 2025.'],
        render:function(api){
          var d=html(api,historyJournal()+'<p>היעזרי בתאריכים ביומן ולחצי על הכרטיסים מהאירוע המוקדם למאוחר:</p><div class="layers"></div><ol class="placed" aria-live="polite"></ol>');
          var buttons=d.querySelector('.layers'), placed=d.querySelector('.placed');
          order.forEach(function(event){
            var button=document.createElement('button');
            button.textContent=event[1];
            button.onclick=function(){
              if (event!==EVENTS[got]){
                api.fail('יש אירוע מוקדם יותר שעדיין לא הוספת. בדקי את התאריכים ביומן.');
                return;
              }
              got++;
              button.disabled=true;
              button.classList.add('ok');
              var item=document.createElement('li');
              item.innerHTML='<b>'+event[0]+'</b> '+esc(event[1]);
              placed.appendChild(item);
              if (got===EVENTS.length) api.ok('האירועים מסודרים. עכשיו נבדוק את גרף הלכידות.','tamar');
            };
            buttons.appendChild(button);
          });
        }},
      { hints:['חפשי בגרף את 2010 ואת 2015.','השווי את מספר הלכידות לסבב בשתי השנים.','ב-2010 נרשמו 53.9 לכידות לסבב, וב-2015 נרשמו 320.1.'],
        render:function(api){
          html(api,historyChart()+'<p><b>מה קרה בלכידות לסבב בין 2010 ל-2015?</b></p>');
          opts(api, ['הן עלו מ-53.9 ל-320.1','הן נשארו באותה רמה','הן ירדו בכל שנה'], 0,
            function(){ api.fail('חפשי את שתי השנים בגרף והשווי את הערכים שלהן.'); },
            function(){ api.ok('בעבר נרשמה עלייה אחרי שפל בלכידות. כדי לדעת מה יקרה אחרי 2025 צריך להמשיך לדגום.','tamar'); });
        }},
      { hints:['מה הנתונים מראים, ומה הם לא יכולים להראות?','על חולדת הקנגורו בעלת זנב הדגל לא נערך ניסוי. אף אחד לא הוציא אותה בכוונה.','הנתונים מראים מתי היא נעלמה, לא למה. השיחים שהתעבו הם השערה.'],
        render:function(api){
          html(api, bars([1978,1982,1985,1988,1991,1994,1998,2008,2018,2024].map(function(y){ return [y, DATA.ds[y]]; }),{title:'לכידות של '+spName('DS')})+'<p><b>מה הנתונים מראים על חולדת הקנגורו בעלת זנב הדגל?</b></p>');
          opts(api, ['שהגדרות גרמו לה להיעלם','שהיא כמעט נעלמה מאז שנות ה-90, אבל לא למה','שהיא עברה לחלקות אחרות'], 1,
            function(k){ api.fail(k===0?'היא נעלמה דווקא מחלקות הביקורת, שאין בהן גדר נגדה.':'אין לנו ראיה לזה. במה הנתונים בטוחים?'); },
            function(){ api.ok('מתי, ולא למה. החוקרים קישרו את זה לשיחים שהתעבו. השערה.','tamar'); });
        }},
      { hints:['למה ניסוי הגדרות תומך בטענה על השפעה?','מה עשו בגדר שלא עשו לחולדת הקנגורו בעלת זנב הדגל?','בגדר שינו בכוונה את גישת המכרסמים והשוו לביקורת. את היעלמות חולדת הקנגורו בעלת זנב הדגל לא בדקו בהתערבות כזו.'],
        render:function(api){
          html(api,'<p><b>מה בניסוי הגדרות מאפשר לבדוק את השפעת ההרחקה על קהילת המכרסמים?</b></p>');
          opts(api, ['הגדר חדשה יותר','שינו בכוונה את גישת המכרסמים והשוו לחלקות ביקורת','על חולדת הקנגורו בעלת זנב הדגל יש פחות שורות'], 1,
            function(k){ api.fail(k===0?'הגדרות עומדות מ-1977. זה לא העניין.':'גם עם מיליון שורות, תצפית לבד לא מוכיחה סיבה.'); },
            function(){ api.ok('התערבות והשוואה לביקורת תומכות בטענת השפעה של הגדר. לגבי חולדת הקנגורו בעלת זנב הדגל, סדרת הלכידות מתארת מתי ירדה, לא מדוע.','tamar'); });
        }}
    ]});
}

/* ---------- finale: everyone's board ---------- */
var CLAIMS = [
  {c:'95 לכידות ב-2020 אינן מספיקות כדי לקבוע שאוכלוסיית המכרסמים קרסה', who:'sahar', line:'ב-2020 היו רק שני סבבים, בינואר ובפברואר. גם אחרי חלוקה במספר הסבבים צריך לבדוק חודשים דומים.',
   o:[['עמודות של מספר הלכידות בכל שנה','cols'],['גרף לכידות לסבב לצד מספר הסבבים וחודשי הדגימה','line'],['עוגה של המינים ב-2020','pie']], ok:1},
  {c:'14,492 לכידות הן 6,258 חיות', who:'dor', line:'וכל אחת מהן עם תג. ככה מכירים חיות.',
   o:[['שני מספרים גדולים זה ליד זה: לכידות וחיות שונות','kpi'],['טבלה של כל 14,492 השורות','table'],['מפה של החלקות','map']], ok:0},
  {c:'חולדות הקנגורו משנות את הקהילה', who:'kaf', line:'הופ! זה עליי! טוב, עליי ועל הגדר.',
   o:[['קו של חולדת הקנגורו של מריאם לאורך השנים','line'],['עמודות של לכידות לחלקה לפי מין וסוג גדר','group'],['כרטיס עם מספר הלכידות של חולדת הקנגורו של מריאם','kpi']], ok:1},
  {c:'בעבר נרשמה עלייה בלכידות לסבב אחרי שנת שפל', who:'neta', line:'ב-2010 היו 53.9 לכידות לסבב. ב-2015 היו 320.1. צריך להמשיך לדגום כדי לדעת מה יקרה הפעם.',
   o:[['גרף לכידות לסבב בכל השנים מ-1977 עד 2025','long'],['השוואה של 2024 ל-2025 בלבד','two'],['ממוצע אחד לכל התקופה','one']], ok:0}
];

function boardEvidence(index){
  if (index===0){
    return bars(DATA.years.map(function(year, i){ return [year, DATA.perSurv[i], year===2020?'gap':'']; }),{title:'לכידות לסבב, 2016 עד 2025', dec:1})+samplingCalendar();
  }
  if (index===1){
    return bars([['לכידות',DATA.captures],['תגים שונים',DATA.animals]],{title:'קובץ הכיתה אחרי הניקוי'});
  }
  if (index===2){
    return bars(['DM','PB'].flatMap(function(code){
      return ['control','exclosure'].map(function(treatment){
        return ['<bdi>'+esc(spName(code)+' · '+PT_HE[treatment])+'</bdi>',DATA.byTreat[code][treatment],code==='PB'?'b':''];
      });
    }),{title:'שני מינים בניסוי הגדרות: לכידות לחלקה, 2016 עד מאי 2026',wide:1});
  }
  return historyChart();
}

function puzzleBoard(){
  var steps=CLAIMS.map(function(cl, n){ return {
    hints:['מה התצוגה צריכה להראות כדי לבדוק את הטענה?', n===0?'צריך לראות גם כמה סבבים נערכו ובאילו חודשים.':(n===1?'כדי להבחין בלכידות חוזרות, משווים בין מספר הלכידות למספר התגים השונים.':(n===2?'השווי לכידות לחלקה בכל סוג גדר, בנפרד לכל מין.':'חפשי תצוגה שמראה גם את שנת השפל וגם את השנים שאחריה.')), 'התשובה: '+cl.o[cl.ok][0]+'.'],
    render:function(api){
      html(api,'<p class="small">טענה '+(n+1)+' מתוך '+CLAIMS.length+'</p><p class="big">"'+esc(cl.c)+'"</p><p><b>איזו תצוגה תעזור לבדוק את הטענה?</b></p>');
      var choices=document.createElement('div');
      choices.className='viz';
      cl.o.forEach(function(option, i){
        var button=document.createElement('button');
        button.innerHTML='<span class="ico '+option[1]+'" aria-hidden="true"></span>'+esc(option[0]);
        button.onclick=function(){
          if (i!==cl.ok){
            button.classList.add('no');
            api.fail('בדקי איזה מידע חסר בתצוגה שבחרת כדי לבחון את הטענה.');
            return;
          }
          button.classList.add('ok');
          choices.querySelectorAll('button').forEach(function(other){ other.disabled=true; });
          html(api,boardEvidence(n));
          api.ok(cl.line,cl.who);
        };
        choices.appendChild(button);
      });
      api.body.appendChild(choices);
    }
  }; });
  steps.splice(1,0,{
    hints:['האם דגמו באותם חודשים בשתי השנים?','חלוקה במספר הסבבים עדיין משאירה הבדל בין עונות הדגימה.','לפני הסקת מסקנה צריך להשוות חודשים דומים ולבדוק גם את מאמץ המלכודות.'],
    render:function(api){
      html(api,samplingCalendar()+'<p><b>איזו הסתייגות צריך להוסיף להשוואת הלכידות לסבב בין 2019 ל-2020?</b></p>');
      opts(api,['חלוקה במספר הסבבים מבטיחה שההשוואה הוגנת','צריך להשוות חודשים דומים ולבדוק גם את מאמץ המלכודות','מספר לכידות נמוך מוכיח שהחיות נעלמו'],1,
        function(){ api.fail('ב-2020 דגמו רק בחורף. חפשי תשובה שמתייחסת להבדל הזה.'); },
        function(){ api.ok('נוסיף שההשוואה מוגבלת בגלל עונת הדגימה. נוכל לבדוק בהמשך את אותם חודשים ובמאמץ מלכודות דומה.','noy'); });
    }
  });
  return puzzle({ title:'הלוח של כולם', sub:'גדעון מחכה למספר אחד. את בונה לו לוח, וכל חבר מביא את החלק שלו.', helper:'tamar', praise:'בלי רמז אחד. זה הלוח שתמיד רציתי להראות.',
    steps:steps
  });
}
