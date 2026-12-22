# Rifq Access Casa

RIFQ Access Casa is a mobile-first accessibility PWA for Casablanca. Accessibility preferences and offline demo data remain in `localStorage` under the `rifq_v1_` prefix. Shared app records can optionally sync between authenticated devices through Supabase Realtime.

========================================================
APP: RIFQ — Inclusive Accessibility & Mobility Super-App
========================================================
Location: Casablanca, Morocco (pilot: Maârif, Gautier & Centre-ville / Sidi Belyout).
Slogan: "Ensemble vers une ville inclusive".
Code/comments: English.
UI Languages (instant runtime switch across ALL screens):
- Default: French (`fr`, LTR)
- Modern Standard Arabic (`ar`, RTL)
- Moroccan Darija in Arabic script (`ary`, RTL)
- English (`en`, LTR)
- Spanish (`es`, LTR)
Update `<html lang dir>` automatically and use logical CSS (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) everywhere so RTL mirrors cleanly.

Stack & Dependencies (keep minimal):
React + TypeScript + Vite + Tailwind CSS + `lucide-react` + `framer-motion` + `leaflet` (`@types/leaflet`, OpenStreetMap tiles) + `qrcode.react` + `recharts`.
Desktop demo wrapper: `<768px` = pure edge-to-edge mobile (zero horizontal scroll down to `320px`). `>=768px` = subtle top toggle `Aperçu iPhone` (~412px centered phone frame) vs `Plein écran` (auto-disabled when text size >150%).

BRAND IDENTITY (strict contrast rule)
- `<RifqLogo />` component:
  1) Icon: deep navy `#23395B` rounded squircle with supportive human + wheelchair silhouette, `#C7A76C` gold heart arc, and pin.
  2) Wordmark: crisp serif "RIFQ" with a `#C7A76C` gold map pin inside the "Q" + slogan "Ensemble vers une ville inclusive".
- Brand palette (`#23395B`, `#426A8C`, `#A7B8C8`, `#F4F5F6`, `#C7A76C`, `#292F38`) is reserved for the logo, non-text accents, and the center `+ Signaler` button (`#17251F` dark ink on `#C7A76C` — NEVER white text on gold). Strip all brand gradients and gold fills when High Contrast is ON.

MANDATORY WCAG 2.2 ACCESSIBILITY SYSTEM (EVERY SCREEN)
Target: WCAG 2.2 AA everywhere; AAA (7:1+) text contrast in High Contrast mode. Persist in `localStorage`, instant live CSS custom properties, no reload:
1. "Paramètres d'accessibilité" screen: reachable from Onboarding Step 1 (first launch), Right Drawer, and Profile. Include a "Réinitialiser" button.
2. Text size: `100%`, `115%`, `130%`, `150%`, `200%` via root `html { font-size }` in `rem` (base `1rem` = 16px, secondary `0.875rem` = 14px min, H1 `1.75rem` / 28px, H2 `1.375rem` / 22px, H3 `1.125rem` / 18px). Never block pinch-zoom (`user-scalable=yes`, no `maximum-scale=1`). Default `line-height: 1.5`; layouts must withstand WCAG 1.4.12 spacing (`2em` paragraph, `0.12em` letter, `0.16em` word — add optional "Espacement confort" toggle). Zero clipped text, overlap, or horizontal scroll at `200%` + `320px` width (except map pan).
3. Themes (`Clair` / `Sombre` / `Système` default):
   - Light: `--bg:#FFFDF7; --surface:#FFFFFF; --text:#17251F; --text-secondary:#4A5A53; --primary:#14533C; --on-primary:#FFFFFF; --alert:#8A5A00; --error:#B3261E; --border:#6B7A73; --glass-bg:rgba(255,253,247,0.80);`
   - Dark: `--bg:#101814; --surface:#17221C; --text:#F2F5F3; --text-secondary:#C3CFC9; --primary:#7FD1AE; --on-primary:#101814; --alert:#F2C14E; --error:#FFB4AB; --border:#8A9A92; --glass-bg:rgba(16,24,20,0.80);`
4. High Contrast toggle (`Contraste élevé`, follows `prefers-contrast: more`):
   - HC Light: `--bg:#FFFFFF; --surface:#FFFFFF; --text:#000000; --text-secondary:#000000; --primary:#00391F; --on-primary:#FFFFFF; --alert:#000000; --error:#8C0000; --border:#000000; --glass-bg:#FFFFFF;`
   - HC Dark: `--bg:#000000; --surface:#000000; --text:#FFFFFF; --text-secondary:#FFFFFF; --primary:#FFE45C; --on-primary:#000000; --alert:#FFE45C; --error:#FFB4AB; --border:#FFFFFF; --glass-bg:#000000;`
   - Enforce `2px solid var(--border)` on cards/inputs/buttons/bars; zero gradients, shadows, blur, or text over images. Minimums across ALL themes: text 4.5:1, large text 3:1, icons/borders/focus 3:1.
