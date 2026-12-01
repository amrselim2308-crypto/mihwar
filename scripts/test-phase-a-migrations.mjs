import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl = process.env.MIHWAR_TEST_DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set MIHWAR_TEST_DATABASE_URL to the isolated local Phase A test database.");
}
const parsedUrl = new URL(databaseUrl);
const databaseName = decodeURIComponent(parsedUrl.pathname.slice(1));
if (!["127.0.0.1", "localhost", "::1"].includes(parsedUrl.hostname) || databaseName !== "mihwar_phase_a_test") {
  throw new Error("Migration tests only accept the local mihwar_phase_a_test database.");
}

const journalPath = path.join(root, "drizzle", "meta", "_journal.json");
const journal = JSON.parse(await readFile(journalPath, "utf8"));
const temporaryRoot = await mkdir(path.join(os.tmpdir(), `mihwar-phase-a-${process.pid}`), { recursive: false }).then(() => path.join(os.tmpdir(), `mihwar-phase-a-${process.pid}`));
const pool = mysql.createPool(databaseUrl);
const migrationDb = drizzle(pool);

async function migrationFolder(name, entries) {
  const folder = path.join(temporaryRoot, name);
  const meta = path.join(folder, "meta");
  await mkdir(meta, { recursive: true });
  await writeFile(path.join(meta, "_journal.json"), JSON.stringify({ ...journal, entries }, null, 2));
  for (const entry of entries) {
    await cp(path.join(root, "drizzle", `${entry.tag}.sql`), path.join(folder, `${entry.tag}.sql`));
  }
  return folder;
}

async function assertEmptyDatabase() {
  const [rows] = await pool.query(
    "SELECT TABLE_NAME AS tableName FROM information_schema.tables WHERE table_schema = ?",
    [databaseName],
  );
  if (rows.length) {
    throw new Error(`Refusing to migrate a non-empty test database (${rows.length} existing tables). Recreate the disposable test container.`);
  }
}

async function assertNoOrphans() {
  const checks = [
    ["student guardian", "SELECT COUNT(*) AS count FROM student_profiles s LEFT JOIN users u ON u.id = s.guardianUserId WHERE u.id IS NULL"],
    ["teacher owner", "SELECT COUNT(*) AS count FROM teacher_profiles t LEFT JOIN users u ON u.id = t.userId WHERE u.id IS NULL"],
    ["booking parent", "SELECT COUNT(*) AS count FROM booking_requests b LEFT JOIN users u ON u.id = b.parentUserId WHERE u.id IS NULL"],
    ["booking student", "SELECT COUNT(*) AS count FROM booking_requests b LEFT JOIN student_profiles s ON s.id = b.studentProfileId WHERE b.studentProfileId IS NOT NULL AND s.id IS NULL"],
    ["booking teacher", "SELECT COUNT(*) AS count FROM booking_requests b LEFT JOIN teacher_profiles t ON t.id = b.teacherProfileId WHERE t.id IS NULL"],
    ["lesson booking", "SELECT COUNT(*) AS count FROM lesson_reports r LEFT JOIN booking_requests b ON b.id = r.bookingRequestId WHERE b.id IS NULL"],
    ["lesson student", "SELECT COUNT(*) AS count FROM lesson_reports r LEFT JOIN student_profiles s ON s.id = r.studentProfileId WHERE r.studentProfileId IS NOT NULL AND s.id IS NULL"],
    ["lesson teacher", "SELECT COUNT(*) AS count FROM lesson_reports r LEFT JOIN users u ON u.id = r.teacherUserId WHERE u.id IS NULL"],
    ["review booking", "SELECT COUNT(*) AS count FROM teacher_reviews r LEFT JOIN booking_requests b ON b.id = r.bookingRequestId WHERE b.id IS NULL"],
    ["review teacher", "SELECT COUNT(*) AS count FROM teacher_reviews r LEFT JOIN teacher_profiles t ON t.id = r.teacherProfileId WHERE t.id IS NULL"],
    ["review actor", "SELECT COUNT(*) AS count FROM teacher_reviews r LEFT JOIN users u ON u.id = r.reviewerUserId WHERE u.id IS NULL"],
    ["payment booking", "SELECT COUNT(*) AS count FROM payment_attempts p LEFT JOIN booking_requests b ON b.id = p.bookingRequestId WHERE b.id IS NULL"],
    ["payment parent", "SELECT COUNT(*) AS count FROM payment_attempts p LEFT JOIN users u ON u.id = p.parentUserId WHERE u.id IS NULL"],
    ["payment teacher", "SELECT COUNT(*) AS count FROM payment_attempts p LEFT JOIN users u ON u.id = p.teacherUserId WHERE u.id IS NULL"],
  ];
  for (const [label, query] of checks) {
    const [rows] = await pool.query(query);
    if (Number(rows[0].count) > 0) throw new Error(`Found ${rows[0].count} orphan rows in ${label}; stop before migration and reconcile the restored copy.`);
  }
}

