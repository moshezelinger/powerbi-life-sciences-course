export function responseReady(item, response) {
  if (!response) return false;
  if (!item.match) {
    return Number.isInteger(response.choice) && response.choice >= 0 && response.choice < item.options.length;
  }
  const values = response.assignments ?? [];
  return item.match.slots.every((_, index) => Number.isInteger(values[index]) && values[index] >= 0 && values[index] < item.match.pieces.length) && new Set(values).size === item.match.slots.length;
}

export function gradeAttempt(items, attempt) {
  if (!items.every((item, index) => responseReady(item, attempt.responses[index]))) {
    throw new Error('יש להשלים את כל השאלות לפני הצגת הדוח.');
  }
  const answers = items.map((item, index) => {
    const response = attempt.responses[index];
    return item.match ? item.match.correct.every((value, slot) => response.assignments[slot] === value) : response.choice === item.correct;
  });
  return {
    ...structuredClone(attempt),
    completedAt: new Date().toISOString(),
    answers,
    score: answers.filter(Boolean).length,
    total: items.length
  };
}
