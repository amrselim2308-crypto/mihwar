-- Extend private teacher application attachments to include a quarantined introduction video.
ALTER TABLE `teacher_public_application_documents`
  MODIFY COLUMN `documentType` enum('qualification','experience','supporting','intro_video') NOT NULL,
  MODIFY COLUMN `mimeType` enum('application/pdf','image/jpeg','image/png','video/mp4','video/webm') NOT NULL,
  ADD COLUMN `scanStatus` enum('pending_scan','clean','infected') NOT NULL DEFAULT 'pending_scan' AFTER `storageVerifiedAt`;
