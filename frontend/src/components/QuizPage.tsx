import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { QUIZ_QUESTIONS } from "../data/curriculum";
import type { TranslationDict } from "../i18n/translations";

interface QuizPageProps {
  t: TranslationDict;
  onBackToBoard: () => void;
  onOpenLessons: () => void;
}

export const QuizPage: React.FC<QuizPageProps> = ({
  t,
  onBackToBoard,
  onOpenLessons,
}) => {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const total = QUIZ_QUESTIONS.length;
  const q = QUIZ_QUESTIONS[index];
  const selected = answers[index] ?? null;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, item, i) => (answers[i] === item.correctIndex ? acc + 1 : acc),
    0
  );
  const answeredCount = Object.keys(answers).length;

  const handleSelect = (optIdx: number) => {
    if (answers[index] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [index]: optIdx }));
  };

  const handleNext = () => {
    if (index + 1 < total) {
      setIndex((i) => i + 1);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setAnswers({});
    setFinished(false);
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5 flex-1">
      {/* Page Header */}
      <div className="warm-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToBoard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-elevated)] hover:bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--plum-deep)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[var(--plum-secondary)]" />
            {t.btn_back_to_board}
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--plum-deep)] flex items-center gap-2 font-heading">
              <HelpCircle className="w-5 h-5 text-[var(--plum-secondary)]" />
              {t.quiz_title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">{t.quiz_page_subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-xl border border-[#E5A923]/50 bg-[var(--gold-soft)] px-3 py-1 text-xs font-heading font-bold text-[#302064]">
            {t.quiz_score}: {score} / {total}
          </span>
          <button
            type="button"
            onClick={onOpenLessons}
            className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
          >
            <BookOpen className="w-4 h-4" />
            {t.btn_lessons}
          </button>
        </div>
      </div>

      {finished ? (
        <div className="warm-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3 border-b border-[var(--divider)] pb-6">
            <div className="w-16 h-16 rounded-2xl bg-[var(--gold-soft)] border border-[#E5A923] flex items-center justify-center mx-auto">
              <Award className="w-10 h-10 text-[#302064]" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[var(--plum-deep)] font-heading">
              {t.quiz_score}: {score} / {total} ({Math.round((score / total) * 100)}%)
            </h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl mx-auto">
              {score >= total - 1
                ? t.quiz_result_great
                : score >= Math.ceil(total / 2)
                  ? t.quiz_result_good
                  : t.quiz_result_review}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold"
              >
                <RotateCcw className="w-4 h-4" />
                {t.quiz_restart}
              </button>
              <button
                type="button"
                onClick={onOpenLessons}
                className="btn-tactile-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold"
              >
                <BookOpen className="w-4 h-4" />
                {t.btn_lessons}
              </button>
              <button
                type="button"
                onClick={onBackToBoard}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--plum-deep)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.btn_back_to_board}
              </button>
            </div>
          </div>

          {/* Full Answer Review */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--plum-secondary)]">
              {t.quiz_review_heading}
            </h4>
            {QUIZ_QUESTIONS.map((item, i) => {
              const chosen = answers[i];
              const ok = chosen === item.correctIndex;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    ok
                      ? "border-[#718A69]/40 bg-[#EAF1E8]/70"
                      : "border-[#C86D69]/40 bg-[#FBEAE9]/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-heading font-bold text-[var(--text-secondary)]">
                      Q{i + 1} · {item.topic}
                    </span>
                    {ok ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4D6346]">
                        <CheckCircle2 className="w-4 h-4 text-[#718A69]" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B54B47]">
                        <XCircle className="w-4 h-4 text-[#C86D69]" />
                        Needs Review
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[var(--plum-deep)] font-heading">
                    {t[item.questionKey]}
                  </p>
                  <p className="text-xs font-semibold text-[#4D6346]">
                    Answer: {t[item.optionKeys[item.correctIndex]]}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{t[item.explanationKey]}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="warm-card rounded-2xl p-5 sm:p-7 space-y-6">
          {/* Progress Stepper */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span className="rounded-lg border border-[var(--border-warm)] bg-[var(--bg-secondary)] px-2.5 py-0.5 font-heading font-bold text-[var(--plum-deep)]">
                {q.topic}
              </span>
              <span className="font-heading font-semibold">
                Question {index + 1} / {total} ({answeredCount} answered)
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {QUIZ_QUESTIONS.map((item, i) => {
                const ans = answers[i];
                const isCur = i === index;
                let barCls = "bg-[var(--bg-secondary)] hover:bg-[var(--border-warm)]";
                if (ans !== undefined) {
                  barCls = ans === item.correctIndex ? "bg-[#718A69]" : "bg-[#C86D69]";
                } else if (isCur) {
                  barCls = "bg-[#FFC43D]";
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    className={`h-2.5 rounded-full transition-all ${barCls} ${
                      isCur ? "ring-2 ring-[#302064]/40" : ""
                    }`}
                    title={`Question ${i + 1}: ${item.topic}`}
                  />
                );
              })}
            </div>
          </div>

          <p className="text-base sm:text-xl font-extrabold text-[var(--plum-deep)] leading-relaxed font-heading">
            {t[q.questionKey]}
          </p>

          {/* Beginner Helpful Tip */}
          <div className="rounded-xl border border-[#E5A923]/40 bg-[var(--gold-soft)]/50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#302064]">
            <Lightbulb className="w-4 h-4 text-[#D49A35] shrink-0 mt-0.5" />
            <span>
              <strong>Hint:</strong> {t[q.tipKey]}
            </span>
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {q.optionKeys.map((optKey, optIdx) => {
              const isChosen = selected === optIdx;
              const isCorrect = optIdx === q.correctIndex;
              let cls =
                "border-[var(--border-warm)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[#49377D] hover:bg-[var(--surface-elevated)]";
              if (selected !== null) {
                if (isCorrect) {
                  cls = "border-[#718A69] bg-[#EAF1E8] text-[#3F533A] font-semibold";
                } else if (isChosen) {
                  cls = "border-[#C86D69] bg-[#FBEAE9] text-[#9A3A36]";
                } else {
                  cls = "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-muted)]";
                }
              }
              return (
                <button
                  key={optKey}
                  type="button"
                  onClick={() => handleSelect(optIdx)}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-xs sm:text-sm font-medium transition-colors ${cls}`}
                >
                  <span>
                    <span className="font-heading font-bold mr-2 text-[var(--plum-secondary)]">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    {t[optKey]}
                  </span>
                  {selected !== null && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#718A69] shrink-0" />
                  )}
                  {selected !== null && isChosen && !isCorrect && (
                    <XCircle className="w-5 h-5 text-[#C86D69] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-main)] p-4 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              <div className="font-bold text-[var(--plum-deep)] mb-1">Why this works:</div>
              {t[q.explanationKey]}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--divider)]">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] bg-[var(--surface-primary)] hover:bg-[var(--bg-secondary)] disabled:opacity-40 px-3.5 py-2 text-xs font-semibold text-[var(--plum-deep)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.btn_prev_module}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={selected === null}
              className="btn-tactile-primary inline-flex items-center gap-1.5 rounded-xl disabled:opacity-40 px-5 py-2 text-xs sm:text-sm font-extrabold"
            >
              {index + 1 < total ? t.quiz_next : t.btn_finish_quiz}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
