// Opponents who fight as a team: what they bring on purpose, and when they switch.
//
// Most opponents send the next Monari only when one faints. Somebody listed here
// plays support too: when a teammate is badly hurt the healer steps in, leaves
// Parting Gift behind, and the hurt one comes back to it.
// Zyren (creator, Jan 1): Stellison the jellyfish opens the duel, charges the floor with thunder, sings
// for the team and hands over to somebody who hits hard with it. It comes back when the floor is quiet.
// Everything they bring is a move that Monari can really learn; they just taught it early.
const BRINGS = {
  taren: { 'vivix-flora': ['vivix-flora-2', 'vivix-flora-sun-nap', 'parting-gift', 'rally-song'] },
  zyren: { stellison: ['ground-thunder', 'rally-song', 'stellison-1', 'stellison-0'] },
};
// `teamwork` is how many rescues a duel allows: one in the story, two later. There and back is two switches.
// Whoever opens with support has to get out first, so that team has one more.
export const limitOf = d => d.teamwork * 2 + (d.teamwork && setterOf(d) ? 1 : 0);
export const teamsUp = who => Object.hasOwn(BRINGS, who);
export const brings = (who, id) => { const moves = BRINGS[who]?.[id]; return moves ? { loadout: [...moves], known: [...moves] } : {}; };
const share = a => a.hp / a.max;
export const hurtMate = team => team.filter(a => a.hp > 0 && share(a) < .7).sort((a, b) => share(a) - share(b))[0];
const heals = a => a.techniques.some(t => t.gift);
// Somebody who charges the floor, in a team without a healer.
export const setterOf = d => { const team = [d.e, ...d.enemyBench]; return team.some(heals) ? null : team.find(a => a.hp > 0 && a.techniques.some(t => t.terrain)) || null; };
const floorOf = a => a.techniques.find(t => t.terrain);
export const charged = (d, setter, left = 0) => d.ground?.type === floorOf(setter).terrain && d.ground.left > left;
const rested = a => a.techniques.some((t, i) => t.gift && a.cooldowns[i] <= 0);
// Who should step in right now, or nothing.
export function stepsIn(d) {
  if (!d.teamwork || (d.switches || 0) >= limitOf(d)) return null;
  const setter = setterOf(d);
  if (setter) {
    const hitters = d.enemyBench.filter(a => a.hp > 0 && a.techniques.some(t => t.power && t.element.toLowerCase() === floorOf(setter).terrain));
    if (setter === d.e) return (charged(d, setter, 8) || share(setter) < .35) && (hitters.find(a => share(a) > .5) || hitters[0]) || null;
    return !charged(d, setter) && share(setter) > .45 && setter.cooldowns[setter.techniques.indexOf(floorOf(setter))] <= 0 && setter.aura >= floorOf(setter).cost ? setter : null;
  }
  const me = d.e, mates = d.enemyBench.filter(a => a.hp > 0 && heals(a) !== heals(me));
  if (!heals(me)) return share(me) < .5 && mates.find(a => share(a) > .45 && (rested(a) || d.gifts?.e)) || null;
  // The healer hands over once its gift is waiting, or when it has taken too much itself.
  return d.gifts?.e && hurtMate(mates) || share(me) < .4 && mates.filter(a => share(a) > .5).sort((a, b) => share(b) - share(a))[0] || null;
}
// When somebody faints, the next fighter steps up and the healer stays behind them for as long as it can.
export function lineUp(d) {
  if (!d.teamwork) return;
  d.enemyBench.sort((a, b) => (a.hp > 0 && heals(a)) - (b.hp > 0 && heals(b)));
}
export function switchIn(d) {
  const next = stepsIn(d); if (!next) return false;
  const bench = d.enemyBench, at = bench.indexOf(next);
  bench.splice(at, 1); bench.unshift(next);
  if (!d.relay("e")) return false;
  d.switches = (d.switches || 0) + 1; d.tell = ""; d.tellLeft = 0; d.brain = {}; d.ai = .7; d.rosterRevision++;
  const floor = setterOf(d) === d.e && !charged(d, d.e) ? d.e.techniques.findIndex((t, i) => t.terrain && d.e.cooldowns[i] <= 0) : -1;
  if (floor >= 0) { d.tell = 'tech' + floor; d.tellLeft = .45; return true; }
  // A healer was called for one reason.
  const gift = d.gifts?.e ? -1 : d.e.techniques.findIndex((t, i) => t.gift && d.e.cooldowns[i] <= 0);
  if (gift >= 0 && hurtMate(bench)) { d.tell = 'tech' + gift; d.tellLeft = .45; }
  return true;
}
