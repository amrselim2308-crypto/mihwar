ALTER TABLE `audit_log`
  ADD COLUMN `outcome` enum('success','failure') NOT NULL DEFAULT 'success',
  ADD COLUMN `requestId` varchar(64) NULL;
--> statement-breakpoint
CREATE INDEX `audit_log_request_idx` ON `audit_log` (`requestId`);
--> statement-breakpoint
ALTER TABLE `teacher_public_application_documents`
  ADD COLUMN `contentSha256` varchar(64) NULL,
  ADD COLUMN `storageVerifiedAt` timestamp NULL;
