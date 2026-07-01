import { DailyPracticeClient } from "@/app/(protected)/practice/daily-practice-client";
import { getUserOrRedirect } from "@/lib/auth";
import type { DailyPracticeContent } from "@/lib/types";

export default async function PracticePage() {
  const { supabase, userId } = await getUserOrRedirect();
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("daily_practice")
    .select("content")
    .eq("user_id", userId)
    .eq("practice_date", today)
    .maybeSingle();

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          Daily practice
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Today&apos;s practice</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Generate a small set based on your saved mistakes.
        </p>
      </div>
      <DailyPracticeClient
        initialPractice={
          data?.content ? (data.content as DailyPracticeContent) : null
        }
      />
    </div>
  );
}
