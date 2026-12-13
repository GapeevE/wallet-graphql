-- CreateIndex
CREATE INDEX "accounts_user_id_idx" ON "accounts"("user_id", "id");

-- CreateIndex
CREATE INDEX "transactions_from_history_idx" ON "transactions"("account_from", "created_at" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "transactions_to_history_idx" ON "transactions"("account_to", "created_at" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "transactions_parent_lookup_idx" ON "transactions"("parent_id", "account_from") WHERE ("parent_id" IS NOT NULL);

-- CreateIndex
CREATE INDEX "users_name_idx" ON "users"("name");
