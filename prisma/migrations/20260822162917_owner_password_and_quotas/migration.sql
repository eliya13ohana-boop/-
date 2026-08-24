-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hallId" TEXT NOT NULL,
    "coupleNames" TEXT NOT NULL,
    "eventDate" DATETIME NOT NULL,
    "accessToken" TEXT NOT NULL,
    "accessPin" TEXT NOT NULL DEFAULT '',
    "tableQuota" INTEGER NOT NULL DEFAULT 8,
    "vipQuota" INTEGER NOT NULL DEFAULT 2,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Event_hallId_fkey" FOREIGN KEY ("hallId") REFERENCES "Hall" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Event" ("accessPin", "accessToken", "coupleNames", "createdAt", "eventDate", "hallId", "id") SELECT "accessPin", "accessToken", "coupleNames", "createdAt", "eventDate", "hallId", "id" FROM "Event";
DROP TABLE "Event";
ALTER TABLE "new_Event" RENAME TO "Event";
CREATE UNIQUE INDEX "Event_accessToken_key" ON "Event"("accessToken");
CREATE TABLE "new_Hall" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "defaultTableQuota" INTEGER NOT NULL DEFAULT 8,
    "defaultVipQuota" INTEGER NOT NULL DEFAULT 2,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Hall_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "HallOwner" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Hall" ("address", "createdAt", "id", "name", "ownerId") SELECT "address", "createdAt", "id", "name", "ownerId" FROM "Hall";
DROP TABLE "Hall";
ALTER TABLE "new_Hall" RENAME TO "Hall";
CREATE TABLE "new_HallOwner" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_HallOwner" ("createdAt", "email", "id", "name") SELECT "createdAt", "email", "id", "name" FROM "HallOwner";
DROP TABLE "HallOwner";
ALTER TABLE "new_HallOwner" RENAME TO "HallOwner";
CREATE UNIQUE INDEX "HallOwner_email_key" ON "HallOwner"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
