# Erix and Uvee — First Rift test build

## Canon and creator direction

Uvee is **Aether**, the cosmic/alien element. Dark deals 1.75× damage to Aether in the existing element chart. Both appearances keep Aether typing. No Light or Void placeholder typing is carried into First Rift.

Sources checked November 28, 2026:
- [Monarium game document](https://docs.google.com/document/d/1Cr1RN-O0rEt306Gx59PPsYW7e_3m0P0jjU9ztGmzJA8/edit): explicitly spells the element Aether, distinct from Ether/Ethereal.
- [Monarium master document](https://docs.google.com/document/d/1EWlhMZccmm1OCwp3zJbniaq9LOY3z-te8WrkrfjvOXg/edit): Aether is Cosmic/Alien.
- [Bible 1.2](https://docs.google.com/document/d/1CTtakJYIOQOn0gCva4kp-Okin0jVdnwIAbBmcOwhEaE/edit): Erix/Eriks and Uvee/UV partner identity. Older descriptions mix cosmic/light/ethereal language; the creator clarified Aether directly.

The creator's final cosmic reference is `19661369-56D4-4D14-AD69-7EC9021A35EB.jpeg`. It supersedes the initially generated saturated purple design. The reference uses a pale lavender body, fine constellation lines, navy galaxy interiors in ears and tails, and galaxy eyes. Both forms have a rounded stomach and **three fingers plus one small thumb per hand (four digits total)**. Hurt uses a straightforward impact recoil, arms lowered and legs extended, rather than a curled defensive pose.

Erix wears the white Bontech/BondTech glove: gold diamond circuit plate, central core, and four small Sync Orbs. This is device summoning technology. True Soul Summoning originates in the chest/aura bond; this update does not introduce or conflate those cinematic summon sequences.

## Play and balance proposal

- Title → Challenge Erix: choose any fighter and spar against Erix/Uvee without changing story progress.
- Practice → Uvee: begins with 100 Soul for immediate form testing. Ordinary encounters retain the normal Soul meter start.
- Story: after Renzo, meet Erix at the river crossing. First victory is against level 10 Uvee; each recorded victory adds three levels, capped at 30. Erix currently has one partner; full rival teams await their individual references.
- Uvee favors Special Attack, ranged control and moderate mobility, with weak physical attack and defense. Physical actions use ribbon tails or a shielded glide, not boxing.

| Action | Category | Aura | Base cooldown | Behavior |
| --- | --- | ---: | ---: | --- |
| Twin-Tail Sweep | Physical basic | 0 | Basic chain rules | Close tail sweep |
| Star Pulse | Special / Aether | 18 | 3 s | Long-range energy projectile |
| Orbital Wave | Special / Aether | 26 | 4.5 s | Wider projectile, visible and simulated radius agree |
| Mirror Veil | Status / Aether | 20 | 7 s | Timed reflection, then ordinary guard; guard drain still applies |
| Halo Glide | Physical / Aether | 24 | 5.5 s | Armored close approach; can be interrupted outside armor window or broken by Heavy impact |
| Astral Bloom | Soul Burst | 100 Soul | Soul meter | Projectile plus temporary form |

Speed, bond and existing modifiers adjust actual cooldowns. Techniques cool down individually and cannot cancel an active animation. Free Aura Step remains available at zero Aura when its own cooldown permits.

**Astral Bloom** and **Cosmic Resonance** are provisional beta names/mechanics, not newly locked evolution canon. Soul Burst release activates the form for eight simulation seconds and grants 15% more special damage, including the released burst. No healing, type change, physical multiplier or invulnerability. Time continues to expire on the bench; pausing the simulation pauses it. An attack snapshots form strength at start/release, so an already launched projectile retains its power when the visual form ends.

Mirror Veil reflects only during action-time seconds 0.08–0.30. A returned projectile deals 75% of its original base power using the reflector's special offense, retains the incoming element and changes team ownership. Each projectile reflects at most once. Late contacts use normal guard damage/drain; melee cannot be reflected. Both teams use the same validation and collision system.

## Asset production and prompt set

Built-in image generation produced individual painted keys. Final compressed editable source keys are under `tools/hd-art/uvee/keys/`; `export.mjs` creates eight timed cels per action on a registered 512×512 transparent canvas. Small float/lean transforms provide simple sprite motion, matching the established workflow. No sprite sheet slicing or video generation is used.

Runtime assets:
- `v2/assets/hd/uvee/`: normal idle, strike, heavy, cast, guard, hurt, signature and portrait.
- `v2/assets/hd/uvee-astral/`: matching cosmic actions and portrait; a visual skin, not a separate species/team slot.
- `v2/assets/hd/bonders/erix/down/00.webp` and `portrait.webp`: updated glove-bearing Erix.

Final prompt specification, applied per pose:
1. Preserve Uvee's identity, head size, two ribbon tails, long ears, pose, camera, outline, source position and transparent 1280×1280 canvas. Make the stomach about 25% fuller and rounder, a soft pear-shaped torso matching the creator's reference, without enlarging the chest or shortening the limbs.
2. Keep three rounded fingers and one small separate thumb per hand. Never five digits; never omit the thumb. The guard hand correction was inspected separately from the torso edit to avoid adding a fifth digit.
3. Normal appearance: white/pale lavender and violet eyes. Cosmic appearance: the creator's reference palette and markings, pale pearl lavender torso, thin white constellation lines, dark navy galaxy ears/tails and galaxy eyes. Preserve black outline and alpha. No background, text, detached star particles or large glow.
4. Hurt: recoil back from a hit coming from the right, narrowed firm hurt expression, arms lowered and legs slightly separated/extended in a floating stance. No curled-up cowering posture, smile or hands framing the face.
5. Erix: preserve the creator's split black/white hair and black/white circuit coat; show the white glove, gold diamond core plate and exactly four smaller blue/lavender orbs.

To export again: `node tools/hd-art/uvee/export.mjs`. To check combat: `node --import tsx --test tools/uvee.test.ts tools/combat-rules.test.ts tools/first-rift.test.ts tools/progression-codex.test.ts`.
