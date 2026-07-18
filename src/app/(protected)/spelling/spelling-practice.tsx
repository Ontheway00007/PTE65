"use client";

import { useMemo, useState, useTransition } from "react";
import type { Mistake } from "@/lib/types";

type WordState = {
  covered: boolean;
  typed: string;
  checked: null | boolean;
};

function createInitialStates(count: number): WordState[] {
  return Array.from({ length: count }, () => ({
    covered: false,
    typed: "",
    checked: null,
  }));
}

export function SpellingPractice({ mistakes }: { mistakes: Mistake[] }) {
  const practiceWords = useMemo(() => mistakes.slice(0, 10), [mistakes]);
  const [index, setIndex] = useState(0);
  const [states, setStates] = useState<WordState[]>(() =>
    createInitialStates(practiceWords.length),
  );
  const [isPending, startTransition] = useTransition();

  const complete = index >= practiceWords.length;
  const score = states.filter((state) => state.checked === true).length;

  function updateCurrent(patch: Partial<WordState>) {
    setStates((prev) =>
      prev.map((state, i) => (i === index ? { ...state, ...patch } : state)),
    );
  }

  function goPrev() {
    setIndex((value) => Math.max(0, value - 1));
  }

  function goNext() {
    setIndex((value) => Math.min(practiceWords.length, value + 1));
  }

  function restart() {
    setStates(createInitialStates(practiceWords.length));
    setIndex(0);
  }

  if (!practiceWords.length) {
    return (
      <div className="rounded-[8px] border border-dashed border-[var(--border)] bg-white/70 p-6 text-center text-[var(--muted)]">
        Add spelling mistakes from the writing page first.
      </div>
    );
  }

  if (complete) {
    return (
      <section className="rounded-[8px] border border-[var(--border)] bg-white p-6 text-center shadow-sm">
        <h2 className="text-3xl font-semibold">
          Score: {score} out of {practiceWords.length}
        </h2>
        <p className="mt-3 text-[var(--muted)]">
          Practise the wrong words again tomorrow.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            className="focus-ring rounded-[8px] border border-[var(--border)] bg-white px-5 py-3 font-semibold"
          >
            Back
          </button>
          <button
            type="button"
            onClick={restart}
            className="focus-ring rounded-[8px] bg-[var(--primary)] px-5 py-3 font-semibold text-white"
          >
            Restart
          </button>
        </div>
      </section>
    );
  }

  const current = practiceWords[index];
  const state = states[index];
  const isCorrect =
    state.typed.trim().toLowerCase() ===
    current.correct_text.trim().toLowerCase();

  function checkAnswer() {
    if (state.checked !== null) {
      return;
    }
    startTransition(async () => {
      await fetch("/api/spelling-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mistake_id: current.id,
          typed_answer: state.typed,
          is_correct: isCorrect,
        }),
      });
      updateCurrent({ checked: isCorrect });
    });
  }

  return (
    <section className="rounded-[8px] border border-[var(--border)] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--muted)]">
          Word {index + 1} of {practiceWords.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={index === 0}
            className="focus-ring rounded-[8px] border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold disabled:opacity-45"
            aria-label="Previous word"
          >
            &larr; Back
          </button>
          <button
            type="button"
            onClick={goNext}
            className="focus-ring rounded-[8px] border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold"
            aria-label="Next word"
          >
            Forward &rarr;
          </button>
          <button
            type="button"
            onClick={restart}
            className="focus-ring rounded-[8px] border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold"
            aria-label="Restart practice"
          >
            Restart
          </button>
        </div>
      </div>
      {!state.covered ? (
        <div className="mt-6 text-center">
          <p className="text-sm text-[var(--muted)]">Look at the word</p>
          <p className="mt-3 text-5xl font-semibold">{current.correct_text}</p>
          <button
            type="button"
            onClick={() => updateCurrent({ covered: true })}
            className="focus-ring mt-8 rounded-[8px] bg-[var(--primary)] px-5 py-4 font-semibold text-white"
          >
            I have memorised it
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 font-semibold">
            Write the word from memory
            <input
              value={state.typed}
              onChange={(event) => updateCurrent({ typed: event.target.value })}
              disabled={state.checked !== null}
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3 text-xl disabled:opacity-70"
              autoFocus
            />
          </label>
          {state.checked === null ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => updateCurrent({ covered: false })}
                className="focus-ring rounded-[8px] border border-[var(--border)] bg-white px-5 py-4 font-semibold"
              >
                Show word again
              </button>
              <button
                type="button"
                disabled={isPending || !state.typed.trim()}
                onClick={checkAnswer}
                className="focus-ring flex-1 rounded-[8px] bg-[var(--primary)] px-5 py-4 font-semibold text-white disabled:opacity-55"
              >
                {isPending ? "Checking..." : "Check answer"}
              </button>
            </div>
          ) : (
            <div
              className={`rounded-[8px] p-4 ${
                state.checked ? "bg-[var(--soft-green)]" : "bg-[var(--soft-rose)]"
              }`}
            >
              <p className="font-semibold">
                {state.checked ? "Correct" : "Not yet"}
              </p>
              <p className="mt-1">Correct word: {current.correct_text}</p>
              <button
                type="button"
                onClick={goNext}
                className="focus-ring mt-4 rounded-[8px] bg-[var(--foreground)] px-5 py-3 font-semibold text-white"
              >
                {index + 1 >= practiceWords.length ? "See score" : "Next word"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
