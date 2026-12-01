ALTER TABLE `users`
  ADD COLUMN `emailVerifiedAt` timestamp NULL,
  ADD COLUMN `mfaEnabled` boolean NOT NULL DEFAULT false,
  ADD COLUMN `mfaSecret` varchar(512) NULL,
  ADD COLUMN `sessionEpoch` int NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE `payment_attempts`
  ADD COLUMN `hourlyRateSnapshotMinor` int NULL,
  ADD COLUMN `durationSnapshotMinutes` int NULL;
--> statement-breakpoint
ALTER TABLE `student_profiles`
  ADD CONSTRAINT `student_profiles_guardianUserId_users_id_fk`
  FOREIGN KEY (`guardianUserId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE INDEX `student_profiles_guardian_idx` ON `student_profiles` (`guardianUserId`);
--> statement-breakpoint
ALTER TABLE `teacher_profiles`
  ADD CONSTRAINT `teacher_profiles_userId_users_id_fk`
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE INDEX `teacher_profiles_status_created_idx` ON `teacher_profiles` (`status`,`createdAt`);
--> statement-breakpoint
ALTER TABLE `booking_requests`
  ADD CONSTRAINT `booking_requests_parentUserId_users_id_fk`
  FOREIGN KEY (`parentUserId`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `booking_requests_studentProfileId_student_profiles_id_fk`
  FOREIGN KEY (`studentProfileId`) REFERENCES `student_profiles`(`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `booking_requests_teacherProfileId_teacher_profiles_id_fk`
  FOREIGN KEY (`teacherProfileId`) REFERENCES `teacher_profiles`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
CREATE INDEX `booking_requests_teacher_schedule_idx` ON `booking_requests` (`teacherProfileId`,`scheduledAt`,`status`);
--> statement-breakpoint
CREATE INDEX `booking_requests_guardian_status_idx` ON `booking_requests` (`parentUserId`,`status`,`scheduledAt`);
--> statement-breakpoint
CREATE INDEX `booking_requests_student_idx` ON `booking_requests` (`studentProfileId`,`scheduledAt`);
--> statement-breakpoint
ALTER TABLE `lesson_reports`
  ADD CONSTRAINT `lesson_reports_bookingRequestId_booking_requests_id_fk`
  FOREIGN KEY (`bookingRequestId`) REFERENCES `booking_requests`(`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `lesson_reports_studentProfileId_student_profiles_id_fk`
  FOREIGN KEY (`studentProfileId`) REFERENCES `student_profiles`(`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `lesson_reports_teacherUserId_users_id_fk`
  FOREIGN KEY (`teacherUserId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
ALTER TABLE `teacher_reviews`
  ADD CONSTRAINT `teacher_reviews_bookingRequestId_booking_requests_id_fk`
  FOREIGN KEY (`bookingRequestId`) REFERENCES `booking_requests`(`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `teacher_reviews_teacherProfileId_teacher_profiles_id_fk`
  FOREIGN KEY (`teacherProfileId`) REFERENCES `teacher_profiles`(`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `teacher_reviews_reviewerUserId_users_id_fk`
  FOREIGN KEY (`reviewerUserId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
ALTER TABLE `payment_attempts`
  ADD CONSTRAINT `payment_attempts_bookingRequestId_booking_requests_id_fk`
  FOREIGN KEY (`bookingRequestId`) REFERENCES `booking_requests`(`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `payment_attempts_parentUserId_users_id_fk`
  FOREIGN KEY (`parentUserId`) REFERENCES `users`(`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `payment_attempts_teacherUserId_users_id_fk`
  FOREIGN KEY (`teacherUserId`) REFERENCES `users`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
ALTER TABLE `teacher_public_application_documents`
  MODIFY COLUMN `fileContent` mediumblob NULL,
  ADD COLUMN `storageKey` varchar(512) NULL,
  ADD COLUMN `retentionExpiresAt` timestamp NULL,
  ADD COLUMN `deletedAt` timestamp NULL;
--> statement-breakpoint
CREATE TABLE `teacher_availability` (
  `id` int AUTO_INCREMENT NOT NULL,
  `teacherProfileId` int NOT NULL,
  `weekday` int NOT NULL,
  `startMinute` int NOT NULL,
  `endMinute` int NOT NULL,
  `timezone` varchar(64) NOT NULL DEFAULT 'UTC',
  `active` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
ALTER TABLE `teacher_availability`
  ADD CONSTRAINT `teacher_availability_teacherProfileId_teacher_profiles_id_fk`
  FOREIGN KEY (`teacherProfileId`) REFERENCES `teacher_profiles`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE INDEX `teacher_availability_teacher_idx`
  ON `teacher_availability` (`teacherProfileId`,`weekday`,`active`);
--> statement-breakpoint
CREATE TABLE `teacher_blocked_slots` (
  `id` int AUTO_INCREMENT NOT NULL,
  `teacherProfileId` int NOT NULL,
  `startsAt` timestamp NOT NULL,
  `endsAt` timestamp NOT NULL,
  `reason` varchar(255),
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
ALTER TABLE `teacher_blocked_slots`
  ADD CONSTRAINT `teacher_blocked_slots_teacherProfileId_teacher_profiles_id_fk`
  FOREIGN KEY (`teacherProfileId`) REFERENCES `teacher_profiles`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE INDEX `teacher_blocked_slots_teacher_time_idx`
  ON `teacher_blocked_slots` (`teacherProfileId`,`startsAt`,`endsAt`);
--> statement-breakpoint
CREATE TABLE `refunds` (
  `id` int AUTO_INCREMENT NOT NULL,
  `paymentAttemptId` int NOT NULL,
  `providerRefundId` varchar(120),
  `amountMinor` int NOT NULL,
  `currency` varchar(3) NOT NULL,
  `reason` text,
  `status` enum('requested','pending','captured','completed','failed','cancelled') NOT NULL DEFAULT 'requested',
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
ALTER TABLE `refunds`
  ADD CONSTRAINT `refunds_paymentAttemptId_payment_attempts_id_fk`
  FOREIGN KEY (`paymentAttemptId`) REFERENCES `payment_attempts`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
CREATE INDEX `refunds_payment_idx` ON `refunds` (`paymentAttemptId`,`status`);
--> statement-breakpoint
CREATE TABLE `disputes` (
  `id` int AUTO_INCREMENT NOT NULL,
  `paymentAttemptId` int NOT NULL,
  `providerDisputeId` varchar(120) NOT NULL,
  `amountMinor` int NOT NULL,
  `currency` varchar(3) NOT NULL,
  `status` varchar(32) NOT NULL,
  `reason` text,
  `evidenceDueAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `disputes_providerDisputeId_unique` (`providerDisputeId`)
);
--> statement-breakpoint
ALTER TABLE `disputes`
  ADD CONSTRAINT `disputes_paymentAttemptId_payment_attempts_id_fk`
  FOREIGN KEY (`paymentAttemptId`) REFERENCES `payment_attempts`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
CREATE TABLE `chargebacks` (
  `id` int AUTO_INCREMENT NOT NULL,
  `paymentAttemptId` int NOT NULL,
  `providerChargebackId` varchar(120) NOT NULL,
  `amountMinor` int NOT NULL,
  `currency` varchar(3) NOT NULL,
  `status` varchar(32) NOT NULL,
  `reason` text,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `chargebacks_providerChargebackId_unique` (`providerChargebackId`)
);
--> statement-breakpoint
ALTER TABLE `chargebacks`
  ADD CONSTRAINT `chargebacks_paymentAttemptId_payment_attempts_id_fk`
  FOREIGN KEY (`paymentAttemptId`) REFERENCES `payment_attempts`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
CREATE TABLE `teacher_beneficiaries` (
  `id` int AUTO_INCREMENT NOT NULL,
  `teacherProfileId` int NOT NULL,
  `providerBeneficiaryId` varchar(160),
  `countryCode` varchar(3) NOT NULL,
  `currency` varchar(3) NOT NULL,
  `status` enum('draft','pending_verification','verified','rejected','disabled') NOT NULL DEFAULT 'draft',
  `kycVerifiedAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
ALTER TABLE `teacher_beneficiaries`
  ADD CONSTRAINT `teacher_beneficiaries_teacherProfileId_teacher_profiles_id_fk`
  FOREIGN KEY (`teacherProfileId`) REFERENCES `teacher_profiles`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE INDEX `teacher_beneficiaries_teacher_status_idx`
  ON `teacher_beneficiaries` (`teacherProfileId`,`status`);
--> statement-breakpoint
CREATE TABLE `teacher_payouts` (
  `id` int AUTO_INCREMENT NOT NULL,
  `teacherProfileId` int NOT NULL,
  `beneficiaryId` int NOT NULL,
  `amountMinor` int NOT NULL,
  `currency` varchar(3) NOT NULL,
  `providerTransferId` varchar(120),
  `status` enum('pending','approved','processing','paid','failed','cancelled') NOT NULL DEFAULT 'pending',
  `operatorUserId` int,
  `approvedAt` timestamp NULL,
  `paidAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
ALTER TABLE `teacher_payouts`
  ADD CONSTRAINT `teacher_payouts_teacherProfileId_teacher_profiles_id_fk`
  FOREIGN KEY (`teacherProfileId`) REFERENCES `teacher_profiles`(`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `teacher_payouts_beneficiaryId_teacher_beneficiaries_id_fk`
  FOREIGN KEY (`beneficiaryId`) REFERENCES `teacher_beneficiaries`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
CREATE INDEX `teacher_payouts_status_idx` ON `teacher_payouts` (`status`,`createdAt`);
--> statement-breakpoint
CREATE TABLE `tax_withholding_entries` (
  `id` int AUTO_INCREMENT NOT NULL,
  `payoutId` int NOT NULL,
  `jurisdiction` varchar(64) NOT NULL,
  `amountMinor` int NOT NULL,
  `currency` varchar(3) NOT NULL,
  `basis` varchar(255) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
ALTER TABLE `tax_withholding_entries`
  ADD CONSTRAINT `tax_withholding_entries_payoutId_teacher_payouts_id_fk`
  FOREIGN KEY (`payoutId`) REFERENCES `teacher_payouts`(`id`) ON DELETE RESTRICT;
--> statement-breakpoint
CREATE TABLE `audit_log` (
  `id` int AUTO_INCREMENT NOT NULL,
  `actorUserId` int,
  `action` varchar(128) NOT NULL,
  `entityType` varchar(64) NOT NULL,
  `entityId` varchar(64),
  `metadataJson` text,
  `ipAddress` varchar(64),
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`)
);
--> statement-breakpoint
CREATE INDEX `audit_log_actor_idx` ON `audit_log` (`actorUserId`,`createdAt`);
--> statement-breakpoint
CREATE INDEX `audit_log_entity_idx` ON `audit_log` (`entityType`,`entityId`);
--> statement-breakpoint
CREATE TABLE `email_verification_tokens` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userId` int NOT NULL,
  `tokenHash` varchar(64) NOT NULL,
  `expiresAt` timestamp NOT NULL,
  `usedAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email_verification_tokens_tokenHash_unique` (`tokenHash`)
);
--> statement-breakpoint
ALTER TABLE `email_verification_tokens`
  ADD CONSTRAINT `email_verification_tokens_userId_users_id_fk`
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE TABLE `password_reset_tokens` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userId` int NOT NULL,
  `tokenHash` varchar(64) NOT NULL,
  `expiresAt` timestamp NOT NULL,
  `usedAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`),
  UNIQUE KEY `password_reset_tokens_tokenHash_unique` (`tokenHash`)
);
--> statement-breakpoint
ALTER TABLE `password_reset_tokens`
  ADD CONSTRAINT `password_reset_tokens_userId_users_id_fk`
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
--> statement-breakpoint
CREATE TABLE `revoked_sessions` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userId` int NOT NULL,
  `sessionId` varchar(64) NOT NULL,
  `revokedAt` timestamp NOT NULL DEFAULT (now()),
  `reason` varchar(128),
  PRIMARY KEY (`id`),
  UNIQUE KEY `revoked_sessions_sessionId_unique` (`sessionId`)
);
--> statement-breakpoint
ALTER TABLE `revoked_sessions`
  ADD CONSTRAINT `revoked_sessions_userId_users_id_fk`
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE;
