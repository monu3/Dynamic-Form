-- eSewa subscriptions
ALTER TABLE "users" ADD COLUMN "planExpiresAt" TIMESTAMP(3);

CREATE TABLE "orders" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "amountPaisa" INTEGER NOT NULL,
    "transactionUuid" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "refId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paidAt" TIMESTAMP(3),

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "orders_transactionUuid_key" ON "orders"("transactionUuid");
CREATE INDEX "orders_userId_createdAt_idx" ON "orders"("userId", "createdAt");

ALTER TABLE "orders" ADD CONSTRAINT "orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
