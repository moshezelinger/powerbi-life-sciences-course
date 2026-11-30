import { courseUrl, missions } from './course-content.js?v=2';
import { quizVersion, quizRounds } from './knowledge-quiz.js?v=3';
import { responseReady, gradeAttempt } from './quiz-model.js?v=3';
import { summarize } from './engine.js';

const root = document.querySelector('#app');
const storageKey = 'before-the-click-course-v1';
const pointsPerMission = 10;
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
let saved;
let storageAvailable = true;
try {
  saved = JSON.parse(localStorage.getItem(storageKey));
} catch {
  saved = null;
}
const progress = saved?.version === 1 ? saved : { version: 1, missions: {}, quizzes: [], activeQuiz: null };
const quizStorageKey = 'before-the-click-general-quiz-v3';
let knowledge;
try {
  knowledge = JSON.parse(localStorage.getItem(quizStorageKey));
} catch {
  knowledge = null;
}
if (knowledge?.version !== quizVersion) {
  knowledge = { version: quizVersion, results: [], active: null };
}
let page = new URLSearchParams(location.search).get('quiz') === '1' ? 'quiz' : 'route';
let mission = missions.find(item => item.id === progress.current) ?? missions[0];
let choice = null;
let assignments = [];
let selectedPiece = null;
let feedback = null;
let showHint = false;
let quiz = knowledge.active ?? knowledge.results.at(-1) ?? null;
let missingExample;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    localStorage.setItem(quizStorageKey, JSON.stringify(knowledge));
  } catch {
    storageAvailable = false;
  }
}

function completed(item) {
  return (progress.missions[item.id] ?? 0) >= item.steps.length;
}

function resetInteraction() {
  choice = null;
  assignments = [];
  selectedPiece = null;
  feedback = null;
  showHint = false;
}

function navigate(nextPage) {
  page = nextPage;
  const url = new URL(location.href);
  if (page === 'quiz') url.searchParams.set('quiz', '1');
  else url.searchParams.delete('quiz');
  history.replaceState(null, '', url);
  resetInteraction();
  render(true);
}

function startMission(id) {
  mission = missions.find(item => item.id === id);
  progress.current = id;
  save();
  navigate('mission');
}

function render(focus = false) {
  const done = missions.filter(completed).length;
  const next = (!completed(mission) && progress.missions[mission.id]) ? mission : missions.find(item => !completed(item));
  const content = {
    route: () => renderRoute(next),
    mission: renderMission,
    quiz: renderQuiz
  }[page]();
  document.querySelector('#toast').textContent = '';
  root.innerHTML = `
    <header class="guided-header da-brandbar">
      <button class="guided-brand" type="button" data-go="route">לפני הקליק <small>מידע ונתונים · Power BI</small></button>
      <nav aria-label="ניווט ראשי">
        <button type="button" data-go="route" aria-current="${page !== 'quiz' ? 'page' : 'false'}">התנסות</button>
        <button type="button" data-go="quiz" aria-current="${page === 'quiz' ? 'page' : 'false'}">חידון Power BI</button>
      </nav>
    </header>
    <main class="guided-main" id="mission" tabindex="-1">
      ${page === 'quiz' ? '' : `<p class="guided-progress"><strong>${done} מתוך ${missions.length} משימות יישום</strong><span>${done * pointsPerMission} נקודות התקדמות</span></p>`}
      ${content}
      <footer>${storageAvailable ? 'ההתקדמות נשמרת בדפדפן הזה. התרגול אישי ואינו מיועד להגשה.' : 'השמירה בדפדפן אינה זמינה כרגע. ההתקדמות נשמרת עד סגירת הדף.'}</footer>
    </main>`;
  bind();
  if (focus) {
    root.querySelector('h1').focus();
  }
}

