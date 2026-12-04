import { describe, expect, it } from "vitest";
import ts from "typescript";
import { access, readFile } from "node:fs/promises";
import path from "node:path";

describe("Vercel server module imports", () => {
  it("uses explicit JavaScript extensions for relative runtime imports", async () => {
    const pending = [path.resolve("server.ts")];
    const visited = new Set<string>();
    const missingExtensions: string[] = [];

    while (pending.length) {
      const fileName = pending.pop()!;
      if (visited.has(fileName)) continue;
      visited.add(fileName);
      const source = await readFile(fileName, "utf8");
      const parsed = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
      for (const statement of parsed.statements) {
        if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
        const specifier = statement.moduleSpecifier;
        if (!specifier || !ts.isStringLiteral(specifier)) continue;
        const importPath = specifier.text;
        if (!importPath.startsWith("./") && !importPath.startsWith("../")) continue;
        if (!importPath.endsWith(".js")) {
          missingExtensions.push(`${path.relative(process.cwd(), fileName)} -> ${importPath}`);
          continue;
        }
        const sourcePath = path.resolve(path.dirname(fileName), importPath.replace(/\.js$/, ".ts"));
        try {
          await access(sourcePath);
          pending.push(sourcePath);
        } catch {
          // Relative JavaScript imports may point to checked-in JavaScript files.
        }
      }
    }

    expect(missingExtensions).toEqual([]);
  });
});
