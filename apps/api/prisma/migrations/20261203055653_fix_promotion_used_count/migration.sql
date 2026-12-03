/*
  Warnings:

  - Made the column `usedCount` on table `promotions` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "promotions" ALTER COLUMN "usedCount" SET NOT NULL;
