-- Align the deployed attachment table with the private object-storage schema.
-- Keep legacy BLOB data nullable so new rows can be stored by storage key without
-- deleting existing attachment bytes.
ALTER TABLE `teacher_public_application_documents`
  MODIFY COLUMN `fileContent` mediumblob NULL,
  ADD COLUMN `storageKey` varchar(512) NULL AFTER `fileSize`,
  ADD COLUMN `contentSha256` varchar(64) NULL AFTER `storageKey`,
  ADD COLUMN `storageVerifiedAt` timestamp NULL AFTER `contentSha256`,
  ADD COLUMN `retentionExpiresAt` timestamp NULL AFTER `storageVerifiedAt`,
  ADD COLUMN `deletedAt` timestamp NULL AFTER `retentionExpiresAt`;
