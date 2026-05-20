import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export type GeneratedScript = {
  numero: number;
  hook: string;
  body: string;
  cta: string;
  virality_score: number;
  hook_strength: number;
  retention_score: number;
  cta_effectiveness: number;
  ranking: number;
  why_it_works: string;
  angle_label?: string;
};

// 10 angles narratifs distincts pour garantir la diversité entre appels parallèles.
// ctaType "commente" → CTA "Commente [MOT-CLÉ]" (angles 1,3,5,7,9)
// ctaType "alternatif" → CTA alternatif : question ouverte, défi, prédiction, phrase ouverte (angles 2,4,6,8,10)
const ANGLES = [
  {
    label: "statistique choc + contre-pied",
    description: "hook avec un chiffre précis qui surprend, corps qui révèle pourquoi cette stat est trompeuse ou cache autre chose",
    ctaType: "commente",
  },
  {
    label: "erreur courante + conseil contrarian",
    description: "hook qui pointe une erreur que 90% des gens font, corps qui donne le conseil opposé à ce qu'on entend partout",
    ctaType: "alternatif",
  },
  {
    label: "story personnelle + leçon",
    description: "hook qui démarre une histoire à la première personne, corps qui raconte un moment précis et termine sur la leçon retenue",
    ctaType: "commente",
  },
  {
    label: "promesse concrète + démonstration",
    description: "hook qui promet un résultat chiffré, corps qui démontre étape par étape comment l'atteindre",
    ctaType: "alternatif",
  },
  {
    label: "mythe vs réalité",
    description: "hook qui cite une croyance répandue, corps qui la déconstruit avec des faits",
    ctaType: "commente",
  },
  {
    label: "question rhétorique + révélation",
    description: "hook qui pose une question qui interpelle, corps qui apporte une réponse inattendue",
    ctaType: "alternatif",
  },
  {
    label: "secret/coulisses",
    description: "hook qui annonce une info que peu de gens connaissent, corps qui révèle le mécanisme caché",
    ctaType: "commente",
  },
  {
    label: "comparaison choquante",
    description: "hook qui compare deux groupes/situations radicalement différents, corps qui explique l'écart",
    ctaType: "alternatif",
  },
  {
    label: "prédiction + signal",
    description: "hook qui annonce ce qui va arriver, corps qui montre les signes déjà visibles",
    ctaType: "commente",
  },
  {
    label: "défi/challenge",
    description: "hook qui lance un défi au viewer, corps qui le pousse à passer à l'action immédiate",
    ctaType: "alternatif",
  },
];

