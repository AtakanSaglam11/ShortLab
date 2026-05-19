# Prompt Claude Code — Intégration animation de génération Shorzy

## CONTEXTE

Je suis en train d'améliorer l'UX du dashboard de mon SaaS **Shorzy** (Next.js App Router + Tailwind). Shorzy transforme un lien YouTube en 10 scripts viraux pour TikTok/Reels.

Aujourd'hui, quand l'utilisateur clique sur "Générer mes scripts", l'appel API tourne en arrière-plan avec un loader classique. Je veux remplacer ça par une **animation de génération visuellement impressionnante mais minimaliste**, pensée pour être filmée pour mes vidéos de promo Instagram/TikTok.

L'API de génération existe déjà et renvoie les 10 scripts — tu n'as **PAS** à la modifier. Tu dois juste brancher l'animation sur l'état de l'appel (loading → success).

## OBJECTIF

Au clic sur "Générer", la card du formulaire doit **se transformer en place** (morphing) en une vue de génération animée qui reste dans le même conteneur, avec les mêmes dimensions, sans overlay, sans modal, sans passage en dark mode. Une fois la réponse de l'API reçue, la card revient à son état initial et les 10 scripts apparaissent en cascade en dessous.

**Principes de design à respecter impérativement :**
- Direction artistique moderne, minimaliste, clean (comme le dashboard existant)
- Couleur accent unique : **`#0053FF`** (bleu Shorzy) + blanc + grays neutres
- La sidebar, la top bar et tout le reste de l'app doivent rester **100% fonctionnels et cliquables** pendant la génération
- L'animation vit **uniquement dans la card du formulaire**, pas de superposition
- Le scan sur la miniature doit rester sobre : la miniature YouTube doit toujours être lisible

## STACK

- Next.js 14+ App Router
- TypeScript (ou JavaScript, adapte-toi au projet existant)
- Tailwind CSS déjà installé
- React hooks (useState, useEffect, useRef)

## ÉTAPES À SUIVRE

### 1. Explorer le code existant avant toute modification

- Trouve le fichier qui contient le formulaire de génération sur le dashboard (cherche des mots-clés comme "Générer mes scripts", "youtube.com/watch", "Plan Pro", etc.)
- Identifie la fonction / le hook qui fait l'appel API pour générer les scripts, et comment le state de loading est géré actuellement
- Identifie comment les scripts renvoyés sont actuellement affichés
- Note le chemin du fichier et la structure des données retournées par l'API (nom des champs : `hook`, `title`, `style`, etc.)
- **Ne change pas la logique de l'appel API ni le format des données** — adapte-toi à l'existant

### 2. Ajouter les fonts nécessaires

Dans `app/layout.tsx` (ou `app/layout.jsx`), ajoute les fonts Google suivantes via `next/font/google` si elles ne sont pas déjà présentes :

- **Geist** (weights 400, 500, 600, 700) pour le body
- **Geist Mono** (weights 400, 500) pour les éléments tech (status, compteur)
- **Instrument Serif** (italic) pour les accents décoratifs (mot "scripts" stylisé)

Expose-les en variables CSS pour pouvoir les utiliser via Tailwind si besoin.

### 3. Créer le composant `<GenerationCard />`

Crée un nouveau fichier `components/dashboard/GenerationCard.tsx` (ou adapte selon la convention du projet).

**Ce composant gère les 2 états de la card (idle / generating) et l'animation de morphing.**

**Props attendues :**
```ts
interface GenerationCardProps {
  onGenerate: (url: string, scriptType?: string) => Promise<Script[]>;
  isGenerating: boolean; // contrôlé par le parent (état de l'appel API)
  videoMetadata?: {      // optionnel : si tu peux récupérer titre/chaîne de la vidéo YT avant la génération
    title: string;
    channel: string;
    duration: string;
    thumbnailUrl: string;
  };
}
```

**Si tu n'as pas déjà de fonction qui récupère les métadonnées YouTube**, extrais au minimum l'ID de la vidéo depuis l'URL (`v=XXX` ou youtu.be short link) et construis l'URL de la miniature :
```
https://img.youtube.com/vi/{videoId}/maxresdefault.jpg
```
Fallback sur `hqdefault.jpg` si `maxresdefault` est en 404. Si aucune donnée n'est dispo, utilise un gradient bleu en fallback (voir mockup HTML ci-dessous).

**Structure du composant :**