function renderRoute(next) {
  const started = next && (progress.missions[next.id] ?? 0) > 0;
  return `
    <section class="guided-card guided-intro">
      <p class="guided-label">תרגול לשיעורים 1–6</p>
      <h1 tabindex="-1">מה הפעולה משנה ב־Power BI?</h1>
      <p>בכל משימה בוחרים פעולה, רואים מה השתנה ובודקים אם התוצאה עונה על השאלה.</p>
      ${next ? `<button class="guided-primary" data-open="${next.id}">${started ? 'להמשיך' : 'להתחיל'}: ${next.title}</button>` :
        '<button class="guided-primary" data-go="quiz">לחידון הידע</button>'}
    </section>
    <ol class="guided-route">
      ${missions.map(item => `<li><button type="button" data-open="${item.id}">
        <span class="guided-number">${item.lesson}</span>
        <span><strong>${item.title}</strong><small>${item.skill}</small></span>
        ${completed(item) ? '<span class="guided-done">הושלם</span>' : ''}
      </button></li>`).join('')}
    </ol>
    <p class="guided-links"><a href="?lab=1">מעבדת התנסות בשדות ובסלייסרים</a> · <a href="${courseUrl}">דוח הלמידה של הקורס</a></p>`;
}

function renderMission() {
  const index = reviewIndex ?? progress.missions[mission.id] ?? 0;
  const step = mission.steps[index];
  const next = missions.find(item => item.lesson > mission.lesson && !completed(item)) ?? missions.find(item => !completed(item));
  if (!step) {
    return `<section class="guided-card">
      <p class="guided-label">שיעור ${mission.lesson} · המשימה הושלמה · ${pointsPerMission} נקודות</p>
      <h1 tabindex="-1">${mission.title}</h1>
      <p>${mission.steps.at(-1).match ? mission.steps.at(-1).feedback : mission.steps.at(-1).feedback[mission.steps.at(-1).correct]}</p>
      <details><summary>איך מיישמים ב־Power BI Desktop?</summary>
        <p>${mission.desktop}</p><a href="${courseUrl}#l${mission.lesson}">שיעור ${mission.lesson} בדוח הלמידה</a>
      </details>
      ${mission.lab ? `<p><a href="?lab=1&amp;mission=${mission.lab}">לנסות בסביבת ההתנסות</a></p>` : ''}
      <div class="guided-actions">
        ${next ? `<button class="guided-primary" data-open="${next.id}">למשימה הבאה</button>` : '<button class="guided-primary" data-go="quiz">לחידון הידע</button>'}
        <button type="button" data-review>לתרגל שוב</button>
        <button type="button" data-go="route">למסלול</button>
      </div>
    </section>`;
  }
  return `<section class="guided-card">
    <p class="guided-label">שיעור ${mission.lesson} · ${index + 1} מתוך ${mission.steps.length}</p>
    <h1 tabindex="-1">${step.title}</h1>
    <p class="guided-question">${step.prompt}</p>
    ${feedback && step.effectType ? '' : renderObservation(step)}
    ${renderInteraction(step)}
    ${feedback ? renderFeedback(step, false) : ''}
    <div class="guided-actions">
      ${feedback?.correct ? '<button class="guided-primary" data-next>להמשיך</button>' :
        '<button class="guided-primary" data-check>בדיקה</button><button type="button" data-hint>רמז</button>'}
    </div>
    ${showHint ? `<p class="guided-hint" tabindex="-1">${step.hint}</p>` : ''}
    <details class="guided-source"><summary>מקור הדוגמה</summary><p>${mission.source}</p><a href="${courseUrl}#l${mission.lesson}">לשיעור בדוח הלמידה</a></details>
  </section>`;
}

function renderObservation(step) {
  if (step.series) return renderSeries(step.series);
  if (step.observation === 'missing') {
    if (!missingExample) return '<p>דוגמת הנתונים אינה זמינה כרגע.</p>';
    return renderTable({
      headers: ['locationabbr', 'yearstart', 'קבוצה', 'data_value'],
      rows: [[missingExample.state, missingExample.year, 'נשים', missingExample.data_value]]
    });
  }
  return step.table ? renderTable(step.table) : '';
}

