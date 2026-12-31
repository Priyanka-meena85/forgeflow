-- DropIndex
DROP INDEX "User_email_idx";

-- DropIndex
DROP INDEX "Draft_status_idx";

-- DropIndex
DROP INDEX "PageReview_draftId_idx";

-- CreateIndex
CREATE INDEX "Invitation_invitedById_idx" ON "Invitation"("invitedById");

-- CreateIndex
CREATE INDEX "Draft_organizationId_status_createdAt_idx" ON "Draft"("organizationId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Draft_authorId_idx" ON "Draft"("authorId");

-- CreateIndex
CREATE INDEX "ContentRevision_changedById_idx" ON "ContentRevision"("changedById");

-- CreateIndex
CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");

-- CreateIndex
CREATE INDEX "GenerationJob_userId_idx" ON "GenerationJob"("userId");

