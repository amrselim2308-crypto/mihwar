import { describe, expect, it } from "vitest";

// Mirrors the static-suite content gate used by the first open lesson.
function isOpenLessonIndex(index: number) {
  return index === 0;
}

describe("MIHWAR static content access", () => {
  it("opens only the first item in a course or section", () => {
    expect(isOpenLessonIndex(0)).toBe(true);
    expect(isOpenLessonIndex(1)).toBe(false);
    expect(isOpenLessonIndex(29)).toBe(false);
  });
});
