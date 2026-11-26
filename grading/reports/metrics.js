/* Shared browser/Node calculations: null is unknown, never zero. */
(function (root) {
  const valid = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
  const ratio = (value, count) => valid(value) && valid(count) && count > 0 ? value / count : null;
  const perSubmission = run => ratio(run.teacherMinutes, run.submissions);
  const agreement = run => ratio(run.audit?.agreed, run.audit?.reviewed);
  function validate(run) {
    const errors = [];
    if (!run.id || !run.assignment || !run.date) errors.push('חסר זיהוי מחזור הבדיקה');
    for (const key of ['submissions', 'lateSubmissions', 'feedbackFiles', 'linkedGrades', 'finalArithmeticMismatches', 'teacherMinutes', 'gradingCorrections', 'policyChanges']) {
      if (run[key] !== null && run[key] !== undefined && !valid(run[key])) errors.push('ערך לא תקין: ' + key);
    }
    if (run.feedbackFiles > run.submissions || run.linkedGrades > run.feedbackFiles || run.lateSubmissions > run.submissions) errors.push('מספר מסמכים או הגשות אינו עקבי');
    if (valid(run.audit?.agreed) && (!valid(run.audit?.reviewed) || run.audit.agreed > run.audit.reviewed)) errors.push('מדגם האיכות אינו עקבי');
    if (run.audit?.criticalErrors !== null && run.audit?.criticalErrors !== undefined && !valid(run.audit.criticalErrors)) errors.push('מספר שגיאות המדגם אינו תקין');
    if (run.timeBasis === 'measured' && !valid(run.teacherMinutes)) errors.push('זמן שסומן כנמדד חסר');
    return errors;
  }
  function compare(current, previous) {
    if (validate(current).length || previous && validate(previous).length) return { kind: 'invalid', title: 'יש לתקן את נתוני המדידה', delta: null, detail: 'לא מסיקים מסקנה מנתונים שאינם עקביים.' };
    if (!previous || current.id === previous.id) return { kind: 'missing', title: 'אין עדיין בסיס למדידת חיסכון', delta: null, detail: 'נדרש מחזור קודם עם מדידת זמן והיקף עבודה דומה. חוסר נתונים אינו חיסכון של אפס.' };
    if (!current.comparisonGroup || current.comparisonGroup !== previous.comparisonGroup) return { kind: 'different', title: 'העבודות אינן בנות השוואה ישירה', delta: null, detail: 'השוו בנפרד תשובות סגורות, הסברים פתוחים וצילומי מסך; מספר תלמידים לבדו אינו מתקן הבדלי מורכבות.' };
    const now = perSubmission(current), before = perSubmission(previous);
    if (now === null || before === null || before === 0) return { kind: 'missing', title: 'חסרה מדידת זמן להשוואה', delta: null, detail: 'יש למדוד זמן פעיל של המורה לשתי העבודות, כולל הכרעות ותיקונים.' };
    const delta = (before - now) / before;
    if (current.timeBasis !== 'measured' || previous.timeBasis !== 'measured') return { kind: 'estimated', title: 'החיסכון מבוסס על הערכה בלבד', delta, detail: 'הזמן לא נמדד בשני המחזורים. אין להציג את התוצאה כיעילות שנמדדה.' };
    if (delta <= 0) return { kind: 'no-saving', title: 'לא נמדד קיצור בזמן המורה להגשה', delta, detail: 'ייתכן ערך פדגוגי לזמן הנוסף. בחנו אם המשוב או הבנת התלמיד השתפרו.' };
    const quality = agreement(current), baselineQuality = agreement(previous);
    if (current.finalArithmeticMismatches > 0 || current.audit?.criticalErrors > 0 || quality !== null && baselineQuality !== null && quality < baselineQuality) return { kind: 'quality-risk', title: 'הזמן התקצר, אך יש חשש לפגיעה באיכות', delta, detail: 'אין להכריז על התייעלות לפני בירור שגיאות המשוב או הירידה בהסכמה עם בדיקת המורה.' };
    const complete = [current, previous].every(run => run.feedbackFiles === run.submissions && run.linkedGrades === run.submissions && run.finalArithmeticMismatches === 0);
    if (!complete || quality === null || baselineQuality === null || current.audit?.criticalErrors !== 0 || previous.audit?.criticalErrors !== 0) return { kind: 'unverified', title: 'הזמן התקצר, אך האיכות טרם אומתה מספיק', delta, detail: 'חסרים כיסוי מלא או מדגמי איכות בשני המחזורים. אימות חשבון אינו מוכיח שההערות נכונות ומועילות.' };
    return { kind: 'observed', title: 'נמדד קיצור בזמן, ללא ירידת איכות במדגם', delta, detail: `העבודות סווגו כדומות. מדגמי האיכות כוללים ${current.audit.reviewed} ו־${previous.audit.reviewed} הכרעות; מדגם קטן אינו מוכיח שיפור בכל הכיתה או סיבתיות.` };
  }
  const api = { ratio, perSubmission, agreement, validate, compare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GRADING_METRICS = api;
})(typeof window === 'undefined' ? globalThis : window);
