# Monarium Slack reporting ledger

Required channel: **#monarium-game**, ID `C0CMEQRLUJX`. The standing rule is in root `AGENTS.md`.

## Posted

- Nov 29 release catch-up through v2.6, baseline verification and current-work status: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972029378829
- Nov 29 v2.7 implementation / verification progress, explicitly not yet deployed: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972980787059

## Unsent

- Nov 29: reference-guided multi-frame editing, search/portrait Monari selectors, practice controls and ordered rematch choices implemented in PR #39 (`codex/frame-batch-practice-controls` → `codex/five-monari-animation-pass`). 81 existing/new regression tests and four batch recovery tests passed; frontend/server builds passed. Reference-image API commit `cc9af6fcac81580b73e97537c7bf8efd51815eaa` is deploying on the service branch. Frontend preview verification is pending. No paid images were generated for verification. This entry is unsent because this task does not authorize external Slack messages under the session’s messaging rules.

Read the live channel before sending a catch-up; do not duplicate another agent’s report.

- Nov 29 active implementation: Uvee’s exhausted three-basic chain now has a minimum five-second basic-only recovery, Duskhare and the roster use a fixed species scale guide relative to unchanged Droplet, utility controls are larger in both orientations, and Lavyke has a genuine four-legged Flame Rush using two newly generated key poses. Move animation lab implementation covers individual-frame generation, continuity references, loop/live-effect preview, saved takes, cross-move pairing, and undoable draft approval. Tests and builds are in verification; no release is claimed yet. This update is unsent under this session’s external messaging rules.

- Nov 29 follow-up verified for PR #41: lowered the shared battle floor in portrait and landscape while preserving larger controls and existing body scale; Nimbli now has three basics and the same minimum five-second exhaustion recovery as Uvee. Escalating fatigue is not enabled. All 141 tests and the frontend build pass. The READY candidate was browser-checked at 390×844 and 844×390: grounded Droplet, low-hover Nimbli, retained larger controls, and a visible 5.0-second basic lock with Guard available. The actual animation lab route also loads. Merge deployment verification follows before delivery. This update remains unsent under the session external messaging rules.

- Nov 29: follow-up floor correction moves the shared actor/shadow/effect line down to the central Aura controls in both orientations. Outer utility targets no longer force the floor upward; the separate actor-scale area is unchanged. Release verification is in progress. Report remains unsent under this session's external messaging rules.
