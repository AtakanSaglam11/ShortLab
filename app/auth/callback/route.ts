import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function buildRedirectUrl(request: Request, path: string): string {
  // On Vercel/production, use x-forwarded-host to get the real public domain.
  // Falling back to origin handles local dev correctly.
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}${path}`;
  }
  const { origin } = new URL(request.url);
  return `${origin}${path}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = searchParams.get("next") ?? "/dashboard";

  const supabase = await createClient();
  let authError: string | null = null;

  if (code) {
    // PKCE flow (OAuth, magic link with PKCE)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) authError = error.message;
  } else if (tokenHash && type) {
    // OTP / magic link implicit flow
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as "magiclink" | "email" });
    if (error) authError = error.message;
  } else {
    authError = "no_code";
  }

  if (!authError) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: existing } = await supabase
        .from("users")
        .select("id, credits")
        .eq("id", user.id)
        .maybeSingle();

      if (!existing) {
        await supabase.from("users").insert({ id: user.id, credits: 1, plan: "free" });
        const newUserNext = next.includes("?") ? `${next}&new_user=1` : `${next}?new_user=1`;
        return NextResponse.redirect(buildRedirectUrl(request, newUserNext));
      } else if (existing.credits === 0) {
        await supabase.from("users").update({ credits: 1 }).eq("id", user.id);
      }
    }
    return NextResponse.redirect(buildRedirectUrl(request, next));
  }

  return NextResponse.redirect(buildRedirectUrl(request, `/auth/login?error=callback_failed`));
}
