import test from 'node:test';
import assert from 'node:assert/strict';
import { quizRounds } from '../knowledge-quiz.js';
import { responseReady, gradeAttempt } from '../quiz-model.js';

const correctResponses = items => items.map(item => item.match ? {assignments:[...item.match.correct]} : {choice:item.correct});

test('both versions contain 20 general questions across all three knowledge domains', () => {
  for (const items of quizRounds) {
    assert.equal(items.length, 20);
    assert.equal(new Set(items.map(item => item.prompt)).size, 20);
    assert.deepEqual(['מושגי', 'פרוצדורלי', 'אפיסטמי'].map(kind => items.filter(item => item.kind === kind).length), [7, 7, 6]);
    assert.ok(!/Portal|BRFSS|Q047|yearstart|locationabbr/.test(JSON.stringify(items)));
    for (const [index, item] of items.entries()) assert.ok(responseReady(item, correctResponses(items)[index]));
  }
});

test('grading requires the complete attempt and does not alter original responses', () => {
  const items = quizRounds[0];
  assert.throws(() => gradeAttempt(items, {responses:[]}), /כל השאלות/);
  const attempt = {round:0, index:19, responses:correctResponses(items)};
  const before = JSON.stringify(attempt);
  const report = gradeAttempt(items, attempt);
  assert.equal(JSON.stringify(attempt), before);
  assert.equal(report.score, 20);
  assert.equal(report.total, 20);
  assert.ok(report.completedAt);
  report.responses[0].choice = 99;
  assert.notEqual(attempt.responses[0].choice, 99);
});

test('a mismatch counts once per question, and serialized unfinished matches remain incomplete', () => {
  const items = quizRounds[0];
  const attempt = {responses:correctResponses(items)};
  attempt.responses[0].choice = (items[0].correct + 1) % items[0].options.length;
  const matchIndex = items.findIndex(item => item.match);
  attempt.responses[matchIndex].assignments.reverse();
  assert.equal(gradeAttempt(items, attempt).score, 18);
  assert.equal(responseReady(items[matchIndex], {assignments:[null,1,2]}), false);
  assert.equal(responseReady(items[matchIndex], {assignments:[0,0,2]}), false);
  assert.equal(responseReady(items[0], {choice:null}), false);
});
