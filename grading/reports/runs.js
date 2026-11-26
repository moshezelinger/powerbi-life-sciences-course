/* Aggregate facts only. Unknown measurements stay null. No student data. */
(function (root) {
  const runs = [{
    id: 'assignment-03-2026-11-26', assignment: 'עבודה 3', date: '2026-11-26',
    comparisonGroup: 'word-written-and-two-report-screenshots',
    rubricVersion: 'הכרעת המורה הסופית מ־26.11.2026',
    submissions: 23, lateSubmissions: 10,
    feedbackFiles: 23, linkedGrades: 23, finalArithmeticMismatches: 0,
    teacherMinutes: null, timeBasis: 'missing',
    gradingCorrections: null, policyChanges: null,
    audit: { reviewed: null, agreed: null, criticalErrors: null },
    observations: [
      { label: 'שינויי מדיניות', text: 'מדיניות ההורדות השתנתה במהלך הבדיקה. זהו עומס הכרעה פדגוגי; אין לספור אותו אוטומטית כטעות בבדיקה.' },
      { label: 'משוב לתלמידים', text: 'עודכנו הערות ב־13 הגשות קודמות. לעשר ההגשות המאוחרות נוספו סיכומי ציון והערות לצילומי החובה. לא תועד מדגם מורה עצמאי לאיכות המשוב.' },
      { label: 'הערות מוכנות', text: 'שימוש בנוסח קבוע לאותה טעות עשוי לקצר את הסקירה. זו השערה שטרם נמדדה; נוסח משותף צריך להתאים לראיה של כל תלמיד.' }
    ],
    recommendation: 'בעבודה 4 תעדו זמן עבודה פעיל של המורה, כולל הכרעות ותיקונים. לאחר אישור המחוון בדקו שלוש הגשות מגוונות כמדגם לאיכות המשוב; ההשוואה הבאה תיעשה רק לעבודה בעלת אופי דומה.',
    sources: [
      { title: 'היקף הבדיקה', detail: 'רשימת המסירה המקומית של עבודה 3: 23 הגשות פעילות, מהן 10 מאוחרות. ללא פרטי תלמידים בדוח.' },
      { title: 'אימות סופי', detail: 'אימות 23 מסמכי Word מול הציונים באקסל הסתיים ללא פערי חישוב. פתיחה ב־Word ובדיקת שמירה בוצעו. זה אינו מדגם פדגוגי עצמאי.' },
      { title: 'הכרעת העבודה', href: '../assignments/03.md', detail: 'ההכרעה נשמרת בנפרד מהנוהל הכללי. ציוני תלמידים אינם מדד ליעילות הבדיקה.' }
    ]
  }];
  if (typeof module !== 'undefined' && module.exports) module.exports = runs;
  else root.GRADING_RUNS = runs;
})(typeof window === 'undefined' ? globalThis : window);
