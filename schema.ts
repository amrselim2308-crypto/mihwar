import {
  boolean,
  foreignKey,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/** Application identity for standalone Mihwar accounts. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  emailVerifiedAt: timestamp("emailVerifiedAt"),
  mfaEnabled: boolean("mfaEnabled").default(false).notNull(),
  mfaSecret: varchar("mfaSecret", { length: 512 }),
  sessionEpoch: int("sessionEpoch").default(0).notNull(),
});


/** Standalone email/password credentials; kept separate from the public user record. */
export const authCredentials = mysqlTable("auth_credentials", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const authRateLimits = mysqlTable("auth_rate_limits", {
  bucketKey: varchar("bucketKey", { length: 64 }).primaryKey(),
  hitCount: int("hitCount").notNull().default(0),
  windowStartedAt: timestamp("windowStartedAt").notNull(),
  lockedUntil: timestamp("lockedUntil"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});


/** Paymob checkout attempts; monetary values are integer minor units. */
export const paymentAttempts = mysqlTable("payment_attempts", {
  id: int("id").autoincrement().primaryKey(),
  bookingRequestId: int("bookingRequestId").notNull(),
  parentUserId: int("parentUserId").notNull(),
  teacherUserId: int("teacherUserId").notNull(),
  provider: varchar("provider", { length: 32 }).notNull().default("paymob"),
  currency: varchar("currency", { length: 3 }).notNull(),
  amountMinor: int("amountMinor").notNull(),
  platformAmountMinor: int("platformAmountMinor").notNull(),
  teacherAmountMinor: int("teacherAmountMinor").notNull(),
  commissionBps: int("commissionBps").notNull().default(3000),
  hourlyRateSnapshotMinor: int("hourlyRateSnapshotMinor"),
  durationSnapshotMinutes: int("durationSnapshotMinutes"),
  status: mysqlEnum("status", ["created", "pending_provider", "captured", "failed", "cancelled", "expired", "requires_review"]).notNull().default("created"),
  idempotencyKey: varchar("idempotencyKey", { length: 80 }).notNull().unique(),
  activeBookingId: int("activeBookingId").unique(),
  specialReference: varchar("specialReference", { length: 120 }).notNull().unique(),
  paymobIntentionId: varchar("paymobIntentionId", { length: 120 }),
  paymobOrderId: varchar("paymobOrderId", { length: 80 }).unique(),
  clientSecret: varchar("clientSecret", { length: 1024 }),
  checkoutUrl: varchar("checkoutUrl", { length: 2048 }),
  paymobTransactionId: varchar("paymobTransactionId", { length: 80 }).unique(),
  providerPayloadHash: varchar("providerPayloadHash", { length: 64 }),
  expiresAt: timestamp("expiresAt"),
  capturedAt: timestamp("capturedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  bookingIdx: index("payment_attempts_booking_idx").on(table.bookingRequestId),
  parentIdx: index("payment_attempts_parent_idx").on(table.parentUserId),
  statusIdx: index("payment_attempts_status_idx").on(table.status),
  bookingForeignKey: foreignKey({
    name: "payment_attempts_bookingRequestId_booking_requests_id_fk",
    columns: [table.bookingRequestId],
    foreignColumns: [bookingRequests.id],
  }).onDelete("restrict"),
  parentForeignKey: foreignKey({
    name: "payment_attempts_parentUserId_users_id_fk",
    columns: [table.parentUserId],
    foreignColumns: [users.id],
  }).onDelete("restrict"),
  teacherForeignKey: foreignKey({
    name: "payment_attempts_teacherUserId_users_id_fk",
    columns: [table.teacherUserId],
    foreignColumns: [users.id],
  }).onDelete("restrict"),
}));

/** Paymob transaction callbacks are recorded once; the transaction ID is the provider event key. */
export const providerWebhookEvents = mysqlTable("provider_webhook_events", {
  id: int("id").autoincrement().primaryKey(),
  provider: varchar("provider", { length: 32 }).notNull(),
  providerEventId: varchar("providerEventId", { length: 120 }).notNull(),
  paymentAttemptId: int("paymentAttemptId"),
  signatureValid: boolean("signatureValid").notNull(),
  payloadHash: varchar("payloadHash", { length: 64 }).notNull(),
  processingStatus: mysqlEnum("processingStatus", ["received", "processed", "duplicate", "rejected", "needs_review"]).notNull().default("received"),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
}, (table) => ({
  providerEventUnique: uniqueIndex("provider_webhook_event_unique").on(table.provider, table.providerEventId),
  paymentIdx: index("provider_webhook_payment_idx").on(table.paymentAttemptId),
}));

/** Append-only double-entry ledger. Each source/account pair can be posted once. */
export const financialLedgerEntries = mysqlTable("financial_ledger_entries", {
  id: int("id").autoincrement().primaryKey(),
  paymentAttemptId: int("paymentAttemptId").notNull(),
  sourceReference: varchar("sourceReference", { length: 160 }).notNull(),
  accountCode: varchar("accountCode", { length: 48 }).notNull(),
  entrySide: mysqlEnum("entrySide", ["debit", "credit"]).notNull(),
  amountMinor: int("amountMinor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  ledgerSourceAccountUnique: uniqueIndex("financial_ledger_source_account_unique").on(table.sourceReference, table.accountCode),
  paymentIdx: index("financial_ledger_payment_idx").on(table.paymentAttemptId),
}));

export const teacherAvailability = mysqlTable("teacher_availability", {
  id: int("id").autoincrement().primaryKey(),
  teacherProfileId: int("teacherProfileId").notNull(),
  weekday: int("weekday").notNull(),
  startMinute: int("startMinute").notNull(),
  endMinute: int("endMinute").notNull(),
  timezone: varchar("timezone", { length: 64 }).notNull().default("UTC"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  teacherIdx: index("teacher_availability_teacher_idx").on(table.teacherProfileId, table.weekday, table.active),
  teacherForeignKey: foreignKey({
    name: "teacher_availability_teacherProfileId_teacher_profiles_id_fk",
    columns: [table.teacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }).onDelete("cascade"),
}));

export const teacherBlockedSlots = mysqlTable("teacher_blocked_slots", {
  id: int("id").autoincrement().primaryKey(),
  teacherProfileId: int("teacherProfileId").notNull(),
  startsAt: timestamp("startsAt").notNull(),
  endsAt: timestamp("endsAt").notNull(),
  reason: varchar("reason", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  slotIdx: index("teacher_blocked_slots_teacher_time_idx").on(table.teacherProfileId, table.startsAt, table.endsAt),
  teacherForeignKey: foreignKey({
    name: "teacher_blocked_slots_teacherProfileId_teacher_profiles_id_fk",
    columns: [table.teacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }).onDelete("cascade"),
}));

export const refunds = mysqlTable("refunds", {
  id: int("id").autoincrement().primaryKey(),
  paymentAttemptId: int("paymentAttemptId").notNull(),
  providerRefundId: varchar("providerRefundId", { length: 120 }),
  amountMinor: int("amountMinor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["requested", "pending", "captured", "completed", "failed", "cancelled"]).default("requested").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  paymentIdx: index("refunds_payment_idx").on(table.paymentAttemptId, table.status),
  paymentForeignKey: foreignKey({
    name: "refunds_paymentAttemptId_payment_attempts_id_fk",
    columns: [table.paymentAttemptId],
    foreignColumns: [paymentAttempts.id],
  }).onDelete("restrict"),
}));

export const disputes = mysqlTable("disputes", {
  id: int("id").autoincrement().primaryKey(),
  paymentAttemptId: int("paymentAttemptId").notNull(),
  providerDisputeId: varchar("providerDisputeId", { length: 120 }).notNull().unique(),
  amountMinor: int("amountMinor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  reason: text("reason"),
  evidenceDueAt: timestamp("evidenceDueAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  paymentForeignKey: foreignKey({
    name: "disputes_paymentAttemptId_payment_attempts_id_fk",
    columns: [table.paymentAttemptId],
    foreignColumns: [paymentAttempts.id],
  }).onDelete("restrict"),
}));

export const chargebacks = mysqlTable("chargebacks", {
  id: int("id").autoincrement().primaryKey(),
  paymentAttemptId: int("paymentAttemptId").notNull(),
  providerChargebackId: varchar("providerChargebackId", { length: 120 }).notNull().unique(),
  amountMinor: int("amountMinor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  paymentForeignKey: foreignKey({
    name: "chargebacks_paymentAttemptId_payment_attempts_id_fk",
    columns: [table.paymentAttemptId],
    foreignColumns: [paymentAttempts.id],
  }).onDelete("restrict"),
}));

export const teacherBeneficiaries = mysqlTable("teacher_beneficiaries", {
  id: int("id").autoincrement().primaryKey(),
  teacherProfileId: int("teacherProfileId").notNull(),
  providerBeneficiaryId: varchar("providerBeneficiaryId", { length: 160 }),
  countryCode: varchar("countryCode", { length: 3 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: mysqlEnum("status", ["draft", "pending_verification", "verified", "rejected", "disabled"]).default("draft").notNull(),
  kycVerifiedAt: timestamp("kycVerifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  teacherForeignKey: foreignKey({
    name: "teacher_beneficiaries_teacherProfileId_teacher_profiles_id_fk",
    columns: [table.teacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }).onDelete("cascade"),
  teacherStatusIndex: index("teacher_beneficiaries_teacher_status_idx").on(table.teacherProfileId, table.status),
}));

export const teacherPayouts = mysqlTable("teacher_payouts", {
  id: int("id").autoincrement().primaryKey(),
  teacherProfileId: int("teacherProfileId").notNull(),
  beneficiaryId: int("beneficiaryId").notNull(),
  amountMinor: int("amountMinor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  providerTransferId: varchar("providerTransferId", { length: 120 }),
  status: mysqlEnum("status", ["pending", "approved", "processing", "paid", "failed", "cancelled"]).default("pending").notNull(),
  operatorUserId: int("operatorUserId"),
  approvedAt: timestamp("approvedAt"),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  payoutIdx: index("teacher_payouts_status_idx").on(table.status, table.createdAt),
  teacherForeignKey: foreignKey({
    name: "teacher_payouts_teacherProfileId_teacher_profiles_id_fk",
    columns: [table.teacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }).onDelete("restrict"),
  beneficiaryForeignKey: foreignKey({
    name: "teacher_payouts_beneficiaryId_teacher_beneficiaries_id_fk",
    columns: [table.beneficiaryId],
    foreignColumns: [teacherBeneficiaries.id],
  }).onDelete("restrict"),
}));

export const taxWithholdingEntries = mysqlTable("tax_withholding_entries", {
  id: int("id").autoincrement().primaryKey(),
  payoutId: int("payoutId").notNull(),
  jurisdiction: varchar("jurisdiction", { length: 64 }).notNull(),
  amountMinor: int("amountMinor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  basis: varchar("basis", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  payoutForeignKey: foreignKey({
    name: "tax_withholding_entries_payoutId_teacher_payouts_id_fk",
    columns: [table.payoutId],
    foreignColumns: [teacherPayouts.id],
  }).onDelete("restrict"),
}));

export const auditLog = mysqlTable("audit_log", {
  id: int("id").autoincrement().primaryKey(),
  actorUserId: int("actorUserId"),
  action: varchar("action", { length: 128 }).notNull(),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 64 }),
  outcome: mysqlEnum("outcome", ["success", "failure"]).default("success").notNull(),
  requestId: varchar("requestId", { length: 64 }),
  metadataJson: text("metadataJson"),
  ipAddress: varchar("ipAddress", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  actorIndex: index("audit_log_actor_idx").on(table.actorUserId, table.createdAt),
  entityIndex: index("audit_log_entity_idx").on(table.entityType, table.entityId),
}));

