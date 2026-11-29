# First Rift v2.7 — techniques and frame AI

## Studio workflow

`/admin/frames` now has a technique selector and a full combat preview, in addition to the individual eight-frame review. Select a Monari, choose a basic or technique, then **Open these frames**. Old strike/heavy/cast publications and drafts remain in their legacy action folders; use the technique selector for the new actions. Native slots have independent `tech-0` through `tech-3` folders; `basic` is separate. Shared motion clips are `move-<motion>`. Editing one native slot no longer changes another native slot that formerly shared `cast` or `strike`.

Choose a frame and describe a localized correction in **Edit frame with AI**. **Select an edit area** uses a dragged rectangle; returned pixels outside the rectangle are copied exactly from the original input, including alpha. Whole-frame edits preserve canvas dimensions but the model may change framing or anatomy, so inspect the before/proposal comparison and animation. A proposal can be retried, discarded or approved into the local draft with Undo. Approval does not publish. The existing revision-checked publication is the only write that affects the test game. Original cels remain available.

Jobs require the existing Codex/Monarium admin password. The OpenAI connection is separate from a ChatGPT subscription. Configure `OPENAI_API_KEY` in the server environment, or use the authenticated connection field. Keys entered through the panel are encrypted with AES-256-GCM using a key derived from the server's admin secret, stored in PostgreSQL, and never returned by the API. Changing the admin secret requires reconnecting a panel-stored OpenAI key. Environment-managed keys cannot be replaced by the panel.

`POST /api/game-art/ai/jobs` accepts a validated 512×512 RGBA PNG, Monari/action/frame, prompt, optional region and idempotent request UUID. It returns a job; `GET /jobs/:id` polls the proposal. No paid request is retried automatically. Repeating an uncertain submission reuses its UUID. Two active requests and twelve requests per thirty minutes limit accidental costs. Statuses/results survive page reload; a generation interrupted by a server restart is reported failed after four minutes. Failed/expired jobs require a deliberate retry. No provider prompt or error contains credentials. Live OpenAI generation remains unverified until the project connection is configured.

The configured provider is the Images Edit API, `gpt-image-2.6-sunburst`, medium quality, PNG with transparent background. Outputs normalize to 512×512 RGBA and reject blank or opaque results. Input/output alpha, local-region preservation, auth-before-parsing and idempotent request handling have automated tests with mocked provider responses.

## Move definitions and learnsets

`v2/move-library.js` contains 120 beta shared techniques: ten for each of Fire, Water, Flora, Wind, Thunder, Stone, Steel, Light, Dark, Aether, Ice and Neutral. Definitions include level, total power, Aura, cooldown, category, range/contact model, summary/choreography, compatibility and effects. These are First Rift balance proposals, not additions to evolution canon or changes to Codex approval status. The frame workshop includes a global table with compatible current species. In-game Summary → Techniques lists the partner's eligible moves for equipping.

Element and anatomy are both required. Palm techniques need Hands; claws need Claws; rams need sturdy/armored/horned/tusked anatomy; feathers need Wings; breaths need Mouth. Neutral techniques still require their declared anatomy. Droplet's explicit Frost capability permits the compatible Ice pool. A future Fire bird does not get a Fire palm just because of its element.

The four native slots unlock at levels **1, 3, 7, 10**. A level-five wild Monari or starter has two native techniques available. Compatible shared techniques unlock from level six through eighteen and can be equipped in any of four slots. Locked native IDs remain in saved loadouts as placeholders and cannot be executed early. Progress, health, XP and existing loadouts are retained. Practice defaults to level ten so all four native slots can be tested. Soul Burst is separate from those slots.

## Basic identities and presentation

