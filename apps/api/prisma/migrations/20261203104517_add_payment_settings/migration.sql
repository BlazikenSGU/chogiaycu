-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "accountName" TEXT,
ADD COLUMN     "accountNumber" TEXT,
ADD COLUMN     "bankBin" TEXT,
ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "qrTemplate" TEXT;

-- CreateTable
CREATE TABLE "payment_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "bankTransferEnabled" BOOLEAN NOT NULL DEFAULT false,
    "bankBin" TEXT,
    "bankName" TEXT,
    "accountNumber" TEXT,
    "accountName" TEXT,
    "qrTemplate" TEXT NOT NULL DEFAULT 'compact2',
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_settings_pkey" PRIMARY KEY ("id")
);
