import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractVideoId, fetchTranscript, TranscriptError } from "@/lib/transcript";
import Anthropic from "@anthropic-ai/sdk";

// Extend Vercel function timeout to 25s (covers transcript fetch + Claude call)
export const maxDuration = 25;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface VideoAnalysis {
  niche: string;
  niche_description: string;
  shorts_potential_score: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

const ANALYSIS_SYSTEM_PROMPT = `Réponds UNIQUEMENT avec le JSON demandé. Aucun texte avant, aucun texte après, aucun backtick, aucun bloc markdown. La première réponse doit être "{" et la dernière "}".

Tu es un expert en stratégie de contenu et en analyse de vidéos YouTube pour la création de shorts viraux.

Génère tous les champs texte (niche, niche_description, strengths, weaknesses, summary) dans la langue indiquée par la locale fournie dans le message : "fr" → français, "en" → anglais.`;

const ANALYSIS_INSTRUCTION = `Analyse ce transcript de vidéo YouTube et retourne un JSON avec exactement cette structure :

{
  "niche": "Nom de la niche en 2-4 mots (ex: Productivité business, Crypto trading, Fitness débutant)",
  "niche_description": "Phrase d'une ligne qui décrit la niche et l'audience cible",
  "shorts_potential_score": 85,
  "strengths": ["3 à 4 points forts pour faire des shorts à partir de cette vidéo, en phrases courtes"],
  "weaknesses": ["2 à 3 points faibles ou défis, en phrases courtes"],
  "summary": "Pourquoi cette vidéo peut générer du contenu viral en 2 phrases courtes"
}

Le champ "shorts_potential_score" est un entier entre 0 et 100.
Les tableaux "strengths" et "weaknesses" contiennent des chaînes de texte.`;

export async function POST(request: Request) {
  console.log('[ANALYZE START] Has API key:', !!process.env.ANTHROPIC_API_KEY);
  console.log('[ANALYZE] System prompt length:', ANALYSIS_SYSTEM_PROMPT.length, 'chars');
  try {
    // 1. Auth — l'analyse est gratuite mais réservée aux utilisateurs connectés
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

    const locale: string = body.locale === "en" ? "en" : "fr";

    const videoId = extractVideoId(body.youtube_url.trim());
    if (!videoId) {
      return NextResponse.json(
        { error: "URL YouTube invalide." },
        { status: 400 }
      );
    }

    // 3. Récupération du transcript
    let transcript: string;
    const transcriptStart = Date.now();
    try {
      transcript = await fetchTranscript(videoId);
      console.log(`[analyze] Transcript fetched in ${Date.now() - transcriptStart}ms (${transcript.length} chars)`);
    } catch (err) {
      console.error(`[analyze] Transcript fetch failed after ${Date.now() - transcriptStart}ms:`, err);
      if (err instanceof TranscriptError) {
        return NextResponse.json({ error: err.message }, { status: 422 });
      }
      return NextResponse.json(
        { error: "Impossible de récupérer le transcript de cette vidéo." },
        { status: 503 }
      );
    }

    // 4. Analyse Claude — pas de déduction de crédit
    let analysis: VideoAnalysis;
    const claudeStart = Date.now();
    console.log('[ANALYZE] Sending request at:', new Date().toISOString());
    try {
      const message = await client.beta.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        betas: ["prompt-caching-2024-07-31"],
        system: ANALYSIS_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `TRANSCRIPT :\n${transcript}`,
                cache_control: { type: "ephemeral" },
              },
              {
                type: "text",
                text: `Locale : ${locale}\n\n${ANALYSIS_INSTRUCTION}`,
              },
            ],
          },
        ],
      });
      console.log('[ANALYZE] Response received in:', Date.now() - claudeStart, 'ms');
      const u = message.usage;
      console.log(`[ANALYZE] Tokens — input: ${u.input_tokens} | cache_creation: ${u.cache_creation_input_tokens ?? 0} | cache_read: ${u.cache_read_input_tokens ?? 0} | output: ${u.output_tokens}`);

      const raw = message.content[0].type === "text" ? message.content[0].text : "";
      analysis = JSON.parse(raw) as VideoAnalysis;
    } catch (err) {
      const error = err as Error & { status?: number };
      console.error('[ANALYZE ERROR]', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        status: error.status,
      });
      return NextResponse.json(
        { error: "L'analyse a échoué. La génération peut continuer sans analyse." },
        { status: 500 }
      );
    }

    return NextResponse.json({ analysis, video_id: videoId });
  } catch (err) {
    console.error("[analyze] Erreur inattendue:", err);
    return NextResponse.json(
      { error: "Erreur serveur inattendue." },
      { status: 500 }
    );
  }
}