function renderTable({ headers, rows }) {
  return `<div class="guided-table"><table>
    <thead><tr>${headers.map(header => `<th scope="col"><bdi>${escape(header)}</bdi></th>`).join('')}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map(value => `<td><bdi>${value == null ? 'ריק' : escape(value)}</bdi></td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

function renderSeries(series) {
  const xs = [64, 184, 304];
  const y = value => 105 - value * 4;
  const coords = series.map(([, value], index) => `${xs[index]},${y(value)}`).join(' ');
  const label = 'חוסר פעילות בבוגרי קולג׳: ' + series.map(([year, value]) => `${year}: ${value}%`).join(', ');
  return `<svg class="guided-series" viewBox="0 0 368 140" role="img" aria-label="${escape(label)}">
    <path d="M45 22V105H323" fill="none" stroke="#78918c"/>
    <text x="34" y="29" text-anchor="end">20%</text>
    <text x="34" y="109" text-anchor="end">0%</text>
    <polyline points="${coords}" fill="none" stroke="#145c4e" stroke-width="3"/>
    ${series.map(([year, value], index) => `
      <circle cx="${xs[index]}" cy="${y(value)}" r="4" fill="#145c4e"/>
      <text x="${xs[index]}" y="${y(value) - 10}" text-anchor="middle">${value}%</text>
      <text x="${xs[index]}" y="127" text-anchor="middle">${year}</text>`).join('')}
  </svg>`;
}

function renderActionResult(item, answer) {
  if (item.effectType === 'portal-clean') {
    const { headers, rows } = item.table;
    if (answer === 2) return renderTable({ headers: headers.slice(0, 2), rows: rows.map(row => row.slice(0, 2)) });
    return renderTable({ headers, rows: rows.filter(row => answer === 0 ? row[2] !== 'NA' : row[2] !== null) });
  }
  if (item.effectType === 'replace-label') {
    const { headers, rows } = item.table;
    const [short, full] = rows.map(([value]) => value);
    const result = answer === 0 ? [[full]] : rows.map(([value]) =>
      [answer === 1 ? value.replace('sch', 'school') : value === short ? full : value]);
    return renderTable({ headers, rows: result });
  }
  if (item.operations) {
    const [field, operation] = item.operations[answer];
    const { headers, rows } = item.table;
    const records = rows.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]])));
    return `<p><strong>${summarize(records, field, operation)}</strong> · ${escape(item.effects[answer])}</p>`;
  }
  return '';
}

function renderInteraction(item) {
  if (!item.match) {
    return `<div class="guided-options" role="group" aria-label="אפשרויות תשובה">
      ${item.options.map((option, i) => `<button type="button" data-choice="${i}" aria-pressed="${choice === i}" ${feedback?.locked ? 'disabled' : ''}><bdi>${escape(option)}</bdi></button>`).join('')}
    </div>`;
  }
  const { slots, pieces } = item.match;
  const disabled = feedback?.locked ? 'disabled' : '';
  return `
    <p class="guided-help">גררו אפשרות ליעד, או בחרו אפשרות ואז לחצו על היעד.</p>
    <div class="guided-pieces" role="group" aria-label="אפשרויות להתאמה">
      ${pieces.map((piece, i) => `<button type="button" data-piece="${i}" draggable="${!disabled}" aria-pressed="${selectedPiece === i}" ${disabled}><bdi>${escape(piece)}</bdi></button>`).join('')}
    </div>
    <div class="guided-slots" role="group" aria-label="יעדי התאמה">
      ${slots.map((slot, i) => `<button type="button" data-slot="${i}" ${disabled}>
        <strong>${escape(slot)}</strong><span><bdi>${escape(pieces[assignments[i]] ?? 'בחירת אפשרות')}</bdi></span>
      </button>`).join('')}
    </div>`;
}

function renderFeedback(item, isQuiz) {
  const { correct, answer } = feedback;
  const message = isQuiz ? item.explanation :
    item.match ? (correct ? item.feedback : 'בדקו שוב מה התפקיד של כל שדה בתצוגה.') : item.feedback[answer];
  const result = isQuiz || item.match ? '' : renderActionResult(item, answer);
  const solution = isQuiz && !correct ? (item.match ? item.match.slots.map((slot, index) => `${slot} = ${item.match.pieces[item.match.correct[index]]}`).join(' · ') : item.options[item.correct]) : '';
  const footnote = correct && item.observation === 'missing' && missingExample?.footnote;
  return `<div class="guided-feedback ${correct ? 'good' : 'retry'}" tabindex="-1" role="status">
    <strong>${correct ? 'נכון' : isQuiz ? 'כדאי לחזור על זה' : 'אפשר לנסות שוב'}</strong>
    ${result}
    ${solution ? `<p>תשובה: <bdi>${escape(solution)}</bdi></p>` : ''}
    <p>${escape(message)}</p>
    ${footnote ? `<details><summary>הערת המקור באנגלית</summary><p dir="ltr">${escape(footnote)}</p></details>` : ''}
  </div>`;
}

