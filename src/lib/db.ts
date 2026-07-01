import type { EvaluationResult } from "@/lib/schemas";
import type { createClient } from "@/lib/supabase/server";
import type { DailyPracticeContent, MistakeCategory } from "@/lib/types";

type Client = Awaited<ReturnType<typeof createClient>>;

type MistakeInput = {
  wrong_text: string;
  correct_text: string;
  category: MistakeCategory;
  explanation?: string;
  memory_tip?: string;
  example_sentence?: string;
};

export async function saveOrRepeatMistake(
  supabase: Client,
  userId: string,
  mistake: MistakeInput,
) {
  const normalizedWrong = mistake.wrong_text.trim();
  const normalizedCorrect = mistake.correct_text.trim();

  if (!normalizedWrong || !normalizedCorrect) {
    return;
  }

  const { data: existing } = await supabase
    .from("mistakes")
    .select("id, repeat_count")
    .eq("user_id", userId)
    .eq("category", mistake.category)
    .ilike("wrong_text", normalizedWrong)
    .ilike("correct_text", normalizedCorrect)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("mistakes")
      .update({
        repeat_count: Number(existing.repeat_count ?? 1) + 1,
        last_seen: new Date().toISOString(),
        explanation: mistake.explanation,
        memory_tip: mistake.memory_tip,
        example_sentence: mistake.example_sentence,
      })
      .eq("id", String(existing.id));
    return;
  }

  await supabase.from("mistakes").insert({
    user_id: userId,
    wrong_text: normalizedWrong,
    correct_text: normalizedCorrect,
    category: mistake.category,
    explanation: mistake.explanation,
    memory_tip: mistake.memory_tip,
    example_sentence: mistake.example_sentence,
  });
}

export async function savePhraseIfNew(
  supabase: Client,
  userId: string,
  phrase: {
    weak_phrase: string;
    better_phrase: string;
    explanation?: string;
    example_sentence?: string;
  },
) {
  const weak = phrase.weak_phrase.trim();
  const better = phrase.better_phrase.trim();

  if (!weak || !better) {
    return;
  }

  const { data: existing } = await supabase
    .from("phrase_bank")
    .select("id")
    .eq("user_id", userId)
    .ilike("weak_phrase", weak)
    .ilike("better_phrase", better)
    .maybeSingle();

  if (!existing) {
    await supabase.from("phrase_bank").insert({
      user_id: userId,
      weak_phrase: weak,
      better_phrase: better,
      explanation: phrase.explanation,
      example_sentence: phrase.example_sentence,
    });
  }
}

export async function saveEvaluation(
  supabase: Client,
  userId: string,
  originalText: string,
  result: EvaluationResult,
) {
  await supabase.from("writing_attempts").insert({
    user_id: userId,
    original_text: originalText,
    corrected_text: result.corrected_text,
    estimated_score_min: result.estimated_pte_score.min,
    estimated_score_max: result.estimated_pte_score.max,
    feedback: result,
  });

  for (const mistake of result.spelling_mistakes) {
    await saveOrRepeatMistake(supabase, userId, {
      wrong_text: mistake.wrong,
      correct_text: mistake.correct,
      category: "spelling",
      memory_tip: mistake.memory_tip,
      example_sentence: mistake.example_sentence,
      explanation: "Spelling correction.",
    });
  }

  for (const mistake of result.grammar_mistakes) {
    await saveOrRepeatMistake(supabase, userId, {
      wrong_text: mistake.wrong,
      correct_text: mistake.correct,
      category: "grammar",
      explanation: mistake.explanation,
      memory_tip: mistake.memory_tip,
      example_sentence: mistake.example_sentence,
    });
  }

  for (const phrase of result.phrase_improvements) {
    await saveOrRepeatMistake(supabase, userId, {
      wrong_text: phrase.weak_phrase,
      correct_text: phrase.better_phrase,
      category: "phrase",
      explanation: phrase.why_better,
      example_sentence: phrase.example_sentence,
    });

    await savePhraseIfNew(supabase, userId, {
      weak_phrase: phrase.weak_phrase,
      better_phrase: phrase.better_phrase,
      explanation: phrase.why_better,
      example_sentence: phrase.example_sentence,
    });
  }
}

export async function saveDailyPractice(
  supabase: Client,
  userId: string,
  content: DailyPracticeContent,
) {
  const today = new Date().toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from("daily_practice")
    .select("id")
    .eq("user_id", userId)
    .eq("practice_date", today)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("daily_practice")
      .update({ content })
      .eq("id", String(existing.id));
    return;
  }

  await supabase.from("daily_practice").insert({
    user_id: userId,
    practice_date: today,
    content,
  });
}