- Flarepaw: two open-palm contacts, and burning-palm techniques; the new palm key replaces the closed-fist contact in the new actions.
- Miko: jab, cross and roundhouse; three contacts with white Neutral Aura. The kick has a new body pose.
- Duskhare: two raking cuts as a basic; Crescent Cross, Shadow Pulse, Nightfall Rake and a planted Dusk Reversal. New cross, rising and hip-casting keys separate the choreography.
- Uvee: two separately aimed Aether blasts as a basic; one-handed launch key preserves the rounded belly and four digits. Astral Bloom keeps its existing cosmic design. It remains Aether, weak to Dark.
- Sparail uses its beak; Chipcub, Pangnor and Lambeau use body/tusk/horn impacts; Nimbli releases motes. Other basics retain the species' existing authored contact style.

All contacts and releases share **one total move damage budget**, one hit reward and one secondary effect per action. A multi-hit basic consumes one basic-chain use. Projectile aim is sampled at each actual release; projectiles are not homing. Missing releases do not transfer their damage to a successful sibling. Existing evasion timing, per-technique cooldown, Aura cost, range, interruption and armor rules remain authoritative. Shared projectiles can share VFX, while body frames remain species-specific. Native actions use distinct staging and editable cels; six newly generated keys expand the four priority characters. This release does not claim every shared move has an independently illustrated body pose.

## Conditions

| Effect | Rule |
| --- | --- |
| Burn | 0.8% maximum HP per simulation second, up to 4 seconds. |
| Poison | 1% maximum HP per simulation second, up to 5 seconds. |
| Burn / Poison | Share one damage-condition slot; do not stack or refresh while active. Two seconds of reapplication protection after expiry. |
| Slow | Approach movement becomes 78% of normal for at most 3 seconds. Animation cadence, input and projectile speed stay unchanged. |
| Stun | At most 0.25 seconds; four seconds of protection from first application. Active declared armor resists it. |
| Aura drain | Once per clean action, capped at 12; cannot make Aura negative. |
| Sync disruption | Once per clean action, capped at 10 before existing Bond/ability protection. |

Guarded contacts do not apply conditions/drains. Conditions expire during bench time without dealing hidden bench damage and do not persist into the overworld after a duel. Forced knockback respects declared armor. Status labels appear alongside live Sync. Level-up and equipping rules are the same for players and AI.

## Art build

Original individual cels remain intact. Six new transparent keys live under `tools/hd-art/techniques/keys/`; `export.mjs` combines the established original cels, new keys and per-motion staging into individually addressable eight-frame actions. No sheet slicing. Runtime activity ZIPs load per action. Every native action and basic is checked for nonblank alpha, 512×512 dimensions and distinct native clips. Shared motion art is reproducibly built; generated output folders are ignored by Git.

## Reporting

Every agent must follow root `AGENTS.md` and report progress, features, fixes, milestones, verification, deployments and blockers to Slack **#monarium-game** (`C0CMEQRLUJX`). Never post credentials or preview share tokens. Catch-up posted Nov 29: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972029378829

The local generated-art stamp speeds repeat builds. If editing the legacy source cels themselves, remove `v2/assets/hd/.techniques-version` before regenerating; clean checkouts always regenerate.

## v2.7.1 connection correction

The OpenAI settings disclosure and password input now remain mounted while the frame UI refreshes. Save/check/test status is shown inside that disclosure, independently of an earlier generation error. Failed saves retain the typed key in the current page; it is cleared only after the server confirms the key was saved. Leading/trailing paste whitespace is trimmed. Duplicate submissions are disabled during requests.

An expired Monarium session now shows an inline admin reconnection form and synchronizes the editor's publishing lock state. Reconnecting preserves the entered OpenAI key. **Check saved status** reads the encrypted server setting; **Test connection** performs an authenticated model lookup with the entered key, or the saved key if the field is empty. Testing does not save an entered key or generate an image. Model-read access, image-write permission and billing are separate; a passed model check does not guarantee a later paid edit.

Regression tests cover delayed save confirmation, expired admin recovery, provider rejection, missing persistence, key normalization, auth-before-body-parsing and no image generation during a connection test. `tools/qa/ai-connection.html` is a local Vite fixture for successful and failed mobile UI paths using simulated responses only.