async function seedLegacyData() {
  const [users] = await pool.execute(
    "INSERT INTO users (openId, name, email, role) VALUES (?, ?, ?, 'user'), (?, ?, ?, 'user'), (?, ?, ?, 'admin')",
    ["phase-a-guardian", "Test Guardian", "guardian@example.invalid", "phase-a-teacher", "Test Teacher", "teacher@example.invalid", "phase-a-admin", "Test Admin", "admin@example.invalid"],
  );
  const guardianId = Number(users.insertId);
  const teacherUserId = guardianId + 1;
  const [teacher] = await pool.execute(
    `INSERT INTO teacher_profiles
      (userId, displayName, nationality, location, qualification, university, specialization, experienceYears, subjects, curricula, grades, languages, hourlyRate, bio, teachingMethodology)
     VALUES (?, 'Test Teacher', 'Test', 'Test City', 'BSc', 'Test University', 'Math', 5, '["Mathematics"]', '["Egyptian Ministry"]', '["Grade 6"]', '["Arabic"]', 100, 'Migration fixture teacher bio', 'Migration fixture teaching methodology')`,
    [teacherUserId],
  );
  const teacherProfileId = Number(teacher.insertId);
  const [student] = await pool.execute(
    "INSERT INTO student_profiles (guardianUserId, fullName, grade, curriculum) VALUES (?, 'Test Student', 'Grade 6', 'Egyptian Ministry')",
    [guardianId],
  );
  const studentId = Number(student.insertId);
  const [booking] = await pool.execute(
    `INSERT INTO booking_requests
      (parentUserId, studentProfileId, teacherProfileId, subject, curriculum, grade, scheduledAt, durationMinutes, status)
     VALUES (?, ?, ?, 'Mathematics', 'Egyptian Ministry', 'Grade 6', '2030-01-01 10:00:00', 60, 'confirmed')`,
    [guardianId, studentId, teacherProfileId],
  );
  const bookingId = Number(booking.insertId);
  await pool.execute(
    `INSERT INTO lesson_reports (bookingRequestId, studentProfileId, teacherUserId, attended, summary)
     VALUES (?, ?, ?, 1, 'Migration fixture lesson report')`,
    [bookingId, studentId, teacherUserId],
  );
  await pool.execute(
    `INSERT INTO teacher_reviews (bookingRequestId, teacherProfileId, reviewerUserId, rating, comment)
     VALUES (?, ?, ?, 5, 'Migration fixture review')`,
    [bookingId, teacherProfileId, guardianId],
  );
  await pool.execute(
    `INSERT INTO payment_attempts
      (bookingRequestId, parentUserId, teacherUserId, currency, amountMinor, platformAmountMinor, teacherAmountMinor, idempotencyKey, specialReference)
     VALUES (?, ?, ?, 'EGP', 10000, 3000, 7000, 'phase-a-migration-idempotency', 'phase-a-migration-reference')`,
    [bookingId, guardianId, teacherUserId],
  );
  const [application] = await pool.execute(
    `INSERT INTO teacher_public_applications
      (fullName, phone, phoneNormalized, submissionDate, countryCode, city, subjects, curricula, grades, experienceYears, languages, contactConsent)
     VALUES ('Legacy Teacher', '01000000000', '201000000000', '2030-01-01', 'EG', 'Test City', 'Mathematics', 'Egyptian Ministry', 'Grade 6', 3, 'Arabic', 1)`,
  );
  const applicationId = Number(application.insertId);
  const legacyFile = Buffer.from("phase-a-legacy-attachment-fixture");
  await pool.execute(
    `INSERT INTO teacher_public_application_documents
      (applicationId, documentType, originalName, mimeType, fileSize, fileContent)
     VALUES (?, 'qualification', 'fixture.pdf', 'application/pdf', ?, ?)`,
    [applicationId, legacyFile.length, legacyFile],
  );
  return {
    guardianId,
    teacherUserId,
    studentId,
    bookingId,
    applicationId,
    legacyFile,
    legacyFileSha256: createHash("sha256").update(legacyFile).digest("hex"),
  };
}

