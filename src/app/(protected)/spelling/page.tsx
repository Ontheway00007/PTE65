import { SpellingPractice } from "@/app/(protected)/spelling/spelling-practice";
import { getUserOrRedirect } from "@/lib/auth";
import type { Mistake } from "@/lib/types";

export default async function SpellingPage() {
  const { supabase, userId } = await getUserOrRedirect();
  const { data } = await supabase
    .from("mistakes")
    .select("*")
    .eq("user_id", userId)
    .eq("category", "spelling")
    .order("repeat_count", { ascending: false })
    .order("last_seen", { ascending: false })
    .limit(10);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          Look-Cover-Write-Check
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Spelling practice</h1>
      </div>
      <SpellingPractice mistakes={(data ?? []) as Mistake[]} />
    </div>
  );
}
