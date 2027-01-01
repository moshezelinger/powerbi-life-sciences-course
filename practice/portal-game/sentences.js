// Explicit accepted sequences: the same tile may be valid in one lane and misleading in another.
var CONCLUSIONS = {
  fence:{show:['סוג הגדר','קשור ל','מספר הלכידות לחלקה','בביקורת יותר ובחלקות בלי מכרסמים פחות'], limit:['אבל אי אפשר לומר ש','בחלקות בלי מכרסמים אין לכידות','כי גם בהן נלכדו מכרסמים'], wrong:'מספר הלכידות בכל החלקות שווה'},
  feet:{show:['ככל שהמשקל גבוה יותר','כך כף הרגל בדרך כלל ארוכה יותר','עם הבדלים בין המינים'], limit:['אבל אי אפשר לומר ש','המשקל גורם להתארכות כף הרגל','כי זה לא ניסוי'], wrong:'כף הרגל קצרה יותר'},
  season:{show:['החודש','קשור ל','לכידות לסבב','אצל עכבר הכיס המדברי בקיץ ובסתיו ואצל חולדת הקנגורו של מריאם בחורף ובאביב'], limit:['אבל אי אפשר לומר ש','עכבר הכיס המדברי גורם לירידה בלכידות של חולדת הקנגורו של מריאם','כי ייתכן שמשתנה אחר קשור לשניהם'], wrong:'שני המינים בשיא באותה עונה'},
  neighbors:{show:['בחלקות עם יותר לכידות של חולדת הקנגורו של מריאם','יש פחות','לכידות של עכבר הכיס של ביילי'], limit:['אבל אי אפשר לומר ש','הקשר לבדו מוכיח השפעה','כי צריך גם ניסוי גדרות'], wrong:'הקשר לבדו מוכיח שחולדת הקנגורו של מריאם גורמת לירידה בעכבר הכיס של ביילי'},
  together:{show:['לכידות של עכבר הקקטוס','הולכות יחד עם','לכידות של עכבר החגבים הדרומי','שניהם בשיא ב-2023'], limit:['אבל אי אפשר לומר ש','עכבר החגבים הדרומי גורם לעלייה בלכידות של עכבר הקקטוס','כי ייתכן שמשתנה אחר קשור לשניהם'], wrong:'עכבר החגבים הדרומי בוודאות רודף אחרי עכבר הקקטוס'},
  small:{show:['אין קשר פשוט בין','משקל ממוצע של מין','לבין מספר הלכידות שלו'], limit:['אבל אי אפשר לומר ש','לגודל הגוף אין שום חשיבות','כי ייתכן שמשתנה אחר קשור ללכידות'], wrong:'ככל שהמין קטן יותר כך הוא תמיד נלכד יותר'},
  rain:{show:['הגשם בשנה הקודמת','קשור ל','לכידות לסבב','בקשר חיובי עם חריגות'], limit:['אבל אי אפשר לומר ש','הגשם גורם לעלייה בלכידות','כי זה לא ניסוי'], wrong:'קשר מושלם בלי חריגות'},
  dist:{show:['משקלי הלכידות','מתחלקים ל','שתי קבוצות','סביב 10 עד 20 גרם וסביב 40 עד 50 גרם'], limit:['אבל אי אפשר לדעת מהגרף הזה','אילו מינים יוצרים כל קבוצה','כי בהיסטוגרמה אין הפרדה בין מינים'], wrong:'כל המכרסמים שוקלים בערך אותו דבר'},
  outlier:{show:['רוב חולדות הקנגורו של מריאם','שוקלות בין 40 ל-48 גרם','ויש משקלים נמוכים רחוקים מהרוב'], limit:['אבל אי אפשר לומר ש','כל משקל רחוק הוא טעות','בלי לבדוק את הרשומה המקורית'], wrong:'צריך למחוק את המשקלים הרחוקים'},
  share:{show:['החלק של חולדת הקנגורו של מריאם','מכלל הלכידות','עלה ב-2024','בשנה שבה נלכדו פחות מכרסמים'], limit:['אבל אי אפשר לומר ש','היו יותר חולדות קנגורו','כי חלק יחסי אינו מספר חיות'], wrong:'חולדות הקנגורו השתלטו על העמק'},
  grain:{show:['בתצוגה לפי שנה וחודש','רואים ש','השיא של 2023','היה באביב ובתחילת הקיץ'], limit:['אבל אי אפשר לומר ש','לא היו מכרסמים בחודשים בלי סבב','כי בחודשים האלה לא מדדו'], wrong:'כל 2023 הייתה שנת שיא באותה מידה'},
  storm:{show:['אחרי סופות','אין ירידה עקבית','במספר הלכידות'], limit:['אבל אי אפשר לומר ש','השיטפון השנה הטביע את המכרסמים','כי טרם נמדד הסבב הבא'], wrong:'אחרי כל סופה יש פחות לכידות'}
};
// Join tiles into a sentence. A tile that ends in a one-letter prefix ("קשור ל", "לומר ש") attaches to the next word.
function joinTiles(a){ return a.reduce(function(s,w){ return !s? w : s+(/(^|\s)[בהוכלמש]$/.test(s)? '' : ' ')+w; }, ''); }
function sameWords(a,b){ return a.length===b.length && a.every(function(v,i){return v===b[i];}); }
function sentenceIssue(lines, spec){
  var expected=[spec.show,spec.limit];
  for(var i=0;i<2;i++){
    var a=lines[i], b=expected[i];
    if(!a.length) return 'הרכיבי גם את המשפט: '+(i?'מה אסור להסיק ממנו.':'מה הגרף מראה.');
    for(var j=0;j<a.length;j++){
      if(b.indexOf(a[j])<0){
        if(a[j]==='טמפרטורת האוויר') return 'טמפרטורת האוויר אינה מופיעה בגרף הזה. בחרי משתנה שנמדד ומוצג בו.';
        if(a[j]==='גורם ל'||a[j]==='משפיע על') return spec===CONCLUSIONS.neighbors || spec===CONCLUSIONS.fence ? 'ניסוי הגדרות יכול לתמוך בהשפעה. כאן יש לתאר קודם מה הוצג בגרף; קשר לבדו אינו ההוכחה.' : '״'+a[j]+'״? כאן מדובר בתצפית, ולא בניסוי ששינה את המשתנה. קשר אינו מוכיח השפעה.';
        return 'האריח ״'+a[j]+'״ אינו מתאים ל'+(i?'הסתייגות. מה עדיין לא ידוע?':'תיאור הגרף. בדקי את המשתנים ואת כיוון הקשר.');
      }
    }
    if(!sameWords(a,b)) return 'החלקים מתאימים, אבל המשפט עדיין חסר או שסדרו שגוי. התחילי במשתנה או בתיאור, ואז הקשר וההסתייגות. אפשר לגרור אריח לפני אריח אחר.';
  }
  return null;
}
// Pointer events cover mouse, pen and touch; native buttons provide tap, Enter and Space.
function wordEditor(parent, labels, words){
  var root=el('div','word-editor'), lanes=[], bank=el('div','word-bank'), selected=0, locked=false;
  root.appendChild(el('p','small','בחרי משפט, ואז לחצי על אריחים להוספה. לחיצה בתוך משפט מחזירה למאגר. אפשר לגרור בין המשפטים ולסדר מחדש.'));
  var chooser=el('div','chips');root.appendChild(chooser);
  labels.forEach(function(label,i){
    var b=el('button',null,esc(label)); b.type='button';b.setAttribute('aria-pressed',i===0);chooser.appendChild(b);
    b.onclick=function(){selected=i;Array.from(chooser.children).forEach(function(x,k){x.setAttribute('aria-pressed',k===i);});};
    root.appendChild(el('h4',null,esc(label))); var lane=el('div','word-line');lane.setAttribute('aria-label',label);lanes.push(lane);root.appendChild(lane);
  });
  root.appendChild(el('h4',null,'מאגר אריחים'));root.appendChild(bank);parent.appendChild(root);
  var feedback=el('p','word-feedback'); feedback.setAttribute('role','status');root.appendChild(feedback);
  var zones=lanes.concat([bank]);
  function move(tile,to,before){if(locked)return;to.insertBefore(tile,before||null);feedback.textContent='האריח ״'+tile.textContent+'״ '+(to===bank?'חזר למאגר.':'נוסף ל'+labels[lanes.indexOf(to)]+'.');}
  words.slice().sort(function(){return Math.random()-.5;}).forEach(function(word){
    var tile=el('button','word-tile',esc(word));tile.type='button';bank.appendChild(tile);var suppress=false;
    tile.onclick=function(){if(suppress){suppress=false;return;}move(tile,tile.parentNode===bank?lanes[selected]:bank);};
    tile.onpointerdown=function(e){
      if(locked||e.button!==0)return;var sx=e.clientX,sy=e.clientY,ghost=null,over=null;
      tile.setPointerCapture(e.pointerId);
      function cleanup(){if(ghost)ghost.remove();zones.forEach(function(z){z.classList.remove('drop-over');});tile.removeEventListener('pointermove',motion);tile.removeEventListener('pointerup',end);tile.removeEventListener('pointercancel',cancel);if(tile.hasPointerCapture(e.pointerId))tile.releasePointerCapture(e.pointerId);}
      function motion(ev){if(!ghost&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<7)return;if(!ghost){ghost=el('div','word-ghost',esc(word));document.body.appendChild(ghost);}ghost.style.left=(ev.clientX+12)+'px';ghost.style.top=(ev.clientY+12)+'px';over=document.elementFromPoint(ev.clientX,ev.clientY);zones.forEach(function(z){z.classList.toggle('drop-over',z===over||z.contains(over));});}
      function end(ev){if(ghost){var hit=document.elementFromPoint(ev.clientX,ev.clientY),zone=zones.filter(function(z){return z===hit||z.contains(hit);})[0];if(zone){var before=hit.closest('.word-tile');if(before!==tile)move(tile,zone,before&&before.parentNode===zone?before:null);}suppress=true;setTimeout(function(){suppress=false;},0);}cleanup();}
      function cancel(){cleanup();}
      tile.addEventListener('pointermove',motion);tile.addEventListener('pointerup',end);tile.addEventListener('pointercancel',cancel);
    };
  });
  return {root:root, lines:function(){return lanes.map(function(l){return Array.from(l.children).map(function(b){return b.textContent;});});}, lock:function(){locked=true;root.querySelectorAll('button').forEach(function(b){b.disabled=true;});}, feedback:feedback};
}
function conclusionTileStep(P,state){return {hints:['תארי רק מה שמופיע בגרף.','משפט שני: גבול המסקנה והסיבה להסתייגות.','בתצפית קשר אינו מוכיח סיבה. בניסוי הגדרות יש גם התערבות והשוואה.'],render:function(api){
  var ask=besideChart(api,state.res,state.cfg);
  var spec=CONCLUSIONS[P.id],words=Array.from(new Set(spec.show.concat(spec.limit,[spec.wrong,'גורם ל','משפיע על','טמפרטורת האוויר']))),editor=wordEditor(ask,['מה הגרף מראה','מה אסור להסיק ממנו'],words),go=el('button','go','בדיקת המסקנה');api.act(go);
  go.onclick=function(){var lines=editor.lines(),issue=sentenceIssue(lines,spec);if(issue){editor.feedback.textContent=issue;api.fail(issue);return;}state.sentences=lines.map(joinTiles);editor.lock();var ex=el('div','word-example','<b>ניסוח לדוגמה</b><p>'+esc(joinTiles(spec.show))+'.</p><p>'+esc(joinTiles(spec.limit))+'.</p>');ask.appendChild(ex);if(ex.scrollIntoView)ex.scrollIntoView({block:'nearest'});api.ok('המסקנה וההסתייגות מתאימות לראיות.');};
}};}
var QUESTION_WORDS=['האם','משקל','קשור ל','אורך כף הרגל','משפיע על','טמפרטורת האוויר','אני משערת ש','ככל שהמשקל גבוה יותר כך כף הרגל ארוכה יותר','אין קשר בין משקל לבין אורך כף הרגל','ככל שהמשקל גבוה יותר כך כף הרגל קצרה יותר'];
function questionIssue(lines){
  if(lines.some(function(a){return a.indexOf('טמפרטורת האוויר')>=0;}))return 'אין בטבלה הזאת מדידת טמפרטורת אוויר. בחרי שני משתנים שנמדדו.';
  if(lines[0].indexOf('משפיע על')>=0)return 'משפיע על? זו תצפית: כאן נמדדו חיות, בלי לשנות את משקלן בניסוי. בחרי שאלת קשר.';
  if(!sameWords(lines[0],['האם','משקל','קשור ל','אורך כף הרגל'])&&!sameWords(lines[0],['האם','אורך כף הרגל','קשור ל','משקל']))return 'השאלה צריכה לכלול ״האם״, שני משתנים שנמדדו ומילת קשר ביניהם.';
  if(lines[1].length!==2||lines[1][0]!=='אני משערת ש'||QUESTION_WORDS.slice(7).indexOf(lines[1][1])<0)return 'הרכיבי השערה: ״אני משערת ש״, ואחריה כיוון קשר או היעדר קשר. זה ניחוש לבדיקה, ואין צורך שיתברר כנכון.';
  return null;
}
function questionTileStep(P,state){return {hints:['במאגר שני משתנים שנמדדו בכל לכידה: משקל ואורך כף הרגל האחורית.','זו תצפית. אפשר לבדוק קשר, בלי להוכיח השפעה.','התחילי ב״האם״, בחרי משתנה, קשר ומשתנה נוסף; ואז השערה.'],render:function(api){
  html(api,whyHTML(P.id)+'<p class="big">הפעם את בונה את שאלת החקר.</p><p>בטבלת הלכידות נמדדו משקל הגוף ואורך כף הרגל האחורית. בחרי שני משתנים, נסחי את הקשר שתרצי לבדוק והרכיבי השערה. לאחר מכן תבני גרף.</p><p class="small">'+esc(labSub(P))+'</p>');
  var editor=wordEditor(api.body,['שאלת החקר שלי','ההשערה שלי'],QUESTION_WORDS),go=el('button','go','בדיקת השאלה וההשערה');api.act(go);
  go.onclick=function(){var lines=editor.lines(),issue=questionIssue(lines);if(issue){editor.feedback.textContent=issue;api.fail(issue);return;}state.question=joinTiles(lines[0])+'?';state.hypothesis=joinTiles(lines[1]);editor.lock();api.ok('שאלה שניתן לבדוק בנתונים. ההשערה נרשמה; עכשיו בונים גרף ובודקים.');};
}};}
