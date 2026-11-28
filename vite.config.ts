import { readFileSync, cpSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

const intakeBatchPath = resolve(
  __dirname,
  "data/monari-intake/batches/batch_001.json",
);
const intakePublicPath = "/data/monari-intake/batches/batch_001.json";

function localIntakeData(): Plugin {
  return {
    name: "monarium-local-intake-data",
    configureServer(server) {
      server.middlewares.use(intakePublicPath, (_request, response) => {
        response.setHeader("Content-Type", "application/json");
        response.end(readFileSync(intakeBatchPath, "utf8"));
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "data/monari-intake/batches/batch_001.json",
        source: readFileSync(intakeBatchPath, "utf8"),
      });
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [
    localIntakeData(),
    {
      name: "monarium-field-assets",
      closeBundle() {
        cpSync("v2/assets", "dist/v2/assets", { recursive: true });
        cpSync("v2/emblem.svg", "dist/v2/emblem.svg");
      },
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          if (/^\/admin\/monari-intake\/?(?:\?|$)/.test(request.url ?? ""))
            request.url = "/classic.html";
          next();
        });
      },
    },
  ],
  build: {
    outDir: "dist",
    assetsDir: "assets",
    rollupOptions: {
      input: {
        game: resolve(__dirname, "index.html"),
        classic: resolve(__dirname, "classic.html"),
      },
      output: {
        manualChunks: {
          phaser: ["phaser"],
        },
      },
    },
  },
  server: {
    port: 3000,
  },
});
