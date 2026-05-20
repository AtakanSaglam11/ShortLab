import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { extractVideoId, fetchTranscript, TranscriptError } from "@/lib/transcript";
import { generateScripts } from "@/lib/ai-generate";
import { fetchYouTubeTitle } from "@/lib/youtube";

// Service role client — bypasse le RLS pour les writes critiques (crédits, transactions)
const supabaseAdmin = createSupabaseAdmin(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

const SCRIPTS_BY_PLAN: Record<string, number> = {
  free: 1,
  starter: 5,
  pro: 10,
  pack: 5,
};


// ─── MOCK MODE ────────────────────────────────────────────────────────────────
// Set NEXT_PUBLIC_MOCK_MODE=true in .env.local to test the animation locally
// without consuming any API credits. Has no effect in production (variable absent).
const MOCK_VIRALITY = [88, 74, 91, 62, 79, 85, 67, 70, 83, 58];
const MOCK_HOOK_STR  = [92, 71, 89, 65, 82, 88, 60, 74, 80, 55];
const MOCK_RETENTION = [84, 76, 87, 63, 77, 81, 70, 68, 85, 62];
const MOCK_CTA_EFF   = [79, 68, 85, 72, 75, 83, 65, 71, 78, 60];
const MOCK_RANKINGS  = [2, 6, 1, 10, 5, 3, 9, 8, 4, 7];
const MOCK_WHY = [
  "Pattern interrupt + chiffre concret génère une curiosité impossible à ignorer.",
  "La liste crée une promesse de valeur immédiate pour l'audience.",
  "La transformation personnelle en 30 jours déclenche l'identification immédiate.",
  "Le regret active l'émotion mais le hook manque de tension suffisante.",
  "La preuve sociale chiffrée valide la promesse et réduit le scepticisme.",
  "Le contrarian challenge une croyance ancrée, force le stop-scroll.",
  "L'angle anti-système est bon mais le corps manque de rythme.",
  "Le challenge crée un engagement participatif fort sur TikTok.",
  "L'angle erreur + solution est ultra-actionnable, fort taux de sauvegarde.",
  "L'interview fonctionne mais le hook est trop générique, pas assez tranchant.",
];

const MOCK_ANGLE_LABELS = [
  "statistique choc + contre-pied",
  "erreur courante + conseil contrarian",
  "story personnelle + leçon",
  "promesse concrète + démonstration",
  "mythe vs réalité",
  "question rhétorique + révélation",
  "secret/coulisses",
  "comparaison choquante",
  "prédiction + signal",
  "défi/challenge",
];

const MOCK_SCRIPTS = Array.from({ length: 10 }, (_, i) => ({
  numero: i + 1,
  angle_label: MOCK_ANGLE_LABELS[i],
  hook: [
    "POV : tu viens de découvrir le secret que personne ne te dit jamais…",
    "Personne ne te dira ça à l'école, mais voici les 7 règles des pros.",
    "J'ai appliqué UNE seule règle pendant 30 jours. Résultat 🤯",
    "Si j'avais connu ça plus tôt, tout aurait été différent.",
    "Cette méthode m'a fait gagner 800€ en 2 semaines — et c'est gratuit.",
    "Stop de bosser 8h/jour. Voici ce que les meilleurs font à la place.",
    "Ton patron ne te le dira jamais : voici comment les pros pensent vraiment.",
    "Challenge : atteins ton objectif en 30 jours avec cette méthode.",
    "Les 3 erreurs que font TOUS les débutants (et comment les éviter).",
    "J'ai demandé à 100 experts leur conseil n°1 — voici la réponse.",
  ][i],
  body: `Corps du script ${i + 1} — Lorem ipsum dolor sit amet, consectetur adipiscing elit.\nVoici comment structurer ton contenu pour maximiser l'engagement sur TikTok et Reels.`,
  cta: "Abonne-toi pour ne rien rater 🔔",
  virality_score: MOCK_VIRALITY[i],
  hook_strength: MOCK_HOOK_STR[i],
  retention_score: MOCK_RETENTION[i],
  cta_effectiveness: MOCK_CTA_EFF[i],
  ranking: MOCK_RANKINGS[i],
  why_it_works: MOCK_WHY[i],
}));

export async function POST(request: Request) {
  console.log('[GENERATE START] Has API key:', !!process.env.ANTHROPIC_API_KEY);
  // ── Mock mode : no external calls, no credit deduction ──────────────────────
  if (process.env.NEXT_PUBLIC_MOCK_MODE === "true") {
    const body = await request.json().catch(() => null);
    const videoId = body?.youtube_url ? body.youtube_url.match(/(?:v=|youtu\.be\/)([^&?/]+)/)?.[1] : null;
    await new Promise((r) => setTimeout(r, 3000));
    return NextResponse.json({
      scripts: MOCK_SCRIPTS,
      youtube_title: videoId ? `[MOCK] Vidéo YouTube — ${videoId}` : "[MOCK] Vidéo de test",
      credits_remaining: 99,
      generation_id: null,
      is_trial: false,
    });
  }

  try {
    // 1. Auth
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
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
      return NextResponse.json(
        { error: "URL YouTube invalide. Exemple valide : https://youtube.com/watch?v=xxxx" },
        { status: 400 }
      );
    }

    // 3. Vérification des crédits
    let { data: userData, error: userError } = await supabase
      .from("users")
      .select("credits, plan")
      .eq("id", user.id)
      .single();

    // Si l'utilisateur n'a pas encore de ligne (trigger manquant ou inscription directe),
    // on la crée maintenant avec 3 crédits gratuits.
    if (userError || userData === null) {
      const { data: newUser } = await supabase
        .from("users")
        .upsert({ id: user.id, credits: 1, plan: "free" }, { onConflict: "id", ignoreDuplicates: true })
        .select("credits, plan")
        .single();
      userData = newUser;
      userError = null;
    }

    const userDataAvailable = !userError && userData !== null;

    if (userDataAvailable && userData!.credits < 1) {
      return NextResponse.json(
        { error: "Plus de crédits disponibles. Recharge ton compte.", code: "insufficient_credits" },
        { status: 402 }
      );
    }

    const plan = userData?.plan ?? "free";
    const numberOfScripts = SCRIPTS_BY_PLAN[plan] ?? 3;
    const tone = body.tone ?? "professionnel mais accessible";
    const language = body.language ?? "Français";
    const userInstruction: string | undefined =
      typeof body.user_instruction === "string" && body.user_instruction.trim()
        ? body.user_instruction.trim()
        : undefined;
    const analysis = body.analysis && typeof body.analysis === "object" ? body.analysis : null;

    // 4. Titre YouTube (best-effort)
    const youtubeTitle = await fetchYouTubeTitle(videoId);

    // 5. Récupération du transcript
    let transcript: string;
    try {
      transcript = await fetchTranscript(videoId);
    } catch (err) {
      if (err instanceof TranscriptError) {
        return NextResponse.json({ error: err.message }, { status: 422 });
      }
      return NextResponse.json(
        { error: "Cette vidéo n'a pas de sous-titres disponibles. Essaie avec une autre vidéo YouTube qui contient des paroles." },
        { status: 503 }
      );
    }

    // 6. Génération des scripts via IA
    let scripts;
    try {
      scripts = await generateScripts(transcript, numberOfScripts, tone, language, userInstruction);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur inconnue";
      return NextResponse.json(
        { error: `Erreur de génération : ${message}` },
        { status: 500 }
      );
    }

    // 7. Décrémentation crédit + sauvegarde (best-effort)
    // Les générations d'essai (plan free) ne sont PAS sauvegardées dans l'historique.
    const isTrial = plan === "free";
    let generationId: string | null = null;
    let creditsRemaining: number | null = userDataAvailable ? userData!.credits : null;

    if (userDataAvailable) {
      try {
        const newCredits = userData!.credits - 1;

        if (!isTrial) {
          // Utilisateurs payants : sauvegarde dans l'historique
          const { data: gen } = await supabase
            .from("generations")
            .insert({
              user_id: user.id,
              youtube_url: body.youtube_url.trim(),
              youtube_title: youtubeTitle,
              scripts,
              options: { tone, language, scripts_count: numberOfScripts },
              credits_used: 1,
              status: "completed",
              niche: analysis?.niche ?? null,
              niche_description: analysis?.niche_description ?? null,
              shorts_potential_score: analysis?.shorts_potential_score ?? null,
              strengths: analysis?.strengths ?? null,
              weaknesses: analysis?.weaknesses ?? null,
              summary: analysis?.summary ?? null,
            })
            .select("id")
            .single();
          generationId = gen?.id ?? null;
        }

        // Décrémente le crédit via service role (bypasse RLS)
        const { error: updateError } = await supabaseAdmin
          .from("users")
          .update({ credits: newCredits })
          .eq("id", user.id);

        if (updateError) {
          console.error("[generate] Échec décrémentation crédit:", updateError);
        } else {
          creditsRemaining = newCredits;
        }

        // Log de la transaction via service role (bypasse RLS)
        const { error: txError } = await supabaseAdmin.from("credit_transactions").insert({
          user_id: user.id,
          amount: -1,
          type: "generation_use",
          description: `Génération${isTrial ? " d'essai" : ""} pour ${body.youtube_url.trim()}`,
          reference: generationId,
        });

        if (txError) {
          console.error("[generate] Échec insert credit_transactions:", txError);
        }
      } catch (err) {
        console.error("[generate] Erreur inattendue dans le bloc sauvegarde:", err);
        // On retourne quand même les scripts
      }
    }

    // 8. Réponse
    return NextResponse.json({
      scripts,
      youtube_title: youtubeTitle,
      credits_remaining: creditsRemaining,
      generation_id: generationId,
      is_trial: plan === "free",
    });
  } catch (err) {
    const error = err as Error & { status?: number };
    console.error('[GENERATE ERROR]', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      status: error.status,
    });
    return NextResponse.json(
      { error: "Erreur serveur inattendue. Réessaie." },
      { status: 500 }
    );
  }
}
