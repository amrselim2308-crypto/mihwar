import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const builtAssets = path.join(root, "dist", "public");
const publicDir = path.join(root, "public");
const runtimeDir = path.join(publicDir, "vercel-runtime");
const previewPage = path.join(builtAssets, "previews", "mihwar_command_hub.html");

if (!fs.existsSync(path.join(builtAssets, "index.html"))) {
  throw new Error("Vite output is missing dist/public/index.html");
}
if (!fs.existsSync(previewPage)) {
  throw new Error("The Mihwar homepage preview is missing from the Vite output");
}

// Vercel serves root public/ files from its CDN. Keep the SPA HTML shells in a
// separate subdirectory so "/" and client-side routes are handled by Express.
fs.rmSync(publicDir, { recursive: true, force: true });
fs.cpSync(builtAssets, publicDir, { recursive: true });
fs.mkdirSync(runtimeDir, { recursive: true });
fs.renameSync(path.join(publicDir, "index.html"), path.join(runtimeDir, "index.html"));
fs.copyFileSync(
  path.join(publicDir, "previews", "mihwar_command_hub.html"),
  path.join(runtimeDir, "home.html"),
);

// Runtime configuration is served dynamically so Vercel environment changes
// do not leave a stale build-time copy on the CDN.
fs.rmSync(path.join(publicDir, "api", "platform", "config.js"), { force: true });
console.log("Prepared Vercel static assets and Mihwar HTML shells.");
