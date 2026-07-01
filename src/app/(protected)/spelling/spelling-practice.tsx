"use client";

import { useMemo, useState, useTransition } from "react";
import type { Mistake } from "@/lib/types";

export function SpellingPractice({ mistakes }: { mistakes: Mistake[] }) {
  const practiceWords = useMemo(() => mistakes.slice(0, 10), [mistakes]);
  const [index, setIndex] = useState(0);
  const [covered, setCovered] = useState(false);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  const [isPending, startTransition] = useTransition();

  const current = practiceWords[index];
  const complete = index >= practiceWords.length;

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
        <h2 className="text-3xl font-semibold">Score: {score} out of 10</h2>
        <p className="mt-3 text-[var(--muted)]">
          Practise the wrong words again tomorrow.
        </p>
      </section>
    );
  }

  const isCorrect =
    typed.trim().toLowerCase() === current.correct_text.trim().toLowerCase();

  function checkAnswer() {
    startTransition(async () => {
      await fetch("/api/spelling-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mistake_id: current.id,
          typed_answer: typed,
          is_correct: isCorrect,
        }),
      });
      setChecked(isCorrect);
      if (isCorrect) {
        setScore((value) => value + 1);
      }
    });
  }

  function nextWord() {
    setIndex((value) => value + 1);
    setCovered(false);
    setTyped("");
    setChecked(null);
  }

  return (
    <section className="rounded-[8px] border border-[var(--border)] bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-[var(--muted)]">
        Word {index + 1} of {practiceWords.length}
      </p>
      {!covered ? (
        <div className="mt-6 text-center">
          <p className="text-sm text-[var(--muted)]">Look at the word</p>
          <p className="mt-3 text-5xl font-semibold">{current.correct_text}</p>
          <button
            type="button"
            onClick={() => setCovered(true)}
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
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3 text-xl"
              autoFocus
            />
          </label>
          {checked === null ? (
            <button
              type="button"
              disabled={isPending || !typed.trim()}
              onClick={checkAnswer}
              className="focus-ring rounded-[8px] bg-[var(--primary)] px-5 py-4 font-semibold text-white disabled:opacity-55"
            >
              {isPending ? "Checking..." : "Check answer"}
            </button>
          ) : (
            <div
              className={`rounded-[8px] p-4 ${
                checked ? "bg-[var(--soft-green)]" : "bg-[var(--soft-rose)]"
              }`}
            >
              <p className="font-semibold">
                {checked ? "Correct" : "Not yet"}
              </p>
              <p className="mt-1">Correct word: {current.correct_text}</p>
              <button
                type="button"
                onClick={nextWord}
                className="focus-ring mt-4 rounded-[8px] bg-[var(--foreground)] px-5 py-3 font-semibold text-white"
              >
                Next word
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
