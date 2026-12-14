import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { MathBlock } from '../components/MathBlock';
import { QUIZ_QUESTIONS, type QuestionCategory } from '../data/quizQuestions';

type FilterType = 'All' | QuestionCategory;

export const QuizArenaPage: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('All');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (filter === 'All') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.category === filter);
  }, [filter]);

  const currentQuestion = questions[currentIdx];

  const score = useMemo(
    () =>
      questions.reduce((acc, q) => {
        return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
      }, 0),
    [questions, answers]
  );

  const answeredCount = Object.keys(answers).filter((id) =>
    questions.some((q) => q.id === Number(id))
  ).length;

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      const nextQ = questions[currentIdx + 1];
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(answers[nextQ.id] ?? null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = (nextFilter: FilterType = filter) => {
    setFilter(nextFilter);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers({});
    setFinished(false);
  };

  const progressPct = questions.length > 0 ? ((currentIdx + 1) / questions.length) * 100 : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Category Filter */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Trophy className="h-3.5 w-3.5" />
              22-Question Engineering Calculus Assessment
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              DIFFLAB Quiz Arena
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Test your mastery of total differentials, partial sensitivities, and engineering error
              analysis with instant step-by-step explanations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2 text-center">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Score</div>
              <div className="font-mono-tech text-lg font-bold text-cyan-300">
                {score} / {questions.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRestart(filter)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(['All', 'Formula', 'Numerical', 'Engineering', 'Conceptual'] as FilterType[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleRestart(cat)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  filter === cat
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}{' '}
                {cat === 'All'
                  ? `(${QUIZ_QUESTIONS.length})`
                  : `(${QUIZ_QUESTIONS.filter((q) => q.category === cat).length})`}
              </button>
            )
          )}
        </div>
      </div>

      {/* Quiz Content or Completion Summary */}
      {finished ? (
        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
            <Award className="h-8 w-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">Assessment Complete!</h2>
          <p className="mt-2 text-slate-300">
            You scored{' '}
            <strong className="font-mono-tech text-cyan-300">
              {score} out of {questions.length}
            </strong>{' '}
            ({Math.round((score / Math.max(1, questions.length)) * 100)}%) in {filter} mode.
          </p>

          <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <div className="text-slate-400">Answered</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-white">
                {answeredCount}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              <div className="text-emerald-300">Correct</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-emerald-200">
                {score}
              </div>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
              <div className="text-rose-300">Incorrect</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-rose-200">
                {questions.length - score}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleRestart(filter)}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Restart Quiz
          </button>
        </div>
      ) : (
        currentQuestion && (
          <div className="glass-card rounded-2xl p-6 sm:p-8">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-mono-tech text-cyan-300">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  {currentQuestion.category}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Question Stem */}
            <h2 className="font-display text-lg font-semibold leading-snug text-white sm:text-xl">
              {currentQuestion.question}
            </h2>

            {currentQuestion.formulaLatex && (
              <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5">
                <MathBlock latex={currentQuestion.formulaLatex} block />
              </div>
            )}

            {/* Answer Choices */}
            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const revealed = selectedOption !== null;

                let styleClass =
                  'border-slate-800 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50 hover:bg-slate-800/80';
                if (revealed) {
                  if (isCorrect) {
                    styleClass =
                      'border-emerald-400/60 bg-emerald-500/15 text-emerald-100';
                  } else if (isSelected && !isCorrect) {
                    styleClass = 'border-rose-400/60 bg-rose-500/15 text-rose-100';
                  } else {
                    styleClass = 'border-slate-800/60 bg-slate-950/40 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition ${styleClass} ${
                      revealed ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono-tech text-xs font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {revealed && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    )}
                    {revealed && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Immediate Feedback & Explanation */}
            {selectedOption !== null && (
              <div className="mt-5 space-y-4">
                <div
                  className={`rounded-xl border p-4 text-sm ${
                    selectedOption === currentQuestion.correctIndex
                      ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-100'
                      : 'border-rose-500/35 bg-rose-950/25 text-rose-100'
                  }`}
                >
                  <div className="mb-1 font-semibold">
                    {selectedOption === currentQuestion.correctIndex
                      ? 'Correct!'
                      : `Incorrect — Correct Answer: ${String.fromCharCode(65 + currentQuestion.correctIndex)}`}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-110 cursor-pointer"
                  >
                    {currentIdx + 1 < questions.length ? 'Next Question' : 'View Final Score'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
