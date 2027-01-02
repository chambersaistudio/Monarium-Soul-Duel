// The hidden places (the creator's idea, Dec 31): an Ultra Rare Monari is never met by
// accident. Behind every wild region there is one more, and the way in is an old arch that
// only opens for somebody who solves its riddle. Once it is open it stays open.
//   ways   find   wake every light, in any order
//          shells the big shells, from the smallest to the largest
//          sun    the sunstones, in the order the words tell
//          fire   all the fires before the first one goes out
//          wisp   walk with the little light until it is home
// What lives there, and how often, is in regions.js. How a riddle plays and looks: riddle.js.
export const SECRETS = Object.freeze({
  forest: { to: "hollow", way: "find", look: "lamp", spots: [[150, 640], [900, 260], [800, 800]],
    riddle: "Three lights fell asleep in this forest. Find them and wake them up, and the arch will remember the way.", each: ["One light is awake. Two are still asleep.", "Two lights are awake. One more!"] },
  coast: { to: "grotto", way: "shells", look: "shell", after: "lamp", spots: [[566, 326], [700, 330], [576, 402], [706, 398]], order: [2, 0, 3, 1], sizes: [.86, 1.34, .64, 1.1],
    riddle: "There are four closed shells on the sand, and no two are the same size. “A pearl starts out small. Wake them the way it grows.”", wrong: "The shells snap shut again. A pearl doesn’t grow like that.", each: ["The smallest shell opens. There’s a pearl inside!", "A bigger pearl!", "Three shells are open. One more!"] },
  meadow: { to: "skyrise", way: "sun", look: "sun", spots: [[920, 560], [520, 810], [150, 540], [760, 170]], order: [0, 1, 2, 3],
    riddle: "There are four old sunstones in this meadow. “Begin where the sun gets up. Go on to where it stands at noon. Then to where it goes to bed. And end where it never goes at all.”", wrong: "The stones go dark again. That’s not the way the sun walks.", each: ["The stone in the east glows.", "The stone in the south glows too.", "Three stones. Where does the sun never go?"] },
  ridge: { to: "crown", way: "fire", look: "fire", spots: [[190, 700], [980, 780], [652, 236], [320, 260]], time: 48,
    riddle: "Four fire bowls stand on this mountain. When the first one burns, you have 48 seconds to light the other three. Running helps.", each: ["The fire is burning. Run!", "Two fires. Keep going!", "Three! One more!"], wrong: "The first fire went out, and it took the others with it. Try again." },
  fen: { to: "moonwell", way: "wisp", look: "wisp", spots: [[604, 640], [500, 655], [330, 610], [240, 640], [500, 640], [585, 430], [630, 250], [820, 332], [940, 344]],
    riddle: "A little piece of moonlight got lost in the fen. It’s afraid of the dark, but it will fly ahead if somebody walks with it. Bring it home to this arch.", each: ["The little light flies ahead of you. Follow it!"] },
});
export const secretOf = map => SECRETS[map] || null;
export const isOpen = (save, map) => Boolean(save.opened?.includes(map));
export const cleanOpened = source => [...new Set((Array.isArray(source) ? source : []).filter(map => Object.hasOwn(SECRETS, map)))];
// The region a hidden place belongs to, or the map itself.
export const homeOf = map => Object.keys(SECRETS).find(k => SECRETS[k].to === map) || map;
