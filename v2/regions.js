import {PLANS} from './maps/plans.js';
import {tallGrass,deepGrass,walkable} from './maps/build.js';
import {RARITIES,rarityOf} from './rarity.js';
// Beta region names/layouts are original demo material, not franchise canon.
// The layout of each region lives in maps/plans.js; this is what lives there.
const point=([x,y])=>Object.freeze({x,y});
const place=(id,name,more={})=>{const p=PLANS[id];return{name,spawn:point(p.spawn),landmarks:Object.fromEntries(Object.entries(p.marks).map(([k,at])=>[k,point(at)])),exits:p.exits,npcs:p.npcs,grass:p.grass.map(([x,y,rx,ry])=>[x-rx,y-ry,rx*2,ry*2]),...more};};
export const REGIONS = Object.freeze({
 town:place('town','Starter Town'),
 forest:place('forest','Soulwood Glade',{encounters:[['sproutodon',28],['pufflet',27],['miko',20],['voltkit',15],['flarepaw',10],['fernix',9],['boltling',7],['vivix-flora',7],['mosslet',5],['lunyx',4],['nubin',26],['mossprig',24],['duskle',14],['thornfawn',10],['fernling',4],['verdantis',8]],levels:[5,9]}),
 coast:place('coast','Prism Coast',{encounters:[['droplet',35],['pangnor',28],['voltkit',22],['pufflet',15],['foamlet',24],['corali',7],['stellison',6],['tidelet',8],['aquari',5],['celphin',2],['serpentide',1],['boltit',24],['reedstep',13],['nubin',12],['splashit',12],['pebblit',18],['peblune',12]],levels:[7,11]}),
 meadow:place('meadow','Sunpetal Meadow',{encounters:[['budzap',24],['bloomfawn',22],['glintcub',22],['sparail',18],['pufflet',14],['fernix',16],['voltabby',8],['kitserah',6],['monarum',5],['solynx',4],['sylphox',7],['puffri',6],['zephyroo',5],['lunaire',4],['halotus',2],['vivix-light',2],['aurelle',2],['mossprig',18],['nubin',14],['boltit',12],['veltin',9],['pinmant',11],['thornfawn',8],['breezfur',11],['lumikid',4],['verdantis',7]],levels:[9,13]}),
 ridge:place('ridge','Cinder Ridge',{encounters:[['chipcub',30],['lavyke',25],['sparail',20],['pangnor',15],['flarepaw',10],['gemora',12],['spinlet',9],['voltiger',6],['quartzen',5],['flareodon',5],['mosslet',6],['voltrix',4],['smokub',14],['ossiflare',5],['razlit',3],['ashkin',28],['pebblit',28],['coalboar',13],['rubblet',12],['duskle',12],['frostkit',14],['cindralis',11],['ignirith',4],['rhinkit',5],['joltling',4],['gravlet',2]],levels:[12,17]}),
 fen:place('fen','Aether Fen',{encounters:[['nimbli',20],['duskhare',24],['zapolotl',25],['lambeau',23],['droplet',8],['gemora',9],['prismaris',7],['wispiki',5],['shadynt',11],['vivix-dark',5],['lunepi',6],['pyrumew',4],['noctyst',4],['ragrin',5],['glacia',2],['mu',1],['shadowkit',24],['cosmit',22],['peblune',18],['frostkit',16],['duskle',14],['noctolin',11],['kryss',11],['lunaraft',10],['mistowl',11],['chronibun',8],['nebul',12],['arclaw',8]],levels:[14,19]}),
 verge:place('verge','Quiet Between'),
 // The hidden places (secrets.js): `home` is the region around them, and its rare ones live here too.
 hollow:place('hollow','Hollow Root',{home:'forest',encounters:[['nimbli',6],['vivix',4],['wispiki',5]],levels:[22,27]}),
 grotto:place('grotto','Pearl Grotto',{home:'coast',levels:[25,30]}),
 skyrise:place('skyrise','Skyrise Garden',{home:'meadow',encounters:[['prismaris',5]],levels:[29,34]}),
 crown:place('crown','Ember Crown',{home:'ridge',encounters:[['inferx',2]],levels:[34,39]}),
 moonwell:place('moonwell','The Moonwell',{home:'fen',levels:[38,43]}),
});
export const regionId=id=>Object.hasOwn(REGIONS,id)?id:'town';
export const region=id=>REGIONS[regionId(id)];
export const regionWalkable=(map,x,y)=>walkable(regionId(map),x,y);
// Wild Monari live in the tall grass you can see, and nowhere else.
export const inHabitat=(map,x,y)=>tallGrass(regionId(map),x,y);
// A habitat keeps pace with whoever explores it, up to its own limit, so there is
// always a fair fight nearby and the far regions stay the wild ones.
const WILD_LIMIT={forest:26,coast:30,meadow:36,ridge:46,fen:58,hollow:48,grotto:54,skyrise:60,crown:68,moonwell:76};
export const inDeep=(map,x,y)=>deepGrass(regionId(map),x,y);
export const wildLevel=(map,rolled,lead)=>Math.max(rolled,Math.min(WILD_LIMIT[map]||20,lead-2+rolled%4));
// How often each rarity steps out of the grass (the creator's rule, Dec 31: the rarer, the
// harder to find). Out of 100 meetings: Common, Rare, Super Rare, Ultra Rare. An Ultra Rare is
// never met out in the open, only in the hidden places, and mostly in the deep grass there.
// What a tier doesn't have here goes to the others. Legendary ones are never simply wild.
const ODDS={forest:[72,25,3,0],coast:[68,28,4,0],meadow:[64,31,5,0],ridge:[60,34,6,0],fen:[56,37,7,0],hidden:[0,52,46,2],deep:[0,24,66,10]};
// Everybody who can be met on a map right now, with the chance of each: [id, chance, rarity].
export function wildOf(map,deep=false){
 const r=region(map),home=r.home;if(!home&&!r.encounters)return[];
 const odds=[...(home?deep?ODDS.deep:ODDS.hidden:ODDS[regionId(map)])],live=[...(home?REGIONS[home].encounters:[]),...(r.encounters||[])].map(([id,w])=>{const t=RARITIES.indexOf(rarityOf(id));return[id,t>2?Math.sqrt(w):w,t];}).filter(([,,t])=>odds[t]>0);
 // One or two Ultra Rares on a map don’t get the whole share between them: each stays hard to find.
 odds[3]*=Math.min(1,live.filter(([,,t])=>t===3).length/3);
 const has=odds.map((_,t)=>live.reduce((n,[,w,at])=>n+(at===t?w:0),0)),whole=odds.reduce((n,o,t)=>n+(has[t]?o:0),0);
 return live.map(([id,w,t])=>[id,odds[t]/whole*w/has[t],RARITIES[t]]);
}
// Where a Monari can be found, for the Codex: the names of the places.
export const homesOf=id=>Object.keys(REGIONS).filter(map=>wildOf(map,true).some(([one])=>one===id));
export function rollEncounter(map,random=Math.random,deep=false){const r=region(map),wild=wildOf(map,deep);if(!wild.length)return null;let pick=Math.max(0,Math.min(.999999,random()));let id=wild.at(-1)[0];for(const [candidate,w]of wild){pick-=w;if(pick<0){id=candidate;break;}}return {id,level:r.levels[0]+Math.floor(Math.max(0,Math.min(.999999,random()))*(r.levels[1]-r.levels[0]+1)),bondLevel:1,map:regionId(map)};}
