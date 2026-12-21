// A second data set in the same engine (issue #19): CDC BRFSS, question Q047,
// "percent of adults with no leisure-time physical activity", by state, year and group.
// The big difference from the class file: every row is an estimate CDC already computed, not one animal.
// So nothing here is summed: across states the measure is the median, and a missing estimate is not zero.
// brfss-cube.js (about 500KB) is loaded only when a BRFSS question opens.

var BR = { rows:null, cats:['inc','age','edu'] };
var BR_GRP = {
  inc:[['Less than $15,000','פחות מ-15 אלף $','עד 15'],['$15,000 - $24,999','15 עד 25 אלף $','15 עד 25'],['$25,000 - $34,999','25 עד 35 אלף $','25 עד 35'],['$35,000 - $49,999','35 עד 50 אלף $','35 עד 50'],['$50,000 - $74,999','50 עד 75 אלף $','50 עד 75'],['$75,000 or greater','75 אלף $ ומעלה','75 ומעלה']],
  age:[['18 - 24','18 עד 24'],['25 - 34','25 עד 34'],['35 - 44','35 עד 44'],['45 - 54','45 עד 54'],['55 - 64','55 עד 64'],['65 or older','65 ומעלה']],
  edu:[['Less than high school','פחות מתיכון','פחות מתיכון'],['High school graduate','בוגרי תיכון','תיכון'],['Some college or technical school','לימודים אחרי תיכון, בלי תואר','אחרי תיכון'],['College graduate','בעלי תואר','תואר']]
};
FIELDS.state = {he:'מדינה', en:'LocationAbbr', kind:'d', all:'המדינות'};
FIELDS.inc = {he:'הכנסה', en:'Income', kind:'d', all:'רמות ההכנסה'};
FIELDS.age = {he:'גיל', en:'Age (years)', kind:'d', all:'קבוצות הגיל'};
FIELDS.edu = {he:'השכלה', en:'Education', kind:'d', all:'רמות ההשכלה'};
FIELDS.pct = {he:'אחוז (חציון המדינות)', en:'MEDIAN(Data_Value)', kind:'m'};
FIELDS.pctsum = {he:'סכום האחוזים', en:'SUM(Data_Value)', kind:'m'};
FIELDS.ssize = {he:'מספר נשאלים', en:'SUM(Sample_Size)', kind:'m'};
QERR.bsum = 'כל שורה היא אחוז שכבר חושב למדינה אחת. 29% ועוד 28% הם לא 57% של משהו. אחוזים לא מחברים: בוחרים חציון.';
QERR.bcross = 'בקובץ הזה כל אומדן מפולח לפי משהו אחד בלבד: הכנסה, גיל או השכלה. אין אומדן להכנסה וגיל יחד.';
QERR.bload = 'הנתונים של BRFSS עוד נטענים.';

function brLoad(){
  if (window.BRFSS) return Promise.resolve();
  if (!brLoad.p) brLoad.p = new Promise(function(ok, no){ var s=document.createElement('script'); s.src='brfss-cube.js'; s.onload=ok; s.onerror=function(){ brLoad.p=null; no(new Error('brfss')); }; document.head.appendChild(s); });
  return brLoad.p;
}
function brRows(){
  if (BR.rows || !window.BRFSS) return BR.rows;
  BR.rows = BRFSS.cells.map(function(c){ var k=BRFSS.strata[c[2]], i=k.indexOf(':'), cat=k.slice(0,i), r={year:c[0], state:c[1], cat:cat, p:c[3], n:c[4], lo:c[5], hi:c[6]}; if (BR_GRP[cat]) r[cat]=k.slice(i+1); return r; });
  return BR.rows;
}
function brMedian(a){ var s=a.slice().sort(function(x,y){ return x-y; }), m=s.length>>1; return s.length%2? s[m] : (s[m-1]+s[m])/2; }
function brIsDim(d){ return d==='state' || !!BR_GRP[d]; }

