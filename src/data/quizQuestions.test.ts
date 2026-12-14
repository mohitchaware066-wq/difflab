import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS } from './quizQuestions';

describe('Quiz Arena Question Bank', () => {
  it('contains at least 20 valid questions with unique IDs and valid correctIndex', () => {
    expect(QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(20);
    const ids = new Set<number>();
    for (const q of QUIZ_QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });
});
