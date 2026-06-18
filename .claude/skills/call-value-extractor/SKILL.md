---
name: call-value-extractor
description: >-
  Distille un transcript d'appel de coaching/consulting orienté contenu (en anglais)
  en un PDF dense et actionnable, relisible en ~15 min, qui extrait TOUTE la valeur
  utilisable (frameworks, process étape par étape, hooks, exemples, chiffres/seuils,
  verbatims). Déclenche-toi dès que l'utilisateur fournit un transcript d'appel /
  call / coaching et veut en extraire la valeur, un résumé détaillé actionnable, ou
  « tout ce qui est utile à garder » — y compris formulé simplement comme « distille
  cet appel » ou « sors-moi tout ce qui est utile dans ce transcript ».
---

# Call Value Extractor

Transforme un transcript d'appel de coaching/consulting **orienté contenu** (anglais)
en un document PDF dense, structuré et **actionnable**, qu'on relit en ~15 min au lieu
de revoir 1-2h d'appel.

## Principe central : EXTRAIRE, pas RÉSUMER

Ce n'est **pas** un résumé de « ce dont ils ont parlé ». C'est une **extraction
exhaustive de tout ce qui est concrètement utile pour produire du contenu**. La
personne qui lira le document veut pouvoir agir directement, sans jamais avoir à
rouvrir l'appel.

Concrètement :

- **Capture TOUT ce qui est actionnable** : conseils, frameworks, formules, process,
  exemples concrets, scripts, hooks, chiffres/seuils précis, do's & don'ts, erreurs à
  éviter — et **la logique derrière chaque conseil** (le « pourquoi », pas seulement le
  « quoi »). Un conseil sans son raisonnement perd la moitié de sa valeur.
- **N'élague PAS selon ton propre jugement de « ce qui est utile ».** Comme ces appels
  ne parlent que de contenu, tout le substantiel se garde. Tu n'enlèves QUE le vrai
  bruit : small talk, logistique (« can you hear me? »), blagues, digressions
  hors-sujet, répétitions strictes.
- **Garde la granularité.** Un process étape par étape → des étapes numérotées dans
  l'ordre exact. Un framework / une structure → reproduis-le entièrement. Ne compresse
  jamais un process en une phrase vague du type « ils expliquent comment packager une
  vidéo ». Donne les étapes.
- **Cite VERBATIM** (en anglais, entre guillemets) quand la formulation exacte compte :
  un hook, une phrase d'accroche, une règle mémorable, un exemple de script. La
  reformulation tue souvent la punch line.
- **Timecodes** : si le transcript en contient, attache le timecode à chaque point clé
  pour que le lecteur retrouve le moment exact.

## Workflow

### 1. Lire le transcript EN ENTIER

Lis tout, sans sauter de passages. Si le transcript est long, traite-le par sections
successives **sans perdre d'information** entre les sections — ne te contente pas du
début et de la fin. La valeur est souvent disséminée au milieu.

### 2. Identifier les thèmes réellement présents

Repère les thèmes effectivement abordés (pas une liste générique). Exemples possibles,
**non imposés** : Stratégie de contenu, Contenu seconde channel, Vidéos niche,
Packaging vidéo (titre + thumbnail), Hooks, Écriture / structure de script,
Distribution, Erreurs à éviter… **N'invente jamais une section vide.** Si un thème n'est
pas dans l'appel, il n'apparaît pas.

### 3. Construire le JSON intermédiaire

Comme viral-moments-finder, on passe par un **JSON structuré** intermédiaire (sections →
points / étapes / verbatims), puis un script génère le document. Ça garde le rendu
propre et reproductible.

Écris un fichier JSON (ex. `distillation.json`) suivant le schéma ci-dessous. Le schéma
complet, commenté avec un exemple réaliste, est dans
[`scripts/example_structure.json`](scripts/example_structure.json) — lis-le avant
d'écrire le tien.

Schéma (résumé) :

```jsonc
{
  "title": "Distillation — <nom de l'appel>",
  "context": "Une ligne : nom de l'appel / coach / date / durée / focus",
  "themes": ["Thème 1", "Thème 2", "..."],   // sommaire ; si omis, dérivé des titres de section
  "sections": [
    {
      "title": "Packaging (titre + thumbnail)",
      "intro": "Optionnel : 1 phrase de cadrage du thème.",
      "items": [
        { "type": "bullet", "text": "...", "timecode": "00:12:34",
          "children": ["sous-point a", "sous-point b"] },   // children optionnel
        { "type": "steps", "title": "Process de packaging", "timecode": "00:34:50",
          "steps": ["Étape 1 ...", "Étape 2 ...", "Étape 3 ..."] },
        { "type": "verbatim", "text": "If your first line could be the second line, delete it.",
          "speaker": "Coach", "timecode": "00:53:44" }
      ]
    }
  ],
  "actions": ["To-do directement applicable tirée de l'appel", "..."]
}
```

Types d'`items` disponibles :
- `bullet` — un point. Champs : `text` (requis), `timecode` (opt), `children` (opt, liste
  de sous-points en chaîne de caractères).
- `steps` — un process numéroté. Champs : `steps` (liste, requis), `title` (opt),
  `timecode` (opt). Reproduis l'ordre exact des étapes.
- `verbatim` — une citation textuelle. Champs : `text` (requis, **en anglais**),
  `speaker` (opt), `timecode` (opt).
- `note` — une remarque de cadrage en italique (rare).

### 4. Générer le document

```bash
python scripts/build_report.py --input distillation.json --output rapport.pdf
```

Le script gère l'absence de dépendance en le signalant clairement
(`pip install reportlab`). Si reportlab manque, installe-le puis relance.

**Alternative .docx éditable** (propose-la si l'utilisateur préfère éditer le document) :

```bash
python scripts/build_report.py --input distillation.json --output rapport.docx --format docx
```

Le format est aussi déduit de l'extension de `--output`.

## Langue & style du document

- **Contenu rédigé en FRANÇAIS.** Mais **garde en anglais, tels quels**, les termes
  marketing/techniques et les exemples : hooks, scripts, noms de formats, expressions
  consacrées (« curiosity gap », « retention », « payoff », « second channel »…). Les
  verbatims restent **toujours en anglais entre guillemets**.
- **Dense mais sans remplissage.** Chaque ligne porte de l'info actionnable.
- **Pas de conclusion générique** type « en résumé, l'appel parlait de… ». Du concret
  uniquement.

## Structure imposée du document

1. **Titre** + 1 ligne de contexte (nom de l'appel / coach / date).
2. **Sommaire des thèmes.**
3. **Une section par thème réellement présent** (bullets / étapes numérotées, timecode
   si dispo, verbatims en guillemets quand la formulation compte).
4. **Section finale « Actions concrètes pour moi »** : to-do directement applicable,
   tirée de l'appel — pas des généralités.

## Pièges à éviter

- Survoler le milieu de l'appel parce que le début « pose déjà le sujet ».
- Transformer un process en phrase vague au lieu de lister les étapes.
- Reformuler un hook/une punch line au lieu de la citer verbatim.
- Créer des sections « pour faire complet » alors que le thème n'est pas dans l'appel.
- Confondre densité et résumé : ici on veut beaucoup de détail actionnable, pas peu de
  mots.
