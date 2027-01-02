// What everybody does once their scene is over (creator, Jan 1): "it doesn't always work
// logically for every scene". Nobody walks off by default any more: every person of every beat
// has a line here, and tools/story-after.test.ts fails when one is missing or can't be true.
//   home    they live on this map: back to their usual place
//   next    the next beat needs them right here
//   walk    they leave on foot       run   they leave in a hurry
//   gone    a scene already showed them leaving (`off` in shows.js), so nobody sees them again
//   travel  the player is the one who leaves
//   { stay: 'words' }  they stay where they are until the story has them somewhere else, and say this
//                      when they are spoken to. `nap`: asleep, once the player isn't close by any more.
export const AFTER = Object.freeze({
  hello: { ellis: 'home', tamara: 'home' },
  spar: { renzo: 'home' },
  scan: { ellis: 'home', amari: 'home' },
  cages: { order: 'gone' },
  taren: { taren: { stay: 'Zzz… five more minutes, Mosslet…', awake: 'You fight well. Go see Marina on Prism Coast. I’m going to sit down for a second.', nap: true } },
  amari: { amari: 'home' },
  lamp: { sera: 'home' },
  erix: { erix: 'home' },
  marina: { marina: { stay: 'I’m keeping an eye on the water, in case the Order builds another tower. Say hi to Vaela for me!' } },
  sleepers: { iris: 'home' },
  amir: { amir: 'home' },
  vaela: { vaela: { stay: 'I’ll stay until I’m sure the meadow is safe. Go and find Cade. I’m not worried. I’m only asking.' } },
  darcel: { marcel: 'next' },
  dirty: { marcel: 'walk' },
  cade: { cade: { stay: 'I’m not tired! I’m just… guarding this spot. With my legs. Go see Zyren!' } },
  lea: { lea: 'home' },
  dwayne: { dwayne: 'gone' },
  moon: { moon: { stay: 'I’m going to sit here for a while. It’s nice when nobody needs me to find anything.' } },
  zyren: { zyren: 'run' },
  siege: { renzo: { stay: 'We’ve got the bridge. Keep going!' }, amari: { stay: 'Nobody’s getting past us. Go!' }, erix: { stay: 'That’s seven. Two more to go.' }, order: 'gone' },
  station: { order: 'gone', ellis: { stay: 'I’m fine, I promise. Don’t worry about me. Go!' } },
  lucian: { lucian: 'gone' },
  five: { marina: 'travel', cade: 'travel', taren: 'travel', vaela: 'travel', zyren: 'travel', amari: 'travel', erix: 'travel' },
  last: { lucian: 'next' },
  night: { lucian: 'travel' },
  home: { ellis: 'home', renzo: 'home', amari: 'home', erix: 'walk', amir: 'walk', marina: 'walk', cade: 'walk' },
});
