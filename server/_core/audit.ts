import { auditLog } from "../../drizzle/schema.js";
import { getDb } from "../db.js";

export type AuditOutcome = "success" | "failure";

export interface AuditEvent {
  actorUserId: number | null;
  action: string;
  entityType: string;
  entityId?: number | string | null;
  outcome: AuditOutcome;
  requestId?: string | null;
  ipAddress?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
}

export async function writeAuditEvent(event: AuditEvent) {
  const db = await getDb();
  if (!db) throw new Error("Audit database is unavailable");
  await db.insert(auditLog).values({
    actorUserId: event.actorUserId,
    action: event.action.slice(0, 128),
    entityType: event.entityType.slice(0, 64),
    entityId: event.entityId == null ? null : String(event.entityId).slice(0, 64),
    outcome: event.outcome,
    requestId: event.requestId?.slice(0, 64) ?? null,
    metadataJson: event.metadata ? JSON.stringify(event.metadata) : null,
    ipAddress: event.ipAddress?.slice(0, 64) ?? null,
  });
}
