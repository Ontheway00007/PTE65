import Link from "next/link";
import { Card, EmptyState } from "@/components/ui";
import { getUserOrRedirect } from "@/lib/auth";
import type { Mistake, MistakeCategory } from "@/lib/types";

const filters = [
  ["All", "all"],
  ["Spelling", "spelling"],
  ["Grammar", "grammar"],
  ["Phrases", "phrase"],
  ["Needs Practice", "needs-practice"],
];

export default async function MistakesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter = "all" } = await searchParams;
  const { supabase, userId } = await getUserOrRedirect();

  let query = supabase
    .from("mistakes")
    .select("*")
    .eq("user_id", userId)
    .order("repeat_count", { ascending: false })
    .order("last_seen", { ascending: false });

  if (["spelling", "grammar", "phrase"].includes(filter)) {
    query = query.eq("category", filter as MistakeCategory);
  }

  if (filter === "needs-practice") {
    query = query.gt("repeat_count", 1);
  }

  const { data } = await query;
  const mistakes = (data ?? []) as Mistake[];

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          Mistake dictionary
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Your saved mistakes</h1>
      </div>

      <nav className="flex flex-wrap gap-2">
        {filters.map(([label, value]) => (
          <Link
            key={value}
            href={`/mistakes?filter=${value}`}
            className={`focus-ring rounded-[8px] border px-4 py-3 text-sm font-semibold ${
              filter === value
                ? "border-[var(--primary)] bg-[var(--soft-green)]"
                : "border-[var(--border)] bg-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {mistakes.length ? (
        <section className="grid gap-4 md:grid-cols-2">
          {mistakes.map((mistake) => (
            <Card key={mistake.id}>
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-[8px] bg-[var(--soft-blue)] px-3 py-1 text-sm font-semibold capitalize">
                  {mistake.category}
                </span>
                <span className="text-sm text-[var(--muted)]">
                  Seen {mistake.repeat_count}
                </span>
              </div>
              <p className="mt-4 text-lg font-semibold">
                {mistake.wrong_text} → {mistake.correct_text}
              </p>
              {mistake.explanation ? (
                <p className="mt-3 text-sm leading-6">{mistake.explanation}</p>
              ) : null}
              {mistake.memory_tip ? (
                <p className="mt-3 rounded-[8px] bg-[var(--soft-green)] p-3 text-sm">
                  Memory tip: {mistake.memory_tip}
                </p>
              ) : null}
              {mistake.example_sentence ? (
                <p className="mt-3 text-sm text-[var(--muted)]">
                  Example: {mistake.example_sentence}
                </p>
              ) : null}
              <p className="mt-4 text-xs text-[var(--muted)]">
                Last seen {new Date(mistake.last_seen).toLocaleDateString()}
              </p>
            </Card>
          ))}
        </section>
      ) : (
        <EmptyState>
          No mistakes here yet. Evaluate writing to build your dictionary.
        </EmptyState>
      )}
    </div>
  );
}