function answerText(item, response) {
  if (item.match) {
    return item.match.slots.map((slot, index) => `${slot} = ${item.match.pieces[response.assignments[index]]}`).join(' · ');
  }
  return item.options[response.choice];
}

function restoreQuizResponse() {
  const response = quiz?.responses[quiz.index];
  choice = response?.choice ?? null;
  assignments = [...(response?.assignments ?? [])];
  selectedPiece = null;
}

function saveQuizResponse() {
  if (page !== 'quiz' || !quiz || quiz.completedAt) return;
  quiz.responses[quiz.index] = { choice, assignments: [...assignments] };
  save();
}

function renderQuizReport() {
  const items = quizRounds[quiz.round];
  const index = knowledge.results.indexOf(quiz);
  const previous = knowledge.results.slice(0, index).filter(result => result.round === quiz.round).at(-1);
  const kinds = ['מושגי', 'פרוצדורלי', 'אפיסטמי'];
  const domainScores = kinds.map(kind => {
    const indices = items.map((item, i) => item.kind === kind ? i : -1).filter(i => i >= 0);
    return { kind, total: indices.length, score: indices.filter(i => quiz.answers[i]).length };
  });
  const weak = [...domainScores].sort((a, b) => a.score / a.total - b.score / b.total)[0];
  return `<section class="guided-card quiz-report">
    <div class="da-doc__head"><div><p class="guided-label">דוח ניסיון ${index + 1} · גרסה ${quiz.round + 1}</p><h1 tabindex="-1">מה כבר ברור ומה כדאי לחזק?</h1></div></div>
    <div class="da-kpis">
      <div class="da-kpi"><div class="da-kpi__value">${quiz.score}/${quiz.total}</div><div class="da-kpi__label">תשובות נכונות בניסיון הזה</div></div>
      <div class="da-kpi"><div class="da-kpi__value">${Math.round(quiz.score / quiz.total * 100)}%</div><div class="da-kpi__label">ציון החידון</div></div>
    </div>
    ${previous ? `<p class="attempt-comparison">בניסיון הקודם באותה גרסה עניתם נכון על ${previous.score} מתוך ${previous.total}. בניסיון הזה עניתם נכון על ${quiz.score}.</p>` : ''}
    <h2>לפי סוג הידע</h2>
    <div class="da-bars">${domainScores.map((domain, i) => `<div class="da-bar"><span>ידע ${domain.kind}</span><div class="da-bar__track"><div class="da-bar__fill ${i === 1 ? 'da-bar__fill--gray' : i === 2 ? 'da-bar__fill--yellow' : ''}" style="width:${domain.score / domain.total * 100}%"></div></div><span class="da-bar__val"><bdi>${domain.score}/${domain.total}</bdi></span></div>`).join('')}</div>
    <p class="guided-help">מחושב מתוך ${items.length} שאלות בניסיון הנוכחי.</p>
    <div class="da-callout da-callout--watch"><strong>הצעד הבא</strong><p>${quiz.score === items.length ? 'נסו גרסה נוספת ובדקו אם אותו היגיון עוזר גם כשהניסוח וההקשר משתנים.' : `פתחו את ההסברים לשאלות בידע ${weak.kind}, בחרו פעולה אחת להסביר במילים שלכם ואז נסו שוב.`}</p></div>
    <div class="guided-actions report-actions"><button class="guided-primary" data-round="${quiz.round}">לנסות שוב</button><button data-round="${(quiz.round + 1) % quizRounds.length}">לגרסה נוספת</button><button data-print-report>שמירת הדוח / הדפסה</button></div>
    <h2>התשובות וההסברים</h2>
    <p class="guided-help">פתחו שאלה כדי להשוות את הבחירה שלכם להסבר.</p>
    <ol class="quiz-review">${items.map((item, i) => {
      const solution = item.match ? { assignments: item.match.correct } : { choice: item.correct };
      return `<li><details><summary><span class="da-chip ${quiz.answers[i] ? 'da-chip--up' : 'da-chip--attention'}">${quiz.answers[i] ? '▲ נכון' : '● לחיזוק'}</span><span>${i + 1}. ${escape(item.topic)}</span></summary><div class="review-body"><h3>${escape(item.prompt)}</h3><p><strong>התשובה שלי</strong><br><bdi>${escape(answerText(item, quiz.responses[i]))}</bdi></p><p><strong>התשובה המתאימה</strong><br><bdi>${escape(answerText(item, solution))}</bdi></p><p>${escape(item.explanation)}</p></div></details></li>`;
    }).join('')}</ol>
  </section>`;
}

