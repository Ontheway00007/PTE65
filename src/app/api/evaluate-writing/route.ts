import { openai } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { saveEvaluation } from "@/lib/db";
import { evaluationSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

const inputSchema = z.object({
  text: z.string().trim().min(20).max(4000),
});

const seedExamples = [
  "nessarry -> necessary",
  "Austraila -> Australia",
  "gramaticaly -> grammatically",
  "lean -> learn",
  "there friends -> their friends",
  "from core -> from its foundation",
  "make less mistakes -> make fewer mistakes",
  "I am think -> I am thinking",
  "one of the most important language -> one of the most important languages",
  "two type -> two types",
  "As result -> As a result",
];

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();

  const userId = authData?.claims.sub;

  if (authError || !userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const parsed = inputSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please write at least one clear paragraph." },
      { status: 400 },
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is missing on the server." },
      { status: 500 },
    );
  }

  try {
    const { output } = await generateText({
      model: openai("gpt-4.1-mini"),
      output: Output.object({ schema: evaluationSchema }),
      instructions: `You are a supportive PTE writing coach for one learner aiming for PTE 65+ in one month.
Return strict JSON only.
Use simple English.
Do not insult the learner.
Do not overwhelm the learner.
Focus on spelling, grammar, sentence structure, natural phrases, and confidence.
For every mistake explain: what the learner wrote, the correct version, why it is correct, how to remember it, and one example sentence.
Important focus areas: a/an/the, singular and plural nouns, verb agreement, spelling, prepositions, sentence structure, and natural English phrases.
Use these examples when helpful: ${seedExamples.join("; ")}.`,
      prompt: `Evaluate this PTE writing paragraph:\n\n${parsed.data.text}`,
    });

    await saveEvaluation(supabase, userId, parsed.data.text, output);

    return NextResponse.json(output);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "The coach could not evaluate this yet. Please try again." },
      { status: 500 },
    );
  }
}
