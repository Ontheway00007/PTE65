import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const inputSchema = z.object({
  mistake_id: z.string().uuid(),
  typed_answer: z.string().trim().min(1),
  is_correct: z.boolean(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();

  const userId = authData?.claims.sub;

  if (authError || !userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const parsed = inputSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid answer." }, { status: 400 });
  }

  await supabase.from("spelling_attempts").insert({
    user_id: userId,
    mistake_id: parsed.data.mistake_id,
    typed_answer: parsed.data.typed_answer,
    is_correct: parsed.data.is_correct,
  });

  if (!parsed.data.is_correct) {
    const { data: mistake } = await supabase
      .from("mistakes")
      .select("repeat_count")
      .eq("id", parsed.data.mistake_id)
      .eq("user_id", userId)
      .maybeSingle();

    if (mistake) {
      await supabase
        .from("mistakes")
        .update({
          repeat_count: Number(mistake.repeat_count ?? 1) + 1,
          last_seen: new Date().toISOString(),
        })
        .eq("id", parsed.data.mistake_id);
    }
  }

  return NextResponse.json({ ok: true });
}
