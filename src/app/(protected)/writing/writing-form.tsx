"use client";

import { useState, useTransition } from "react";
import type { EvaluationResult } from "@/lib/schemas";

export function WritingForm() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  function evaluate() {
    setError("");
    setSuccess("");
    setResult(null);

    startTransition(async () => {
      const response = await fetch("/api/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body = await response.json();

      if (!response.ok) {
        setError(body.error ?? "Something went wrong.");
        return;
      }

      setResult(body);
      setSuccess("Saved to your writing attempts and mistake dictionary.");
    });
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-[8px] border border-[var(--border)] bg-white p-5 shadow-sm">
        <label className="grid gap-3 font-semibold">
          Your paragraph
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            placeholder="Write one PTE-style paragraph here..."
            className="focus-ring min-h-56 rounded-[8px] border border-[var(--border)] p-4 font-normal leading-7"
          />
        </label>
        <button
          type="button"
          disabled={isPending || text.trim().length < 20}
          onClick={evaluate}
          className="focus-ring mt-4 w-full rounded-[8px] bg-[var(--primary)] px-5 py-4 font-semibold text-white transition hover:bg-[var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
        >
          {isPending ? "Evaluating..." : "Evaluate my writing"}
        </button>
        {error ? (
          <p className="mt-4 rounded-[8px] bg-[var(--soft-rose)] p-3 text-sm">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="mt-4 rounded-[8px] bg-[var(--soft-green)] p-3 text-sm">
            {success}
          </p>
        ) : null}
      </section>

      {result ? <EvaluationCards result={result} /> : null}
    </div>
  );
}

function EvaluationCards({ result }: { result: EvaluationResult }) {
  return (
    <section className="grid gap-4">
      <ResultCard title="Corrected version">
        <p className="leading-8">{result.corrected_text}</p>
      </ResultCard>
      <ResultCard title="Estimated PTE writing score range">
        <p className="text-4xl font-semibold">
          {result.estimated_pte_score.min}-{result.estimated_pte_score.max}
        </p>
        <p className="mt-2 text-[var(--muted)]">
          {result.estimated_pte_score.reason}
        </p>
      </ResultCard>
      <MistakeList
        title="Grammar mistakes"
        items={result.grammar_mistakes.map((item) => ({
          wrong: item.wrong,
          correct: item.correct,
          explanation: item.explanation,
          memoryTip: item.memory_tip,
          example: item.example_sentence,
        }))}
      />
      <MistakeList
        title="Spelling mistakes"
        items={result.spelling_mistakes.map((item) => ({
          wrong: item.wrong,
          correct: item.correct,
          explanation: "Spelling correction.",
          memoryTip: item.memory_tip,
          example: item.example_sentence,
        }))}
      />
      <ResultCard title="Better natural phrases">
        <div className="grid gap-3">
          {result.phrase_improvements.length ? (
            result.phrase_improvements.map((item) => (
              <div
                key={`${item.weak_phrase}-${item.better_phrase}`}
                className="rounded-[8px] bg-[var(--soft-blue)] p-4"
              >
                <p className="font-semibold">
                  {item.weak_phrase} → {item.better_phrase}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {item.why_better}
                </p>
                <p className="mt-2 text-sm">{item.example_sentence}</p>
              </div>
            ))
          ) : (
            <p>No phrase improvements found.</p>
          )}
        </div>
      </ResultCard>
      <ResultCard title="Sentence structure feedback">
        <p>{result.sentence_structure_feedback}</p>
      </ResultCard>
      <ResultCard title="Next exercise">
        <p>{result.next_exercise}</p>
      </ResultCard>
      <ResultCard title="Coach message">
        <p>{result.coach_message}</p>
      </ResultCard>
    </section>
  );
}

function ResultCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-[8px] border border-[var(--border)] bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </article>
  );
}

function MistakeList({
  title,
  items,
}: {
  title: string;
  items: {
    wrong: string;
    correct: string;
    explanation: string;
    memoryTip: string;
    example: string;
  }[];
}) {
  return (
    <ResultCard title={title}>
      <div className="grid gap-3">
        {items.length ? (
          items.map((item) => (
            <div
              key={`${item.wrong}-${item.correct}`}
              className="rounded-[8px] bg-[var(--soft-green)] p-4"
            >
              <p className="font-semibold">
                {item.wrong} → {item.correct}
              </p>
              <p className="mt-1 text-sm">{item.explanation}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Memory tip: {item.memoryTip}
              </p>
              <p className="mt-2 text-sm">Example: {item.example}</p>
            </div>
          ))
        ) : (
          <p>No mistakes found in this category.</p>
        )}
      </div>
    </ResultCard>
  );
}
