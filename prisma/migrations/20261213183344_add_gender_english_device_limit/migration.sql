-- AlterTable
ALTER TABLE "FeelingTag" ADD COLUMN "labelEn" TEXT;

-- AlterTable
ALTER TABLE "InstrumentScenario" ADD COLUMN "optionsEnJson" TEXT;
ALTER TABLE "InstrumentScenario" ADD COLUMN "optionsMaleJson" TEXT;
ALTER TABLE "InstrumentScenario" ADD COLUMN "titleEn" TEXT;
ALTER TABLE "InstrumentScenario" ADD COLUMN "vignetteEn" TEXT;
ALTER TABLE "InstrumentScenario" ADD COLUMN "vignetteMale" TEXT;

-- CreateTable
CREATE TABLE "StudyConfig" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "limitOnePerDevice" BOOLEAN NOT NULL DEFAULT true
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DemographicProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "gender" TEXT NOT NULL DEFAULT 'female',
    "ageBracket" TEXT NOT NULL,
    "maritalStatus" TEXT NOT NULL,
    "educationLevel" TEXT NOT NULL,
    "employmentStatus" TEXT NOT NULL,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DemographicProfile_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "ResearchSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_DemographicProfile" ("ageBracket", "educationLevel", "employmentStatus", "id", "maritalStatus", "sessionId", "submittedAt") SELECT "ageBracket", "educationLevel", "employmentStatus", "id", "maritalStatus", "sessionId", "submittedAt" FROM "DemographicProfile";
DROP TABLE "DemographicProfile";
ALTER TABLE "new_DemographicProfile" RENAME TO "DemographicProfile";
CREATE UNIQUE INDEX "DemographicProfile_sessionId_key" ON "DemographicProfile"("sessionId");
CREATE TABLE "new_ResearchSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "anonymousCode" TEXT NOT NULL,
    "gender" TEXT NOT NULL DEFAULT 'female',
    "language" TEXT NOT NULL DEFAULT 'ar',
    "deviceHash" TEXT,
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
INSERT INTO "new_ResearchSession" ("analyticalScore", "anonymousCode", "completedAt", "consentedAt", "emotionFocusedScore", "emotionalRegulationScore", "id", "intuitiveScore", "problemFocusedScore", "resilienceScore", "status", "totalDurationMs") SELECT "analyticalScore", "anonymousCode", "completedAt", "consentedAt", "emotionFocusedScore", "emotionalRegulationScore", "id", "intuitiveScore", "problemFocusedScore", "resilienceScore", "status", "totalDurationMs" FROM "ResearchSession";
DROP TABLE "ResearchSession";
ALTER TABLE "new_ResearchSession" RENAME TO "ResearchSession";
CREATE UNIQUE INDEX "ResearchSession_anonymousCode_key" ON "ResearchSession"("anonymousCode");
CREATE INDEX "ResearchSession_deviceHash_status_idx" ON "ResearchSession"("deviceHash", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
