-- CreateTable
CREATE TABLE "HallObject" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hallId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "label" TEXT,
    "x" REAL NOT NULL DEFAULT 0,
    "z" REAL NOT NULL DEFAULT 0,
    "rotation" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HallObject_hallId_fkey" FOREIGN KEY ("hallId") REFERENCES "Hall" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Hall" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "defaultTableQuota" INTEGER NOT NULL DEFAULT 8,
    "defaultVipQuota" INTEGER NOT NULL DEFAULT 2,
    "roomWidth" REAL NOT NULL DEFAULT 20,
    "roomDepth" REAL NOT NULL DEFAULT 14,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Hall_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "HallOwner" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Hall" ("address", "createdAt", "defaultTableQuota", "defaultVipQuota", "id", "name", "ownerId") SELECT "address", "createdAt", "defaultTableQuota", "defaultVipQuota", "id", "name", "ownerId" FROM "Hall";
DROP TABLE "Hall";
ALTER TABLE "new_Hall" RENAME TO "Hall";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