5. Transparency (Apple Liquid Glass):
   - `backdrop-filter: blur(16px)` + 80% opaque `--glass-bg` ONLY on top header and bottom floating pill bar. Body cards stay crisp solid elevated iOS surfaces.
   - "Réduire la transparence" toggle (follows `prefers-reduced-transparency: reduce`) forces 100% opaque `--bg` and `backdrop-filter: none`.
6. Motion (Apple-smooth):
   - Durations `150–250ms` (max `300ms`), easing `[0.22, 1, 0.36, 1]`, 60fps animating ONLY `transform` and `opacity`.
   - "Réduire les animations" toggle (follows `prefers-reduced-motion: reduce`): wraps app in `<MotionConfig reducedMotion="always">`, disables zoom/slide/parallax/map flyTo. Max 3 flashes/sec; zero autoplay; any motion >5s has a Pause button.
7. Touch & Keyboard: `48×48px` min hit targets, `8px` (`gap-2`) spacing; visible `3px solid var(--primary)` focus outline never masked (`scroll-padding-top/bottom`); full Tab/Enter/Space/Escape support with focus trap & restoration; visible button alternative for every gesture.
8. Screen Readers & Semantics: semantic HTML, ARIA only when needed (TalkBack/VoiceOver), `aria-label` on icon buttons/inputs, `alt` on images, `aria-live="polite"` announcer, accessible List view equivalent to the map, NEVER color alone (always icon + text).
9. Forms: inline error text next to invalid fields (`aria-describedby`), preserve entered values on error, no memory tests/CAPTCHAs, allow paste.

SHELL, ONBOARDING & NAVIGATION
1. Express 3-Step Skippable Onboarding (first launch + re-openable from Drawer):
   - Step 1: `<RifqLogo />` + slogan + immediate prominent `Paramètres d'accessibilité` button + `Commencer` / `Passer`.
   - Step 2: Mobility profile (4 options max, optional): `Fauteuil roulant`, `Difficultés de marche`, `Parent avec poussette`, `Autre besoin spécifique`.
   - Step 3: Granular Law 09-08 / CNDP consent toggles (`Géolocalisation`, `Statistiques anonymisées`, `Notifications contextuelles`) + `Accepter la sélection` / `Tout refuser`. Pledge: `0 DH` free forever for beneficiaries; no sensitive data sold.
2. Bottom Floating Full-Width Capsule Pill (`bottom: max(0.5rem, env(safe-area-inset-bottom))`, `inset-inline: 0.75rem`, `~3.75rem` height, `rounded-full`, Liquid Glass, `pb-28` on `<main>`):
   - 5 `48×48px` items: `Accueil`, `Carte`, `+ Signaler` (center gold `#C7A76C` / dark `#17251F`, switches to `--primary`/`--on-primary` in High Contrast), `Favoris`, `Profil`.
3. Right-Edge Swipeable Drawer (Apple iOS Settings inset-grouped style):
   - Opens by swiping LEFT near the right edge AND via a mandatory `48×48px` top-end Menu button (`transform` slide, closes on swipe right/scrim/X/`Escape`).
   - Contains: Profile header + `0 DH` badge, quick Light/Dark + 5-lang switchers, `Mon profil & mobilité`, `Favoris`, `Mes signalements`, `Mes réservations Phase 2`, `Paramètres d'accessibilité`, `File de modération`, `Espace Pro B2B & QR Code`, `Tableau de bord KPIs & Jury`, `Confidentialité & Loi 09-08`, `Assistant IA RIFQ`, `Tester notification contextuelle`, `Aide, FAQ & WhatsApp`, `À propos & partenaires`, `Réinitialiser la démo`.

HOME — APPLE iOS BENTO GRID (6 HARMONIZED SERVICES)
Sticky Liquid Glass header (`<RifqLogo />`, `Casablanca · Maârif / Gautier` chip, Bell, Menu) + `0 DH · Accès gratuit` pill + quick `Assistant IA RIFQ` button:
- Hero Full-Width Card: **`RIFQ Place`** (`Phase 1 · MVP Actif`) — verified map of Maârif, Gautier & Centre-ville + stats + `Explorer la carte`.
- 2-Column Grid (wraps to 1 column at 320px / 200%): **`RIFQ Sign`**, **`RIFQ Family`**, **`RIFQ Care`**, **`RIFQ Health`**, **`RIFQ Transport`** — each tagged `Aperçu Phase 2` with crisp icon & 1-line summary.
- Subtle footer note: only `RIFQ Place` is Phase 1 MVP; the 5 others are Phase 2 interactive demos pending field/legal validation.

