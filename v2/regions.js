import {PLANS} from './maps/plans.js';
import {tallGrass,walkable} from './maps/build.js';
// Beta region names/layouts are original demo material, not franchise canon.
// The layout of each region lives in maps/plans.js; this is what lives there.
const point=([x,y])=>Object.freeze({x,y});
const place=(id,name,more={})=>{const p=PLANS[id];return{name,spawn:point(p.spawn),landmarks:Object.fromEntries(Object.entries(p.marks).map(([k,at])=>[k,point(at)])),exits:p.exits,npcs:p.npcs,grass:p.grass.map(([x,y,rx,ry])=>[x-rx,y-ry,rx*2,ry*2]),...more};};
export const REGIONS = Object.freeze({
 town:place('town','Starter Town'),
 forest:place('forest','Soulwood Glade',{encounters:[['sproutodon',28],['pufflet',27],['miko',20],['voltkit',15],['flarepaw',10],['fernix',9],['boltling',7],['vivix-flora',7],['mosslet',5],['lunyx',4],['nubin',26],['mossprig',24],['duskle',14],['thornfawn',10],['fernling',4]],levels:[5,9]}),
 coast:place('coast','Prism Coast',{encounters:[['droplet',35],['pangnor',28],['voltkit',22],['pufflet',15],['foamlet',24],['corali',7],['stellison',6],['tidelet',8],['aquari',5],['celphin',2,'legend'],['serpentide',1,'legend'],['boltit',24],['reedstep',13],['nubin',12],['splashit',12]],levels:[7,11]}),
 meadow:place('meadow','Sunpetal Meadow',{encounters:[['budzap',24],['bloomfawn',22],['glintcub',22],['sparail',18],['pufflet',14],['fernix',16],['voltabby',8],['kitserah',6],['monarum',5],['solynx',4],['sylphox',7],['puffri',6],['zephyroo',5],['lunaire',4],['halotus',2,'legend'],['vivix-light',2,'legend'],['aurelle',2,'legend'],['mossprig',18],['nubin',14],['boltit',12],['veltin',9],['pinmant',11],['thornfawn',8],['breezfur',11],['lumikid',4]],levels:[9,13]}),
 ridge:place('ridge','Cinder Ridge',{encounters:[['chipcub',30],['lavyke',25],['sparail',20],['pangnor',15],['flarepaw',10],['gemora',12],['spinlet',9],['voltiger',6],['quartzen',5],['flareodon',5],['mosslet',6],['voltrix',4],['ashkin',28],['pebblit',28],['coalboar',13],['rubblet',12],['duskle',12],['frostkit',14],['cindralis',11],['ignirith',4],['rhinkit',5],['joltling',4],['gravlet',2,'legend']],levels:[12,17]}),
 fen:place('fen','Aether Fen',{encounters:[['nimbli',20],['duskhare',24],['zapolotl',25],['lambeau',23],['droplet',8],['gemora',9],['prismaris',7],['wispiki',5],['shadynt',11],['vivix-dark',5],['lunepi',6],['pyrumew',4],['noctyst',4],['ragrin',5],['glacia',2,'legend'],['mu',1,'legend'],['shadowkit',24],['cosmit',22],['peblune',18],['frostkit',16],['duskle',14],['noctolin',11],['kryss',11],['lunaraft',10],['mistowl',11],['chronibun',8],['nebul',12],['arclaw',8]],levels:[14,19]}),
 verge:place('verge','Quiet Between'),
});
export const regionId=id=>Object.hasOwn(REGIONS,id)?id:'town';
export const region=id=>REGIONS[regionId(id)];
export const regionWalkable=(map,x,y)=>walkable(regionId(map),x,y);
// Wild Monari live in the tall grass you can see, and nowhere else.
export const inHabitat=(map,x,y)=>tallGrass(regionId(map),x,y);
// A habitat keeps pace with whoever explores it, up to its own limit, so there is
// always a fair fight nearby and the far regions stay the wild ones.
const WILD_LIMIT={forest:26,coast:30,meadow:36,ridge:46,fen:58};
export const wildLevel=(map,rolled,lead)=>Math.max(rolled,Math.min(WILD_LIMIT[map]||20,lead-2+rolled%4));
// A third value of 'legend' keeps a Monari out of the grass until the story is finished.
export function rollEncounter(map,random=Math.random,legends=false){const r=region(map);if(!r.encounters)return null;const wild=r.encounters.filter(([,,when])=>!when||legends);const total=wild.reduce((n,[,w])=>n+w,0);let pick=Math.max(0,Math.min(.999999,random()))*total;let id=wild.at(-1)[0];for(const [candidate,w]of wild){pick-=w;if(pick<0){id=candidate;break;}}return {id,level:r.levels[0]+Math.floor(Math.max(0,Math.min(.999999,random()))*(r.levels[1]-r.levels[0]+1)),bondLevel:1,map:regionId(map)};}
