# PLAN.md — ScriptForge

## 1. Liste des fichiers à créer

### Configuration & Racine
- `next.config.ts` — Configuration Next.js (variables d'env, domaines images)
- `.env.local` — Variables d'environnement (non commité)
- `middleware.ts` — Protection des routes authentifiées via Supabase Auth

### App Router — Pages

| Fichier | Description |
|---|---|
| `app/layout.tsx` | Layout racine avec providers (Supabase, Stripe) et métadonnées globales |
| `app/page.tsx` | Landing page publique (hero, features, pricing, CTA) |
| `app/auth/login/page.tsx` | Page de connexion (email/password + OAuth Google) |
| `app/auth/register/page.tsx` | Page d'inscription avec choix du plan initial |
| `app/auth/callback/route.ts` | Route de callback OAuth Supabase |
| `app/dashboard/layout.tsx` | Layout dashboard avec sidebar et header utilisateur |
| `app/dashboard/page.tsx` | Dashboard principal : formulaire YouTube + génération |
| `app/dashboard/history/page.tsx` | Historique des générations avec filtres et pagination |
| `app/dashboard/billing/page.tsx` | Gestion abonnement, achat crédits, portail Stripe |
| `app/dashboard/settings/page.tsx` | Paramètres compte utilisateur |
| `app/pricing/page.tsx` | Page tarifs publique détaillée |
| `app/success/page.tsx` | Page de confirmation post-paiement Stripe |
| `app/cancel/page.tsx` | Page annulation paiement Stripe |

### App Router — API Routes

| Fichier | Description |
|---|---|
| `app/api/generate/route.ts` | Route principale : transcript → génération scripts IA |
| `app/api/stripe/create-checkout/route.ts` | Crée une session Stripe Checkout (abonnement ou pack crédits) |
| `app/api/stripe/webhook/route.ts` | Webhook Stripe : synchronise paiements et abonnements en DB |
| `app/api/stripe/portal/route.ts` | Crée une session Stripe Customer Portal |
| `app/api/user/credits/route.ts` | GET : retourne le solde de crédits de l'utilisateur connecté |
| `app/api/generations/route.ts` | GET : liste les générations de l'utilisateur (historique) |
| `app/api/generations/[id]/route.ts` | GET : détail d'une génération, DELETE : suppression |

### Components

| Fichier | Description |
|---|---|
| `components/landing/Hero.tsx` | Section hero avec headline, CTA et démo animée |
| `components/landing/Features.tsx` | Grille des fonctionnalités clés |
| `components/landing/Pricing.tsx` | Cards de prix avec toggle mensuel/annuel |
| `components/landing/Testimonials.tsx` | Témoignages clients |
| `components/landing/FAQ.tsx` | Accordion FAQ |
| `components/landing/Footer.tsx` | Footer avec liens légaux et réseaux sociaux |
| `components/dashboard/YouTubeForm.tsx` | Formulaire saisie URL YouTube + options de génération |
| `components/dashboard/ScriptCard.tsx` | Affichage d'un script généré avec bouton copier |
| `components/dashboard/ScriptResults.tsx` | Container des 3 scripts générés avec onglets |
| `components/dashboard/CreditsDisplay.tsx` | Badge crédits restants dans le header |
| `components/dashboard/GenerationHistory.tsx` | Liste paginée des générations passées |
| `components/dashboard/Sidebar.tsx` | Navigation latérale du dashboard |
| `components/dashboard/Header.tsx` | Header dashboard avec crédits et menu utilisateur |
| `components/billing/PlanCard.tsx` | Card plan d'abonnement avec bouton upgrade |
| `components/billing/CreditPackCard.tsx` | Card pack crédits one-shot à acheter |
| `components/ui/Button.tsx` | Composant bouton réutilisable (variants, loading state) |
| `components/ui/Input.tsx` | Composant input réutilisable avec gestion d'erreur |
| `components/ui/Modal.tsx` | Modal générique réutilisable |
| `components/ui/Badge.tsx` | Badge statut (plan, crédits, état génération) |
| `components/ui/LoadingSpinner.tsx` | Spinner de chargement animé |
| `components/ui/CopyButton.tsx` | Bouton copier dans le presse-papier avec feedback visuel |
| `components/providers/SupabaseProvider.tsx` | Context Provider Supabase Auth côté client |

### Lib — Utilitaires

| Fichier | Description |
|---|---|
| `lib/supabase/server.ts` | Client Supabase pour Server Components et API Routes |
| `lib/supabase/client.ts` | Client Supabase pour Client Components (browser) |
| `lib/supabase/middleware.ts` | Helper Supabase pour le middleware Next.js |
| `lib/stripe.ts` | Instance Stripe et helpers (créer customer, checkout, portal) |
| `lib/anthropic.ts` | Wrapper Anthropic SDK avec prompt system ScriptForge |
| `lib/transcript.ts` | Appel TranscriptAPI REST pour récupérer les sous-titres YouTube |
| `lib/credits.ts` | Logique métier crédits : vérifier solde, décrémenter, recharger |
| `lib/plans.ts` | Constantes des plans (noms, prix, crédits, IDs Stripe Price) |
| `lib/validations.ts` | Schémas Zod pour valider les inputs (URL YouTube, etc.) |
| `lib/utils.ts` | Helpers génériques (formatDate, truncate, cn classnames) |

### Types

| Fichier | Description |
|---|---|
| `types/database.ts` | Types TypeScript générés depuis le schéma Supabase |
| `types/api.ts` | Types des requêtes/réponses API internes |
| `types/stripe.ts` | Types Stripe étendus pour le projet |

---

## 2. Flux utilisateur complet

```
┌─────────────────────────────────────────────────────────────────┐
│                        LANDING PAGE (/)                          │
│  Hero → Features → Pricing → Testimonials → FAQ → Footer        │
│  CTA "Commencer gratuitement" → /auth/register                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  INSCRIPTION (/auth/register)                     │
│  1. Email + password OU OAuth Google                             │
│  2. Supabase crée l'utilisateur                                  │
│  3. Webhook/trigger crée la ligne dans `users` (plan = free)     │
│  4. Redirection → /dashboard                                     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DASHBOARD (/dashboard)                         │
│                                                                   │
│  Header : crédits restants | menu utilisateur                    │
│  Sidebar : Dashboard | Historique | Facturation | Paramètres     │
│                                                                   │
│  Zone principale :                                                │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  YouTubeForm                                             │    │
│  │  [ https://youtube.com/watch?v=... ] [Générer →]        │    │
│  │  Options : Nombre de scripts (1-5), Langue, Ton         │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
│  Si crédits insuffisants → Modal upgrade / achat crédits         │
└────────────────────────┬────────────────────────────────────────┘
                         │ Submit
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                   GÉNÉRATION (POST /api/generate)                 │
│  1. Validation URL YouTube                                        │
│  2. Vérification crédits utilisateur (≥ 1)                       │
│  3. Récupération transcript via TranscriptAPI                    │
│  4. Génération 3 scripts via Claude Sonnet                       │
│  5. Sauvegarde en DB (table generations)                         │
│  6. Décrémentation crédit (-1)                                   │
│  7. Retour des scripts en JSON                                    │
└────────────────────────┬────────────────────────────────────────┘
                         │ Success
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  RÉSULTATS (dashboard, même page)                 │
│                                                                   │
│  ScriptResults avec 3 onglets (Script 1 | Script 2 | Script 3)  │
│  Chaque ScriptCard :                                             │
│   - Hook d'accroche                                              │
│   - Corps du script (avec timecodes)                             │
│   - Call-to-action                                               │
│   - Bouton [Copier] | [Régénérer] | [Sauvegarder]               │
│                                                                   │
│  Crédits mis à jour dans le header                               │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              HISTORIQUE (/dashboard/history)                      │
│                                                                   │
│  Tableau paginé des générations passées :                        │
│  URL YouTube | Date | Nombre scripts | Actions (voir/supprimer)  │
│                                                                   │
│  Clic sur une ligne → Modal avec les scripts sauvegardés         │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              FACTURATION (/dashboard/billing)                     │
│                                                                   │
│  Plan actuel + crédits restants                                  │
│  Cards plans : Free | Starter 19€ | Pro 49€                      │
│  Cards packs : Pack 15 crédits 9€                                │
│  Bouton "Gérer mon abonnement" → Stripe Customer Portal          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Schéma de la base de données Supabase

### Table `users`
```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           TEXT NOT NULL UNIQUE,
  full_name       TEXT,
  avatar_url      TEXT,
  plan            TEXT NOT NULL DEFAULT 'free'
                    CHECK (plan IN ('free', 'starter', 'pro')),
  credits         INTEGER NOT NULL DEFAULT 3,        -- crédits disponibles
  credits_used    INTEGER NOT NULL DEFAULT 0,        -- total historique
  stripe_customer_id TEXT UNIQUE,                    -- ID Stripe Customer
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS : l'utilisateur ne voit que ses propres données
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_data" ON users
  FOR ALL USING (auth.uid() = id);
```

### Table `subscriptions`
```sql
CREATE TABLE subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id       TEXT NOT NULL,
  plan                  TEXT NOT NULL CHECK (plan IN ('starter', 'pro')),
  status                TEXT NOT NULL
                          CHECK (status IN ('active', 'canceled', 'past_due',
                                            'trialing', 'unpaid', 'incomplete')),
  current_period_start  TIMESTAMPTZ,
  current_period_end    TIMESTAMPTZ,
  cancel_at_period_end  BOOLEAN NOT NULL DEFAULT FALSE,
  canceled_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subscriptions_own_data" ON subscriptions
  FOR ALL USING (auth.uid() = user_id);
```

### Table `generations`
```sql
CREATE TABLE generations (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  youtube_url    TEXT NOT NULL,
  youtube_title  TEXT,                               -- titre récupéré de la vidéo
  transcript     TEXT,                               -- transcript brut (optionnel, pour debug)
  scripts        JSONB NOT NULL,                     -- tableau des scripts générés
  options        JSONB,                              -- options utilisées (langue, ton, nb scripts)
  credits_used   INTEGER NOT NULL DEFAULT 1,
  status         TEXT NOT NULL DEFAULT 'completed'
                   CHECK (status IN ('pending', 'completed', 'failed')),
  error_message  TEXT,                               -- en cas d'échec
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "generations_own_data" ON generations
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_generations_user_id ON generations(user_id);
CREATE INDEX idx_generations_created_at ON generations(created_at DESC);
```

### Structure JSONB `scripts` (dans generations)
```json
[
  {
    "id": 1,
    "hook": "Tu savais que 90% des créateurs...",
    "body": "...",
    "cta": "Abonne-toi pour...",
    "duration_estimate": "45-60s",
    "hashtags": ["#shorts", "#tips"]
  }
]
```

### Table `credit_transactions` (audit trail)
```sql
CREATE TABLE credit_transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL,                      -- positif = crédit, négatif = débit
  type        TEXT NOT NULL
                CHECK (type IN ('plan_renewal', 'pack_purchase',
                                'generation_use', 'bonus', 'refund')),
  description TEXT,
  reference   TEXT,                                  -- ex: stripe_payment_intent_id
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "transactions_own_data" ON credit_transactions
  FOR ALL USING (auth.uid() = user_id);
```

### Trigger de création utilisateur
```sql
-- Déclenché à chaque inscription via auth.users
CREATE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  -- Crédits offerts à l'inscription (plan free = 3 crédits)
  INSERT INTO public.credit_transactions (user_id, amount, type, description)
  VALUES (NEW.id, 3, 'bonus', 'Crédits offerts à l''inscription');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

## 4. Flux API détaillé — `/api/generate`

```
POST /api/generate
Body: { youtube_url, options: { scripts_count, language, tone } }

┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 1 — Authentification                                       │
│  • Récupérer la session Supabase (cookies)                       │
│  • Si non authentifié → 401 Unauthorized                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 2 — Validation Input                                       │
│  • Vérifier format URL YouTube (regex ou zod)                    │
│  • Extraire video_id (param v= ou youtu.be/...)                 │
│  • Valider options (scripts_count 1-5, langue whitelist, etc.)   │
│  • Si invalide → 400 Bad Request                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 3 — Vérification Crédits                                  │
│  • SELECT credits FROM users WHERE id = auth.uid()               │
│  • Si credits < 1 → 402 Payment Required                        │
│    { error: 'insufficient_credits', credits_remaining: 0 }       │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 4 — Récupération du Transcript                            │
│  • GET https://api.transcriptapi.com/v1/transcript?url=...       │
│    Headers: { Authorization: Bearer TRANSCRIPT_API_KEY }         │
│  • Si erreur API → 503 Service Unavailable                       │
│  • Si vidéo sans sous-titres → 422 Unprocessable Entity          │
│  • Tronquer le transcript à 8000 tokens si trop long             │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 5 — Génération IA (Claude Sonnet)                         │
│  • Construire le prompt système (voir ci-dessous)                │
│  • Appel Anthropic API avec claude-sonnet-4-6                    │
│  • Parser la réponse JSON (scripts array)                        │
│  • Si erreur parsing → retry 1 fois, sinon 500                   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 6 — Sauvegarde en DB (transaction atomique)               │
│  • INSERT INTO generations (...)                                  │
│  • UPDATE users SET credits = credits - 1                        │
│  • INSERT INTO credit_transactions (amount = -1, type = 'use')   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  ÉTAPE 7 — Réponse                                               │
│  • 200 OK                                                        │
│  { scripts: [...], credits_remaining: N, generation_id: uuid }   │
└─────────────────────────────────────────────────────────────────┘
```

### Prompt système Claude
```
Tu es ScriptForge, un expert en création de contenus courts viraux pour YouTube Shorts,
TikTok et Instagram Reels. À partir du transcript fourni, génère {N} scripts distincts
et complémentaires. Chaque script doit :
- Commencer par un hook percutant dans les 3 premières secondes
- Durer entre 30 et 60 secondes (environ 80-150 mots)
- Utiliser un ton {ton} (casual/professionnel/humoristique)
- Être rédigé en {langue}
- Terminer par un call-to-action engageant
- Inclure 3-5 hashtags pertinents

Retourne UNIQUEMENT un JSON valide avec cette structure :
[{ "id": 1, "hook": "...", "body": "...", "cta": "...",
   "duration_estimate": "45s", "hashtags": ["#..."] }]
```

---

## 5. Système de crédits

### Règles métier

| Action | Crédits |
|---|---|
| Inscription (plan Free) | +3 offerts |
| Génération de scripts | -1 par génération |
| Renouvellement mensuel Starter | +30 crédits remis à zéro |
| Renouvellement mensuel Pro | +100 crédits remis à zéro |
| Achat Pack 15 crédits | +15 crédits cumulés |

### Logique de remise à zéro vs cumul
- **Abonnements** : les crédits sont **remis à zéro** puis rechargés au montant du plan à chaque renouvellement (pas de cumul entre les mois)
- **Packs one-shot** : les crédits **s'ajoutent** au solde existant
- **Crédits non utilisés** : perdus au renouvellement de l'abonnement (hors packs)

### Flux de vérification (lib/credits.ts)
```typescript
checkCredits(userId)    → boolean (assez de crédits ?)
deductCredit(userId)    → void (décrémente + log transaction)
addCredits(userId, n)   → void (incrémente + log transaction)
resetAndAddCredits(userId, n) → void (reset à n + log transaction, pour renouvellement)
getBalance(userId)      → number
```

---

## 6. Intégration Stripe

### Plans et produits

| Plan | Prix | Crédits/mois | Stripe Price ID (var) |
|---|---|---|---|
| Free | 0€ | 3 (unique) | — |
| Starter | 19€/mois | 30 | `STRIPE_PRICE_STARTER` |
| Pro | 49€/mois | 100 | `STRIPE_PRICE_PRO` |
| Pack 15 crédits | 9€ (one-time) | +15 | `STRIPE_PRICE_PACK_15` |

### Flux Checkout (abonnement)
```
1. Client clique "Passer à Starter"
2. POST /api/stripe/create-checkout
   { price_id: STRIPE_PRICE_STARTER, mode: 'subscription' }
3. Stripe Checkout Session créée avec :
   - customer (créé ou récupéré via stripe_customer_id)
   - success_url: /success?session_id={CHECKOUT_SESSION_ID}
   - cancel_url: /cancel
4. Redirect vers Stripe Checkout
5. Paiement réussi → Stripe envoie webhook checkout.session.completed
6. Webhook handler :
   - Crée/met à jour la ligne dans subscriptions
   - Met à jour users.plan
   - Appelle resetAndAddCredits(userId, planCredits)
7. Redirect vers /success → dashboard
```

### Flux Checkout (pack crédits)
```
1. Client clique "Acheter 15 crédits"
2. POST /api/stripe/create-checkout
   { price_id: STRIPE_PRICE_PACK_15, mode: 'payment' }
3. Stripe Checkout Session créée (mode: 'payment')
4. Webhook payment_intent.succeeded :
   - Appelle addCredits(userId, 15)
   - Log transaction type 'pack_purchase'
```

### Flux Customer Portal (gérer abonnement)
```
1. Client clique "Gérer mon abonnement"
2. POST /api/stripe/portal
3. Stripe Customer Portal Session créée
4. Redirect vers portail Stripe
5. Client peut : annuler, changer de plan, mettre à jour paiement
6. Webhooks reçus : customer.subscription.updated/deleted
   - Mise à jour subscriptions.status
   - Si annulation : users.plan → 'free' à la fin de période
```

### Webhooks Stripe à gérer

| Event | Action |
|---|---|
| `checkout.session.completed` | Activer abonnement ou créditer pack |
| `customer.subscription.updated` | Mettre à jour statut et plan |
| `customer.subscription.deleted` | Rétrograder vers Free |
| `invoice.paid` | Renouvellement mensuel → resetAndAddCredits |
| `invoice.payment_failed` | Marquer subscription as past_due, notifier |
| `payment_intent.succeeded` | Pack crédits confirmé |

### Sécurité Webhook
```typescript
// Vérification signature Stripe obligatoire
const sig = request.headers.get('stripe-signature')
const event = stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET)
```

---

## Récapitulatif des variables d'environnement

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=

# Anthropic
ANTHROPIC_API_KEY=

# Transcript API
TRANSCRIPT_API_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_STARTER=
STRIPE_PRICE_PRO=
STRIPE_PRICE_PACK_15=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