export const emailVerificationTokens = mysqlTable("email_verification_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  userForeignKey: foreignKey({
    name: "email_verification_tokens_userId_users_id_fk",
    columns: [table.userId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
}));

export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  userForeignKey: foreignKey({
    name: "password_reset_tokens_userId_users_id_fk",
    columns: [table.userId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
}));

export const revokedSessions = mysqlTable("revoked_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sessionId: varchar("sessionId", { length: 64 }).notNull().unique(),
  revokedAt: timestamp("revokedAt").defaultNow().notNull(),
  reason: varchar("reason", { length: 128 }),
}, table => ({
  userForeignKey: foreignKey({
    name: "revoked_sessions_userId_users_id_fk",
    columns: [table.userId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
  userIndex: index("revoked_sessions_user_idx").on(table.userId, table.revokedAt),
}));

/** Teachers never appear in the public directory until an administrator approves them. */
export const teacherProfiles = mysqlTable("teacher_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  nationality: varchar("nationality", { length: 100 }).notNull(),
  location: varchar("location", { length: 120 }).notNull(),
  qualification: varchar("qualification", { length: 255 }).notNull(),
  university: varchar("university", { length: 200 }).notNull(),
  specialization: varchar("specialization", { length: 160 }).notNull(),
  experienceYears: int("experienceYears").notNull(),
  subjects: text("subjects").notNull(),
  curricula: text("curricula").notNull(),
  grades: text("grades").notNull(),
  languages: text("languages").notNull(),
  hourlyRate: int("hourlyRate").notNull(),
  bio: text("bio").notNull(),
  teachingMethodology: text("teachingMethodology").notNull(),
  introVideoUrl: varchar("introVideoUrl", { length: 1024 }),
  weeklyAvailability: text("weeklyAvailability"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "suspended"]).default("pending").notNull(),
  credentialsVerified: boolean("credentialsVerified").default(false).notNull(),
  isElite: boolean("isElite").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  userForeignKey: foreignKey({
    name: "teacher_profiles_userId_users_id_fk",
    columns: [table.userId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
  statusCreatedIndex: index("teacher_profiles_status_created_idx").on(table.status, table.createdAt),
}));

/** Public teacher interest forms are private leads, not user accounts or approved profiles. */
export const teacherPublicApplications = mysqlTable("teacher_public_applications", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("fullName", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  phoneNormalized: varchar("phoneNormalized", { length: 15 }).notNull(),
  submissionDate: varchar("submissionDate", { length: 10 }),
  email: varchar("email", { length: 320 }),
  countryCode: mysqlEnum("countryCode", ["EG", "AE", "SA", "both", "other"]).notNull(),
  city: varchar("city", { length: 120 }).notNull(),
  subjects: text("subjects").notNull(),
  curricula: text("curricula").notNull(),
  grades: varchar("grades", { length: 300 }).notNull(),
  experienceYears: int("experienceYears").notNull(),
  languages: varchar("languages", { length: 120 }).notNull(),
  qualificationSummary: varchar("qualificationSummary", { length: 255 }),
  professionalSummary: text("professionalSummary"),
  contactConsent: boolean("contactConsent").notNull(),
  consentedAt: timestamp("consentedAt").defaultNow().notNull(),
  status: mysqlEnum("status", ["pending", "contacted", "closed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  phoneDailyUnique: uniqueIndex("teacher_public_app_phone_day_uq").on(table.phoneNormalized, table.submissionDate),
  statusCreatedIndex: index("teacher_public_app_status_created_idx").on(table.status, table.createdAt),
}));

/** Private teacher-application attachments; never exposed as public storage URLs. */
export const teacherPublicApplicationDocuments = mysqlTable("teacher_public_application_documents", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  documentType: mysqlEnum("documentType", ["qualification", "experience", "supporting", "intro_video"]).notNull(),
  originalName: varchar("originalName", { length: 180 }).notNull(),
  mimeType: mysqlEnum("mimeType", ["application/pdf", "image/jpeg", "image/png", "video/mp4", "video/webm"]).notNull(),
  fileSize: int("fileSize").notNull(),
  storageKey: varchar("storageKey", { length: 512 }),
  contentSha256: varchar("contentSha256", { length: 64 }),
  storageVerifiedAt: timestamp("storageVerifiedAt"),
  scanStatus: mysqlEnum("scanStatus", ["pending_scan", "clean", "infected"]).default("pending_scan").notNull(),
  retentionExpiresAt: timestamp("retentionExpiresAt"),
  deletedAt: timestamp("deletedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  applicationIndex: index("teacher_public_app_doc_app_idx").on(table.applicationId, table.id),
  applicationForeignKey: foreignKey({
    name: "teacher_app_documents_application_fk",
    columns: [table.applicationId],
    foreignColumns: [teacherPublicApplications.id],
  }).onDelete("cascade"),
}));

/** Children are private records owned by a parent/guardian account. */
export const studentProfiles = mysqlTable("student_profiles", {
  id: int("id").autoincrement().primaryKey(),
  guardianUserId: int("guardianUserId").notNull(),
  fullName: varchar("fullName", { length: 160 }).notNull(),
  grade: varchar("grade", { length: 40 }).notNull(),
  curriculum: varchar("curriculum", { length: 120 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  guardianForeignKey: foreignKey({
    name: "student_profiles_guardianUserId_users_id_fk",
    columns: [table.guardianUserId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
  guardianIndex: index("student_profiles_guardian_idx").on(table.guardianUserId),
}));

/** A request is not a confirmed booking until the teacher accepts it. */
export const bookingRequests = mysqlTable("booking_requests", {
  id: int("id").autoincrement().primaryKey(),
  parentUserId: int("parentUserId").notNull(),
  studentProfileId: int("studentProfileId"),
  teacherProfileId: int("teacherProfileId").notNull(),
  subject: varchar("subject", { length: 100 }).notNull(),
  curriculum: varchar("curriculum", { length: 120 }).notNull(),
  grade: varchar("grade", { length: 40 }).notNull(),
  scheduledAt: timestamp("scheduledAt").notNull(),
  durationMinutes: int("durationMinutes").notNull(),
  status: mysqlEnum("status", ["requested", "confirmed", "cancelled", "completed"]).default("requested").notNull(),
  notes: text("notes"),
  /** External live-class link (Zoom / Meet / Teams) set by the teacher on a confirmed booking. */
  meetingUrl: varchar("meetingUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  parentForeignKey: foreignKey({
    name: "booking_requests_parentUserId_users_id_fk",
    columns: [table.parentUserId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
  studentForeignKey: foreignKey({
    name: "booking_requests_studentProfileId_student_profiles_id_fk",
    columns: [table.studentProfileId],
    foreignColumns: [studentProfiles.id],
  }).onDelete("set null"),
  teacherForeignKey: foreignKey({
    name: "booking_requests_teacherProfileId_teacher_profiles_id_fk",
    columns: [table.teacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }).onDelete("restrict"),
  teacherScheduleIndex: index("booking_requests_teacher_schedule_idx").on(table.teacherProfileId, table.scheduledAt, table.status),
  guardianStatusIndex: index("booking_requests_guardian_status_idx").on(table.parentUserId, table.status, table.scheduledAt),
  studentIndex: index("booking_requests_student_idx").on(table.studentProfileId, table.scheduledAt),
}));

/** Teacher-authored progress note for one completed lesson. */
export const lessonReports = mysqlTable("lesson_reports", {
  id: int("id").autoincrement().primaryKey(),
  bookingRequestId: int("bookingRequestId").notNull().unique(),
  studentProfileId: int("studentProfileId"),
  teacherUserId: int("teacherUserId").notNull(),
  attended: boolean("attended").notNull(),
  summary: text("summary").notNull(),
  strengths: text("strengths"),
  areasToImprove: text("areasToImprove"),
  homework: text("homework"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  bookingForeignKey: foreignKey({
    name: "lesson_reports_bookingRequestId_booking_requests_id_fk",
    columns: [table.bookingRequestId],
    foreignColumns: [bookingRequests.id],
  }).onDelete("cascade"),
  studentForeignKey: foreignKey({
    name: "lesson_reports_studentProfileId_student_profiles_id_fk",
    columns: [table.studentProfileId],
    foreignColumns: [studentProfiles.id],
  }).onDelete("set null"),
  teacherUserForeignKey: foreignKey({
    name: "lesson_reports_teacherUserId_users_id_fk",
    columns: [table.teacherUserId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
}));

/** Reviews can only be added by a booking's parent after lesson completion. */
export const teacherReviews = mysqlTable("teacher_reviews", {
  id: int("id").autoincrement().primaryKey(),
  bookingRequestId: int("bookingRequestId").notNull().unique(),
  teacherProfileId: int("teacherProfileId").notNull(),
  reviewerUserId: int("reviewerUserId").notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({
  bookingForeignKey: foreignKey({
    name: "teacher_reviews_bookingRequestId_booking_requests_id_fk",
    columns: [table.bookingRequestId],
    foreignColumns: [bookingRequests.id],
  }).onDelete("cascade"),
  teacherForeignKey: foreignKey({
    name: "teacher_reviews_teacherProfileId_teacher_profiles_id_fk",
    columns: [table.teacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }).onDelete("cascade"),
  reviewerForeignKey: foreignKey({
    name: "teacher_reviews_reviewerUserId_users_id_fk",
    columns: [table.reviewerUserId],
    foreignColumns: [users.id],
  }).onDelete("cascade"),
}));

/** Curated curriculum resources; uploaded bytes stay in managed object storage. */
export const libraryResources = mysqlTable("library_resources", {
  id: int("id").autoincrement().primaryKey(),
  countryCode: mysqlEnum("countryCode", ["EG", "AE", "SA"]).notNull(),
  curriculumCode: varchar("curriculumCode", { length: 32 }).notNull(),
  stageCode: mysqlEnum("stageCode", ["primary", "preparatory", "intermediate", "secondary", "cycle_1", "cycle_2", "cycle_3"]).notNull(),
  cycleCode: mysqlEnum("cycleCode", ["cycle_1", "cycle_2", "cycle_3"]),
  gradeCode: varchar("gradeCode", { length: 16 }).notNull(),
  subjectCode: varchar("subjectCode", { length: 40 }).notNull(),
  termCode: mysqlEnum("termCode", ["term_1", "term_2", "year"]).default("year").notNull(),
  academicYear: varchar("academicYear", { length: 16 }),
  category: mysqlEnum("category", ["official_textbook", "authorized_reference", "study_notes", "past_exams", "question_bank"]).notNull(),
  format: mysqlEnum("format", ["pdf", "interactive_quiz", "video_summary", "external_link"]).notNull(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  publisherName: varchar("publisherName", { length: 180 }),
  sourceUrl: varchar("sourceUrl", { length: 1024 }),
  externalUrl: varchar("externalUrl", { length: 1024 }),
  storageKey: varchar("storageKey", { length: 512 }),
  rightsType: mysqlEnum("rightsType", ["official_portal", "teacher_original", "licensed_use", "external_authorized_link"]).notNull(),
  rightsNote: text("rightsNote").notNull(),
  alignmentAuthority: varchar("alignmentAuthority", { length: 40 }),
  alignmentReference: varchar("alignmentReference", { length: 160 }),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "archived"]).default("pending").notNull(),
  uploaderUserId: int("uploaderUserId").notNull().references(() => users.id),
  uploaderTeacherProfileId: int("uploaderTeacherProfileId"),
  reviewerUserId: int("reviewerUserId").references(() => users.id),
  reviewNote: text("reviewNote"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  filterIndex: index("library_resources_filter_idx").on(table.countryCode, table.curriculumCode, table.gradeCode, table.subjectCode, table.termCode, table.status),
  categoryIndex: index("library_resources_category_idx").on(table.category, table.format, table.status),
  stageIndex: index("library_resources_stage_idx").on(table.stageCode, table.cycleCode, table.status),
  teacherUploaderForeignKey: foreignKey({
    name: "library_resources_teacher_uploader_fk",
    columns: [table.uploaderTeacherProfileId],
    foreignColumns: [teacherProfiles.id],
  }),
}));

/** One resumable PDF page marker per signed-in user and approved resource. */
export const libraryBookmarks = mysqlTable("library_bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  resourceId: int("resourceId").notNull().references(() => libraryResources.id),
  pageNumber: int("pageNumber").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  userResourceUnique: uniqueIndex("library_bookmarks_user_resource_uq").on(table.userId, table.resourceId),
}));


/** Marketplace leads are private requests; they do not create orders or payments. */
export const marketplaceInquiries = mysqlTable("marketplace_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  inquiryType: mysqlEnum("inquiryType", ["seller", "buyer"]).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  fullName: varchar("fullName", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  country: varchar("country", { length: 80 }).notNull(),
  city: varchar("city", { length: 120 }).notNull(),
  details: text("details").notNull(),
  contactConsent: boolean("contactConsent").notNull(),
  status: mysqlEnum("status", ["new", "contacted", "closed"]).default("new").notNull(),
  adminNote: text("adminNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({
  statusCreatedIndex: index("marketplace_inquiries_status_created_idx").on(table.status, table.createdAt),
  typeIndex: index("marketplace_inquiries_type_idx").on(table.inquiryType, table.createdAt),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type TeacherProfile = typeof teacherProfiles.$inferSelect;
export type InsertTeacherProfile = typeof teacherProfiles.$inferInsert;
export type TeacherPublicApplication = typeof teacherPublicApplications.$inferSelect;
export type TeacherPublicApplicationDocument = typeof teacherPublicApplicationDocuments.$inferSelect;
export type StudentProfile = typeof studentProfiles.$inferSelect;
export type BookingRequest = typeof bookingRequests.$inferSelect;
export type LessonReport = typeof lessonReports.$inferSelect;
export type LibraryResource = typeof libraryResources.$inferSelect;
export type LibraryBookmark = typeof libraryBookmarks.$inferSelect;
