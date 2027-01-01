// How each move looks different from every other move of its element. An element has one
// drawing per kind of move (elements.js, shots.js, quake.js); the pattern here says what is
// done with it: how many fly, which way they go, how the ground opens, what a blessing shows.
//
// Rule (creator, Dec 30): two moves with different names never look the same.
// tools/move-looks.test.ts fails when two moves share an element, a kind and a pattern, so a
// new move gets its line here. A move that isn't listed is "plain". Presentation only.
const table = text => Object.fromEntries(text.trim().split(/\s*[\n;]\s*/).filter(Boolean).flatMap(row => { const [pattern, ids] = row.split(":"); return ids.trim().split(/\s+/).map(id => [id, pattern.trim()]); }));
export const LOOKS = table(`
chase: glintcub-1 library-cosmic-0 library-dark-0 library-thunder-0 library-wind-0 ember-shot library-water-0 library-flora-0 library-ice-0 library-steel-0 library-stone-0 lambeau-foam-cannon
helix: library-light-0 puffri-1 umbrelette-soul-siphon boltling-1 bloomfawn-3 glacia-aurora-verse library-dark-1 reedstep-1
orbit: aurelle-0 wispiki-1 budzap-0 pyrumew-0 shadynt-borrowed-light budzap-3 bubble-dance umbrelette-3
rings: halotus-0 gemora-1 voltkit-1 celphin-0 zapolotl-3 nubin-1 kryss-1
lob: lunepi-1 vivix-dark-1 pufflet-1 library-fire-0 noctyst-0 chipcub-boulder-toss lavyke-3 cosmit-0
skip: zapolotl-0 aquari-0 budzap-root-socket corali-1 lunaraft-0 chronibun-0
string: solynx-0 voltrix-3 stellison-0 wispiki-3 aquari-pearl-volley pyrumew-burning-will lunaraft-constellation-song
cloud: monarum-0 chipcub-1 foamlet-1 monarum-stardust-shower puffri-feather-storm noctyst-3 duskle-colony-cloud
scissor: prismaris-spectrum-collapse gale-shear prismaris-mirror-storm mistowl-crescent-gale
grow: uvee-star-pulse gemora-starcore-cannon pangnor-1 flarepaw-solar-furnace uvee-supernova shadowkit-1 frostkit-1 chronibun-end-of-days
wheel: smokub-2 kitserah-0 glintcub-high-noon halotus-halo-round mossprig-0 noctolin-2
comet: ossiflare-0 vivix-flora-2 uvee-comet-tail mu-0 celphin-echo-chorus peblune-0
vee: ossiflare-grave-candles vivix-light-dawn-chorus noctyst-shard-choir boltling-thunder-feathers solynx-sunrise-encore sparail-1 tidelet-1 duskhare-1 thornfawn-1 mistowl-0 boltit-1
rain: nimbli-falling-constellation sparail-feather-rain stellison-3 mossprig-seed-shower nubin-play-fair noctolin-iron-curl coalboar-stoke prism-bolt

double: aurelle-forgiveness uvee-orbital-wave foamlet-tidal-aria halotus-3
low: ossiflare-ash-wings vivix-3 corali-undertow foamlet-2 cosmit-milky-way
riders: nimbli-2 fernix-1
split: glacia-0 pufflet-0 library-stone-8 lunaraft-1 duskle-1
tower: spinlet-ashwing-gale
reel: serpentide-opal-gale veltin-1 peblune-1

needle: vivix-light-1 shadynt-1 stellison-battery-drain ashkin-magma-breath nubin-moonlit-howl
fan: serpentide-prism-torrent mistowl-1 kryss-3
swell: solynx-3 lavyke-1 corali-leviathan-breath zephyroo-2 frostkit-sleet-breath cosmit-deep-space
hoops: monarum-trumpet-of-dawn flareodon-3 uvee-new-moon sylphox-2 voltiger-3 lunyx-3
braid: kitserah-3 flame-vortex pufflet-vacuum-breath lunaraft-event-horizon-glide
pulse: lunepi-3 inferx-3 vivix-dark-3 serpentide-2 reedstep-hymn-of-reeds
gate: aurelle-heavens-door
sparks: celphin-dawn-breach glacia-1 luminox-judgment-ray coalboar-3 rubblet-gravel-roar

march: spinlet-3 duskle-last-light mistowl-3
wide: monarum-3 lavyke-caldera library-flora-8 solynx-camera-flash lunyx-eclipse-leap quartzen-3 voltiger-skyfall-roar lambeau-3 nubin-3
swirl: smokub-3 uvee-event-horizon inferx-black-inferno library-water-8 vivix-dark-black-ring mossprig-ancient-meadow pebblit-3
press: mu-heavy-moon
fall: lunepi-night-of-misfortune kitserah-seraph-flare mu-moonfall-nova noctyst-hanging-mountain zapolotl-monsoon-voltage lunaraft-3
echo: noctyst-1 voltabby-skyfall-point ashkin-3 veltin-great-bell
crown: wispiki-creepy-chorus pyrumew-3 glacia-silent-kingdom halotus-high-noon-lotus corali-3 budzap-thunder-garden
close: sproutodon-thorn-cage boltling-eye-of-thunder aquari-trench-pressure cosmit-3
triple: ragrin-3 gravlet-3 luminox-3 stellison-thousand-stings coalboar-mine-collapse
pillar: ossiflare-last-rites spinlet-volcano-nest aurelle-3 gravlet-heart-of-stone voltkit-skybreaker aquari-3 sylphox-roof-of-the-world
duet: vivix-champion-slam gemora-geode-slam rubblet-3

magnet: library-steel-8
heave: pangnor-world-breaker noctolin-dusk-quake peblune-lunar-landing
whirl: foamlet-whirlpool peblune-3
coil: serpentide-whirlpool-grave thornfawn-3 chronibun-1
globe: vivix-light-3 sproutodon-solar-core
hum: prismaris-3
net: library-thunder-8
bomb: vivix-flora-pollen-bomb kryss-bitter-rain
jaws: chipcub-continental-crush
glaze: library-ice-8
rise: aurelle-1 uvee-starlight-mend mosslet-morning-dew vivix-warm-up chipcub-dig-in library-neutral-9 shadowkit-black-cat ashkin-molt frostkit-snow-day
rain: uvee-wishing-star nimbli-wishing-star bloomfawn-dew-blessing glacia-snow-mantle foamlet-rain-song library-ice-9
rays: lunaire-hawks-mark glintcub-sunbathe voltrix-overdrive sproutodon-photosynthesis voltkit-overcharge library-light-9 reedstep-morning-choir cosmit-1
beam: second-dawn vivix-dark-feed-the-dark kitserah-cleansing-fire fernix-sun-greeting pangnor-lightning-rod boltling-updraft library-thunder-9 veltin-2 pinmant-sharpen cosmit-event-pillow
gather: vivix-light-good-morning shadynt-pocket-dark miko-inner-stillness voltabby-storm-breath sylphox-borrowed-breath library-dark-9 mossprig-1 peblune-shut-the-hatch
ripple: ground-light ground-cosmic ground-dark ground-flora ground-stone ground-thunder ground-water library-water-9
halo: mu-mirror-halo pyrumew-clear-mind lunyx-moonlit-focus voltiger-crown-of-sparks aquari-moon-tide luminox-mirror-orbs library-cosmic-9 kryss-hypnosis mistowl-moon-snow
wings: solynx-golden-wings take-flight
flutter: monarum-butterfly-ears
cocoon: kitserah-1 gemora-prism-skin ragrin-stitch-up lavyke-magma-skin zapolotl-slipskin zephyroo-wing-fold library-wind-9
spiral: kitserah-morning-sun nimbli-0 duskhare-shadow-step flarepaw-ignition-kata tidelet-riptide-dance pufflet-tailwind library-fire-9
circle: aurelle-guardian-petals vivix-flora-sun-nap sparail-magnet-stance library-stone-9 pebblit-dig-a-den chronibun-overtime duskle-upside-down
song: celphin-2 noctyst-star-humming flareodon-campfire-howl rally-song droplet-natures-cry
dome: celphin-pearl-veil stellison-calm-tide umbrelette-eclipse-veil spinlet-silk-armor corali-reef-guard puffri-still-air luminox-sixfold-shield veltin-gilded-stand rubblet-play-rock mossprig-leaf-tent
bloom: halotus-1 bloomfawn-1 library-flora-9 chronibun-rewind
fountain: halotus-clear-sky bloomfawn-eternal-spring serpentide-shed-skin boltit-oil-change lunaraft-moon-drift
sign: parting-gift stellison-1 lunepi-cheeky-grin lambeau-fluff-up
panes: prismaris-prism-field wispiki-playful-copies quartzen-crystal-wall gravlet-steel-plates mosslet-2 aquari-2 library-steel-9 thornfawn-thicket

helix: cindralis-0 arclaw-1 lumikid-thousand-panes
fan: cindralis-morning-star joltling-3
gather: cindralis-hearth-song ignirith-basalt-wall
double: cindralis-1 rhinkit-1 ignirith-3
close: slow-burn
duet: cindralis-3
march: lumikid-3
fumes: smokub-winter-coat toxic-cloud
skip: evil-eye
scissor: splashit-1
wings: nebul-thin-air
wide: splashit-black-tide
lightsout: nebul-burnt-offering
lob: joltling-1
cloud: voltabby-1
rise: joltling-ozone
chase: ossiflare-borrowed-face breezfur-1 fernling-1 lunaire-twin-suns lunaire-1 lumikid-1 nebul-3
needle: pyrumew-mind-crush lumikid-last-hymn
river: inferx-hells-mouth
bones: ossiflare-1
embers: smokub-black-campfire
sea: ultimate-sea-of-lava
wings: inferx-blood-moon
fountain: ignirith-meltdown
mist: soaking-mist
zaps: mu-3
tether: mu-gravity-pull
rings: razlit-3
spiral: razlit-redline
swirl: razlit-fire-and-thunder
edges: dark-blade-barrage
clones: nebul-four-of-me
seasons: wispiki-five-seasons
cage: wispiki-phantom-cage
hall: wispiki-hall-of-masks
twister: demon-king-storm
masks: wispiki-keepers-trance
cocoon: verdantis-second-skin
`);
export const lookOf = technique => technique ? LOOKS[technique.variantOf ? technique.id : technique.id] || LOOKS[technique.variantOf] || "plain" : "plain";