1) `RIFQ PLACE` (PHASE 1 MVP — 100% INTERACTIVE)
- **Dataset** (`rifq_v1_places`): 18 clearly labeled demo venues (`Données de démonstration — à vérifier sur le terrain`) across Maârif, Gautier & Sidi Belyout/Centre-ville (`33.5883, -7.6240`), covering `Restaurants & Cafés` (4), `Commerces` (3), `Santé` (3), `Administration` (3), `Culture & Loisirs` (3), `Transport` (2). Mix of `verified` (9), `declared` (5), `to_confirm` (4) with 2026 verification dates, optional `doorWidthCm`, and 7 structured criteria (`Entrée sans marches`, `Rampe`, `Ascenseur`, `Toilettes adaptées`, `Stationnement réservé`, `Circulation intérieure`, `Accueil & assistance`) + short notes + clean vector thumbnails (no text over images).
- **Map + Equivalent List View**: segmented `Carte | Liste` toggle (`aria-pressed`), search, filter chips (category, reliability, criteria, `Selon mon profil` matching onboarding choice), Leaflet map with custom non-color-only SVG markers (circle+shield `Vérifiée`, square+info `Déclarée`, triangle+alert `À confirmer`) and explicit `48×48px` `Zoom +`, `Zoom -`, `Recentrer Maârif`, `Filtrer` buttons (`animate: !reduceMotion`). Banner: pilot zone demo data, never "100% guaranteed accessible".
- **Place Detail Sheet**: reliability banner (icon+text+date), 7-criteria cards + door width, actions (`Favoris`, `Signaler un obstacle`, `QR Code RIFQ`, `Itinéraire` external link), active obstacle alerts, accessible 1–5 star reviews saved in `localStorage`.
- **`+ Signaler` Form**: venue picker (or street obstacle), 6 obstacle radio cards (`Rampe endommagée`, `Ascenseur hors service`, `Trottoir obstrué`, `Travaux`, `Entrée inaccessible`, `Équipement indisponible`), description (min 10 chars), optional photo input (requires `alt` text if attached; safe fallback size handling). Submitting stores report as `pending`, flips venue status to `to_confirm`, announces via `aria-live`, and offers optional CSAT/NPS survey.
- **Moderation Queue** (seeded with 3 pending demo reports): tabs `En attente / Approuvés / Rejetés`, buttons `Approuver & Vérifiée`, `Valider Déclarée`, `Rejeter` — updates map/sheet live.
- **Favoris**: saved places + opt-in local change-alert toggle + empty state link.

2) 5 PHASE 2 SERVICE DEMOS + PAYMENTS + BOOKINGS
Every Phase 2 screen displays an accessible disclaimer banner (icon+text): "Aperçu Phase 2 — sous réserve de validation terrain, partenariats signés et avis juridique. RIFQ est intermédiaire : 0 DH de frais d'accès bénéficiaire." Show rollout order: `RIFQ Sign → RIFQ Care & Family → RIFQ Transport & Health`. All bookings persist in `rifq_v1_bookings`.
- **`RIFQ Sign`**: tabs `Présentiel / Vidéo / B2B`, 4 association-validated interpreters, booking flow + **simulated video call UI** (NO autoplay; explicit Pause/Play, mic mute, captions toggle, accessible text-chat fallback).
- **`RIFQ Family`**: `Répit familial` (3 certified partners, booking -> payment sheet) + `Groupes de soutien (Gratuit · 0 DH)` (seeded moderated feed, post/reply/flag message, 3 concise guides).
- **`RIFQ Care`**: 3 certified agencies with 5-point compliance badge (identity, skills, insurance, contract, emergency procedure), filter by need, booking -> payment sheet + `Urgence / Réclamation` drawer.
- **`RIFQ Health`**: mandatory prominent legal safeguard citing **Décret n° 2-21-225 (art. 31–32)**: "0 % commission sur les actes médicaux. Piste à valider juridiquement : abonnement fixe des structures indépendant du nombre de patients." 4 licensed demo pros (`Autorisation vérifiée — démo`), appointment **request only** (zero medical fee checkout/commission).
- **`RIFQ Transport`**: "Aucune flotte propre — transporteurs certifiés et assurés", pickup/dropoff from the 18 Casablanca places, adaptation checkboxes, 3 operator offers -> payment sheet -> static accessible stepper (`Confirmée → En route → Arrivée → Terminée`) with manual "Avancer l'étape (démo)" button (zero flashing/autoplay).
- **Simulated Mobile Payment Sheet** (non-medical & B2B only): CMI Pay / Card / Wallet demo, explicit `0 DH` RIFQ beneficiary fee, "Simulation pédagogique — aucune transaction réelle".
- **`Mes réservations`**: all bookings across services, cancel w/ inline confirm dialog, optional CSAT/NPS trigger.

