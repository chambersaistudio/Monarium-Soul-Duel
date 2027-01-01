import {rate} from './balance-sim.ts';
const foes=['droplet','flarepaw','pangnor','miko','voltiger','sparail','lavyke','glacia','noctyst','solynx','cindralis','joltling'];
for(const [id,stage] of [['ignirith',1],['inferx',1],['inferx',3],['lavyke',1],['lavyke',3],['nebul',1],['lunaire',1],['umbrelette',3]] as any){let s=0;for(const f of foes)s+=(rate as any)({id,stage,level:60},{id:f,stage:stage>1?3:1,level:60},8);console.log(id,stage,Math.round(s/foes.length));}
