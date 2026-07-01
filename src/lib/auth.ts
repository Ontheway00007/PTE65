import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getUserOrRedirect() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  const userId = data?.claims.sub;

  if (error || !userId) {
    redirect("/login?message=Please sign in first.");
  }

  return {
    supabase,
    userId,
    email: data.claims.email as string | undefined,
  };
}