function renderQuiz() {
  if (!quiz) {
    return `<section class="guided-card">
      <p class="guided-label">חידון עצמאי · 20 שאלות בכל ניסיון</p>
      <h1 tabindex="-1">מבינים פעולות ב־Power BI</h1>
      <p>משמעות הפעולות, אופן הביצוע והראיות שמצדיקות בחירה ומסקנה.</p>
      <div class="da-callout"><strong>איך זה עובד?</strong><p>עונים בקצב שלכם. אפשר לחזור לשאלות ולשנות בחירה. הציון, התשובות וההסברים מופיעים בדוח בסיום כל 20 השאלות.</p></div>
      <div class="guided-actions">${quizRounds.map((_, i) => `<button class="${i === 0 ? 'guided-primary' : ''}" data-round="${i}">התחלת גרסה ${i + 1}</button>`).join('')}</div>
    </section>`;
  }
  if (quiz.completedAt) return renderQuizReport();
  const items = quizRounds[quiz.round];
  const item = items[quiz.index];
  return `<section class="guided-card">
    <div class="quiz-progress"><p class="guided-label">שאלה ${quiz.index + 1} מתוך ${items.length} · ידע ${item.kind}</p><progress value="${quiz.index}" max="${items.length}" aria-label="התקדמות בחידון"></progress></div>
    <h1 tabindex="-1">${item.prompt}</h1>
    ${renderInteraction(item)}
    <div class="guided-actions"><button class="guided-primary" data-check>${quiz.index === items.length - 1 ? 'סיום והצגת דוח' : 'שמירה והמשך'}</button>${quiz.index > 0 ? '<button data-quiz-back>לשאלה הקודמת</button>' : ''}</div>
    <p class="guided-help">אפשר לעדכן תשובות עד סיום החידון. הדוח יופיע בסוף.</p>
  </section>`;
}

let reviewIndex = null;

function currentItem() {
  return page === 'quiz' ? quizRounds[quiz.round][quiz.index] :
    mission.steps[reviewIndex ?? progress.missions[mission.id] ?? 0];
}

function setAssignment(slot, piece) {
  if (piece === null || piece === undefined || feedback?.locked) return;
  assignments = assignments.map(value => value === piece ? undefined : value);
  assignments[slot] = piece;
  saveQuizResponse();
  selectedPiece = null;
  feedback = null;
  render();
  root.querySelector(`[data-slot="${slot}"]`)?.focus({ preventScroll: true });
}

function check() {
  const item = currentItem();
  if (!item) return;
  const ready = responseReady(item, { choice, assignments });
  if (!ready) {
    document.querySelector('#toast').textContent = item.match ? 'התאימו אפשרות לכל אחד מהיעדים.' : page === 'quiz' ? 'בחרו תשובה לפני ההמשך.' : 'בחרו תשובה כדי לבדוק אותה.';
    return;
  }
  if (page === 'quiz') {
    saveQuizResponse();
    if (quiz.index === quizRounds[quiz.round].length - 1) {
      quiz = gradeAttempt(quizRounds[quiz.round], quiz);
      knowledge.results.push(quiz);
      knowledge.active = null;
    } else {
      quiz.index++;
    }
    save();
    resetInteraction();
    if (!quiz.completedAt) restoreQuizResponse();
    render(true);
    return;
  }
  const correct = item.match ? item.match.correct.every((expected, index) => assignments[index] === expected) : choice === item.correct;
  feedback = { correct, answer: choice, locked: correct || page === 'quiz' };

  render();
  root.querySelector('.guided-feedback').focus();
}

