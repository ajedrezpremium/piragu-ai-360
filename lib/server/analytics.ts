import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore } from "./fallback-store";

/** Analítica agregada y sin cookies: solo ruta + fecha. No guarda IP ni user-agent. */
export async function recordPageView(path: string): Promise<void> {
  const createdAt = new Date().toISOString();
  const supabase = createServerClient();
  if (supabase) {
    const { error } = await supabase.from("page_views").insert({ path, created_at: createdAt });
    if (error) throw new Error(error.message);
    return;
  }
  const store = fallbackStore();
  store.pageViews.push({ path, created_at: createdAt });
  if (store.pageViews.length > 5000) store.pageViews.splice(0, store.pageViews.length - 5000);
}