var _dimVals=dimVals, _dimLabel=dimLabel, _query=query, _questionFor=questionFor, _filterNote=filterNote, _fmt=fmt, _drawChart=drawChart;
dimVals = function(dim, ds){
  if (ds==='brfss' && dim==='year') return range(2011,2025);
  if (dim==='state') return window.BRFSS? Object.keys(BRFSS.states).sort() : [];
  if (BR_GRP[dim]) return BR_GRP[dim].map(function(g){ return g[0]; });
  return _dimVals(dim, ds);
};
dimLabel = function(dim, v, short){
  if (dim==='state') return short || !window.BRFSS? v : BRFSS.states[v]||v;
  if (BR_GRP[dim]){ var g=BR_GRP[dim].filter(function(x){ return x[0]===v; })[0]; return !g? v : short && g[2]? g[2] : g[1]; }
  return _dimLabel(dim, v, short);
};
fmt = function(v, m){
  if (m==='pct'||m==='ssize'||m==='pctsum'){ if (v==null) return 'אין אומדן'; return m==='ssize'? Math.round(v).toLocaleString('en-US') : v.toFixed(1); }
  return _fmt(v, m);
};
query = function(st){
  if (st.ds!=='brfss') return _query(st);
  if (!brRows()) return {err:'bload'};
  if (!st.v) return {err:'nov'};
  if (st.x && st.x===st.lg) return {err:'same'};
  if (st.v==='pctsum') return {err:'bsum'};
  var x=st.x, lg=st.lg, v=st.v;
  var used=BR.cats.filter(function(c){ return x===c || lg===c || partial(st,c); });
  if (used.length>1) return {err:'bcross'};
  var cat=used[0]||'total', groups={};
  BR.rows.forEach(function(r){ if (r.cat!==cat || !passes(st,r)) return; if (x && !(x in r)) return; var k=(x? r[x] : '_')+'|'+(lg? r[lg] : '_'); (groups[k]=groups[k]||[]).push(r); });
  var cats = x? dimVals(x,'brfss').filter(function(c){ return !st.f[x] || st.f[x].indexOf(c)>=0; }) : ['_'];
  var keys = lg? dimVals(lg,'brfss').filter(function(c){ return !st.f[lg] || st.f[lg].indexOf(c)>=0; }) : ['_'];
  var series = keys.map(function(s){ var ci=[], ns=[]; var vals=cats.map(function(c){ var g=groups[c+'|'+s]; ci.push(g && g.length===1? [g[0].lo, g[0].hi] : null); ns.push(g? g.length : 0);
    if (!g) return null; return v==='ssize'? g.reduce(function(a,r){ return a+r.n; },0) : brMedian(g.map(function(r){ return r.p; })); });
    return {key:s, vals:vals, ci:ci, ns:ns}; });
  var keepC = cats.map(function(c,i){ return x==='year' || series.some(function(s){ return s.vals[i]!=null; }); });
  function keep(a){ return a.filter(function(v,i){ return keepC[i]; }); }
  cats = keep(cats); series.forEach(function(s){ s.vals=keep(s.vals); s.ci=keep(s.ci); s.ns=keep(s.ns); });
  series = series.filter(function(s){ return s.vals.some(function(v){ return v!=null; }); });
  if (!cats.length || !series.length) return {err:'empty'};
  // like "Sort by value" in Power BI: states are easier to read from high to low
  if (x==='state' && series.length===1){ var s0=series[0], ord=cats.map(function(c,i){ return i; }).sort(function(a,b){ return s0.vals[b]-s0.vals[a]; });
    cats=ord.map(function(i){ return cats[i]; }); ['vals','ci','ns'].forEach(function(k){ s0[k]=ord.map(function(i){ return s0[k][i]; }); }); }
  return {cats:cats, series:series};
};
questionFor = function(st){
  if (st.ds!=='brfss') return _questionFor(st);
  var f=st.f||{}, x=st.x, lg=st.lg, one = f.state && f.state.length===1 && x!=='state' && lg!=='state';
  if (!st.v || st.v==='pctsum') return '';
  var m = st.v==='ssize'? 'כמה מבוגרים נשאלו' : 'איזה אחוז מהמבוגרים לא עוסקים בפעילות גופנית בפנאי'+(one || x==='state' && !lg? '' : ', בחציון של המדינות,');
  var xs = !x? '' : {year:' בכל שנה', state:' בכל מדינה', inc:' בכל רמת הכנסה', age:' בכל קבוצת גיל', edu:' בכל רמת השכלה'}[x];
  var where = one? ' ב-'+dimLabel('state', f.state[0]) : '';
  if (partial(st,'year') && x!=='year' && lg!=='year') where += f.year.length===1? ' ב-'+f.year[0] : ' ב-'+f.year.length+' שנים';
  var lgs = lg? ', ומה ההבדל בין '+FIELDS[lg].all : '';
  return m+xs+where+lgs+'?';
};
filterNote = function(st){
  if (st.ds!=='brfss') return _filterNote(st);
  var parts=[]; ['year','state','inc','age','edu'].forEach(function(d){ if (!partial(st,d)) return; var a=st.f[d];
    parts.push(FIELDS[d].he+': '+(a.length>6? a.length+' נבחרו' : a.map(function(v){ return dimLabel(d,v,true); }).join(', '))); });
  parts.push('BRFSS, אומדני CDC');
  return ' · '+esc(parts.join(' · '));
};
drawChart = function(el, st, res, opt){
  if (st.ds!=='brfss') return _drawChart(el, st, res, opt);
  if (res && !res.err && st.vis==='table'){
    var s=res.series, ci=s.length===1 && s[0].ci.some(Boolean);
    var h='<div class="scroll"><table class="row1 ctab"><tr><th scope="col">'+(st.x? esc(FIELDS[st.x].he) : '')+'</th>'+s.map(function(z){ return '<th scope="col">'+esc(st.lg? dimLabel(st.lg,z.key) : ci && st.v==='pct'? 'אחוז' : FIELDS[st.v].he)+'</th>'; }).join('')+(ci? '<th scope="col">רווח סמך 95%</th><th scope="col">נשאלו</th>' : '')+'</tr>';
    res.cats.forEach(function(c,i){ var r=ci && brCell(st, c);
      h+='<tr><td>'+esc(st.x? dimLabel(st.x,c) : 'סך הכול')+'</td>'+s.map(function(z){ return '<td>'+fmt(z.vals[i],st.v)+'</td>'; }).join('')+
        (ci? '<td><bdi>'+(s[0].ci[i]? s[0].ci[i][0].toFixed(1)+' עד '+s[0].ci[i][1].toFixed(1) : '')+'</bdi></td><td>'+(r? r.n.toLocaleString('en-US') : '')+'</td>' : '')+'</tr>'; });
    el.innerHTML=h+'</table></div><p class="cunit">'+esc(FIELDS[st.v].he)+filterNote(st)+'</p>'; return;
  }
  _drawChart(el, st, res, opt);
  el.innerHTML = el.innerHTML.replace(/אין סבב/g, 'אין אומדן');
  var u=el.querySelector('.cunit'); if (u && st.v==='pct') u.insertAdjacentHTML('afterbegin', '% · '); if (u && (st.x==='inc'||st.lg==='inc')) u.insertAdjacentHTML('beforeend', ' · הכנסה שנתית, באלפי דולרים');
  var svg=el.querySelector('svg'); if (svg && res && !res.err) svg.setAttribute('aria-label', (questionFor(st)||'')+' '+res.cats.length+' ערכים. ההסבר המלא בטבלה.');
};
// the one row behind a cell, when the chart shows one state in one year and group
function brCell(st, c){
  var rows=brRows(); if (!rows) return null;
  var o={}; for (var d in st.f) o[d]=st.f[d]; if (st.x) o[st.x]=[c];
  var used=BR.cats.filter(function(k){ return st.x===k || partial(st,k); }), cat=used[0]||'total';
  var m=rows.filter(function(r){ if (r.cat!==cat) return false; for (var d in o){ if (d in r && o[d] && o[d].indexOf(r[d])<0) return false; } return true; });
  return m.length===1? m[0] : null;
}