function nextStep() {
  if (reviewIndex !== null) {
    reviewIndex = reviewIndex + 1 < mission.steps.length ? reviewIndex + 1 : null;
  } else {
    progress.missions[mission.id] = (progress.missions[mission.id] ?? 0) + 1;
  }
  save();
  resetInteraction();
  render(true);
}

function openQuiz() {
  page = 'quiz';
  resetInteraction();
  if (quiz && !quiz.completedAt) restoreQuizResponse();
  const url = new URL(location.href);
  url.searchParams.set('quiz', '1');
  history.replaceState(null, '', url);
  render(true);
}

function bind() {
  root.querySelectorAll('[data-go]').forEach(button => button.onclick = () => {
    reviewIndex = null;
    if (button.dataset.go === 'quiz') openQuiz();
    else navigate('route');
  });
  root.querySelectorAll('[data-open]').forEach(button => button.onclick = () => {
    reviewIndex = null;
    startMission(button.dataset.open);
  });
  root.querySelectorAll('[data-round]').forEach(button => button.onclick = () => {
    quiz = { round: Number(button.dataset.round), index: 0, responses: [], startedAt: new Date().toISOString() };
    knowledge.active = quiz;
    save();
    navigate('quiz');
  });
  root.querySelector('[data-review]')?.addEventListener('click', () => {
    reviewIndex = 0;
    navigate('mission');
  });
  root.querySelectorAll('[data-choice]').forEach(button => button.onclick = () => {
    choice = Number(button.dataset.choice);
    saveQuizResponse();
    feedback = null;
    render();
    root.querySelector(`[data-choice="${choice}"]`).focus({ preventScroll: true });
  });
  root.querySelectorAll('[data-piece]').forEach(button => {
    const piece = Number(button.dataset.piece);
    button.onclick = () => {
      selectedPiece = piece;
      render();
      root.querySelector(`[data-piece="${piece}"]`).focus({ preventScroll: true });
    };
    button.ondragstart = event => event.dataTransfer.setData('text/plain', String(piece));
  });
  root.querySelectorAll('[data-slot]').forEach(button => {
    const slot = Number(button.dataset.slot);
    button.onclick = () => setAssignment(slot, selectedPiece);
    button.ondragover = event => event.preventDefault();
    button.ondrop = event => {
      event.preventDefault();
      const value = event.dataTransfer.getData('text/plain');
      if (/^\d+$/.test(value) && currentItem()?.match?.pieces[Number(value)] !== undefined) {
        setAssignment(slot, Number(value));
      }
    };
  });
  root.querySelector('[data-quiz-back]')?.addEventListener('click', () => {
    saveQuizResponse();
    quiz.index--;
    save();
    resetInteraction();
    restoreQuizResponse();
    render(true);
  });
  root.querySelector('[data-print-report]')?.addEventListener('click', () => {
    root.querySelectorAll('.quiz-review details').forEach(detail => detail.open = true);
    window.print();
  });
  root.querySelector('[data-check]')?.addEventListener('click', check);
  root.querySelector('[data-next]')?.addEventListener('click', nextStep);
  root.querySelector('[data-hint]')?.addEventListener('click', () => {
    showHint = true;
    render();
    root.querySelector('.guided-hint').focus();
  });
}

if (page === 'quiz' && quiz && !quiz.completedAt) restoreQuizResponse();
render();
fetch('data/brfss.json')
  .then(response => response.ok ? response.json() : [])
  .then(rows => {
    missingExample = rows.find(row => row.state === 'FL' && row.year === 2021 && row.population === 'Female' && row.data_value === null);
    if (page === 'mission' && currentItem()?.observation === 'missing') render();
  })
  .catch(() => {});
