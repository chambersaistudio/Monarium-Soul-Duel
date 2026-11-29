# First Rift frame workshop

`/admin/frames` reviews the individual cels used by First Rift. The Appearance panel links to it and its current Monari/action. Published edits are scoped to `first-rift-test`; Classic animation loaders are unchanged.

Choose a Monari, including Uvee's separate Astral Bloom form, then an action. Seven combat clips are available for every Monari; the four existing followers also expose their three walk clips. Each thumbnail has an Include checkbox for playback and a separate Edit checkbox for batch targets. At least one frame must remain. Excluded frames are retained and can be included again.

The central canvas edits raw 512 × 512 RGBA pixels over a checkerboard. Erase removes alpha with a round brush; Erase area clears a dragged rectangle; Paint adds the selected color. Fit, 100%, 200% and 400% zoom support laptop cleanup and touch edits. Pan scrolls the enlarged canvas. The animation preview adds the current optional outline after the pixel edits, matching the game renderer. No extra outline is baked into the source pixels.

Undo/redo retains the last twelve operations for the open action, including inclusion changes and restoring originals. Switching action clears that undo history, while each action's draft remains saved in IndexedDB. Save happens after each completed edit. Compare original temporarily shows the untouched source frame. Reset frame pixels and Restore original action are reversible draft changes. Export PNG downloads the selected canvas with transparency.

Apply preview on this device stores a separate local override. Reopen the game to see it. Use published frames clears that action's local preview but keeps the editable draft. Drafts and local previews belong to the browser/device; they are not account backups.

Publish this action uses the same `ADMIN_SECRET` and session password as the existing Codex admin. Publication requires authentication. Only the selected action is written. The API atomically stores its disabled-frame list and edited transparent PNGs with a revision check. A stale revision returns 409 without overwriting another editor. Reload published frames rebases inclusion changes and retains local pixel edits, warning if a published frame also changed. The next publish deliberately applies the reviewed local pixels.

Original WebP frame folders and ZIP packs are never overwritten. Replacement PNG bytes are stored immutably in PostgreSQL, deduplicated by SHA-256, and served with CORS headers so the editor canvas can read their pixels. Restoring a published frame removes its replacement reference; original art remains on the asset path. Migration `006_game_art_frames.sql` is additive and applied at API startup. PNG validation limits bytes and inflated data and requires the original non-interlaced 512 × 512 RGBA layout.

Gameplay reads `/api/game-art/frames` before warming art, with a validated cached manifest fallback. It substitutes approved PNGs and skips disabled cels. The remaining visual cels occupy the original eight animation slots. This does not change move duration, impact windows, range, damage, AI, cooldowns or the separate procedural battle effects. A failed replacement download falls back to its original cel.

Shortcuts outside input fields: E erases, B paints, H pans, arrows select frames, Space pauses preview, Ctrl/Cmd-Z undoes, Shift-Ctrl/Cmd-Z redoes, and Ctrl/Cmd-S saves the local draft.

## Reference corrections and batches

The Monari selector is searchable and shows portraits. For a correction such as Flarepaw’s paw, first approve the corrected frame into the draft. In Fix multiple frames, choose that frame as the reference and select Edit on the target frames (including excluded frames if needed). Enter the correction once and create proposals. The reference itself is excluded from the targets. Every request contains the target PNG and corrected reference PNG, with instructions to preserve the target’s pose, motion phase and registration. Single-frame prompts such as “Fix frame 04 to match frame 03” also select and attach the referenced image.

One target is generated at a time. Results persist in IndexedDB, preview across the animation, and can be approved individually or as one undoable draft change. Use this proposal controls approval/preview independently of frame inclusion. Interrupted submissions retain their request IDs; Resume checks the existing request or job. A provider failure stops the queue and retains completed results. Retry failed frames deliberately starts new requests. Generation never publishes frames; use Publish this action after reviewing. A selected edit region uses the same canvas coordinates on all targets, so use it only when the relevant part remains inside that rectangle.

Practice from the title screen opens settings before the duel. Both fighters expose level, Bond, individual stats, starting Aura, Soul Burst and Sync, infinite HP/Aura/Soul Burst, cooldown/fatigue removal and Sync locking. Opponent behavior, simulation speed and conditions are configurable. Pause offers Practice settings and Finish practice. Results show Fight again, Pick another fighter, and Title screen, in that order. Fight again uses the original matchup and a snapshot of its settings. Overrides stay in the practice instance; species definitions and campaign progression remain unchanged.

Validation: gameplay/progression/frame/API/connection regression suites and batch recovery tests; frontend and server production builds. Live paid image output still requires visual review.

## Move animation lab

The frame workshop now includes a lab for whole-body eight-frame animation proposals. Pair with any supported basic/native/shared move, choose or edit the eight phases, and describe a custom action. Each cel is generated separately in animation mode; every subsequent request receives the preceding proposed cel as a continuity reference. No sprite sheets are generated or sliced. The endpoint advertises `animationSequences`; older servers cannot silently accept and misinterpret this mode. Mode and reference pixels participate in the request fingerprint.

Loop preview, original/proposed comparison and body-plus-live-effects playback work before approval. Frames can be rejected individually in favor of their original sources. Approval stages eight individual PNGs into the paired move’s draft as one undoable operation, including when pairing with a different action. Publication stays explicit and revision checked. A saved custom take can be reloaded and paired with another move for the same Monari. Shared motion slots explicitly identify that multiple moves use the same body art; their elemental effects and combat properties stay separate.

Draft and proposed art also feed Technique review, including its retained-frame sequence, so full-move previews reflect local edits. The lab uses the same encrypted server connection, authenticated jobs, serial request queue and interrupted-request recovery as frame correction. `tools/qa/animation-lab.html` is a clearly labeled simulated-response fixture for generation/recovery, save/load, pairing and approval UI; it never contacts OpenAI or publishes art. `/qa-expansion/admin.html?view=lab-test` opens it in portrait and landscape iframes, and `?view=game` checks battle layouts.

The authenticated request allowance is 48 image requests per 30 minutes, with at most two active jobs. This accommodates several eight-cel takes while retaining bounded concurrency. Each generation remains an explicit action on the creator’s connected API account.