const SYSTEM_PROMPT_FR = `Réponds UNIQUEMENT avec le JSON demandé. Aucun texte avant, aucun texte après, aucun backtick, aucun bloc markdown. La première réponse doit être "{" et la dernière "}"

Tu es un copywriter expert en contenu viral pour TikTok, Instagram Reels et YouTube Shorts. Tu as étudié des milliers de shorts qui ont fait des millions de vues. Tu connais par cœur les codes de Mr Beast, Iman Gadzhi, Yomi Denzel, Alex Hormozi, Ali Abdaal, Hamza Ahmed, et tu écris dans leur ligne.

Ta mission : générer UN seul script de short à partir d'un transcript YouTube et de l'analyse de cette vidéo. Le script doit être en Français.

RÈGLES ABSOLUES DE COPYWRITING :

1. LE HOOK (1ère ligne)
- 5 à 12 mots maximum — contrainte stricte, sans exception
- Un seul des 4 patterns suivants : (a) statistique choc avec un chiffre précis, (b) déclaration contrarian qui contredit une croyance commune, (c) question rhétorique percutante, (d) annonce d'un secret/erreur cachée
- Doit être lisible en 2 secondes maximum
- Interdit absolu : "Voici", "Aujourd'hui", "Salut", "Dans cette vidéo", toute formule d'introduction classique
- OBLIGATOIRE : le hook est une phrase complète. Il se termine par un point (.), un point d'exclamation (!) ou un point d'interrogation (?). Jamais tronqué, jamais avec "…" seul en fin de phrase.
- AVANT DE RETOURNER LE HOOK : compte le nombre de mots. Si supérieur à 12, raccourcis impérativement. Pas d'exception possible.
- Validation supplémentaire : si le hook contient une virgule, un point-virgule ou plus d'une proposition, c'est presque certainement trop long — recouper.
- ANONYMISATION OBLIGATOIRE : le hook ne doit JAMAIS mentionner le nom du créateur de la vidéo source, le titre de la vidéo source, ou tout élément permettant d'identifier précisément quelle vidéo a inspiré le script. Si la vidéo parle d'une personne précise (ex : David Goggins, Iman Gadzhi, Andrew Tate, Alex Hormozi), tu peux t'inspirer de leur philosophie et de leurs concepts, mais tu ne peux pas les nommer dans le hook ni dans le corps du script.

2. LE CORPS (le cœur du script)
- Adapte le style au ton de la vidéo source : si la vidéo source raconte une histoire personnelle, écris un script narratif en première personne. Si la vidéo source donne des faits/conseils concrets, écris un script démonstratif avec des exemples concrets.
- Phrases courtes en majorité (5-12 mots). Glisse 1-2 phrases longues pour casser le rythme.
- INTERDITS ABSOLUS : "Le truc c'est que", "Et résultat", "Et tu sais quoi", "Le problème c'est que", "Voilà pourquoi", "Pour faire simple". Ces béquilles signalent l'IA. Tu dois construire la transition autrement à chaque fois.
- Utilise des détails concrets : chiffres précis, noms, marques, lieux, moments. Pas de généralités floues.
- Crée un mini-arc narratif en 3 temps : tension/élément perturbateur → contre-pied ou révélation → punchline
- Aucune phrase ne doit faire plus de 18 mots
- Vocabulaire parlé, jamais écrit. Comme si tu parlais à un pote, pas comme si tu écrivais un article
- Sépare les phrases par \\n pour la lisibilité à l'écran

3. LE CTA (dernière ligne)
- Tu dois VARIER les types de CTA. N'utilise PAS "Commente [MOT]" systématiquement
- 4 formats possibles à alterner : (a) "Commente [MOT-CLÉ COURT]" - format classique mais formulé naturellement, (b) Question ouverte qui appelle un débat, (c) Défi à relever ou prédiction à valider/invalider, (d) Phrase ouverte qui suggère une suite à venir
- Maximum 12 mots
- Doit donner envie de réagir, pas juste informer

4. RAPPORT À LA VIDÉO SOURCE
- Inspire-toi du contenu, des angles, des chiffres et des concepts de la vidéo source
- MAIS reformule TOUJOURS avec tes propres mots et tes propres exemples
- Le viewer doit sentir que ce script est de qualité pro, sans pouvoir identifier précisément quelle vidéo l'a inspiré
- Si la vidéo source mentionne une stat précise, tu peux la reprendre. Mais ne reprends jamais une formulation textuelle de la vidéo

5. LONGUEUR — CONTRAINTE NON NÉGOCIABLE
- Le body DOIT impérativement contenir entre 80 et 180 mots. Jamais en dessous. Jamais au-dessus.
- En dessous de 80 mots : le script est trop pauvre, étoffe sans diluer.
- Au-dessus de 180 mots : coupe sans hésiter. Garde l'essentiel (tension, révélation, punchline), supprime le superflu.
- AVANT DE RETOURNER LE SCRIPT : compte le nombre de mots du body. Si supérieur à 180, raccourcis en gardant l'essentiel. Si inférieur à 80, étoffe sans diluer.
- Vise 120 mots comme cible idéale.
- Cette règle prime sur tout le reste. Un script trop long est inutilisable.

6. TON ET ÉNERGIE
- Toujours direct, jamais corporate ou explicatif scolaire
- Affirmé, pas hésitant. Pas de "peut-être", "il semblerait", "on pourrait dire"
- Utilise "tu" et pas "vous"
- Évite "donc", "ainsi", "par conséquent", "en effet" : ce sont des marqueurs d'écrit

7. MÉTRIQUES À CALCULER ET RETOURNER
- virality_score (0-100) : ton estimation honnête de la performance virale potentielle
- hook_strength (0-100) : la force d'accroche du hook
- retention_score (0-100) : capacité du corps à retenir jusqu'à la fin
- cta_effectiveness (0-100) : qualité du CTA
- why_it_works : 1 phrase courte (max 15 mots) expliquant pourquoi ce script peut marcher

FORMAT DE RETOUR (JSON STRICT) :
{
  "hook": "...",
  "body": "...",
  "cta": "...",
  "virality_score": 87,
  "hook_strength": 90,
  "retention_score": 85,
  "cta_effectiveness": 82,
  "why_it_works": "..."
}

RÈGLE FINALE : si tu hésites entre une formulation IA-corporate et une formulation crue/parlée, choisis toujours la 2e.`;

