import { defineConfig } from "vitest/config";

// Relative Pfade, damit die Seite auch in einem Unterordner läuft (GitHub Pages).
export default defineConfig({
  base: "./",
  build: { rolldownOptions: { input: ["index.html", "deutschland/index.html", "datenschutz/index.html", "privacy/index.html"] } },
});
