import { readFile, writeFile } from "node:fs/promises";

const entry = "client/src/main.tsx";
const importLine = 'import "./styles/mihwar-theme.css";';
const source = await readFile(entry, "utf8");

if (!source.includes(importLine)) {
  const lines = source.split("\n");
  const cssIndex = lines.findIndex((line) => line.includes("./index.css"));
  if (cssIndex >= 0) lines.splice(cssIndex + 1, 0, importLine);
  else lines.unshift(importLine);
  await writeFile(entry, lines.join("\n"));
  console.log(`Applied ${importLine} to ${entry}`);
} else {
  console.log(`${importLine} already present`);
}