```tsx
<div className="morph-card" data-generating={isGenerating}>
  {/* ÉTAT IDLE : le formulaire existant */}
  <div className="state-idle">
    <YouTubeUrlInput />
    <ScriptTypeInput />
    <GenerateButton />
    <CreditInfo />
  </div>

  {/* ÉTAT GENERATING : la vue d'animation */}
  <div className="state-generating">
    <StatusHeader /> {/* petit dot bleu + "Analyse en cours" + check mark qui apparaît à la fin */}
    <YouTubeThumbnail /> {/* miniature + scan */}
    <ProgressBar />
    <StatusRow /> {/* message texte en fade + compteur 00/10 → 10/10 */}
  </div>
</div>
```

### 4. Reprendre EXACTEMENT le CSS du mockup validé

Le mockup HTML ci-dessous (section "MOCKUP DE RÉFÉRENCE") contient toutes les classes CSS custom, les keyframes et les timings qui ont été validés. **Reprends-les tels quels** dans un fichier CSS dédié (`components/dashboard/GenerationCard.module.css` ou global) ou converti-les en classes Tailwind + `@layer components` si tu préfères.

**Points critiques à respecter dans le CSS :**

1. **Morphing de la card** (le plus important) :
   - La card a une transition sur `box-shadow`, `border-color`, `padding` (500ms, `cubic-bezier(.22,.61,.36,1)`)
   - L'état `idle` a `max-height: 500px`, opacity 1, et passe à `max-height: 0`, opacity 0, `translateY(-10px)` quand `generating`
   - L'état `generating` fait l'inverse : `max-height: 600px`, opacity 1, `translateY(0)` — avec un **delay de 100-250ms** sur l'apparition pour que le form disparaisse d'abord
   - Animation `subtleBreath` sur la card en mode generating (2.5s ease-in-out infinite) : pulse très doux du glow bleu autour

2. **Effet scan sur la miniature** (sobre, une seule passe) :
   - `.scan-line` : halo bleu très léger, hauteur 30px, opacités `.06/.14/.06`, avec `mix-blend-mode: screen` pour ne pas masquer l'image
   - `.scan-trace` : fine ligne 1px bleue (rgba(0,83,255,.85)) avec box-shadow léger — c'est elle qui porte le signal visuel
   - Animation `scanOnce` : 1.8s, cubic-bezier(.4,0,.2,1), **une seule fois**, delay 0.4s après le passage en generating
   - Descend de top:-30px à top:100%

3. **Progress bar** : fine (4px), gradient bleu animé (shimmer 2s infinite), remplissage en 3.2s cubic-bezier(.25,.8,.35,1)

4. **Status text** : fade in/out 300ms à chaque changement de message. 3 messages successifs : "Extraction du transcript…" → "Analyse du hook viral…" → "Génération des scripts…" → "Scripts prêts"

5. **Compteur** : count-up de 00 à 10 en 3000ms avec easing cubic ease-out, affiché en `font-mono` format "00 / 10"

6. **Check mark de succès** : petit cercle bleu 16px, apparaît en scale+fade quand la génération est finie, cubic-bezier(.22,1.4,.4,1) pour un léger overshoot

### 5. Orchestrer l'animation sur l'état réel de l'appel API

**C'est le point le plus important de l'intégration.** Le timing doit être aligné avec la durée réelle de l'appel API, pas sur un `setTimeout` arbitraire.

**Stratégie recommandée :**

```tsx
const handleGenerate = async () => {
  setIsGenerating(true);
  // Démarre l'animation (status messages + counter)
  startAnimationSequence();

  try {
    const result = await generateScripts(url, scriptType); // API existante
    // Quand l'API répond :
    // - si l'animation n'est pas finie, on attend qu'elle se termine (min 3.5s)
    // - si l'animation est déjà finie, on passe direct au succès
    await waitForMinimumAnimationDuration();
    setScripts(result);
    showSuccess();
    setIsGenerating(false);
  } catch (error) {
    showError();
    setIsGenerating(false);
  }
};
```

**Implémente un `minimum duration` de 3500ms** pour l'animation (entre 3.5s et 5s). Même si l'API répond en 1.2s, l'animation doit durer ~3.5s minimum pour l'effet visuel. Si l'API prend plus longtemps (10s+), l'animation doit **boucler proprement** : les status messages peuvent se répéter en loop, le compteur peut stagner à 09/10 avant de passer à 10/10 au moment où la réponse arrive.

**Séquence des status messages (timings approximatifs sur une animation de 3.5s) :**
- 0ms → "Extraction du transcript…"
- 1200ms → fade vers "Analyse du hook viral…"
- 2400ms → fade vers "Génération des scripts…"
- API répondue + min duration écoulée → fade vers "Scripts prêts" + check mark

**Compteur** : count-up de 0 à 9 pendant l'animation, passage à 10 uniquement quand l'API a répondu.

