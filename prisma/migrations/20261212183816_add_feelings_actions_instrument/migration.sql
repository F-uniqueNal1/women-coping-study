-- CreateTable
CREATE TABLE "InstrumentScenario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "order" INTEGER NOT NULL,
    "domain" TEXT NOT NULL,
    "domainLabel" TEXT NOT NULL,
    "pressureLevel" TEXT NOT NULL,
    "pressureLabel" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "vignette" TEXT NOT NULL,
    "optionsJson" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FeelingTag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "valence" TEXT NOT NULL DEFAULT 'negative',
    "order" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ScenarioResponse" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "scenarioOrder" INTEGER NOT NULL,
    "domain" TEXT NOT NULL,
    "pressureLevel" TEXT NOT NULL,
    "selectedOptionId" TEXT NOT NULL,
    "customAction" TEXT,
    "feelingsJson" TEXT NOT NULL DEFAULT '[]',
    "feelingIntensity" INTEGER NOT NULL DEFAULT 3,
    "customFeeling" TEXT,
    "reactionTimeMs" INTEGER NOT NULL,
    "revisionCount" INTEGER NOT NULL DEFAULT 0,
    "answeredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScenarioResponse_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ResearchSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ScenarioResponse" ("answeredAt", "domain", "id", "pressureLevel", "reactionTimeMs", "revisionCount", "scenarioId", "scenarioOrder", "selectedOptionId", "sessionId") SELECT "answeredAt", "domain", "id", "pressureLevel", "reactionTimeMs", "revisionCount", "scenarioId", "scenarioOrder", "selectedOptionId", "sessionId" FROM "ScenarioResponse";
DROP TABLE "ScenarioResponse";
ALTER TABLE "new_ScenarioResponse" RENAME TO "ScenarioResponse";
CREATE UNIQUE INDEX "ScenarioResponse_sessionId_scenarioId_key" ON "ScenarioResponse"("sessionId", "scenarioId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "FeelingTag_code_key" ON "FeelingTag"("code");