3) COURSE INNOVATIONS, PRIVACY (LAW 09-08) & JURY KPI DASHBOARD
- **`Assistant IA RIFQ`**: 100% local rule-based chatbot (`role="log"`, `aria-live="polite"`) clearly marked local/no external server. Reads live `localStorage` places & returns clickable deep-link cards (matches districts, ramp/elevator/restrooms/café/clinique/services) + quick chips + simulated voice button notice. Adapts to active language.
- **Phygital QR Code (`qrcode.react`)**: accessible SVG QR on pure white quiet zone (`#000000` on `#FFFFFF` even in Dark mode) framed as a printable "Lieu vérifié/référencé RIFQ" card + `Simuler un scan QR` (jumps to venue sheet & increments scan count in `localStorage`) + `Imprimer`.
- **Dynamic Island Contextual Notification**: manual trigger ONLY from Drawer (`Tester notification contextuelle`) — never spams on load. Top glass capsule (`role="status"`, manual dismiss + Pause if timed >5s) linking to Maârif filtered results.
- **CSAT / NPS Micro-Survey**: CSAT 1–5 (clarity/utility) + NPS 0–10, saves to `localStorage`, updates KPIs live.
- **`Espace Pro B2B`**: Phase 1 audit tiers (`800 / 1 500 / 2 500 DH` editable range note -> simulated payment sheet), QR kit picker, Phase 2 SaaS preview (`150–400 DH/mois`, triggered only after local MAU critical mass), live venue stats.
- **`Confidentialité & Loi 09-08 / CNDP`**: granular consent switches, Privacy by Design pledge (no sensitive personal disability data sold/shared), working `Exporter mes données (JSON)` download, and `Supprimer mes données locales` custom confirmation dialog (no `alert()`/`confirm()`).
- **`Tableau de bord KPIs & Jury`**:
  - Morocco context (RGPH 2024 / HCP March 2026): `1 734 766` (4.8%), `56.1%` urban / `43.9%` rural, `8.9%` employed (`actives occupées` — justifying `0 DH` B2C).
  - Live demo metrics from `localStorage`: venues, verified %, reports, contribution %, favorites, QR scans, Phase 2 bookings, live CSAT avg, live NPS.
  - 4 **GO / NO-GO** thresholds (bars + icon + text): `>=30` weekly active users (simulated), `>=8%` contribution rate, `>=3.5/5` CSAT, `>=5` verified/audited venues.
  - Simulated course KPIs (labeled simulated): `DAU/MAU`, `Retention J+7/J+30`, `Churn`, `CAC / CLV / LTV:CAC`, `ARPU B2B`.
  - **B2G Anonymized Diagnostic** (Recharts bar chart of missing ramps/elevators/restrooms per district) + mandatory accessible **table companion**.
  - Compact competitor table: Woussoul (2013 historical initiative, unconfirmed active in 2026), Wheelmap, AccessNow, Google Maps vs RIFQ hybrid audit + moderation.
- **`Aide, FAQ, WhatsApp & À propos`**: accessible FAQ accordion, WhatsApp Business demo card (copy button + external warning), EST-Casablanca Groupe 8 context, partner categories, `Réinitialiser la démo`.

FINAL CHECK BEFORE DELIVERING: zero TypeScript errors, zero broken links, all 5 languages (`fr`, `ar`, `ary`, `en`, `es`) populated with clean RTL, WCAG 2.2 AA/AAA verified across all 4 theme states (no white on `#C7A76C`, 2px HC borders, zero blur/motion when toggles enabled), responsive from 320px/200% to desktop.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://rifq-access-casa.lovable.app

## Supabase live sync

1. Copy your Supabase **Project URL** and **publishable key** into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never use a secret or service-role key in the browser app.
2. In your Supabase project, open **SQL Editor**, paste the entire contents of `supabase_setup.sql`, and run it. This creates the tables, Casablanca demo records, Realtime publication entries, and Row Level Security policies.
3. In Netlify, add the same two environment variable names for the site, then redeploy.
4. Open RIFQ on each phone and create/sign in to the same account from **Profil**. Places, reports, reviews, and forum posts are shared between signed-in users; bookings, support tickets, and their messages are private to the signed-in account.

The moderation screen is restricted to users whose trusted Supabase `app_metadata.role` is `admin`. Assign that role only through a trusted Supabase administrator workflow; never accept an admin role from client-editable user metadata. If Supabase is not configured, RIFQ continues in local demo mode.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b4dd10b2-0678-4482-af8b-f9ccaa4a5419).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
