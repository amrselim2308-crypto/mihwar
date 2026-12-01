import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("MIHWAR library presentation data", () => {
  it("keeps the official email in public contact and footer surfaces", async () => {
    const root = process.cwd();
    const publicInfo = await readFile(path.join(root, "client/src/pages/PublicInfoPage.tsx"), "utf8");
    const siteShell = await readFile(path.join(root, "client/src/components/SiteShell.tsx"), "utf8");
    expect(publicInfo).toContain("info@mihwar-edu.com");
    expect(siteShell).toContain("info@mihwar-edu.com");
  });

  it("does not display generic numbered book labels in library cards", async () => {
    const root = process.cwd();
    const frontispiece = await readFile(
      path.join(root, "client/src/features/mihwar-suite/components/Frontispiece.tsx"),
      "utf8",
    );
    expect(frontispiece).not.toContain("{book.bookNumberLabel}");
  });
});
