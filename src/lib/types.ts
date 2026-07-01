export type MistakeCategory = "spelling" | "grammar" | "phrase" | "sentence";

export type Mistake = {
  id: string;
  user_id: string;
  wrong_text: string;
  correct_text: string;
  category: MistakeCategory;
  explanation: string | null;
  memory_tip: string | null;
  example_sentence: string | null;
  repeat_count: number;
  last_seen: string;
  created_at: string;
};

export type Phrase = {
  id: string;
  user_id: string;
  weak_phrase: string;
  better_phrase: string;
  explanation: string | null;
  example_sentence: string | null;
  created_at: string;
};

export type WritingAttempt = {
  id: string;
  user_id: string;
  original_text: string;
  corrected_text: string | null;
  estimated_score_min: number | null;
  estimated_score_max: number | null;
  feedback: unknown;
  created_at: string;
};

export type SpellingAttempt = {
  id: string;
  user_id: string;
  mistake_id: string | null;
  typed_answer: string;
  is_correct: boolean;
  created_at: string;
};

export type DailyPractice = {
  id: string;
  user_id: string;
  practice_date: string;
  content: DailyPracticeContent;
  completed: boolean;
  created_at: string;
};

export type DailyPracticeContent = {
  spelling_words: string[];
  grammar_questions: {
    question: string;
    answer: string;
    explanation: string;
  }[];
  writing_topic: string;
  useful_pte_phrases: string[];
};
