import { openai } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { saveDailyPractice } from "@/lib/db";
import { dailyPracticeSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";
import type { Mistake } from "@/lib/types";

const fallbackMistakes = [
  "necessary",
  "Australia",
  "grammatically",
  "their friends",
  "As a result",
  "make fewer mistakes",
  "one of the most important languages",
];

export async function POST() {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();

  const userId = authData?.claims.sub;

  if (authError || !userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is missing on the server." },
      { status: 500 },
    );
  }

  const { data } = await supabase
    .from("mistakes")
    .select("*")
    .eq("user_id", userId)
    .order("repeat_count", { ascending: false })
    .limit(20);
  const mistakes = ((data ?? []) as Mistake[]).map(
    (item) => `${item.wrong_text} -> ${item.correct_text} (${item.category})`,
  );

  const mistakeContext = mistakes.length
    ? mistakes.join("\n")
    : fallbackMistakes.join("\n");

  try {
    const { output } = await generateText({
      model: openai("gpt-4.1-mini"),
      output: Output.object({ schema: dailyPracticeSchema }),
      instructions: `You are a supportive PTE coach. Generate one short daily practice set.
Use simple English and practical questions.
Return exactly 5 spelling words, 5 grammar questions, 1 short writing topic, and 5 useful PTE phrases.
Base the practice on the learner's repeated mistakes when available.`,
      prompt: `Learner mistakes:\n${mistakeContext}`,
    });

    await saveDailyPractice(supabase, userId, output);
    return NextResponse.json(output);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not generate practice yet. Please try again." },
      { status: 500 },
    );
  }
}
