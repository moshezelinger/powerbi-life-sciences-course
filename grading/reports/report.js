(function () {
  'use strict';
  const runs = window.GRADING_RUNS || [], M = window.GRADING_METRICS;
  const byId = id => document.getElementById(id);
  const fmt = value => typeof value === 'number' && Number.isFinite(value) ? new Intl.NumberFormat('he-IL', { maximumFractionDigits: 1 }).format(value) : 'לא תועד';
  function option(select, value, label) { const node = document.createElement('option'); node.value = value; node.textContent = label; select.append(node); }
  runs.forEach(run => option(byId('run'), run.id, run.assignment + ' · ' + run.date.split('-').reverse().join('.')));
  if (!runs.length) { byId('finding').textContent = 'טרם נוספו נתוני בדיקה'; return; }
  byId('run').value = runs[runs.length - 1].id;
  function baselines() {
    const current = runs.find(run => run.id === byId('run').value);
    byId('baseline').replaceChildren(); option(byId('baseline'), '', 'אין מחזור השוואה');
    runs.filter(run => run.id !== current.id && run.date <= current.date).forEach(run => option(byId('baseline'), run.id, run.assignment));
    byId('baseline').disabled = byId('baseline').options.length === 1;
    render();
  }
  function render() {
    const run = runs.find(run => run.id === byId('run').value), previous = runs.find(run => run.id === byId('baseline').value);
    const result = M.compare(run, previous);
    byId('scope').textContent = `${run.assignment} | ${run.rubricVersion} | ${fmt(run.lateSubmissions)} הגשות מאוחרות`;
    byId('finding').textContent = result.title; byId('finding-detail').textContent = result.detail;
    const observed = result.kind === 'observed', risk = ['quality-risk', 'invalid'].includes(result.kind);
    byId('status').className = 'da-chip da-chip--' + (observed ? 'up' : risk ? 'down' : 'attention');
    byId('status').textContent = observed ? '▲ נתמך במדידה ובמדגם' : risk ? '▼ דורש בירור' : '● המסקנה מוגבלת בראיות';
    byId('change').hidden = result.delta === null;
    byId('change').textContent = result.delta === null ? '' : `השינוי בזמן המורה להגשה: ${fmt(Math.abs(result.delta) * 100)}% ${result.delta >= 0 ? 'פחות' : 'יותר'}${result.kind === 'estimated' ? ' לפי הערכת זמן' : ''}.`;
    byId('submissions').textContent = fmt(run.submissions);
    byId('coverage').textContent = `${fmt(run.linkedGrades)} / ${fmt(run.submissions)}`;
    byId('minutes').textContent = fmt(M.perSubmission(run));
    const audit = M.agreement(run);
    const rows = [
      ['זמן מורה כולל', run.teacherMinutes === null ? 'לא תועד' : `${fmt(run.teacherMinutes)} דקות`, run.timeBasis === 'measured' ? 'זמן פעיל שנמדד, כולל הכרעות ותיקונים' : 'אין להסיק זמן עבודה מהתכתבות או מזמן המתנה'],
      ['פערי חישוב בסיום', fmt(run.finalArithmeticMismatches), 'מצב לאחר האימות הסופי; אינו מספר הטעויות שהתגלו במהלך העבודה'],
      ['תיקוני טעויות בבדיקה', fmt(run.gradingCorrections), 'תיקון ציון או הערה שגויים, בנפרד משינוי מחוון וליטוש לשוני'],
      ['שינויי מדיניות', fmt(run.policyChanges), 'הכרעות חדשות של המורה, לא בהכרח טעות של הבודק'],
      ['הסכמה עם מדגם המורה', audit === null ? 'לא נמדדה' : `${fmt(audit * 100)}% (${fmt(run.audit.agreed)}/${fmt(run.audit.reviewed)})`, 'מספר הכרעות מוסכמות מתוך הכרעות שנבדקו באופן עצמאי; יש לציין גודל מדגם']
    ];
    byId('metrics').replaceChildren();
    for (const cells of rows) { const tr = document.createElement('tr'); for (const text of cells) { const td = document.createElement('td'); td.textContent = text; tr.append(td); } byId('metrics').append(tr); }
    byId('observations').replaceChildren();
    for (const item of run.observations || []) { const div = document.createElement('div'); div.className = 'observation'; const h = document.createElement('h3'); h.textContent = item.label; const p = document.createElement('p'); p.textContent = item.text; div.append(h, p); byId('observations').append(div); }
    byId('recommendation').textContent = run.recommendation;
    byId('sources').replaceChildren();
    for (const source of run.sources || []) { const li = document.createElement('li'); const heading = document.createElement(source.href ? 'a' : 'strong'); if (source.href) heading.href = source.href; heading.textContent = source.title; li.append(heading, document.createTextNode(': ' + source.detail)); byId('sources').append(li); }
  }
  byId('run').addEventListener('change', baselines); byId('baseline').addEventListener('change', render);
  byId('print').addEventListener('click', () => window.print()); baselines();
})();
