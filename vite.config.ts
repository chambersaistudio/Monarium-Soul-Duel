import {produceTechniqueArt} from "./tools/hd-art/techniques/export.mjs";
import {produceSurveyArt} from "./tools/hd-art/survey-expansion/export.mjs";
import {applyMagiArt} from "./tools/hd-art/magi-dec01/apply.mjs";
import {installBattlePoses} from "./tools/hd-art/battle-poses/install.mjs";
import { readFileSync, cpSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

import { assertPlayerVocabulary } from "./tools/player-vocabulary.mjs";
import { distributeArt, packGroup } from "./tools/hd-art/distribute.mjs";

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

// What the title screen and the Start menu call this build, so a preview is never
// mistaken for the live game. Vercel sets these while it builds.
const release = JSON.parse(readFileSync(resolve(__dirname, "package.json"), "utf8")).version.split(".").slice(0, 2).join(".");
const commit = (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 4).toUpperCase();
const place = process.env.VERCEL_ENV === "production" ? "" : process.env.VERCEL_ENV === "preview" ? " · PREVIEW " + commit : " · LOCAL";

export default defineConfig({
  base: "/",
  define: { __RULES__: JSON.stringify(JSON.parse(readFileSync(resolve(__dirname, "package.json"), "utf8")).version), __BUILD__: JSON.stringify("VERSION " + release + place) },
  plugins: [
    {name:"monarium-official-vocabulary", async buildStart(){await assertPlayerVocabulary();}},
    localIntakeData(),
    {
      name: "monarium-field-assets",
      async buildStart(){await produceSurveyArt();await produceTechniqueArt();await applyMagiArt();await installBattlePoses();},
      async closeBundle() {
        for (const directory of ["title", "audio", "hd", "elements", "cinema", "fonts", "say"]) {
          cpSync("v2/assets/" + directory, "dist/v2/assets/" + directory, {
            recursive: true,
          });
        }
        // The painted map is the one picture of the world folder that a page asks for by name.
        cpSync("v2/assets/world/region-map.webp", "dist/v2/assets/world/region-map.webp");
        await distributeArt("dist");
        cpSync("v2/emblem.svg", "dist/v2/emblem.svg");
      },
      async configureServer(server) {
        await produceSurveyArt();await produceTechniqueArt();await applyMagiArt();await installBattlePoses();
        server.middlewares.use("/v2/art", async (request, response, next) => {
          const match = /^\/([a-z-]+)\.zip$/.exec(request.url ?? "");
          if (!match) return next();
          try {
            const archive = await packGroup(match[1]);
            if (!archive) return next();
            response.setHeader("Content-Type", "application/zip");
            response.end(Buffer.from(archive));
          } catch (error) {
            next(error);
          }
        });
        server.middlewares.use((request, _response, next) => {
          if (/^\/admin(?:\/(?:appearance|frames|moves|animator|database))?\/?(?:\?|$)/.test(request.url ?? "")) request.url="/admin.html";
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
        approvedMovesQA: resolve(__dirname,"tools/qa/approved-moves.html"),
        animationLabQA: resolve(__dirname,"tools/qa/animation-lab.html"),
        battleLayoutQA: resolve(__dirname,"tools/qa/battle-layout.html"),
        admin: resolve(__dirname,"admin.html"),
        spriteReview: resolve(__dirname, "sprite-review.html"),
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
