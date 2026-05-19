import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { extractVideoId } from "@/lib/transcript";
import { fetchYouTubeTitle } from "@/lib/youtube";

export async function POST(request: Request) {
  try {
    // 1. Auth
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
    }

    // 2. Validation du body
    const body = await request.json().catch(() => null);
    if (!body?.youtube_url || typeof body.youtube_url !== "string") {
      return NextResponse.json({ error: "URL YouTube manquante." }, { status: 400 });
    }

    const videoId = extractVideoId(body.youtube_url.trim());
    if (!videoId) {
      return NextResponse.json({ error: "URL YouTube invalide." }, { status: 400 });
    }

    // 3. Vérification : seulement les utilisateurs free avec des crédits
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("credits, plan")
      .eq("id", user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    if (userData.plan !== "free") {
      return NextResponse.json(
        { error: "Cet endpoint est réservé aux utilisateurs en essai." },
        { status: 403 }
      );
    }

    if (userData.credits < 1) {
      return NextResponse.json(
        { error: "Plus de crédits disponibles.", code: "insufficient_credits" },
        { status: 402 }
      );
    }

    // 4. Décrémentation du crédit d'essai — bloquant, avec service_role pour bypasser le RLS
    //    Init ici (pas au niveau module) pour garantir que les env vars sont disponibles.
    const supabaseAdmin = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ credits: 0 })
      .eq("id", user.id);

    if (updateError) {
      console.error("[trial-generate] Échec décrémentation crédit:", updateError);
      return NextResponse.json(
        { error: "Impossible de consommer le crédit. Réessaie." },
        { status: 500 }
      );
    }

    // 5. Récupération du titre via oEmbed (gratuit, instantané)
    const youtubeTitle = await fetchYouTubeTitle(videoId);

    // 6. Log de la transaction — fire-and-forget, ne bloque pas la réponse
    void Promise.resolve(
      supabaseAdmin.from("credit_transactions").insert({
        user_id: user.id,
        amount: -1,
        type: "trial_use",
        description: `Essai gratuit pour ${body.youtube_url.trim()}`,
      })
    ).then((result) => {
      if (result && "error" in result && result.error) {
        console.error("[trial-generate] Échec insert credit_transactions:", result.error);
      }
    });

    // 7. Réponse — pas de scripts, juste les métadonnées vidéo
    return NextResponse.json({
      video_id: videoId,
      youtube_title: youtubeTitle,
      credits_remaining: 0,
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur inattendue. Réessaie." },
      { status: 500 }
    );
  }
}