### 6. Gérer la transition vers les résultats

Une fois la réponse reçue et le check mark affiché (~500ms de pause) :
1. `isGenerating` passe à `false` → la card morph back vers l'état idle (le form réapparaît)
2. La section `<ResultsSection />` apparaît en dessous avec la cascade des 10 scripts
3. Chaque script card apparaît avec un delay de `i * 80ms` (stagger), avec une transition `opacity: 0 → 1, translateY(16px) → 0` en 500ms
4. Auto-scroll smooth vers la section résultats après 500ms

**Implémentation de la cascade :**

```tsx
{scripts.map((script, i) => (
  <div
    key={script.id}
    className="script-card"
    style={{ '--delay': `${i * 80}ms` } as React.CSSProperties}
  >
    {/* content */}
  </div>
))}
```

CSS associé :
```css
.script-card {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 500ms cubic-bezier(.22,.61,.36,1) var(--delay),
              transform 500ms cubic-bezier(.22,.61,.36,1) var(--delay);
}
.script-card.revealed {
  opacity: 1;
  transform: translateY(0);
}
```

Ajoute la classe `.revealed` via `useEffect` une fois le composant monté, ou utilise une IntersectionObserver.

### 7. Accessibilité et robustesse

- `aria-live="polite"` sur le status text pour que les lecteurs d'écran annoncent les changements
- `prefers-reduced-motion` : si l'utilisateur a activé "réduire les animations" dans son OS, remplace toute l'animation par un simple spinner bleu + texte "Génération en cours…". Utilise :
  ```css
  @media (prefers-reduced-motion: reduce) {
    .scan-line, .scan-trace, .progress-fill { animation: none; }
    .morph-card { transition: none; }
  }
  ```
- Le bouton "Générer" doit être disabled pendant l'état generating, avec `cursor: not-allowed`
- Gère le cas d'erreur API : si l'appel échoue, affiche un toast d'erreur et la card revient à l'état idle

### 8. Tests à faire après intégration

Vérifie manuellement que :
- [ ] Le clic sur "Générer" déclenche l'animation **dans la card uniquement** (pas de modal/overlay)
- [ ] La sidebar et la top bar restent cliquables pendant la génération
- [ ] La miniature YouTube est bien récupérée depuis l'URL entrée
- [ ] Le scan passe **une seule fois** sur la miniature
- [ ] La miniature reste parfaitement lisible (titre de la vidéo visible) même pendant le scan
- [ ] Le compteur 00/10 → 10/10 est synchronisé avec la fin de l'animation
- [ ] Après succès, la card revient à l'état idle et les 10 scripts apparaissent en cascade
- [ ] Si l'API répond très vite (< 1s), l'animation dure quand même ~3.5s
- [ ] Si l'API prend longtemps (10s+), l'animation ne se termine pas avant la vraie réponse
- [ ] Si l'API échoue, un message d'erreur s'affiche et la card revient à idle
- [ ] Sur mobile, l'animation reste propre (la card ne déborde pas, scan reste contenu)
- [ ] Avec `prefers-reduced-motion`, on voit un simple spinner sans animation complexe

---

## MOCKUP DE RÉFÉRENCE (HTML validé)

Le mockup HTML ci-dessous est **la source de vérité du design et des animations**. Toutes les valeurs (couleurs, durées, easings, tailles) ont été validées par le client. Respecte-les scrupuleusement lors de l'intégration.

```html
<!-- COLLE ICI LE CONTENU DE shorzy-mockup-v2.html -->
<!-- Le fichier est joint à ce prompt -->
```

---

## CONVENTIONS

- Utilise les conventions du projet existant (nommage, structure des dossiers, TS vs JS)
- Commits séparés : (1) ajout des fonts, (2) création du composant GenerationCard, (3) intégration dans le dashboard, (4) cascade des résultats
- Ne casse aucun test existant
- Si tu as un doute sur un choix d'implémentation, liste les options et demande avant de procéder

## LIVRABLE ATTENDU

Un dashboard fonctionnel où :
1. L'UX en mode "pas de génération" est **identique** à l'existante
2. Le clic sur "Générer" déclenche l'animation décrite (morph, scan sobre, progress, compteur)
3. L'animation est synchronisée avec l'appel API réel (pas de timer fixe)
4. Les 10 scripts apparaissent en cascade après la génération
5. Toute l'app reste utilisable pendant la génération

Commence par explorer le code existant et me faire un petit récap de ce que tu as trouvé (fichier du form, fonction d'appel API, format des scripts retournés) avant de commencer l'implémentation. Je validerai ton plan avant que tu touches au code.
