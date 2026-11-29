# First Rift frame workshop

`/admin/frames` reviews the individual cels used by First Rift. The Appearance panel links to it and its current Monari/action. Published edits are scoped to `first-rift-test`; Classic animation loaders are unchanged.

Choose a Monari, including Uvee's separate Astral Bloom form, then an action. Seven combat clips are available for every Monari; the four existing followers also expose their three walk clips. The eight thumbnail checkboxes control inclusion. At least one frame must remain. Excluded frames are retained and can be included again.

The central canvas edits raw 512 × 512 RGBA pixels over a checkerboard. Erase removes alpha with a round brush; Erase area clears a dragged rectangle; Paint adds the selected color. Fit, 100%, 200% and 400% zoom support laptop cleanup and touch edits. Pan scrolls the enlarged canvas. The animation preview adds the current optional outline after the pixel edits, matching the game renderer. No extra outline is baked into the source pixels.

Undo/redo retains the last twelve operations for the open action, including inclusion changes and restoring originals. Switching action clears that undo history, while each action's draft remains saved in IndexedDB. Save happens after each completed edit. Compare original temporarily shows the untouched source frame. Reset frame pixels and Restore original action are reversible draft changes. Export PNG downloads the selected canvas with transparency.

Apply preview on this device stores a separate local override. Reopen the game to see it. Use published frames clears that action's local preview but keeps the editable draft. Drafts and local previews belong to the browser/device; they are not account backups.

Publish this action uses the same `ADMIN_SECRET` and session password as the existing Codex admin. Publication requires authentication. Only the selected action is written. The API atomically stores its disabled-frame list and edited transparent PNGs with a revision check. A stale revision returns 409 without overwriting another editor. Reload published frames rebases inclusion changes and retains local pixel edits, warning if a published frame also changed. The next publish deliberately applies the reviewed local pixels.

Original WebP frame folders and ZIP packs are never overwritten. Replacement PNG bytes are stored immutably in PostgreSQL, deduplicated by SHA-256, and served with CORS headers so the editor canvas can read their pixels. Restoring a published frame removes its replacement reference; original art remains on the asset path. Migration `006_game_art_frames.sql` is additive and applied at API startup. PNG validation limits bytes and inflated data and requires the original non-interlaced 512 × 512 RGBA layout.

Gameplay reads `/api/game-art/frames` before warming art, with a validated cached manifest fallback. It substitutes approved PNGs and skips disabled cels. The remaining visual cels occupy the original eight animation slots. This does not change move duration, impact windows, range, damage, AI, cooldowns or the separate procedural battle effects. A failed replacement download falls back to its original cel.

Shortcuts outside input fields: E erases, B paints, H pans, arrows select frames, Space pauses preview, Ctrl/Cmd-Z undoes, Shift-Ctrl/Cmd-Z redoes, and Ctrl/Cmd-S saves the local draft.
