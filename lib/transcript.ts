const NO_SUBTITLES_ERROR =
  "Cette vidéo n'a pas de sous-titres disponibles. Essaie avec une autre vidéo YouTube qui contient des paroles.";

// ─── Export principal ─────────────────────────────────────────────────────────

export function extractVideoId(url: string): string | null {
  const input = url.trim();

  try {
    const parsed = new URL(
      input.startsWith("http") ? input : `https://${input}`
    );
    const { hostname, pathname, searchParams } = parsed;

    const isYouTube =
      hostname === "youtube.com" ||
      hostname === "www.youtube.com" ||
      hostname === "m.youtube.com";

    if (isYouTube) {
      const v = searchParams.get("v");
      if (v && /^[\w-]{11}$/.test(v)) return v;

      const pathMatch = pathname.match(/\/(?:shorts|embed)\/([\w-]{11})/);
      if (pathMatch) return pathMatch[1];
    }

    if (hostname === "youtu.be" || hostname === "www.youtu.be") {
      const pathMatch = pathname.match(/^\/([\w-]{11})/);
      if (pathMatch) return pathMatch[1];
    }
  } catch {
    // URL malformée → fallback regex
  }

  const fallbackPatterns = [
    /[?&]v=([\w-]{11})(?:[&?]|$)/,
    /youtu\.be\/([\w-]{11})/,
    /\/(?:shorts|embed)\/([\w-]{11})/,
  ];
  for (const pattern of fallbackPatterns) {
    const match = input.match(pattern);
    if (match) return match[1];
  }

  return null;
}

export async function fetchTranscript(videoId: string): Promise<string> {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

  // Méthode 1 : Supadata API (fiable en serverless, gère les blocages YouTube)
  if (process.env.SUPADATA_API_KEY) {
    const text = await fetchViaSupadata(videoId, videoUrl);
    if (text !== null) {
      console.log(`[TRANSCRIPT] Supadata success — videoId: ${videoId}`);
      return truncateTranscript(text);
    }
    console.log(`[TRANSCRIPT] Supadata failed, fallback to InnerTube — videoId: ${videoId}`);
  }

  // Méthode 2 : InnerTube API (fallback sans clé)
  const text = await fetchViaInnerTube(videoId);
  if (text !== null) {
    console.log(`[TRANSCRIPT] InnerTube success — videoId: ${videoId}`);
    return truncateTranscript(text);
  }

  console.log(`[TRANSCRIPT] Both methods failed — videoId: ${videoId}`);
  throw new TranscriptError(
    "Impossible de récupérer le transcript de cette vidéo. Réessaie avec une autre vidéo YouTube."
  );
}

// ─── Supadata API ─────────────────────────────────────────────────────────────

async function fetchViaSupadata(videoId: string, videoUrl: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.supadata.ai/v1/youtube/transcript?url=${encodeURIComponent(videoUrl)}&text=true`,
      {
        headers: { "x-api-key": process.env.SUPADATA_API_KEY! },
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({})) as { error?: string };
      // Sous-titres absents → erreur claire, pas de fallback InnerTube
      if (err.error === "transcript-unavailable" || res.status === 404) {
        console.log(`[TRANSCRIPT] Supadata: transcript unavailable — videoId: ${videoId}`);
        throw new TranscriptError(NO_SUBTITLES_ERROR);
      }
      // 429 quota, 403 auth, 5xx serveur → fallback InnerTube
      console.log(`[TRANSCRIPT] Supadata error ${res.status}${err.error ? ` (${err.error})` : ""} — triggering InnerTube fallback — videoId: ${videoId}`);
      return null;
    }

    const data = await res.json() as { content?: string; lang?: string };
    const text = typeof data.content === "string" ? data.content : null;
    if (!text?.trim()) {
      console.log(`[TRANSCRIPT] Supadata returned empty content — videoId: ${videoId}`);
      return null;
    }
    return text;
  } catch (err) {
    if (err instanceof TranscriptError) throw err;
    // Erreur réseau ou timeout → fallback InnerTube
    console.log(`[TRANSCRIPT] Supadata network error — videoId: ${videoId}`, err instanceof Error ? err.message : err);
    return null;
  }
}

// ─── InnerTube API (fallback) ─────────────────────────────────────────────────

async function fetchViaInnerTube(videoId: string): Promise<string | null> {
  try {
    const playerRes = await fetch(
      "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent":
            "com.google.android.youtube/20.10.38 (Linux; U; Android 14)",
        },
        body: JSON.stringify({
          context: {
            client: { clientName: "ANDROID", clientVersion: "20.10.38" },
          },
          videoId,
        }),
      }
    );

    if (!playerRes.ok) {
      console.log(`[TRANSCRIPT] InnerTube player request failed ${playerRes.status} — videoId: ${videoId}`);
      return null;
    }

    const player = await playerRes.json();
    const tracks = player?.captions?.playerCaptionsTracklistRenderer
      ?.captionTracks as { baseUrl: string; languageCode: string }[] | undefined;

    if (!Array.isArray(tracks) || tracks.length === 0) return null;

    const timedtextRes = await fetch(tracks[0].baseUrl);
    if (!timedtextRes.ok) return null;

    const xml = await timedtextRes.text();
    return parseTimedtextXml(xml) || null;
  } catch {
    return null;
  }
}

function parseTimedtextXml(xml: string): string {
  const texts: string[] = [];

  // Format moderne : <p t="240" d="4480"><s>We</s><s t="240"> are</s></p>
  const pPattern = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let match = pPattern.exec(xml);
  if (match) {
    do {
      const inner = match[1];
      const sPattern = /<s[^>]*>([^<]*)<\/s>/g;
      let sMatch;
      let segment = "";
      while ((sMatch = sPattern.exec(inner)) !== null) segment += sMatch[1];
      if (!segment) segment = inner.replace(/<[^>]+>/g, "");
      const text = decodeEntities(segment).trim();
      if (text) texts.push(text);
    } while ((match = pPattern.exec(xml)) !== null);
    if (texts.length > 0) return texts.join(" ");
  }

  // Format ancien : <text start="0.24" dur="4.48">...</text>
  const textPattern = /<text[^>]*>([^<]*)<\/text>/g;
  while ((match = textPattern.exec(xml)) !== null) {
    const text = decodeEntities(match[1]).trim();
    if (text) texts.push(text);
  }

  return texts.join(" ");
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

// ─── Utilitaires ─────────────────────────────────────────────────────────────

function truncateTranscript(text: string, maxChars = 32000): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + "...";
}

export class TranscriptError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TranscriptError";
  }
}
