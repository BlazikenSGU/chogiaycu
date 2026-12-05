-- CreateEnum
CREATE TYPE "PaymentTransactionSource" AS ENUM ('MANUAL', 'BANK_WEBHOOK', 'BANK_STATEMENT');

-- CreateEnum
CREATE TYPE "ReconciliationStatus" AS ENUM ('UNMATCHED', 'MATCHED', 'AMOUNT_MISMATCH', 'EXPIRED', 'DUPLICATE', 'REVIEW_REQUIRED', 'RESOLVED');

-- CreateTable
CREATE TABLE "payment_transactions" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT,
    "source" "PaymentTransactionSource" NOT NULL DEFAULT 'MANUAL',
    "transactionRef" TEXT NOT NULL,
    "bankBin" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "description" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "status" "ReconciliationStatus" NOT NULL DEFAULT 'UNMATCHED',
    "recordedBy" TEXT,
    "reconciledBy" TEXT,
    "reconciledAt" TIMESTAMP(3),
    "resolutionNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "payment_transactions_paymentId_idx" ON "payment_transactions"("paymentId");

-- CreateIndex
CREATE INDEX "payment_transactions_status_receivedAt_idx" ON "payment_transactions"("status", "receivedAt");

-- CreateIndex
CREATE INDEX "payment_transactions_receivedAt_idx" ON "payment_transactions"("receivedAt");

-- CreateIndex
CREATE UNIQUE INDEX "payment_transactions_bankBin_accountNumber_transactionRef_key" ON "payment_transactions"("bankBin", "accountNumber", "transactionRef");

-- AddForeignKey
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
