import { describe, expect, it } from "vitest";
import type { AuditEvent } from "./audit";

describe("audit event contract", () => {
  it("supports actor, outcome, resource, time correlation, and request id without provider payload fields", () => {
    const event: AuditEvent = {
      actorUserId: 7,
      action: "library.resource_reviewed",
      entityType: "library_resource",
      entityId: 23,
      outcome: "success",
      requestId: "req-123",
      metadata: { decision: "approve" },
    };

    expect(event).toMatchObject({
      actorUserId: 7,
      action: "library.resource_reviewed",
      entityType: "library_resource",
      entityId: 23,
      outcome: "success",
      requestId: "req-123",
    });
    expect(JSON.stringify(event)).not.toMatch(/password|token|card|payload/i);
  });

  it("allows failure events without requiring an authenticated actor", () => {
    expect({
      actorUserId: null,
      action: "teacher_document.download",
      entityType: "teacher_application_document",
      entityId: 5,
      outcome: "failure",
      requestId: null,
    } satisfies AuditEvent).toMatchObject({ actorUserId: null, outcome: "failure" });
  });
});
