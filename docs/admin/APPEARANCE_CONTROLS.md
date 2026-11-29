# First Rift appearance admin

Open `/admin` or `/admin/appearance` on the test deployment. The new Monarium Studio page links to the existing intake review queue/Live Codex and to the playable test game. It is built only when admin tools are enabled, matching the existing project configuration. Viewing released artwork and making a local preview does not authorize shared changes; publishing requires the existing Monarium admin key.

## Creator controls

Choose a released Monari or its separate form. Toggle the additional body stroke, choose an integer thickness from 0 to 6 source pixels, and review any of the seven combat clips against an arena, forest, light/dark or transparent backdrop. Compare Original temporarily removes the supplementary stroke from the preview without changing the draft. The source cels are never edited. Source linework, soft Aura and transparent shadows are preserved.

Miko, Sproutodon, Umbrelette and Pangnor start with three added source pixels. All other designs, including both Uvee forms, start at zero. Unknown future IDs default to zero until deliberately registered and reviewed. A new design never inherits a blanket extra outline. The panel preview uses the same `outlineCel` renderer as the live game.

Changes persist as an admin draft on the current browser. Apply Preview activates those settings for the game on that browser, including another open game tab. Use Published Game Settings removes the device override. Discard Draft restores the published values in the editor; Reset This Design restores its reviewed code default. Neither action publishes globally.

## Shared publication

The existing Railway API and PostgreSQL database store one `game_art_settings` row for scope `first-rift-test`. Migration 005 creates and seeds it once; future deployments never overwrite the creator's published choices. This scope changes the test game's appearance only, not Classic stats, combat, the intake catalog or original artwork.

- `GET /api/game-art/settings` returns only public appearance settings and revision, with `Cache-Control: no-store`.
- `GET /api/game-art/admin` validates the existing `x-admin-secret` credential.
- `PATCH /api/game-art/settings` requires that credential, a current revision and a validated outline patch. An atomic revision check returns 409 rather than overwriting another administrator's newer publication.

The panel reuses the existing admin session key in sessionStorage. It never puts a secret in a Vite variable or a public game request. The Publish action is separate from local editing and previewing. The backend allows only known released species/form IDs and widths 0–6, and writes only to the designated appearance row. Reload Published refreshes the revision while preserving the current draft for review.

Players fetch published appearance settings at startup. A bounded request timeout and validated cached/code defaults keep play available if the appearance service is offline. Frame-cache keys include the chosen stroke width, so a changed setting cannot accidentally reuse cels decoded with a previous stroke. Forms retain independent settings. Source asset paths, animation timings and collision geometry do not change.

## Verification

Run the existing gameplay suites plus `tools/art-admin.test.ts`, `npm run build --prefix server`, and `VITE_ENABLE_ADMIN=true npm run build`. Admin tests cover reviewed defaults, client/server policy agreement, invalid widths/IDs, independent forms, explicit Off overrides, actual outline rendering, public reads, unauthorized writes, valid persistence and revision conflicts. Test the deployed admin at mobile width and verify a device preview changes the live game. Verify the public API returns Miko 3, both Uvee forms 0, and denies unauthenticated writes.