/* ---------- Power BI names for the same choices ---------- */
PBI_DIM.state='LocationAbbr'; PBI_DIM.inc='Stratification1 (עם מסנן StratificationCategory1 = Income)'; PBI_DIM.age='Stratification1 (עם מסנן StratificationCategory1 = Age (years))'; PBI_DIM.edu='Stratification1 (עם מסנן StratificationCategory1 = Education)';
PBI_MEASURE.pct={col:'Data_Value', how:'גוררים את Data_Value לערכים ובוחרים Median. ברירת המחדל היא Sum, וסכום של אחוזים ממדינות שונות לא אומר כלום. כשמסננים למדינה אחת, שנה אחת וקבוצה אחת, יש שורה אחת, והחציון הוא האחוז עצמו.'};
PBI_MEASURE.ssize={col:'Sample_Size', how:'גוררים את Sample_Size לערכים ומשאירים Sum. כאן מותר לחבר: נשאלים הם אנשים.'};
PBI_MEASURE.pctsum={col:'Data_Value', how:'זה מה ש-Power BI עושה לבד, ולכן צריך להחליף ל-Median.'};

/* ---------- the questions ---------- */
LAB.push(
  {id:'brStates', lvl:2, need:'ch5done', who:'eli', title:'מאגר שני: איפה הכי פחות זזים?', br:1,
   q:'ב-2025, באילו מדינות בארצות הברית הכי הרבה מבוגרים לא עוסקים בשום פעילות גופנית בשעות הפנאי?',
   intro:'מאגר חדש, אותה דרך. BRFSS הוא סקר טלפוני של CDC. כל שורה היא אחוז שחושב למדינה אחת, בשנה אחת, בקבוצה אחת. שורה היא לא אדם.',
   predict:['מדינות בדרום ובמזרח','מדינות במערב','כל המדינות דומות'],
   b:{st:{ds:'brfss'}, fields:['year','state','pct','pctsum','ssize'], wells:['v','x','f'], vis:['bar','col','table'],
      need:{v:['pct'], x:['state'], f:{year:[2025]}, vis:['bar','table']},
      msgs:{v:{pctsum:QERR.bsum, ssize:'זה כמה אנשים נשאלו. השאלה על אחוז.'}, x:{year:'השאלה משווה מדינות.'}, f:'השאלה על 2025 בלבד. בלי מסנן, החציון מערבב 15 שנים.', vis:{col:'51 מדינות בעמודות לא נקראות. פסים או טבלה.'}},
      hints:['משווים מדינות. מה מודדים?','אחוז בערכים, מדינה בציר. ומה עם השנים?','מסנן שנה: רק 2025. ויזואל: פסים או טבלה.']},
   c:{ask:'במקום הראשון West Virginia עם 29.3%, ואחריה Arkansas עם 28.3% ו-Kentucky עם 28.1%. בטבלה, רווח הסמך של West Virginia הוא 27.6 עד 30.9. מה אפשר לומר?',
      opts:['שלוש המדינות בקבוצה הגבוהה, אבל אי אפשר לקבוע מי ראשונה: הטווחים שלהן חופפים','West Virginia היא בוודאות המדינה הכי פחות פעילה','ב-West Virginia 29.3 מבוגרים לא עוסקים בפעילות'], ok:0,
      fb:['נכון. סקר הוא מדגם. כשהטווחים חופפים, ההבדל עשוי להיות מקרי.','הפער מ-Arkansas הוא נקודה אחת, ורווח הסמך רחב יותר. "בוודאות" חזק מדי.','29.3 הוא אחוז, לא מספר אנשים. זו לא ספירה.']}},
  {id:'brIncome', lvl:2, need:'ch5done', who:'neta', title:'מאגר שני: הכנסה ופעילות', br:1,
   q:'האם אחוז המבוגרים שלא עוסקים בפעילות בפנאי משתנה לפי הכנסה? ב-2025.',
   intro:'בקובץ יש אומדנים נפרדים לכל קבוצת הכנסה בכל מדינה. כדי לסכם את כל המדינות לוקחים חציון: המדינה האמצעית.',
   predict:['יורד ככל שההכנסה עולה','עולה ככל שההכנסה עולה','אין קשר'],
   b:{st:{ds:'brfss'}, fields:['year','state','inc','age','pct','pctsum'], wells:['v','x','f'], vis:['col','bar','line'],
      need:{v:['pct'], x:['inc'], f:{year:[2025]}, vis:['col','bar']},
      msgs:{v:{pctsum:QERR.bsum}, x:{age:'נטע שואלת על הכנסה.', state:'השאלה משווה רמות הכנסה, לא מדינות.'}, f:'השאלה על 2025 בלבד.', vis:{line:'רמות הכנסה הן קבוצות, לא זמן. עמודות מתאימות יותר.'}},
      hints:['לפי מה מחלקים?','הכנסה בציר X, אחוז בערכים.','ומסנן שנה: 2025.']},
   c:{ask:'מה הגרף מראה?', opts:['ככל שההכנסה עולה, האחוז יורד: בערך 38% בהכנסה הנמוכה ו-17% בגבוהה. זה קשר, לא הוכחה שכסף גורם לפעילות','כסף גורם לאנשים להתאמן','בהכנסה הנמוכה 38 אנשים לא מתאמנים'], ok:0,
      fb:['נכון. גם גיל, עבודה, זמן פנוי ושכונה קשורים להכנסה. הגרף לא מפריד ביניהם.','הגרף מראה קשר. כדי לטעון "גורם" צריך עוד ראיות.','38 הוא חציון של אחוזים, לא מספר אנשים.']}},
  {id:'brTrend', lvl:3, need:'ch5done', who:'gid', title:'מאגר שני: ירידה או זיגזג?', br:1,
   q:'האם אחוז המבוגרים שלא עוסקים בפעילות בפנאי ירד מ-2011 עד 2025?',
   predict:['ירד','עלה','קשה לדעת'],
   b:{st:{ds:'brfss'}, fields:['year','state','inc','pct','pctsum','ssize'], wells:['v','x','f'], vis:['col','line'],
      need:{v:['pct'], x:['year'], f:{state:null, inc:null}, vis:['line','col']},
      msgs:{v:{pctsum:QERR.bsum, ssize:'מספר הנשאלים משתנה לפי התקציב של הסקר. השאלה על אחוז.'}, x:{state:'השאלה על זמן.'}, f:'השאלה על כל המדינות ועל כלל המבוגרים. הוציאי את המסננים.'},
      hints:['שינוי לאורך זמן: מה בציר?','שנה בציר X, אחוז בערכים.','קו קל לקריאה. בלי מסננים.']},
   c:{ask:'הקו עולה ויורד כמעט כל שנה: שנה אי זוגית גבוהה, שנה זוגית נמוכה. מה עושים עם זה?',
      opts:['לפני שמסיקים "ירידה", בודקים איך נאספו הנתונים בכל שנה. דפוס שחוזר כל שנתיים מרמז על שינוי בסקר ולא בהתנהגות','האמריקאים מתאמנים רק בשנים זוגיות','מסיקים שהייתה ירידה, כי 2025 נמוכה מ-2011'], ok:0,
      fb:['נכון. דפוס קבוע מדי הוא סימן לבדוק את השיטה. משווים שנים שנאספו באותה דרך.','התנהגות של מדינה שלמה לא מתהפכת כל שנה.','2011 היא שנה אי זוגית ו-2025 גם. אבל הזיגזג גדול מהשינוי, אז כדאי לבדוק קודם.']}},
  {id:'brMissing', lvl:3, need:'ch5done', who:'tamar', title:'מאגר שני: קליפורניה נעלמה?', br:1,
   q:'מה קרה בקליפורניה ב-2025?',
   b:{st:{ds:'brfss'}, fields:['year','state','pct','pctsum','ssize'], wells:['v','x','f'], vis:['col','line','table'],
      need:{v:['pct'], x:['year'], f:{state:['CA']}, vis:['line','col','table']},
      msgs:{v:{pctsum:QERR.bsum}, x:{state:'השאלה על מה שקרה לאורך זמן במדינה אחת.'}, f:'השאלה רק על קליפורניה (CA).'},
      hints:['מדינה אחת לאורך זמן.','שנה בציר X, אחוז בערכים.','מסנן מדינה: לחצי "כלום" ואז CA.']},
   c:{ask:'אין נקודה ל-2025. מה זה אומר?', opts:['CDC לא פרסם אומדן לקליפורניה ב-2025. לא יודעים מה האחוז, ובטח לא שהוא אפס','בקליפורניה 0% לא עוסקים בפעילות ב-2025','כולם בקליפורניה התחילו להתאמן'], ok:0,
      fb:['נכון. חסר זה לא אפס. בגרף מציירים פער, לא ירידה לאפס.','אין שם אפס. אין שם אומדן בכלל.','אין שום מידע על 2025 בקליפורניה. כל מסקנה כזו מומצאת.']}}
);
