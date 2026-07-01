"use client";

import { useState, useTransition } from "react";
import type { DailyPracticeContent } from "@/lib/types";

export function DailyPracticeClient({
  initialPractice,
}: {
  initialPractice: DailyPracticeContent | null;
}) {
  const [practice, setPractice] = useState<DailyPracticeContent | null>(
    initialPractice,
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function generatePractice() {
    setError("");
    startTransition(async () => {
      const response = await fetch("/api/daily-practice", { method: "POST" });
      const body = await response.json();

      if (!response.ok) {
        setError(body.error ?? "Could not generate practice.");
        return;
      }

      setPractice(body);
    });
  }

  return (
    <div className="grid gap-5">
      <button
        type="button"
        disabled={isPending}
        onClick={generatePractice}
        className="focus-ring w-full rounded-[8px] bg-[var(--primary)] px-5 py-4 font-semibold text-white disabled:opacity-55 sm:w-fit"
      >
        {isPending ? "Generating..." : "Generate today's practice"}
      </button>
      {error ? (
        <p className="rounded-[8px] bg-[var(--soft-rose)] p-3 text-sm">
          {error}
        </p>
      ) : null}
      {practice ? <PracticeCards practice={practice} /> : null}
    </div>
  );
}

function PracticeCards({ practice }: { practice: DailyPracticeContent }) {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <PracticeCard title="5 spelling words">
        <ol className="list-inside list-decimal space-y-2">
          {practice.spelling_words.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ol>
      </PracticeCard>
      <PracticeCard title="5 grammar questions">
        <div className="grid gap-3">
          {practice.grammar_questions.map((item) => (
            <div key={item.question} className="rounded-[8px] bg-[var(--soft-green)] p-3">
              <p className="font-semibold">{item.question}</p>
              <p className="mt-1 text-sm">Answer: {item.answer}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {item.explanation}
              </p>
            </div>
          ))}
        </div>
      </PracticeCard>
      <PracticeCard title="Short writing topic">
        <p className="leading-7">{practice.writing_topic}</p>
      </PracticeCard>
      <PracticeCard title="5 useful PTE phrases">
        <ol className="list-inside list-decimal space-y-2">
          {practice.useful_pte_phrases.map((phrase) => (
            <li key={phrase}>{phrase}</li>
          ))}
        </ol>
      </PracticeCard>
    </section>
  );
}

function PracticeCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-[8px] border border-[var(--border)] bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </article>
  );
}
