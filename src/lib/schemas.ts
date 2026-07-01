import { z } from "zod";

export const evaluationSchema = z.object({
  corrected_text: z.string(),
  estimated_pte_score: z.object({
    min: z.number().int().min(0).max(90),
    max: z.number().int().min(0).max(90),
    reason: z.string(),
  }),
  grammar_mistakes: z.array(
    z.object({
      wrong: z.string(),
      correct: z.string(),
      explanation: z.string(),
      memory_tip: z.string(),
      example_sentence: z.string(),
    }),
  ),
  spelling_mistakes: z.array(
    z.object({
      wrong: z.string(),
      correct: z.string(),
      memory_tip: z.string(),
      example_sentence: z.string(),
    }),
  ),
  phrase_improvements: z.array(
    z.object({
      weak_phrase: z.string(),
      better_phrase: z.string(),
      why_better: z.string(),
      example_sentence: z.string(),
    }),
  ),
  sentence_structure_feedback: z.string(),
  next_exercise: z.string(),
  coach_message: z.string(),
});

export type EvaluationResult = z.infer<typeof evaluationSchema>;

export const dailyPracticeSchema = z.object({
  spelling_words: z.array(z.string()).length(5),
  grammar_questions: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
        explanation: z.string(),
      }),
    )
    .length(5),
  writing_topic: z.string(),
  useful_pte_phrases: z.array(z.string()).length(5),
});

export type DailyPracticeResult = z.infer<typeof dailyPracticeSchema>;
