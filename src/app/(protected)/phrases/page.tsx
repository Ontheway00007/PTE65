import { addPhrase } from "@/app/auth-actions";
import { Card, EmptyState, SubmitButton } from "@/components/ui";
import { getUserOrRedirect } from "@/lib/auth";
import type { Phrase } from "@/lib/types";

export default async function PhrasesPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;
  const { supabase, userId } = await getUserOrRedirect();
  const { data } = await supabase
    .from("phrase_bank")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  const phrases = (data ?? []) as Phrase[];

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          Phrase bank
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Natural English phrases</h1>
      </div>

      {message ? (
        <p className="rounded-[8px] bg-[var(--soft-green)] p-3 text-sm">
          {message}
        </p>
      ) : null}

      <Card>
        <h2 className="text-xl font-semibold">Add a phrase</h2>
        <form action={addPhrase} className="mt-4 grid gap-4">
          <label className="grid gap-2 text-sm font-medium">
            Weak phrase
            <input
              required
              name="weak_phrase"
              placeholder="from core"
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Better phrase
            <input
              required
              name="better_phrase"
              placeholder="from its foundation"
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Example sentence
            <input
              name="example_sentence"
              placeholder="Grammar helps learners understand English from its foundation."
              className="focus-ring rounded-[8px] border border-[var(--border)] px-4 py-3"
            />
          </label>
          <div>
            <SubmitButton>Save phrase</SubmitButton>
          </div>
        </form>
      </Card>

      {phrases.length ? (
        <section className="grid gap-4 md:grid-cols-2">
          {phrases.map((phrase) => (
            <Card key={phrase.id}>
              <p className="text-sm font-semibold text-[var(--muted)]">Weak</p>
              <p className="mt-1 text-lg">{phrase.weak_phrase}</p>
              <p className="mt-4 text-sm font-semibold text-[var(--muted)]">
                Better
              </p>
              <p className="mt-1 text-lg font-semibold">
                {phrase.better_phrase}
              </p>
              {phrase.explanation ? (
                <p className="mt-3 text-sm leading-6">{phrase.explanation}</p>
              ) : null}
              {phrase.example_sentence ? (
                <p className="mt-3 rounded-[8px] bg-[var(--soft-blue)] p-3 text-sm">
                  {phrase.example_sentence}
                </p>
              ) : null}
            </Card>
          ))}
        </section>
      ) : (
        <EmptyState>No phrases saved yet.</EmptyState>
      )}
    </div>
  );
}
