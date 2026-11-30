import {thinking, workspaceKey, saveThinking, thinkingGate, correctedWork, thinkingStatus} from './metacognition.js';
import {filterRows, summarize, groupValues, estimateStatus, withoutAssistance, OPERATIONS, uniqueValues, validateAction} from './engine.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number = v => v == null ? '(Blank)' : new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(v);
const key = 'before-the-click-v1';
const icons={chart:'M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7',table:'M3 4h18v16H3zM3 9h18M3 14h18M9 4v16M15 4v16',model:'M8 4h8v5H8zM2 15h8v5H2zM14 15h8v5h-8zM12 9v3M6 15v-3h12v3',check:'m5 12 4 4 10-10',download:'M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4',info:'M12 10v7M12 6v.5M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',bulb:'M9 18h6M9 21h6M8 14a7 7 0 1 1 8 0c-1 1-1 3-1 3H9s0-2-1-3',book:'M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15',close:'m6 6 12 12M6 18 18 6',lock:'M6 10h12v11H6zM8 10V6a4 4 0 0 1 8 0v4',filter:'M3 4h18l-7 8v7l-4 2v-9z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',target:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z'};
const icon = (name, cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]??icons.chart}"/></svg>`;

let lessons, data, sources;
let storeData;
try { storeData = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
if(!storeData || storeData.version !== 1 || !Array.isArray(storeData.progress)) storeData={version:1,current:0,progress:[],workspaces:{}};
let current=storeData.current||0, state, pagination=0, actionError='', selectedField='';
let storageOK=true;
function save() {
  storeData.current=current;storeData.workspaces[current]=state;
  try { localStorage.setItem(key,JSON.stringify(storeData)); } catch { storageOK=false; }
}
function progress(i=current) { return storeData.progress[i] ||= {attempts:[],hints:0,helpFeedback:0,desktopHelp:0,actionFailures:0,done:false}; }
function freshState(dataset) { return {dataset,view:'report',valueField:'',operation:'count',dimension:'',chart:'column',filters:{},slicerFields:[],selectedId:null,transferAnswer:''}; }
function normalizeState(workspace){
 if(!workspace.valueField && workspace.metric){const m={captures:['recordID','count'],animals:['id','distinct'],records:['question','count'],estimate:['data_value','max']}[workspace.metric];if(m)[workspace.valueField,workspace.operation]=m;delete workspace.metric;}
 workspace.valueField??='';workspace.operation??='count';workspace.slicerFields??=Object.keys(workspace.filters||{});return workspace;
}
const metricName=()=>state.valueField?`${OPERATIONS[state.operation]} of ${state.valueField}`:'Choose a field';
const isPercent=()=>state.dataset==='brfss'&&state.valueField==='data_value'&&!['count','distinct'].includes(state.operation);
const metricMeaning=()=>!state.valueField?'בחרו שדה ופעולת סיכום.':state.valueField==='id'&&state.operation==='distinct'?'מספר החיות השונות שנלכדו: כל מזהה נספר פעם אחת בתוך הסינון הנוכחי.':state.valueField==='recordID'&&state.operation==='count'?'מספר אירועי הלכידה: ספירת מזהי רשומות לא ריקים.':isPercent()?'חישוב על אחוזים שכבר סוכמו בסקר. לקריאת אומדן מסוים צריך לזהות שורה אחת.':'בדקו מה השדה מייצג ומה פעולת הסיכום סופרת או מחשבת.';
const fields={portal:{recordID:'מזהה רשומת לכידה. לכל שורה מזהה משלה.',date:'תאריך אירוע הלכידה.',species:'קוד מין המכרסם: DM או PB במדגם הזה.',sex:'זוויג: F נקבה, M זכר.',plot:'מספר חלקת המחקר.',wgt:'משקל בגרמים בזמן הלכידה. ערך חסר אינו אפס.',id:'מזהה החיה בקובץ הקורס. הוא עשוי לחזור בכמה אירועי לכידה.'},brfss:{year:'שנת אומדן הסקר: 2021 או 2023.',state:'קיצור המדינה בארצות הברית.',population:'קבוצת האוכלוסייה: Total, Female או Male.',question:'שאלת הסקר. במדגם הזה Q047 בלבד.',data_value:'אומדן באחוזים: לא בוצעה פעילות גופנית מחוץ לעבודה הרגילה בחודש שקדם לסקר.',sample_size:'מספר המשיבים במדגם עבור השורה. אינו מספר האנשים שאינם פעילים.',low:'הגבול התחתון של רווח הסמך באחוזים.',high:'הגבול העליון של רווח הסמך באחוזים.',footnote:'הערת המקור שמסבירה מדוע הנתון אינו זמין. אין לפרש נתון חסר כאפס.'}};


const fieldIcon=f=>['recordID','id'].includes(f)?'#':['data_value','wgt','sample_size','low','high'].includes(f)?'123':f==='date'||f==='year'?'▦':'≡';

async function boot(){
  try {
    [lessons, data, sources] = await Promise.all([
      fetchJSON('data/lessons.json'),
      Promise.all([fetchJSON('data/portal.json'),fetchJSON('data/brfss.json')]).then(([portal,brfss])=>({portal,brfss})),
      fetchJSON('data/sources.json')
    ]);
    for(const p of storeData.progress){if(p?.done&&p.completion?.revision!==2){p.previousCompletions=[...(p.previousCompletions||[]),p.completion];p.done=false;p.completion=null;p.historicalAssistanceUnknown=true;}}
    const firstOpen=lessons.findIndex((_,i)=>!progress(i).done);
    current=Math.min(Math.max(0,current),firstOpen<0?lessons.length-1:firstOpen);
    state=normalizeState(storeData.workspaces[current]||freshState(lessons[current].dataset));
    render();
  } catch(e){ $('#app').innerHTML=`<main class="load-error"><h1>המעבדה לא נטענה</h1><p>בדקו את החיבור ונסו לרענן את הדף. ההתקדמות שכבר נשמרה תישאר בדפדפן.</p><button onclick="location.reload()">טעינה מחדש</button></main>`;console.error(e); }
}
async function fetchJSON(path){ const r=await fetch(path);if(!r.ok)throw Error(path);return r.json(); }
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');setTimeout(()=>$('#toast').classList.remove('visible'),3000);}

function render(){
  const previousFocus=document.activeElement;
  let focusSelector='';
  if(previousFocus?.id && ['dimension','value-field','aggregation','slicer-field','transfer-answer','thinking-plan','thinking-monitor','thinking-reflect'].includes(previousFocus.id)) focusSelector='#'+previousFocus.id;
  else if(previousFocus?.dataset?.filter) focusSelector=`[data-filter="${previousFocus.dataset.filter}"][data-value="${previousFocus.dataset.value}"]`;
  else if(previousFocus?.dataset?.view) focusSelector=`[data-view="${previousFocus.dataset.view}"]`;
  else if(previousFocus?.dataset?.chart) focusSelector=`[data-chart="${previousFocus.dataset.chart}"]`;
  save();
  const l=lessons[current],p=progress(),done=storeData.progress.filter(p=>p?.done).length;
  const firstOpen=lessons.findIndex((_,i)=>!progress(i).done);
  $('#app').innerHTML=`
  <header class="app-header">
    <a class="brand" href="#" data-action="home"><span class="brand-symbol"><i></i><i></i><i></i></span><span><strong>לפני הקליק<span class="brand-dot">.</span></strong><small>תרגול והבנה ב־Power BI</small></span></a>
    <div class="header-course"><span class="eyebrow">מידע ונתונים</span><span>מהשאלה אל המדד</span></div>
    <div class="header-actions"><button class="text-button" data-action="sources">${icon('info')}<span>על המעבדה</span></button><button class="outline-button" data-action="summary">${icon('download')}<span>דוח למידה</span></button></div>
  </header>
  <div class="app-body">
    <aside class="curriculum" aria-label="מסלול הלמידה">
      <div class="course-label">המסלול שלכם</div><h2>לחשוב לפני<br>שבונים דוח.</h2><p class="course-intro">שש משימות קטנות.<br>תרגול שממשיכים ב־Power BI.</p>
      <div class="course-progress"><span>${done} מתוך ${lessons.length} הושלמו</span><strong>${Math.round(done/lessons.length*100)}%</strong><div class="progress-track"><div style="width:${done/lessons.length*100}%"></div></div></div>
      <nav class="lesson-nav">${lessons.map((lesson,i)=>{const q=progress(i),locked=firstOpen>=0&&i>firstOpen;return `<button class="lesson-link ${i===current?'active':''} ${q.done?'completed':''}" data-lesson="${i}" ${locked?'disabled':''} aria-current="${i===current?'step':'false'}"><span class="lesson-mark">${q.done?icon('check'):locked?icon('lock'):`<span>${i+1}</span>`}</span><span>${esc(lesson.label)}<small>${lesson.duration}</small></span></button>`}).join('')}</nav>
      <div class="sidebar-bottom">${icon('book')}<span>מנבאים. מתנסים.<br>מבינים. מעבירים הלאה.</span></div>
    </aside>
    <main class="main-content">
      <div class="chapter-heading"><div><div class="eyebrow"><span class="teal-dot"></span>מודול 01 <span class="divider">/</span> שדות, סיכום וסינון ב־Power BI</div><h1>${l.title}</h1><p>${l.subtitle}</p></div><span class="dataset-badge">${icon('grid')}<bdi>${state.dataset==='portal'?'PORTAL | 2025':'BRFSS | 2021 / 2023'}</bdi></span></div>
      <div class="learning-layout">
        <section class="coach" id="mission" tabindex="-1" aria-label="המשימה הנוכחית">
          <div class="coach-top"><span class="mission-label">${icon('target')}${l.tag}</span><span class="step-counter">${current+1} / ${lessons.length}</span></div>
          <div class="phase-line"><span class="${!p.attempts.includes(l.correct)?'current':'done'}">ניבוי</span><i></i><span class="${p.attempts.includes(l.correct)&&!p.done?'current':p.done?'done':''}">התנסות</span><i></i><span class="${p.done?'current':''}">הבנה</span></div>
          ${renderThinking(l,p,'plan')}
          <h2 class="question">${l.question}</h2>
          <div class="options" role="group" aria-label="בחירת תשובה">${l.options.map((option,i)=>{const chosen=p.attempts[p.attempts.length-1]===i,correct=p.attempts.includes(l.correct);return `<button class="option ${chosen?(i===l.correct?'correct':'incorrect'):''}" data-answer="${i}" ${correct?'disabled':''}><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${option}</span>${chosen?`<span class="answer-symbol">${i===l.correct?'✓':'×'}</span>`:''}</button>`}).join('')}</div>
          ${renderFeedback(l,p)}
          <div class="action-task"><div class="task-title">${icon('spark')}מתרגלים פעולה ב־Power BI</div><p>${!l.metacognition||thinking(p).plan.length?l.action:'שמרו את התכנית שלכם כדי לפתוח את הנחיות הביצוע. אפשר לחקור את המעבדה גם לפני כן.'}</p><details class="desktop-note" id="desktop-guidance" ${l.metacognition&&!thinking(p).plan.length?'hidden':''}><summary>${icon('book')}איך מבצעים ב־Power BI Desktop?</summary><p>${l.desktop}</p><p>לשחזור אותן תוצאות: הורידו את קובץ התרגול המצומצם מסרגל המעבדה וטענו אותו דרך Get data / Text/CSV. התוצאות בקובץ הקורס המלא עשויות להיות שונות.</p><label><input type="checkbox" id="desktop-practice" ${p.desktopPractice?'checked':''}> ניסיתי גם ב־Desktop (דיווח עצמי)</label></details><a class="mobile-open-lab" href="#lab">פתיחת המעבדה</a>
          ${l.task==='transfer'?`<label class="transfer-input">האחוז שמצאתם <span class="answer-field"><input type="text" inputmode="decimal" id="transfer-answer" aria-label="האחוז שמצאתם" value="${esc(state.transferAnswer)}" placeholder="למשל 12.3" dir="ltr"><span>%</span></span></label>`:''}
          ${renderThinking(l,p,'monitor')}
          ${actionError?`<p class="action-error" role="alert">${actionError}</p>`:''}
          ${p.pendingCompletion?`<div class="completed-task">${icon('check')}הביצוע הטכני מתאים לשאלה. נשאר לתעד את הלקח מהתיקון.</div>`:p.done?`<div class="completed-task">${icon('check')}המשימה הושלמה${withoutAssistance(p.completion)?' ללא עזרה שנפתחה או הכוונה במשוב':''}</div>`:`<button class="primary-button check-action" data-action="validate" ${!p.attempts.includes(l.correct)?'disabled':''}>${icon('check')}בדיקת הביצוע שלי</button>`}
          <button class="hint-button" data-action="hint" ${p.hints>=3?'disabled':''}>${icon('bulb')}${p.hints?'רמז נוסף':'אפשר רמז?'}<span>${p.hints}/3</span></button>
          ${p.hints?`<div class="hint-content" role="status">${l.hints[Math.min(p.hints,3)-1]}</div>`:''}</div>
          ${renderThinking(l,p,'reflect')}
          ${p.done?`<div class="insight"><span class="eyebrow">הרעיון שלוקחים הלאה</span><p>${l.insight}</p></div><details class="desktop-note"><summary>${icon('book')}לנסות גם ב־Power BI Desktop</summary><p>${l.desktop}</p></details><button class="primary-button next-button" data-action="${current===lessons.length-1?'summary':'next'}">${current===lessons.length-1?'לצפייה בדוח הלמידה':'ממשיכים למשימה הבאה'}</button>`:''}
        </section>
        <section class="lab-container" id="lab" tabindex="-1" aria-label="מעבדת הנתונים">
          <div class="lab-caption"><span>${icon('chart')}המעבדה שלכם</span><span class="caption-light">אותם נתונים. כל התצוגות.</span></div>
          <div class="simulation" dir="ltr">${renderLab()}</div>
          <a class="mobile-back-mission" href="#mission">חזרה למשימה ולבדיקת הביצוע</a><div class="lab-footnote">${icon('info')}<p>${state.dataset==='portal'?'נתוני אמת מתוך קובץ הקורס: לכידות בשנת 2025, המינים DM ו־PB, עם מזהה חיה וזוויג ידועים. המדגם אינו מייצג את כל המחקר.':'נתוני אמת מתוך תמונת קובץ הקורס של CDC: שאלה Q047, שלוש מדינות, שתי שנים ושלוש קבוצות. אלו אומדנים באחוזים, לא נתוני משיבים בודדים.'}</p></div>
          <div class="thinking-note"><span class="small-symbol">?</span><div><strong>רגע לפני שמסיקים מסקנה</strong><p>${state.dataset==='portal'?'האם המספר מתאר אירועים, חיות שונות או מינים?':'על איזו מדינה, שנה וקבוצת אוכלוסייה התוצאה מדברת?'}</p></div></div>
        </section>
      </div>
      <footer class="page-footer"><span>הדמיה לימודית ממוקדת בהשראת Power BI | אינה מחוברת לתוכנת Desktop</span><button data-action="sources">מקורות וגבולות ההדמיה</button></footer>
    </main>
  </div>`;
  bind();
  if(focusSelector){const target=$(focusSelector);if(target&&!target.disabled)target.focus({preventScroll:true});}
}
function renderThinking(l,p,phase){
  if(!l.metacognition)return '';
  const t=thinking(p),config=l.metacognition,records=t[phase],saved=records.at(-1);
  if(phase==='monitor'&&!t.plan.length)return '';
  if(phase==='reflect'&&(!correctedWork(l,p)||(!p.pendingCompletion&&!p.done)))return '';
  const titles={plan:'לפני הפעולה: תכנון',monitor:'אחרי ההתנסות: בדיקת התוצאה',reflect:'אחרי התיקון: לקח לפעם הבאה'};
  const buttons={plan:'שמירת התכנית',monitor:'שמירת בדיקת התוצאה',reflect:p.pendingCompletion?'שמירת הלקח והשלמת המשימה':'שמירת הלקח'};
  const stale=phase==='monitor'&&saved&&saved.workspaceKey!==workspaceKey(state);
  return `<section class="thinking-stop" aria-label="${titles[phase]}"><h3>${titles[phase]}</h3>${phase==='plan'?`<p class="thinking-goal">המטרה: ${esc(config.goal)}</p>`:''}${saved?`<p class="thinking-saved"><strong>תועד:</strong> ${esc(saved.text)}</p>${stale?'<p class="thinking-stale">הדוח השתנה מאז התיעוד. בדקו שוב ושמרו עדכון.</p>':''}`:''}<details ${!saved||stale?'open':''}><summary>${saved?'עדכון המשפט שלי':'משפט אחד על דרך העבודה'}</summary><label for="thinking-${phase}">${esc(config[phase])}</label><textarea id="thinking-${phase}" data-thinking="${phase}" rows="2" maxlength="1200" placeholder="${esc(config[phase+'Placeholder']||'תיקנתי... ובפעם הבאה אבדוק...')}">${esc(t.drafts[phase]??saved?.text??'')}</textarea><button class="outline-button" data-save-thinking="${phase}">${buttons[phase]}</button></details>${phase==='plan'?'<p class="thinking-note-small">אפשר לעדכן את התכנית בהמשך. המשפטים נשמרים לתיעוד, ללא ציון אוטומטי.</p>':''}</section>`;
}
function recordWorkspaceChange(){
 const p=progress();if(!lessons[current].metacognition)return;
 const t=thinking(p);t.workspaceChanges++;p.pendingCompletion=null;
}
function finishCompletion(p,snapshot){p.done=true;p.completion||=snapshot;p.pendingCompletion=null;}
function renderFeedback(l,p){
  if(!p.attempts.length)return '';
  const last=p.attempts.at(-1),correct=last===l.correct;
  return `<div class="quiz-feedback ${correct?'success':'retry'}" role="status"><strong>${correct?'הכיוון נכון. עכשיו נבצע את הפעולה.':'ננסה שוב: מה הפעולה הזו מודדת?'}</strong><p>${l.rationales[last]}</p></div>${correct?`<details class="all-rationales"><summary>למה האפשרויות האחרות לא מתאימות?</summary>${l.options.map((a,i)=>`<p><strong>${String.fromCharCode(65+i)} | ${esc(a)}</strong><br>${l.rationales[i]}</p>`).join('')}</details>`:''}`;
}
function renderLab(){
  const rows=state.view==='table'?data[state.dataset]:filterRows(data[state.dataset],state.filters), portal=state.dataset==='portal';
  return `<div class="sim-title"><span class="pbi-mark"><i></i><i></i><i></i></span><strong>${portal?'Portal field study':'BRFSS survey lab'}</strong><span class="sim-file">Learning workspace</span></div>
  <div class="ribbon"><span class="ribbon-tab">Home</span><button data-action="reset-filters" title="Clear all filters">${icon('reset')}Clear filters</button><button data-action="data-table">${icon('table')}Show data</button><button data-action="export-csv">${icon('download')}Practice CSV</button></div>
  <div class="sim-layout"><nav class="view-rail" aria-label="Workspace views">${[['report','chart','Report'],['table','table','Table'],['model','model','Model']].map(([view,i,label])=>`<button class="${state.view===view?'active':''}" data-view="${view}" aria-label="${label}" title="${label}" aria-pressed="${state.view===view}">${icon(i)}<span>${label}</span></button>`).join('')}</nav>
  <div class="sim-main"><div class="sim-context"><span><b>${portal?'Portal':'BRFSS'}</b> <span class="slash">/</span> ${state.view==='report'?'Report canvas':state.view==='table'?'Table view':'Data model'}</span><span>${rows.length} ${state.view==='table'?'source rows':'filtered rows'}</span></div>
  ${state.view==='report'?renderFilters():''}
  ${state.view==='report'?renderReport(rows):state.view==='table'?renderTable(rows):renderModel()}
  <div class="sim-status"><span class="status-dot"></span>All results calculated from source rows<span class="status-right">${portal?'Snapshot | 2025':'Q047 | Percent | Adults'}</span></div></div>
  </div><div class="sim-page-tabs"><span class="active">${portal?'Capture analysis':'Survey analysis'}</span><span class="page-tab-info">${portal?'1 row = 1 capture event':'1 row = 1 population estimate'}</span></div>`;
}
function renderFilters(){
 const fs=state.dataset==='portal'?['species','sex','plot']:['state','year','population'];
 const labels={species:'מין המכרסם',sex:'זוויג',plot:'חלקה',state:'מדינה',year:'שנה',population:'אוכלוסייה'};
 return `<div class="filter-panel"><div class="filter-heading">${icon('filter')}Slicers <small dir="rtl">סינון חזותי בדף הדוח</small></div><div class="slicer-add"><label for="slicer-field">Field</label><select id="slicer-field" aria-label="Slicer field">${fs.map(f=>`<option value="${f}">${f}</option>`).join('')}</select><button data-action="add-slicer">Add slicer</button></div><div class="filter-groups">${state.slicerFields.map(field=>`<fieldset class="filter-group"><legend><b>${field}</b><small dir="rtl">${labels[field]}</small><button data-remove-slicer="${field}" aria-label="Remove ${field} slicer">×</button></legend><div class="filter-choices">${uniqueValues(data[state.dataset],field).map(v=>`<button class="filter-chip ${(state.filters[field]||[]).includes(v)?'selected':''}" aria-label="${field} ${v}" aria-pressed="${(state.filters[field]||[]).includes(v)}" data-filter="${field}" data-value="${esc(v)}">${(state.filters[field]||[]).includes(v)?'<span aria-hidden="true">✓ </span>':''}${v==='Total'?'Total (all adults)':v}</button>`).join('')}</div></fieldset>`).join('')||'<p class="empty-slicers" dir="rtl">הוסיפו Slicer לשדה שתרצו לסנן. הפעולה משנה את דף הדוח ולא את טבלת המקור.</p>'}</div></div>`;
}
function renderReport(rows){
 const portal=state.dataset==='portal';const groups=state.dimension&&state.valueField?groupValues(rows,state.dimension,state.valueField,state.operation):[];
 const val=summarize(rows,state.valueField,state.operation),status=estimateStatus(rows);
 const ambiguous=isPercent()&&groups.some(g=>g.count>1);
 const missing=groups.filter(g=>g.missing),distinct=state.operation==='distinct';
 const subtotal=distinct?groups.reduce((sum,g)=>sum+(g.value??0),0):null;
 return `<div class="report-area"><div class="report-canvas"><div class="report-heading"><span class="report-eyebrow">POWER BI | PRACTICE</span><h2>${portal?'Build a visual. Check the result.':'Filter first. Read the estimate.'}</h2><span>${portal?'Portal | selected 2025 records':'BRFSS | Q047 | no activity outside regular work in the past month'}</span></div>
 <div class="kpi-row"><div class="kpi-card"><span>Rows after report filters</span><strong>${rows.length}</strong><small>${portal?'Capture records, not different animals':'Estimate records, not people'}</small></div><div class="kpi-card featured"><span>${metricName()}</span><strong>${number(val)}${isPercent()&&val!==null?'<em>%</em>':''}</strong><small>${!state.valueField?'Assign a field & aggregation':isPercent()&&status==='missing'?'Source value not available':isPercent()&&status==='multiple'?'Calculation across multiple estimates':!rows.length?'No matching rows | blank result':'Current report filter context'}</small></div></div>
 <div class="metric-explanation" dir="rtl">${metricMeaning()}${state.valueField==='id'&&distinct?' לדוגמה: אותו מזהה בשלוש לכידות נספר פעם אחת.':''}</div>
 ${state.valueField==='recordID'&&!['count','distinct'].includes(state.operation)?'<p class="data-warning" dir="rtl">recordID הוא מזהה ולא כמות. לחישוב מספר אירועי הלכידה השתמשו בספירה, ולא בסכום המזהים.</p>':''}
 ${ambiguous?'<p class="data-warning" dir="rtl">הסינון משאיר כמה אומדנים באחת הקבוצות. הפעולה שנבחרה אכן מחשבת עליהם, אך התוצאה אינה אומדן חדש לאוכלוסייה משותפת. בדקו את השנה וקבוצת האוכלוסייה.</p>':''}
 <div class="chart-card"><div class="chart-heading"><strong>${metricName()}${state.dimension?' by '+state.dimension:''}</strong><span>${state.chart==='column'?'Column chart':'Table visual'}</span></div>${!state.valueField||!state.dimension?'<div class="chart-empty" dir="rtl"><strong>בוחרים שדות לפני שמפרשים מספר</strong><p>בחרו שדה לציר ושדה לסיכום בחלונית Build visual.</p></div>':state.chart==='column'?renderChart(groups):`<div class="mini-table"><table><thead><tr><th>${state.dimension}</th><th>${metricName()}</th></tr></thead><tbody>${groups.map(g=>`<tr><td>${esc(g.label)}</td><td>${number(g.value)}${isPercent()&&g.value!==null?'%':''}</td></tr>`).join('')}</tbody><tfoot><tr><th>Total</th><td>${number(val)}${isPercent()&&val!==null?'%':''}</td></tr></tfoot></table></div>`}<div class="chart-axis-caption">${state.dimension}<span>${isPercent()?'Percent (source scale: 0 עד 100)':''}</span></div></div>
 ${missing.length?`<div class="data-warning" dir="rtl"><strong>נתון חסר במקור: ${missing.map(g=>esc(g.label)).join(', ')}</strong><p>חסר אינו אפס. ${state.dataset==='brfss'?'הערת המקור: המידע אינו זמין בגלל מדגם לא מספיק או אי־דיווח. ההערה אינה מכריעה איזו סיבה חלה כאן.':'אין ערך מספרי בשדה שנבחר.'}</p></div>`:''}
 ${distinct&&subtotal!==null&&val!==null&&subtotal!==val?`<div class="data-warning" dir="rtl">סכום הספירות בקבוצות הוא ${subtotal}, אבל הספירה בכלל הרשומות המסוננות היא ${val}. אותו מזהה מופיע ביותר מקבוצה אחת; הסך הכול מחושב מחדש, ולא מחבר את העמודות.</div>`:''}
 <div class="context-card"><div><span class="context-label">SOURCE ROWS</span><strong>${rows.length} <small>after report filters</small></strong></div></div>
 ${!portal?'<p class="survey-caution" dir="rtl">data_value כבר מכיל אחוז בסולם 0 עד 100. אין לבחור בתוכנה עיצוב Percentage בלי להתאים את הסולם. השוואה כאן אינה בדיקת מובהקות.</p>':''}
 </div><aside class="build-pane"><div class="pane-title">Build visual</div><span class="pane-label">Visual type</span><div class="chart-options">${['column','table'].map(t=>`<button data-chart="${t}" class="${state.chart===t?'selected':''}" aria-label="${t==='column'?'Column chart':'Table visual'}" aria-pressed="${state.chart===t}">${icon(t==='column'?'chart':'table')}<span>${t==='column'?'Column':'Table'}</span></button>`).join('')}</div>
 <label class="well-label" for="dimension">${state.chart==='column'?'X-axis':'Columns (group)'}</label><div class="select-wrap"><select id="dimension" aria-label="${state.chart==='column'?'X-axis':'Columns (group)'}"><option value="">Choose field</option>${(portal?['species','sex','plot']:['state','year','population']).map(f=>`<option value="${f}" ${f===state.dimension?'selected':''}>${f}</option>`).join('')}</select></div>
 <label class="well-label" for="value-field">${state.chart==='column'?'Y-axis':'Columns (summarized field)'}</label><div class="select-wrap"><select id="value-field" aria-label="${state.chart==='column'?'Y-axis':'Columns (summarized field)'}"><option value="">Choose field</option>${(portal?['recordID','id','wgt']:['data_value','sample_size','question']).map(f=>`<option value="${f}" ${f===state.valueField?'selected':''}>${f}</option>`).join('')}</select></div>
 <label class="well-label" for="aggregation">Summarization</label><div class="select-wrap"><select id="aggregation" aria-label="Summarization" ${!state.valueField?'disabled':''}>${Object.entries(OPERATIONS).filter(([op])=>!['id','question'].includes(state.valueField)||['count','distinct'].includes(op)).map(([op,label])=>`<option value="${op}" ${op===state.operation?'selected':''}>${label}</option>`).join('')}</select></div>
 <div class="metric-meaning" dir="rtl">${metricMeaning()}</div><div class="pane-title data-pane-title">Data</div><div class="field-list">${Object.keys(fields[state.dataset]).map(f=>`<button data-field="${f}" class="field-row" title="${esc(fields[state.dataset][f])}"><span>${fieldIcon(f)}</span>${f}</button>`).join('')}</div>${selectedField&&fields[state.dataset][selectedField]?`<div class="field-note" dir="rtl"><bdi>${selectedField}</bdi><p>${fields[state.dataset][selectedField]}</p></div>`:''}
 </aside></div>`;
}
function renderChart(groups){
  if(!groups.length)return `<div class="chart-empty"><strong>No matching rows</strong><p dir="rtl">אין רשומות שעונות על הסינונים. נסו לשנות בחירה.</p></div>`;
  const rawMax=Math.max(1,...groups.map(g=>g.value??0));
  const scale=10**Math.floor(Math.log10(rawMax));
  const max=isPercent()?100:Math.max(4,Math.ceil(rawMax/scale)*scale);
  const width=520,height=255,left=45,right=16,top=32,bottom=42,plotW=width-left-right,plotH=height-top-bottom,slot=plotW/groups.length,barW=Math.min(86,slot*.54);
  const label=groups.map(g=>`${g.label}: ${g.value===null?'No data':number(g.value)}${isPercent()&&g.value!==null?'%':''}`).join(', ');
  return `<svg class="bar-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(metricName()+' by '+state.dimension+'. '+label)}"><title>${esc(label)}</title>${[...new Set([0,.25,.5,.75,1].map(t=>isPercent()?max*t:Math.round(max*t)))].map(tick=>{const y=top+plotH*(1-tick/max);return `<line x1="${left}" y1="${y}" x2="${width-right}" y2="${y}" stroke="#e7eeef" stroke-dasharray="3 4"/><text x="${left-9}" y="${y+4}" text-anchor="end" class="axis-text">${number(tick)}</text>`}).join('')}${groups.map((g,i)=>{const h=(g.value??0)/max*plotH,x=left+i*slot+(slot-barW)/2,y=top+plotH-h;if(g.value===null)return `<g><text x="${x+barW/2}" y="${top+plotH-12}" text-anchor="middle" class="axis-text">No data</text><text x="${x+barW/2}" y="${height-15}" text-anchor="middle" class="axis-text">${esc(g.label)}</text></g>`;return `<g><rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="5" fill="${i%2?'#75baae':'#207e71'}"/><text x="${x+barW/2}" y="${y-9}" text-anchor="middle" class="bar-value">${g.value===null?'No data':number(g.value)}${isPercent()&&g.value!==null?'%':''}</text><text x="${x+barW/2}" y="${height-15}" text-anchor="middle" class="axis-text">${esc(g.label)}</text></g>`}).join('')}</svg>`;
}
function renderTable(rows){
  const portal=state.dataset==='portal',columns=portal?['recordID','date','species','sex','plot','id']:['year','state','population','question','data_value','sample_size','footnote'];
  const matching=portal&&state.selectedId?rows.filter(r=>r.id===state.selectedId):rows;
  const page=Math.min(pagination,Math.max(0,Math.ceil(matching.length/10)-1)); pagination=page;
  return `<div class="table-view">${state.selectedId?`<div class="id-discovery" dir="rtl">${icon('target')}<span>למזהה <bdi>${esc(state.selectedId)}</bdi> נמצאו <strong>${matching.length} רשומות לכידה</strong> בטבלת המקור. זהו מיקוד לימודי בטבלה, ולא Slicer בדוח.</span><button data-action="clear-id">הצגת כולם</button></div>`:`<div class="table-tip" dir="rtl">${icon('info')}${portal?'טבלת המקור אינה מושפעת מה־Slicers בדוח. לחיצה על id ממקדת כאן את רשומות אותה חיה לצורך התרגול.':'שורה אחת היא אומדן. בדקו את השנה, המדינה וקבוצת האוכלוסייה.'}</div>`}
  <div class="data-grid-wrap"><table class="data-grid"><thead><tr><th class="row-n">#</th>${columns.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${matching.slice(page*10,page*10+10).map((r,i)=>`<tr><td class="row-n">${page*10+i+1}</td>${columns.map(c=>`<td>${c==='id'?`<button class="id-cell" data-id="${esc(r.id)}">${esc(r.id)}</button>`:r[c]===null?'<span class="null-cell">null</span>':esc(r[c])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${columns.length+1}">No matching rows</td></tr>`}</tbody></table></div><div class="pagination"><button data-page="-1" ${page===0?'disabled':''}>Previous</button><span>Page ${page+1} of ${Math.max(1,Math.ceil(matching.length/10))} | ${matching.length} rows</span><button data-page="1" ${(page+1)*10>=matching.length?'disabled':''}>Next</button></div>
  ${portal?'':`<div class="survey-definition" dir="rtl"><strong>השאלה Q047</strong><p>אחוז המבוגרים שדיווחו שלא ביצעו פעילות גופנית מחוץ לעבודתם הרגילה בחודש שקדם לסקר.</p><p><bdi>data_value</bdi> הוא אחוז. <bdi>sample_size</bdi> הוא מספר משיבים, ואינו גודל האוכלוסייה.</p></div>`}</div>`;
}
function renderModel(){
  const portal=state.dataset==='portal';
  return `<div class="model-view"><span class="model-label">SINGLE-TABLE MODEL</span><div class="schema-card"><div>${icon('table')}<strong>${portal?'Portal':'BRFSS'}</strong><span>${data[state.dataset].length} rows</span></div>${Object.keys(fields[state.dataset]).map(f=>`<button class="schema-field ${selectedField===f?'selected':''}" data-field="${f}"><span>${fieldIcon(f)}</span>${f}<small>${['recordID','id'].includes(f)?'identifier':['year','plot','data_value','wgt','low','high','sample_size'].includes(f)?'number':'text'}</small></button>`).join('')}</div><div class="model-explanation" dir="rtl"><strong>${selectedField&&fields[state.dataset][selectedField]?esc(selectedField):'מהי יחידת התצפית?'}</strong><p>${selectedField&&fields[state.dataset][selectedField]?fields[state.dataset][selectedField]:portal?'אירוע לכידה. recordID מזהה אירוע, ואילו id מזהה חיה שעשויה להופיע בכמה אירועים.':'אומדן לשילוב של מדינה, שנה, שאלה וקבוצת אוכלוסייה. במעבדה שאלה אחת קבועה: Q047.'}</p><small>המודול משתמש בטבלה אחת. קשרים בין טבלאות וסכמת כוכב אינם נכללים בו.</small></div></div>`;
}

function bind(){
  document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>openLesson(Number(b.dataset.lesson)));
  document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const p=progress();p.attempts.push(Number(b.dataset.answer));actionError='';render();});
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{state.view=b.dataset.view;recordWorkspaceChange();pagination=0;actionError='';render();});
  document.querySelectorAll('[data-remove-slicer]').forEach(b=>b.onclick=()=>{state.slicerFields=state.slicerFields.filter(f=>f!==b.dataset.removeSlicer);delete state.filters[b.dataset.removeSlicer];recordWorkspaceChange();actionError='';render();});
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{const field=b.dataset.filter,v=b.dataset.value,a=state.filters[field]||[];state.filters[field]=a.includes(v)?a.filter(x=>x!==v):[...a,v];state.selectedId=null;recordWorkspaceChange();pagination=0;actionError='';render();});
  document.querySelectorAll('[data-chart]').forEach(b=>b.onclick=()=>{state.chart=b.dataset.chart;recordWorkspaceChange();actionError='';render();});
  document.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{selectedField=b.dataset.field;render();});
  document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{state.selectedId=b.dataset.id;recordWorkspaceChange();pagination=0;actionError='';render();});
  document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{pagination+=Number(b.dataset.page);render();});
  if($('#dimension'))$('#dimension').onchange=e=>{state.dimension=e.target.value;recordWorkspaceChange();actionError='';render();};
  if($('#value-field'))$('#value-field').onchange=e=>{state.valueField=e.target.value;state.operation=['id','question'].includes(state.valueField)?'count':'sum';recordWorkspaceChange();actionError='';render();};
  if($('#aggregation'))$('#aggregation').onchange=e=>{state.operation=e.target.value;recordWorkspaceChange();actionError='';render();};
  if($('#desktop-guidance'))$('#desktop-guidance').ontoggle=e=>{if(e.target.open&&!progress().done){progress().desktopHelp=(progress().desktopHelp||0)+1;save();}};
  if($('#desktop-practice'))$('#desktop-practice').onchange=e=>{progress().desktopPractice=e.target.checked;save();};
  if($('#transfer-answer'))$('#transfer-answer').oninput=e=>{state.transferAnswer=e.target.value;recordWorkspaceChange();save();};
  document.querySelectorAll('[data-thinking]').forEach(input=>input.oninput=()=>{thinking(progress()).drafts[input.dataset.thinking]=input.value;save();});
  document.querySelectorAll('[data-save-thinking]').forEach(button=>button.onclick=()=>{
    const phase=button.dataset.saveThinking,p=progress();
    const result=saveThinking(p,phase,$('#thinking-'+phase).value,state);
    if(!result.ok){toast(result.message);return;}
    if(phase==='plan')p.pendingCompletion=null;
    if(phase==='reflect'&&p.pendingCompletion){
      if(p.pendingCompletion.thinkingWorkspaceKey===workspaceKey(state)&&!thinkingGate(lessons[current],p,state))finishCompletion(p,p.pendingCompletion);
      else {p.pendingCompletion=null;actionError='הדוח השתנה. בדקו שוב את הביצוע לפני השלמת המשימה.';}
    }
    save();render();toast('דרך העבודה תועדה. אפשר לעדכן אותה בהמשך.');
  });
  document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));
}
function openLesson(i){
  if(i<0||i>=lessons.length)return;
  save();current=i;state=normalizeState(storeData.workspaces[i]||freshState(lessons[i].dataset));selectedField='';pagination=0;actionError='';render();$('#mission').focus({preventScroll:true});
}
function action(name){
  if(name==='add-slicer'){const f=$('#slicer-field').value;if(!state.slicerFields.includes(f))state.slicerFields.push(f);recordWorkspaceChange();actionError='';render();}
  if(name==='home'){openLesson(current);return;}
  if(name==='reset-filters'){state.filters={};state.selectedId=null;recordWorkspaceChange();pagination=0;actionError='';render();toast('הסינונים נוקו. נתוני המקור נשארו שלמים.');}
  if(name==='data-table'){state.view='table';recordWorkspaceChange();pagination=0;render();}
  if(name==='clear-id'){state.selectedId=null;recordWorkspaceChange();pagination=0;render();}
  if(name==='hint'){const p=progress();if(p.hints<3)p.hints++;render();}
  if(name==='validate'){
    const p=progress(),l=lessons[current];if(!p.attempts.includes(l.correct))return;
    const missingThinking=thinkingGate(l,p,state);if(missingThinking){actionError=missingThinking;render();return;}
    const result=validateAction(l.task,state,data);
    if(result.ok){
      const snapshot={at:new Date().toISOString(),hints:p.hints,helpFeedback:p.helpFeedback||0,desktopHelp:p.desktopHelp||0,assistanceTracked:!p.historicalAssistanceUnknown,revision:2,actionFailures:p.actionFailures,workspace:structuredClone(state),thinkingWorkspaceKey:workspaceKey(state),thinkingAtValidation:p.thinking?structuredClone(p.thinking):null};
      if(l.metacognition&&correctedWork(l,p)&&!p.done){p.pendingCompletion=snapshot;}
      else finishCompletion(p,snapshot);
      actionError='';render();if(p.pendingCompletion)$('#thinking-reflect')?.focus({preventScroll:false});toast(p.pendingCompletion?'הביצוע מתאים. תעדו לקח קצר מהתיקון.':'הביצוע מתאים לשאלה. ממשיכים להבנה.');
    }
    else {p.actionFailures++;p.helpFeedback=(p.helpFeedback||0)+1;actionError=result.message;render();}
  }
  if(name==='next')openLesson(current+1);
  if(name==='summary')showSummary();
  if(name==='sources')showSources();
  if(name==='export-csv'){
    const rows=data[state.dataset],columns=Object.keys(fields[state.dataset]);
    const csv=[columns,...rows.map(r=>columns.map(c=>r[c]??''))].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    download(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}),`${state.dataset}-practice.csv`);toast('קובץ התרגול נשמר עם כל רשומות המקור, ללא הסינונים בדוח.');
  }
}
function download(blob,filename){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function modal(content,wide=false){const d=$('#info-dialog');d.className=wide?'wide-dialog':'';d.innerHTML=`<button class="close-dialog" aria-label="סגירת החלון">${icon('close')}</button>${content}`;d.querySelector('.close-dialog').onclick=()=>d.close();if(!d.open)d.showModal();}
function showSources(){
 modal(`<span class="eyebrow">על המעבדה</span><h2>נתונים אמיתיים. מרחב ניסוי ממוקד.</h2><p>מעבדת למידה לתלמידי מידע ונתונים: מזהים את משמעות השורה, בוחרים מדד, מסננים ובודקים את המסקנה. סביבת העבודה באנגלית ובכיוון LTR, ושכבת ההוראה בעברית.</p><h3>מקורות הנתונים</h3><div class="source-block"><strong>Portal | נתוני לכידות מכרסמים</strong><p>197 רשומות מקובץ הקורס, 2025; מינים DM ו־PB; מזהה חיה לא ריק וזוויג M או F. שדות הועתקו ללא שינוי ערכים; התאריך הורכב מיום, חודש ושנה. התוצאות מתייחסות למדגם המצומצם בלבד.</p><a href="${sources.portal.source}" target="_blank" rel="noopener">למאגר הקורס ב־GitHub</a><small dir="ltr">Source commit: ${sources.portal.snapshot}</small></div><div class="source-block"><strong>CDC | BRFSS</strong><p>18 שורות מתוך תמונת קובץ הקורס (60,060 שורות פעילות גופנית): Q047, מדינות CA / TX / FL, שנים 2021 ו־2023, קבוצות Total / Female / Male. אלו אומדני סקר משוקללים, לא תשובות פרטניות. המדגם נטען מקובץ קיים ואינו מתעדכן בזמן אמת.</p><a href="${sources.brfss.source}" target="_blank" rel="noopener">למקור הנתונים ב־CDC</a></div><h3>מה ההדמיה תומכת בו?</h3><p>בחירת שדה ופעולת סיכום (Count, Count (Distinct), Sum, Average, Minimum, Maximum), הוספת Slicers, חיתוך בין שדות ואיחוד ערכים בתוך שדה, עמודות, טבלאות ומילון נתונים. זהו תרגול של חלק מהפעולות בלבד; הוספת Slicer בהדמיה מקוצרת בהשוואה לתוכנה. החישובים משתמשים באותם נתוני מקור. Count ו־Count (Distinct) נבדלים גם בטיפול בריקים; אין להסיר ריקים אוטומטית כדי לגרום להם להסכים.</p><p>אין כאן חיבור ל־Power BI Desktop, עורך Power Query, מנוע DAX, עריכת קשרים או הסקה סטטיסטית. התרגול מכין לחשיבה וליישום בתוכנה.</p><h3>ההתקדמות שלכם</h3><p>${storageOK?'נשמרת בדפדפן ובמכשיר הנוכחיים בלבד. אין העברת ציונים למורה ואין סנכרון בין מכשירים. אפשר לייצא דוח JSON בסיום או בכל שלב.':'שמירה בדפדפן אינה זמינה כרגע. ייצאו דוח למידה לפני סגירת הדף.'}</p><button class="danger-link" id="reset-progress">איפוס ההתקדמות במכשיר הזה</button>`);
 $('#reset-progress').onclick=()=>{modal('<h2>להתחיל מחדש?</h2><p>האיפוס מסיר את התשובות, הרמזים וההתקדמות ששמורים בדפדפן הזה. אפשר לייצא דוח לפני האיפוס.</p><div class="dialog-actions"><button class="outline-button" id="cancel-reset">ביטול</button><button class="primary-button" id="confirm-reset">איפוס והתחלה מחדש</button></div>');$('#cancel-reset').onclick=()=>$('#info-dialog').close();$('#confirm-reset').onclick=()=>{storeData={version:1,current:0,progress:[],workspaces:{}};current=0;state=freshState('portal');selectedField='';actionError='';pagination=0;save();$('#info-dialog').close();render();};};
}
function reportObject(){return {app:'לפני הקליק',version:1,exportedAt:new Date().toISOString(),sourceSnapshots:sources,lessons:lessons.map((l,i)=>{const p=progress(i);return {id:l.id,title:l.title,competency:l.competency,completed:p.done,thinkingStatus:thinkingStatus(l,p),thinking:p.thinking||null,thinkingNotAutomaticallyScored:true,pendingTechnicalValidation:p.pendingCompletion||null,firstAttemptCorrect:p.attempts.length?p.attempts[0]===l.correct:null,attempts:p.attempts.map(a=>({option:l.options[a],correct:a===l.correct})),hintCount:p.hints,helpFeedbackCount:p.helpFeedback??(p.completion?.assistanceTracked?0:null),desktopGuidanceOpenings:p.desktopHelp??null,previousCompletions:p.previousCompletions||[],desktopPracticeSelfReported:!!p.desktopPractice,actionFailures:p.actionFailures,correctedMisconception:p.attempts.length>1&&p.attempts[0]!==l.correct&&p.attempts.includes(l.correct),completion:p.completion||null,workspace:storeData.workspaces[i]||null};})};}
function renderThinkingReport(){
 return `<section class="thinking-report"><h3>דרך העבודה שתיעדתי</h3><p>זהו תיעוד עצמי של תכנון, בדיקה ותיקון, ולא ציון למטה־קוגניציה או הוכחה לביצוע ב־Desktop.</p>${lessons.map((l,i)=>{if(!l.metacognition)return '';const p=progress(i),t=p.thinking;return `<article><h4>${esc(l.label)}</h4><p>${thinkingStatus(l,p)}</p>${[['plan','התכנית הראשונה'],['monitor','איך בדקתי'],['reflect','הלקח מהתיקון']].map(([phase,label])=>{const r=phase==='plan'?t?.plan?.[0]:t?.[phase]?.at(-1);return `<p><strong>${label}:</strong> ${r?esc(r.text):phase==='reflect'&&p.done&&!correctedWork(l,p)?'לא נדרש: לא תועד תיקון במשימה זו':'טרם תועד'}</p>`;}).join('')}${t?.plan?.length>1?`<p><strong>התכנית המעודכנת:</strong> ${esc(t.plan.at(-1).text)}</p>`:''}</article>`;}).join('')}</section>`;
}
function showSummary(){
  const attempts=lessons.filter((_,i)=>progress(i).attempts.length),correct=attempts.filter(l=>progress(lessons.indexOf(l)).attempts[0]===l.correct).length;
  const done=storeData.progress.filter(p=>p?.done).length,unassisted=storeData.progress.filter(p=>p?.done&&withoutAssistance(p.completion)).length;
  const hints=storeData.progress.reduce((a,p)=>a+(p?.hints||0)+(p?.helpFeedback||0)+(p?.desktopHelp||0),0);
  modal(`<span class="eyebrow">התהליך שלכם, כפי שהוא</span><h2>${done===lessons.length?'סיימתם את המסלול. ההרגלים ממשיכים.':'כל משימה מוסיפה עוד הרגל.'}</h2><p>ניבוי בניסיון ראשון וביצוע ללא עזרה שנפתחה או הכוונה במשוב נמדדים בנפרד. נתוני עזרה שלא נמדדו בגרסה הישנה אינם נחשבים לביצוע עצמאי. תשובה שתוקנה היא חלק מתהליך הלמידה.</p><div class="summary-stats"><div><strong>${done}/${lessons.length}</strong><span>משימות הושלמו</span></div><div><strong>${attempts.length?correct+'/'+attempts.length:'(Blank)'}</strong><span>ניבוי נכון בניסיון ראשון</span></div><div><strong>${unassisted}/${done||'(Blank)'}</strong><span>ללא עזרה נוספת שנמדדה</span></div><div><strong>${hints}</strong><span>פתיחות עזרה ומשוב מכוון</span></div></div><div class="summary-table-wrap"><table class="summary-table"><thead><tr><th>מיומנות</th><th>ניסיון ראשון</th><th>רמזים</th><th>הכוונה במשוב</th><th>ביצוע</th></tr></thead><tbody>${lessons.map((l,i)=>{const p=progress(i);return `<tr><td>${l.label}</td><td>${p.attempts.length?(p.attempts[0]===l.correct?'נכון':p.attempts.includes(l.correct)?'תוקן':'לתרגול'):'טרם נענה'}</td><td>${p.hints}</td><td>${p.helpFeedback??(p.completion?.assistanceTracked?0:'לא תועד בעבר')}${p.desktopHelp?' + '+p.desktopHelp+' עזרי Desktop':''}</td><td>${p.done?'הושלם':'טרם הושלם'}</td></tr>`}).join('')}</tbody></table></div><p class="summary-advice">${done===lessons.length?'הצעד הבא: חזרו ל־Power BI Desktop, בחרו אוכלוסייה חדשה ונסחו שאלה משלכם. שמרו צילום מסך עם הסינונים, המדד והפרשנות.':'המשיכו מהמשימה הפתוחה במסלול. אפשר לחזור למשימות שהושלמו כדי לנסות סינונים ומדדים אחרים.'}</p>${renderThinkingReport()}<div class="dialog-actions"><button class="primary-button" id="download-report">${icon('download')}ייצוא דוח JSON</button><button class="outline-button" id="print-report">הדפסת הדוח</button></div><p class="small-note">הצלחה בהדמיה אינה מאמתת ביצוע ב־Desktop; הסימון על התנסות בתוכנה הוא דיווח עצמי. הדוח ללא שם תלמיד. ההתקדמות נשמרת בדפדפן הנוכחי בלבד.</p>`,true);
  $('#download-report').onclick=()=>download(new Blob([JSON.stringify(reportObject(),null,2)],{type:'application/json'}),'before-the-click-learning-report.json');
  $('#print-report').onclick=()=>window.print();
}
boot();

