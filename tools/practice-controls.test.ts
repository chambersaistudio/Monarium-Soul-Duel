import assert from 'node:assert/strict';
import test,{before} from 'node:test';
Object.assign(globalThis,{Image:class{},Audio:class{play(){return Promise.resolve();}pause(){}},document:{addEventListener(){}}});
let Duel:any,monari:any;
before(async()=>{({Duel}=await import('../v2/duel.js'));({monari}=await import('../v2/data.js'));});
const events={hint(){},finish(){}};
const advance=(d:any,seconds:number)=>{for(let i=0;i<seconds*120;i++)d.update(1/120);};
const create=(settings:any,kind='practice')=>new Duel('flarepaw','droplet',kind,events,[],{practice:settings,random:()=>.5});
test('infinite resources and no cooldowns support repeated techniques while preserving animation locks',()=>{
 const d=create({behavior:'idle',enemy:{infiniteHP:true},player:{level:100,infiniteAura:true,infiniteBurst:true,noCooldowns:true}});
 for(let n=0;n<5;n++){assert.ok(d.move('tech0'));assert.equal(d.p.aura,100);assert.equal(d.p.cooldowns[0],0);const action=d.p.act;assert.equal(d.move('tech0'),false);assert.equal(d.p.act,action);advance(d,4);assert.equal(d.p.act,null);}
 for(let n=0;n<2;n++){assert.ok(d.move('signature'));assert.equal(d.p.burst,100);advance(d,4);}
});
test('infinite HP survives direct lethal hits and ongoing damage, and an idle opponent does not act',()=>{
 const d=create({behavior:'idle',enemy:{infiniteHP:true}});d.move('strike');advance(d,10);assert.equal(d.e.hp,d.e.max);assert.equal(d.e.act,null);assert.equal(d.beat,0);
 d.e.conditions.burn={left:10};d.e.hp=1;advance(d,.2);assert.equal(d.over,'');assert.ok(d.e.hp>0);
});
test('levels and individual stats affect real combat without mutating species or campaign encounters',()=>{
 const original=structuredClone(monari.flarepaw.stats),settings={player:{level:80,bondLevel:10,stats:{hp:900,attack:999,speed:999},burst:100,aura:12},enemy:{level:3},speed:.5};
 const d=create(settings);assert.equal(d.p.level,80);assert.equal(d.e.level,3);assert.equal(d.p.max,1119);assert.equal(d.p.stats.attack,999);assert.equal(d.p.aura,12);assert.equal(d.p.burst,100);assert.deepEqual(monari.flarepaw.stats,original);
 const campaign=create({...settings,player:{...settings.player,infiniteHP:true,infiniteAura:true}},'wild');assert.equal(campaign.practice,null);assert.notEqual(campaign.p.level,80);assert.equal(campaign.p.stats.attack,original.attack);assert.equal(campaign.p.aura,85);assert.ok(!campaign.p.practice);
 const replay=create(settings);assert.equal(replay.p.level,d.p.level);assert.equal(replay.p.hp,d.p.max);assert.equal(replay.p.burst,100);
});
test('training speed scales simulation and guard dummy uses normal validated guard actions',()=>{
 const slow=create({speed:.5,behavior:'idle'}),normal=create({behavior:'idle'});advance(slow,2);advance(normal,2);assert.ok(Math.abs(normal.clock-2*slow.clock)<.02);
 const guard=create({behavior:'guard',enemy:{infiniteAura:true}});guard.started=true;advance(guard,.1);assert.equal(guard.e.act.move,'guard');
});
