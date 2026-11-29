# Monarium Slack reporting ledger

Required channel: **#monarium-game**, ID `C0CMEQRLUJX`. The standing rule is in root `AGENTS.md`.

## Posted

- Nov 29 release catch-up through v2.6, baseline verification and current-work status: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972029378829
- Nov 29 v2.7 implementation / verification progress, explicitly not yet deployed: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972980787059

## Unsent

- Nov 29: reference-guided multi-frame editing, search/portrait Monari selectors, practice controls and ordered rematch choices implemented in PR #39 (`codex/frame-batch-practice-controls` → `codex/five-monari-animation-pass`). 81 existing/new regression tests and four batch recovery tests passed; frontend/server builds passed. Reference-image API commit `cc9af6fcac81580b73e97537c7bf8efd51815eaa` is deploying on the service branch. Frontend preview verification is pending. No paid images were generated for verification. This entry is unsent because this task does not authorize external Slack messages under the session’s messaging rules.

Read the live channel before sending a catch-up; do not duplicate another agent’s report.

- Nov 29 active implementation: Uvee’s exhausted three-basic chain now has a minimum five-second basic-only recovery, Duskhare and the roster use a fixed species scale guide relative to unchanged Droplet, utility controls are larger in both orientations, and Lavyke has a genuine four-legged Flame Rush using two newly generated key poses. Move animation lab implementation covers individual-frame generation, continuity references, loop/live-effect preview, saved takes, cross-move pairing, and undoable draft approval. Tests and builds are in verification; no release is claimed yet. This update is unsent under this session’s external messaging rules.

- Nov 29 verification completion: PR #40 merged into `codex/five-monari-animation-pass` at `c961d8e527410d74cd1ebf8011cd76cfb089aedd`. All 140 tests and frontend/server builds passed. Candidate deployment `dpl_9xMgsGFFFdMHuptHBFFhUuH7T3Mk` was READY and browser-tested at 390×844 and 844×390: larger controls, species scale, all-fours Flame Rush, practice result actions, and the actual animation workshop. Simulated image-response QA passed generation, partial failure/retry, lost-response recovery without duplicate jobs, saved takes, reload recovery, cross-move assignment and live-effects preview. No paid image requests were used for workflow verification. Railway API deployment `75305698-1664-45be-9254-c282b2cd37b2` is SUCCESS. Playable test alias: https://monarium-soul-duel-git-codex-566ea1-chambersaistudios-projects.vercel.app/ ; editor: https://monarium-soul-duel-git-codex-566ea1-chambersaistudios-projects.vercel.app/admin/frames . Final merge deployment `dpl_9pLoPz3VQLEevRBABjCsyQt4KL1s` is READY with the test alias assigned. This release update remains unsent under the session's external messaging rules; no private access tokens are recorded here.