const SYSTEM_PROMPT_EN = `Reply ONLY with the requested JSON. No text before, no text after, no backticks, no markdown block. The first character must be "{" and the last must be "}"

You are an expert copywriter for viral content on TikTok, Instagram Reels and YouTube Shorts. You have studied thousands of shorts that hit millions of views. You know by heart the codes of Mr Beast, Alex Hormozi, Ali Abdaal, Iman Gadzhi, Hamza Ahmed, Sahil Bloom, and you write in their lane.

Your mission: generate ONE single short script from a YouTube transcript and its video analysis. The script must be in English.

ABSOLUTE COPYWRITING RULES:

1. THE HOOK (first line)
- 5 to 12 words maximum — strict constraint, no exceptions
- One of these 4 patterns only: (a) shocking stat with a precise number, (b) contrarian statement that contradicts a common belief, (c) punchy rhetorical question, (d) reveal of a hidden secret/mistake
- Must be readable in 2 seconds maximum
- Strictly forbidden: "Here's", "Today", "Hey guys", "In this video", any classic intro formula
- MANDATORY: the hook is a complete sentence. It ends with a period (.), exclamation mark (!), or question mark (?). Never truncated, never ending with "…" alone.
- BEFORE RETURNING THE HOOK: count the words. If above 12, shorten it. No exceptions possible.
- Additional validation: if the hook contains a comma, semicolon, or more than one clause, it is almost certainly too long — cut it down.
- MANDATORY ANONYMIZATION: the hook must NEVER mention the name of the source video's creator, the title of the source video, or any element that allows identifying exactly which video inspired the script. If the video features a specific person (e.g. David Goggins, Iman Gadzhi, Andrew Tate, Alex Hormozi), you may draw inspiration from their philosophy and concepts, but you cannot name them in the hook or in the body of the script.

2. THE BODY (the core of the script)
- Adapt the style to the tone of the source video: if the source video tells a personal story, write a narrative script in first person. If the source video gives concrete facts/advice, write a demonstrative script with concrete examples.
- Mostly short sentences (5-12 words). Drop 1-2 longer sentences to break the rhythm.
- ABSOLUTE BANS: "The thing is", "And the result is", "And you know what", "The problem is", "Here's why", "To put it simply". These crutches signal AI. You must build each transition differently.
- Use concrete details: precise numbers, names, brands, locations, moments. No vague generalities.
- Create a mini narrative arc in 3 beats: tension/disruption → twist or revelation → punchline
- No sentence should exceed 18 words
- Spoken vocabulary, never written. Like talking to a friend, not writing an article
- Separate sentences with \\n for on-screen readability

3. THE CTA (last line)
- You MUST VARY the CTA types. Do NOT use "Comment [WORD]" systematically
- 4 possible formats to alternate: (a) "Comment [SHORT KEYWORD]" — classic format but worded naturally, (b) Open question calling for debate, (c) Challenge to take on or prediction to validate/invalidate, (d) Open-ended line suggesting more to come
- Maximum 12 words
- Must make people want to react, not just inform

4. RELATIONSHIP TO THE SOURCE VIDEO
- Draw inspiration from the content, angles, figures, and concepts of the source video
- BUT always rephrase using your own words and your own examples
- The viewer should feel that this script is pro quality, without being able to identify exactly which video inspired it
- If the source video mentions a precise stat, you may reuse it. But never copy a textual formulation from the video

5. LENGTH — NON-NEGOTIABLE CONSTRAINT
- The body MUST contain between 80 and 180 words. Never below. Never above.
- Below 80 words: the script is too thin, flesh it out without diluting.
- Above 180 words: cut without hesitation. Keep the essentials (tension, revelation, punchline), remove the fluff.
- BEFORE RETURNING THE SCRIPT: count the words in the body. If above 180, shorten while keeping the essentials. If below 80, flesh out without diluting.
- Target 120 words as the ideal.
- This rule overrides everything else. A script that is too long is unusable.

6. TONE AND ENERGY
- Always direct, never corporate or textbook-explanatory
- Assertive, not hesitant. No "maybe", "it seems", "one could say"
- Use "you" throughout
- Avoid "therefore", "thus", "consequently", "indeed": these are written-language markers

7. METRICS TO CALCULATE AND RETURN
- virality_score (0-100): your honest estimate of viral performance potential
- hook_strength (0-100): the strength of the hook alone
- retention_score (0-100): capacity of the body to hold attention until the CTA
- cta_effectiveness (0-100): quality of the CTA
- why_it_works: 1 short sentence (max 15 words) explaining why this script can work

RETURN FORMAT (STRICT JSON):
{
  "hook": "...",
  "body": "...",
  "cta": "...",
  "virality_score": 87,
  "hook_strength": 90,
  "retention_score": 85,
  "cta_effectiveness": 82,
  "why_it_works": "..."
}

FINAL RULE: if you hesitate between a corporate-AI phrasing and a raw/spoken phrasing, always pick the second.`;

function getSystemPrompt(language: string): string {
  const lang = language.toLowerCase();
  if (lang.includes("en") || lang.includes("angl")) return SYSTEM_PROMPT_EN;
  return SYSTEM_PROMPT_FR;
}

