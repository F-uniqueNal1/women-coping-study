-- CreateTable
CREATE TABLE "ResearchSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "anonymousCode" TEXT NOT NULL,
    "consentedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "totalDurationMs" INTEGER,
    "problemFocusedScore" REAL,
    "emotionFocusedScore" REAL,
    "resilienceScore" REAL,
    "emotionalRegulationScore" REAL,
    "analyticalScore" REAL,
    "intuitiveScore" REAL
);

-- CreateTable
CREATE TABLE "ScenarioResponse" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "scenarioOrder" INTEGER NOT NULL,
    "domain" TEXT NOT NULL,
    "pressureLevel" TEXT NOT NULL,
    "selectedOptionId" TEXT NOT NULL,
    "reactionTimeMs" INTEGER NOT NULL,
    "revisionCount" INTEGER NOT NULL DEFAULT 0,
    "answeredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScenarioResponse_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ResearchSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DemographicProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "ageBracket" TEXT NOT NULL,
    "maritalStatus" TEXT NOT NULL,
    "educationLevel" TEXT NOT NULL,
    "employmentStatus" TEXT NOT NULL,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DemographicProfile_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ResearchSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ResearchSession_anonymousCode_key" ON "ResearchSession"("anonymousCode");

-- CreateIndex
CREATE UNIQUE INDEX "ScenarioResponse_sessionId_scenarioId_key" ON "ScenarioResponse"("sessionId", "scenarioId");

-- CreateIndex
CREATE UNIQUE INDEX "DemographicProfile_sessionId_key" ON "DemographicProfile"("sessionId");
