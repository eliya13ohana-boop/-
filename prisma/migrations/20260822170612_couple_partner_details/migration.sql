-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hallId" TEXT NOT NULL,
    "coupleNames" TEXT NOT NULL,
    "partner1FirstName" TEXT NOT NULL DEFAULT '',
    "partner1LastName" TEXT NOT NULL DEFAULT '',
    "partner1Phone" TEXT,
    "partner1Email" TEXT,
    "partner2FirstName" TEXT NOT NULL DEFAULT '',
    "partner2LastName" TEXT NOT NULL DEFAULT '',
    "partner2Phone" TEXT,
    "partner2Email" TEXT,
    "eventDate" DATETIME NOT NULL,
    "accessToken" TEXT NOT NULL,
    "accessPin" TEXT NOT NULL DEFAULT '',
    "tableQuota" INTEGER NOT NULL DEFAULT 8,
    "vipQuota" INTEGER NOT NULL DEFAULT 2,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Event_hallId_fkey" FOREIGN KEY ("hallId") REFERENCES "Hall" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Event" ("accessPin", "accessToken", "coupleNames", "createdAt", "eventDate", "hallId", "id", "tableQuota", "vipQuota") SELECT "accessPin", "accessToken", "coupleNames", "createdAt", "eventDate", "hallId", "id", "tableQuota", "vipQuota" FROM "Event";
DROP TABLE "Event";
ALTER TABLE "new_Event" RENAME TO "Event";
CREATE UNIQUE INDEX "Event_accessToken_key" ON "Event"("accessToken");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
