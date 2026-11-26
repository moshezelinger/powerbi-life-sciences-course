const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../grading/reports/metrics.js');
const runs = require('../grading/reports/runs.js');
function run(id, minutes = 100, extra = {}) {
  return { id, assignment: id, date: '2026-11-26', comparisonGroup: 'same', submissions: 10, lateSubmissions: 0, feedbackFiles: 10, linkedGrades: 10, finalArithmeticMismatches: 0, teacherMinutes: minutes, timeBasis: 'measured', gradingCorrections: 0, policyChanges: 0, audit: { reviewed: 6, agreed: 6, criticalErrors: 0 }, ...extra };
}
test('stored evidence remains valid without inventing missing time', () => {
  for (const r of runs) assert.deepEqual(M.validate(r), []);
  assert.equal(runs[0].teacherMinutes, null);
  assert.equal(M.perSubmission(runs[0]), null);
  assert.equal(M.compare(runs[0]).kind, 'missing');
});
test('missing is not treated as zero', () => assert.equal(M.ratio(null, 10), null));
test('zero denominators do not create a percentage', () => assert.equal(M.ratio(0, 0), null));
test('same cycle cannot be its own baseline', () => assert.equal(M.compare(run('a'), run('a')).kind, 'missing'));
test('different task types do not produce an efficiency change', () => assert.equal(M.compare(run('b', 50, { comparisonGroup: 'open' }), run('a')).kind, 'different'));
test('missing elapsed time blocks savings', () => assert.equal(M.compare(run('b', null, { timeBasis: 'missing' }), run('a')).delta, null));
test('estimated time is explicitly identified', () => assert.equal(M.compare(run('b', 50, { timeBasis: 'estimated' }), run('a')).kind, 'estimated'));
test('measured time without independent quality remains uncertain', () => assert.equal(M.compare(run('b', 50, { audit: { reviewed: null, agreed: null, criticalErrors: null } }), run('a')).kind, 'unverified'));
test('unknown critical errors cannot be replaced by zero', () => assert.equal(M.compare(run('b', 50, { audit: { reviewed: 6, agreed: 6, criticalErrors: null } }), run('a')).kind, 'unverified'));
test('a critical pedagogical error blocks safe-efficiency claim', () => assert.equal(M.compare(run('b', 50, { audit: { reviewed: 6, agreed: 6, criticalErrors: 1 } }), run('a')).kind, 'quality-risk'));
test('falling teacher agreement blocks safe-efficiency claim', () => assert.equal(M.compare(run('b', 50, { audit: { reviewed: 6, agreed: 5, criticalErrors: 0 } }), run('a')).kind, 'quality-risk'));
test('remaining arithmetic mismatch blocks safe-efficiency claim', () => assert.equal(M.compare(run('b', 50, { finalArithmeticMismatches: 1 }), run('a')).kind, 'quality-risk'));
test('incomplete current or baseline coverage cannot look successful', () => {
  assert.equal(M.compare(run('b', 50, { feedbackFiles: 9, linkedGrades: 9 }), run('a')).kind, 'unverified');
  assert.equal(M.compare(run('b', 50), run('a', 100, { feedbackFiles: 9, linkedGrades: 9 })).kind, 'unverified');
});
test('comparable observed effort and samples support a scoped finding', () => {
  const result = M.compare(run('b', 50), run('a'));
  assert.equal(result.kind, 'observed'); assert.equal(result.delta, 0.5);
});
test('more teacher time is not presented as a saving', () => assert.equal(M.compare(run('b', 150), run('a')).kind, 'no-saving'));
test('negative effort is invalid', () => assert.ok(M.validate(run('a', -1)).length));
test('audit numerator cannot exceed denominator', () => assert.ok(M.validate(run('a', 50, { audit: { reviewed: 3, agreed: 4, criticalErrors: 0 } })).length));
test('different cohort sizes are normalized by completed submissions', () => assert.equal(M.compare(run('b', 50), run('a', 200, { submissions: 20, feedbackFiles: 20, linkedGrades: 20 })).delta, 0.5));
