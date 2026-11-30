import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Config mínima solo para tests: la de Vite del proyecto arranca el plugin de
// TanStack Start, que no funciona dentro de vitest.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/test/**/*.test.ts"] },
});
