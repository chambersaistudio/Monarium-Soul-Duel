# Agent Collaboration Rules

## Monarium 2.0

The creator assigned the First Rift mobile game, its gameplay, visuals, and sprite production to Codex. The live 2.0 entry is `index.html` and `v2/`. Build from the current production branch, keep the individual frame folders, and verify the mobile story and duel routes. See [the checkpoint](docs/gameplay/THE_FIRST_RIFT.md). The older ownership guidance below describes the Classic engine and tools.


## Mandatory Slack project reporting

The creator requires every agent working on Monarium to log all features, fixes, milestones, meaningful progress, release verification and blockers to **#monarium-game**, channel ID **C0CMEQRLUJX**. Posting project updates is explicitly authorized by the creator. This is a hard project rule, not optional final-answer polish.

- Read the recent channel history before a catch-up to avoid duplicate announcements.
- Post concrete completed changes and active work with accurate status. Do not call a queued build deployed or a proposal implemented.
- Post a release completion with test results, relevant GitHub commit/branch and playable preview/editor links. Never include passwords, API keys, private share tokens or player data in messages.
- When reporting is unavailable, retain an unsent entry in `docs/gameplay/SLACK_UPDATES.md` and tell the creator which update could not be posted. Retry when access returns; do not silently skip it.
- Backfill missing released work when discovered, explicitly label it a catch-up and distinguish it from the current release.

## Official vocabulary

The creatures are **Monari**, spelled M-O-N-A-R-I, singular and plural. The franchise and in-game encyclopedia are **Monarium** and **Monarium Codex**. The creator frequently uses speech-to-text; transcribed alternate spellings are not canon changes. Normalize them to Monari in all dialogue, menus, Codex entries, prompts and new documentation. Never rename existing asset paths or save IDs just to fix display text. First Rift enforces vocabulary at the display boundary and during production builds; keep these guards in place. Do not invent evolution lines, stages, forms or missing canonical species information.

## Classic collaboration

This repository uses two AI coding agents with intentionally separate areas of ownership.
Keep changes small, focused, and easy to merge.

## Source of Truth

- Start work from the latest official working branch used by Claude as the gameplay source of truth.
- Treat Claude's gameplay/engine branch as authoritative for combat, movement, animation, and controller behavior.
- If branch state is unclear, stop and confirm before making logic changes.

## Ownership Boundaries

### Claude owns gameplay and engine logic

Claude is responsible for:

- Gameplay state machines
- Combat logic
- Movement, physics, and collision behavior
- Animation sequencing and frame timing
- Sprite/frame loading behavior
- Controller and input behavior
- Training-mode gameplay behavior
- Any changes to protected gameplay files

### Codex owns UI and frontend polish

Codex is responsible for:

- HUD layout and presentation
- Menus, overlays, and labels
- Responsive and mobile presentation polish
- Non-gameplay UI affordances
- Documentation for UI contracts and AI handoff workflow

Codex should consume gameplay state through stable interfaces instead of changing gameplay internals.

## Protected Files and Areas

Do not touch protected files or areas unless the user explicitly instructs you to do so in the current task.
Protected files and areas include:

- `src/painter.ts`
- `src/main.ts`
- Animation files
- Sprite/frame loading files
- Controller files
- Combat logic files
- Package files such as `package.json` and lockfiles
- Image, audio, video, or other media files
- Binary files of any kind

Do not modify binary, image, or media files unless explicitly instructed.

## Animation and Asset Rules

- Never reintroduce sprite-sheet slicing.
- Use individual transparent PNG frame folders for animations.
- Keep frame folder names stable and descriptive.
- Preserve the spellings `guard` and `flame_guard` in paths, file names, docs, and UI labels.
- Do not use misspellings such as `gaurd` or `flame_gaurd`.

## Documentation and README Rules

- Avoid README edits unless the user specifically asks for them.
- Prefer focused docs under `docs/` for AI workflow, UI contracts, assets, and handoff notes.
- Keep documentation factual and update it when a change affects AI collaboration.

## Pull Request Rules

- Keep PRs small and low-conflict.
- Do not mix gameplay changes with UI polish changes unless explicitly requested.
- Do not mix docs-only workflow changes with runtime code changes.
- Clearly state which agent ownership area the PR affects.

## Verification

Before finishing, run an appropriate build or test command for the change.
For docs-only changes, run the normal project build when available to ensure the repository still builds.