async function assertUpgradeState(fixture) {
  const [fileRows] = await pool.execute(
    "SELECT fileContent, storageKey, fileSize, contentSha256, storageVerifiedAt FROM teacher_public_application_documents WHERE applicationId = ?",
    [fixture.applicationId],
  );
  const file = fileRows[0];
  const storedHash = file?.fileContent ? createHash("sha256").update(Buffer.from(file.fileContent)).digest("hex") : null;
  if (!file?.fileContent || !Buffer.from(file.fileContent).equals(fixture.legacyFile) || storedHash !== fixture.legacyFileSha256 || file.storageKey !== null || file.fileSize !== fixture.legacyFile.length || file.contentSha256 !== null || file.storageVerifiedAt !== null) {
    throw new Error("Migration modified or removed the legacy attachment fixture.");
  }
  const [paymentRows] = await pool.execute(
    "SELECT bookingRequestId, parentUserId, teacherUserId, hourlyRateSnapshotMinor, durationSnapshotMinutes FROM payment_attempts WHERE bookingRequestId = ?",
    [fixture.bookingId],
  );
  if (paymentRows.length !== 1 || paymentRows[0].hourlyRateSnapshotMinor !== null || paymentRows[0].durationSnapshotMinutes !== null) {
    throw new Error("Payment fixture data was not preserved during upgrade.");
  }

  const [foreignKeys] = await pool.execute(
    `SELECT CONSTRAINT_NAME AS constraintName, DELETE_RULE AS deleteRule FROM information_schema.REFERENTIAL_CONSTRAINTS
     WHERE CONSTRAINT_SCHEMA = ?`,
    [databaseName],
  );
  const foreignKeyRules = new Map(foreignKeys.map(row => [row.constraintName, row.deleteRule]));
  const expectedForeignKeys = new Map([
    ["student_profiles_guardianUserId_users_id_fk", "CASCADE"],
    ["booking_requests_parentUserId_users_id_fk", "CASCADE"],
    ["booking_requests_studentProfileId_student_profiles_id_fk", "SET NULL"],
    ["booking_requests_teacherProfileId_teacher_profiles_id_fk", "RESTRICT"],
    ["lesson_reports_studentProfileId_student_profiles_id_fk", "SET NULL"],
    ["payment_attempts_bookingRequestId_booking_requests_id_fk", "RESTRICT"],
    ["payment_attempts_parentUserId_users_id_fk", "RESTRICT"],
    ["payment_attempts_teacherUserId_users_id_fk", "RESTRICT"],
  ]);
  for (const [name, rule] of expectedForeignKeys) {
    if (foreignKeyRules.get(name) !== rule) throw new Error(`Foreign key ${name} has unexpected delete rule ${foreignKeyRules.get(name)}.`);
  }

  const [indexes] = await pool.execute(
    `SELECT INDEX_NAME AS indexName FROM information_schema.statistics
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'booking_requests'`,
    [databaseName],
  );
  const indexNames = new Set(indexes.map(row => row.indexName));
  for (const expected of ["booking_requests_teacher_schedule_idx", "booking_requests_guardian_status_idx", "booking_requests_student_idx"]) {
    if (!indexNames.has(expected)) throw new Error(`Missing expected booking index ${expected}.`);
  }
  const [auditColumns] = await pool.execute(
    `SELECT COLUMN_NAME AS columnName FROM information_schema.columns
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'audit_log'`,
    [databaseName],
  );
  const auditColumnNames = new Set(auditColumns.map(row => row.columnName));
  if (!auditColumnNames.has("requestId") || !auditColumnNames.has("outcome")) throw new Error("Audit migration columns are missing.");
  const [documentColumns] = await pool.execute(
    `SELECT COLUMN_NAME AS columnName FROM information_schema.columns
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'teacher_public_application_documents'`,
    [databaseName],
  );
  const documentColumnNames = new Set(documentColumns.map(row => row.columnName));
  if (!documentColumnNames.has("contentSha256") || !documentColumnNames.has("storageVerifiedAt")) throw new Error("Attachment migration metadata columns are missing.");
}

try {
  await assertEmptyDatabase();
  const previousMigrations = journal.entries.filter(entry => entry.idx <= 8);
  const phaseAMigrations = journal.entries.filter(entry => entry.idx >= 9);
  const previousFolder = await migrationFolder("previous", previousMigrations);
  const phaseAFolder = await migrationFolder("phase-a", phaseAMigrations);

  await migrate(migrationDb, { migrationsFolder: previousFolder });
  await assertNoOrphans();
  const fixture = await seedLegacyData();
  await assertNoOrphans();
  await migrate(migrationDb, { migrationsFolder: phaseAFolder });
  await assertUpgradeState(fixture);

  const [beforeRerun] = await pool.query("SELECT COUNT(*) AS count FROM `__drizzle_migrations`");
  await migrate(migrationDb, { migrationsFolder: phaseAFolder });
  const [afterRerun] = await pool.query("SELECT COUNT(*) AS count FROM `__drizzle_migrations`");
  if (Number(beforeRerun[0].count) !== Number(afterRerun[0].count)) {
    throw new Error("Re-running Phase A migrations changed the migration history.");
  }
  await assertUpgradeState(fixture);
  console.log("PASS: upgrade from 0008 through 0011 preserved representative data, constraints, indexes, legacy BLOB bytes, and re-run history.");
  console.log("Rollback: MySQL DDL is not transactionally reversible; discard this disposable database or restore a pre-migration backup.");
} finally {
  await pool.end();
  await rm(temporaryRoot, { recursive: true, force: true });
}