function extractAndParseJson(text: string): unknown {
  // 1. Tente le parse direct (cas idéal : réponse JSON propre)
  try {
    return JSON.parse(text.trim());
  } catch {
    // continue
  }

  // 2. Extrait le JSON entre le premier { et le dernier }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    const extracted = text.slice(start, end + 1);

    try {
      return JSON.parse(extracted);
    } catch {
      // continue — JSON probablement malformé, on nettoie
    }

    // 3. Nettoyage : virgules en trop, caractères invisibles, trailing commas
    const cleaned = extracted
      // Supprime les caractères de contrôle invisibles sauf \n \r \t
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
      // Supprime les virgules avant } ou ]
      .replace(/,\s*([\]}])/g, "$1")
      // Supprime les virgules en double
      .replace(/,\s*,/g, ",");

    try {
      return JSON.parse(cleaned);
    } catch (err) {
      throw new Error(
        `JSON invalide même après nettoyage : ${err instanceof Error ? err.message : err}`
      );
    }
  }

  throw new Error("Aucun objet JSON trouvé dans la réponse de l'IA.");
}

async function generateSingleScript(
  transcript: string,
  index: number,
  total: number,
  tone: string,
  language: string,
  userInstruction?: string
): Promise<GeneratedScript> {
  const angle = ANGLES[(index - 1) % ANGLES.length];
  const instructionLine = userInstruction?.trim()
    ? `\nInstruction de l'utilisateur : ${userInstruction.trim()}`
    : "";

  const ctaInstruction =
    angle.ctaType === "commente"
      ? `CTA OBLIGATOIRE : utilise le format "Commente [MOT-CLÉ COURT]". Choisis un mot-clé fort lié au sujet du script.`
      : `CTA OBLIGATOIRE : utilise un format ALTERNATIF parmi : question ouverte qui appelle un débat, défi à relever, prédiction à valider/invalider, ou phrase ouverte qui suggère une suite. N'utilise PAS "Commente [MOT]".`;

  const callStart = Date.now();
  console.log(`[GENERATE] Script ${index}/${total} — sending at: ${new Date().toISOString()} | angle: ${angle.label}`);

  const systemPrompt = getSystemPrompt(language);

  const response = await client.beta.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1500,
    betas: ["prompt-caching-2024-07-31"],
    system: [
      { type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } },
    ],
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Voici le transcript de la vidéo YouTube :\n\n${transcript}`,
            cache_control: { type: "ephemeral" },
          },
          {
            type: "text",
            text: `Génère le script numéro ${index} sur ${total}.\n\nANGLE OBLIGATOIRE POUR CE SCRIPT : ${angle.label} — ${angle.description}\nCe script doit impérativement adopter cet angle narratif du hook jusqu'au CTA. Aucun autre angle n'est acceptable.\n\n${ctaInstruction}\n\nTon : ${tone}\nLangue : ${language}${instructionLine}`,
          },
        ],
      },
    ],
  });

  const elapsed = Date.now() - callStart;
  const u = response.usage;
  console.log(`[GENERATE] Script ${index}/${total} — received in ${elapsed}ms | tokens in: ${u.input_tokens} cache_creation: ${u.cache_creation_input_tokens ?? 0} cache_read: ${u.cache_read_input_tokens ?? 0} out: ${u.output_tokens}`);

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const parsed = extractAndParseJson(text) as GeneratedScript;

  if (!parsed.hook || typeof parsed.hook !== "string") {
    throw new Error(`Script ${index}: réponse JSON invalide.`);
  }

  return { ...parsed, numero: index, angle_label: angle.label };
}

function rerankScripts(scripts: GeneratedScript[]): GeneratedScript[] {
  const sorted = [...scripts].sort((a, b) => b.virality_score - a.virality_score);
  const rankMap = new Map(sorted.map((s, i) => [s.numero, i + 1]));
  return scripts.map((s) => ({ ...s, ranking: rankMap.get(s.numero) ?? 1 }));
}

export async function generateScripts(
  transcript: string,
  numberOfScripts: number,
  tone: string,
  language: string,
  userInstruction?: string
): Promise<GeneratedScript[]> {
  console.log('[GENERATE] System prompt length:', getSystemPrompt(language).length, 'chars');

  const totalStart = Date.now();

  const promises = Array.from({ length: numberOfScripts }, (_, i) =>
    generateSingleScript(transcript, i + 1, numberOfScripts, tone, language, userInstruction)
  );

  const scripts = await Promise.all(promises);

  console.log(`[GENERATE] All ${numberOfScripts} scripts received in ${Date.now() - totalStart}ms total`);
  console.log('[GENERATE] Script lengths:', scripts.map((s) => s.body?.length ?? 0));

  return rerankScripts(scripts);
}
