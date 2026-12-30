import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {createSessionCheck,issuerOf} from '../server/src/session.js';
const issuer='https://clerk.example.com',{publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048}),other=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),kid:'k1'} as any,b=(o:any)=>Buffer.from(JSON.stringify(o)).toString('base64url');
const token=(claims:any={},{key=privateKey,head={alg:'RS256',kid:'k1'}}:any={})=>{const t=Date.now()/1000,text=b(head)+'.'+b({iss:issuer,sub:'user_abc123DEF',exp:t+60,nbf:t-5,azp:'https://game.example',...claims});return text+'.'+sign('RSA-SHA256',Buffer.from(text),key).toString('base64url');};
test('the publishable key names the sign-in service, and nonsense does not',()=>{
 assert.equal(issuerOf('pk_test_'+Buffer.from('clerk.example.com$').toString('base64')),issuer);for(const bad of ['','sk_live_abc','pk_live_','pk_test_'+Buffer.from('evil.com/x?$').toString('base64')])assert.equal(issuerOf(bad),'');
});
test('only a fresh token, signed by our service for our page, says who is playing',async()=>{
 let asked=0;const check=createSessionCheck({issuer,allowed:o=>o==='https://game.example',load:async()=>{asked++;return [jwk];}});
 assert.equal(await check(token()),'user_abc123DEF');assert.equal(await check(token()),'user_abc123DEF');assert.equal(asked,1,'keys are remembered');
 const t=Date.now()/1000;for(const [why,bad] of Object.entries({expired:token({exp:t-60}),early:token({nbf:t+120}),issuer:token({iss:'https://clerk.evil.com'}),page:token({azp:'https://evil.example'}),forged:token({},{key:other.privateKey}),none:token({},{head:{alg:'none',kid:'k1'}}),hmac:token({},{head:{alg:'HS256',kid:'k1'}}),sub:token({sub:'admin'}),pending:token({sts:'pending'}),empty:'',junk:'a.b.c'}))await assert.rejects(check(bad),undefined,why);
 for(let i=0;i<20;i++)await assert.rejects(check(token({},{head:{alg:'RS256',kid:'x'+i}})));assert.ok(asked<=2,'made-up key names do not send us asking again');
 const body=token().split('.');body[1]=b({iss:issuer,sub:'user_someoneelse',exp:t+60});await assert.rejects(check(body.join('.')),undefined,'changed on the way');
});
