# Implementation Plan: Cognitive & Behavioral Coping Research Platform

## 1. Scientific & Methodological Overview
This application collects empirical behavioral data on cognitive decision-making and coping mechanisms—with a primary focus on women—across realistic, culturally nuanced Arabic life dilemmas.

- **Consent First**: Explicit informed consent explaining purpose, 100% anonymity (zero PII), and voluntary withdrawal before any stimulus is presented.
- **8 Situational Vignettes**: Spanning **emotional**, **workplace**, **family**, and **social** domains across varying psychological pressure levels (`moderate`, `high`, `acute`).
- **Silent Behavioral Telemetry**:
  - **Reaction Time (RT)**: High-precision millisecond timing (`performance.now()`) from vignette render to submission, hidden from the participant to avoid speed-induced stress.
  - **Answer Revisions**: Silent count of option switches prior to clicking "التالي" (Next) as an indicator of cognitive conflict / reappraisal.
- **Stereotype-Threat Mitigation**: Demographic variables (age bracket, marital status, education, employment status) are collected **post-task** after all vignettes are completed.
- **Session Resilience**: Client progress (session ID, current step, answered vignettes, telemetry) is persisted in `localStorage` so accidental refreshes resume without losing data.

---

## 2. Database Schema (Prisma + SQLite)

```prisma
model ResearchSession {
  id                       String              @id @default(cuid())
  anonymousCode            String              @unique
  consentedAt              DateTime            @default(now())
  completedAt              DateTime?
  status                   String              @default("IN_PROGRESS") // IN_PROGRESS | COMPLETED
  totalDurationMs          Int?
  problemFocusedScore      Float?
  emotionFocusedScore      Float?
  resilienceScore          Float?
  emotionalRegulationScore Float?
  analyticalScore          Float?
  intuitiveScore           Float?
  responses                ScenarioResponse[]
  demographic              DemographicProfile?
}

model ScenarioResponse {
  id               String          @id @default(cuid())
  sessionId        String
  session          ResearchSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  scenarioId       String
  scenarioOrder    Int
  domain           String          // emotional | workplace | family | social
  pressureLevel    String          // moderate | high | acute
  selectedOptionId String
  reactionTimeMs   Int
  revisionCount    Int             @default(0)
  answeredAt       DateTime        @default(now())

  @@unique([sessionId, scenarioId])
}

model DemographicProfile {
  id               String          @id @default(cuid())
  sessionId        String          @unique
  session          ResearchSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  ageBracket       String
  maritalStatus    String
  educationLevel   String
  employmentStatus String
  submittedAt      DateTime        @default(now())
}
```

---

## 3. Psychometric Scoring Logic (`src/lib/psychometrics.ts`)
Each option in `src/data/scenarios.ts` carries validated construct weights on a `0–3` intensity scale across six dimensions:
1. `problemFocused` (التكيف المرتكز على حل المشكلة)
2. `emotionFocused` (التكيف المرتكز على الانفعال)
3. `resilience` (المرونة النفسية)
4. `emotionalRegulation` (تنظيم الانفعالات)
5. `analytical` (اتخاذ القرار التحليلي)
6. `intuitive` (اتخاذ القرار الحدسي)

For a completed session across all 8 vignettes:
- Each dimension is summed across the 8 selected options and normalized to a `0–100` percentage score: `Math.round((sum / maxPossible) * 10000) / 100`.
- Behavioral telemetry aggregates:
  - `meanReactionTimeMs` and `totalDurationMs`
  - `totalRevisions` and `meanRevisions`
  - Cognitive conflict rate (% of vignettes with `revisionCount > 0`)

---

## 4. Folder Structure

```text
women-coping-study/
├── implementation_plan.md
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Arabic RTL, IBM Plex Sans Arabic
│   │   ├── globals.css
│   │   ├── page.tsx                # Participant study experience
│   │   ├── admin/
│   │   │   └── page.tsx            # Researcher dashboard
│   │   └── api/
│   │       ├── sessions/route.ts   # Create consent session / complete session
│   │       ├── responses/route.ts  # Record scenario response + telemetry
│   │       └── admin/
│   │           ├── stats/route.ts  # Aggregated psychometrics & telemetry
│   │           └── export/route.ts # CSV (Pandas/SPSS) & JSON export
│   ├── components/
│   │   ├── ui/                     # Shadcn/UI primitives
│   │   ├── study/                  # Consent, VignettePlayer, Demographics, ThankYou
│   │   └── admin/                  # AdminLogin, AdminDashboard
│   ├── data/
│   │   └── scenarios.ts            # 8 Arabic scenarios with psychometric weights
│   └── lib/
│       ├── prisma.ts
│       ├── psychometrics.ts
│       ├── validations.ts
│       ├── admin-auth.ts
│       └── utils.ts
```

---

## 5. UI/UX Flow
1. **Consent Screen**: Calming warm-slate / sage palette, `IBM Plex Sans Arabic`, clear ethics assurances (no PII, voluntary, confidential), explicit consent checkbox + CTA.
2. **Situational Vignettes (1–8)**: Smooth `framer-motion` slide/fade transitions, non-intrusive progress bar, domain & pressure context tags, tactile option cards, silent RT (`performance.now()`) + revision tracking, `localStorage` persistence.
3. **Post-Task Demographics**: 4 concise categorical selectors (age bracket, marital status, education level, employment status) presented only after completing all 8 scenarios.
4. **Completion Screen**: Thank-you note + gentle supportive summary of dominant coping strengths without clinical diagnosis.
5. **Researcher `/admin` Dashboard**: Password-authenticated view showing total sessions, completion rate, mean RT, revision telemetry, coping dimension distributions, and one-click CSV (UTF-8 BOM, wide-format columns for Pandas/SPSS) & JSON export.
