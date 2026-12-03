import { describe, expect, it } from "vitest";
import { curricula } from "../client/src/lib/curricula";
import { publicTeacherApplicationSchema } from "./routers";

describe("Saudi curriculum teacher discovery", () => {
  it("offers Saudi Ministry in the shared teacher curriculum choices", () => {
    expect(curricula.some(item => item.value === "Saudi Ministry" && item.ar.includes("السعودية"))).toBe(true);
  });

  it("accepts a Saudi public teacher application with the Saudi Ministry curriculum", () => {
    const result = publicTeacherApplicationSchema.safeParse({
      fullName: "Saudi Teacher",
      phone: "+966 50 123 4567",
      countryCode: "SA",
      city: "Riyadh",
      subjects: ["Arabic"],
      curricula: ["Saudi Ministry"],
      grades: "Primary 1–6",
      experienceYears: 5,
      languages: "Arabic",
      contactConsent: true,
    });
    expect(result.success).toBe(true);
  });

  it("accepts private qualification and introduction-video upload metadata", () => {
    const result = publicTeacherApplicationSchema.safeParse({
      fullName: "Saudi Teacher",
      phone: "+966 50 123 4567",
      countryCode: "SA",
      city: "Riyadh",
      subjects: ["Arabic"],
      curricula: ["Saudi Ministry"],
      grades: "Primary 1–6",
      experienceYears: 5,
      languages: "Arabic",
      contactConsent: true,
      uploads: [
        { documentType: "qualification", originalName: "degree.pdf", mimeType: "application/pdf", fileSize: 120_000 },
        { documentType: "intro_video", originalName: "sample.mp4", mimeType: "video/mp4", fileSize: 2_000_000 },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects unsupported attachment MIME types and too many upload entries", () => {
    const base = {
      fullName: "Saudi Teacher",
      phone: "+966 50 123 4567",
      countryCode: "SA",
      city: "Riyadh",
      subjects: ["Arabic"],
      curricula: ["Saudi Ministry"],
      grades: "Primary 1–6",
      experienceYears: 5,
      languages: "Arabic",
      contactConsent: true,
    };
    expect(publicTeacherApplicationSchema.safeParse({
      ...base,
      uploads: [{ documentType: "qualification", originalName: "bad.exe", mimeType: "application/x-msdownload", fileSize: 500 }],
    }).success).toBe(false);
    const sixDocs = Array.from({ length: 7 }, (_, index) => ({
      documentType: "qualification",
      originalName: `degree-${index}.pdf`,
      mimeType: "application/pdf",
      fileSize: 500,
    }));
    expect(publicTeacherApplicationSchema.safeParse({ ...base, uploads: sixDocs }).success).toBe(false);
  });
});
