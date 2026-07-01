import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { getUserOrRedirect } from "@/lib/auth";
import type { Mistake, SpellingAttempt, WritingAttempt } from "@/lib/types";

const navCards = [
  ["Writing Practice", "/writing"],
  ["Mistake Dictionary", "/mistakes"],
  ["Spelling Practice", "/spelling"],
  ["Phrase Bank", "/phrases"],
  ["Daily Practice", "/practice"],
];

export default async function DashboardPage() {
  const { supabase, userId } = await getUserOrRedirect();

  const [
    attemptsResult,
    mistakesResult,
    spellingResult,
    profileResult,
    latestAttemptResult,
  ] = await Promise.all([
    supabase
      .from("writing_attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("mistakes")
      .select("*")
      .eq("user_id", userId)
      .order("repeat_count", { ascending: false })
      .limit(5),
    supabase.from("spelling_attempts").select("*").eq("user_id", userId),
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase
      .from("writing_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const mistakes = (mistakesResult.data ?? []) as Mistake[];
  const spellingAttempts = (spellingResult.data ?? []) as SpellingAttempt[];
  const latestAttempt = latestAttemptResult.data as WritingAttempt | null;
  const targetScore = Number(profileResult.data?.target_score ?? 65);
  const totalMistakes =
    mistakesResult.count ??
    (await supabase
      .from("mistakes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)).count ??
    0;
  const correctSpellings = spellingAttempts.filter((item) => item.is_correct);
  const spellingAccuracy = spellingAttempts.length
    ? Math.round((correctSpellings.length / spellingAttempts.length) * 100)
    : 0;

  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
            One month plan
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Dashboard</h1>
        </div>
        <ButtonLink href="/practice">Today&apos;s practice</ButtonLink>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric title="Target score" value={`${targetScore}+`} />
        <Metric
          title="Writing attempts"
          value={String(attemptsResult.count ?? 0)}
        />
        <Metric title="Mistakes saved" value={String(totalMistakes)} />
        <Metric title="Spelling accuracy" value={`${spellingAccuracy}%`} />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-semibold">Top repeated mistakes</h2>
          <div className="mt-4 grid gap-3">
            {mistakes.length ? (
              mistakes.map((mistake) => (
                <div
                  key={mistake.id}
                  className="rounded-[8px] bg-[var(--soft-green)] p-4"
                >
                  <p className="font-semibold">
                    {mistake.wrong_text} → {mistake.correct_text}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {mistake.category} · seen {mistake.repeat_count} times
                  </p>
                </div>
              ))
            ) : (
              <EmptyState>
                Write your first paragraph to start tracking mistakes.
              </EmptyState>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Latest writing score</h2>
          {latestAttempt ? (
            <div className="mt-4 rounded-[8px] bg-[var(--soft-blue)] p-5">
              <p className="text-4xl font-semibold">
                {latestAttempt.estimated_score_min ?? "-"}-
                {latestAttempt.estimated_score_max ?? "-"}
              </p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Estimated PTE writing range
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState>No writing score yet.</EmptyState>
            </div>
          )}
        </Card>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {navCards.map(([label, href]) => (
          <ButtonLink key={href} href={href} variant="secondary">
            {label}
          </ButtonLink>
        ))}
      </section>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <p className="text-sm font-medium text-[var(--muted)]">{title}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
    </Card>
  );
}
