"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function readString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function signIn(formData: FormData) {
  const email = readString(formData, "email");
  const password = readString(formData, "password");
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?message=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUp(formData: FormData) {
  const email = readString(formData, "email");
  const password = readString(formData, "password");
  const fullName = readString(formData, "full_name");
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    redirect(`/signup?message=${encodeURIComponent(error.message)}`);
  }

  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName || null,
      target_score: 65,
    });
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function addPhrase(formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  const userId = data?.claims.sub;

  if (error || !userId) {
    redirect("/login?message=Please sign in first.");
  }

  const weak = readString(formData, "weak_phrase");
  const better = readString(formData, "better_phrase");
  const example = readString(formData, "example_sentence");

  if (!weak || !better) {
    redirect("/phrases?message=Add both phrases.");
  }

  await supabase.from("phrase_bank").insert({
    user_id: userId,
    weak_phrase: weak,
    better_phrase: better,
    example_sentence: example || null,
    explanation: "Manual phrase added by learner.",
  });

  revalidatePath("/phrases");
  redirect("/phrases?message=Phrase saved.");
}
