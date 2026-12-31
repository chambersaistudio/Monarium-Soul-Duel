import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore
import { resumeAt, stepIn } from '../v2/account-door.js';

const waiting={signUp:{status:'missing_requirements',emailAddress:'a@example.com',unverifiedFields:['email_address']},signIn:{status:null}},nobody={signUp:{status:null},signIn:{status:null}};
test('coming back with a code goes straight to where the code is typed in',()=>{
  assert.equal(resumeAt(waiting,'','#/create/verify-email-address'),'#/create/verify-email-address','the page was thrown away');
  assert.equal(resumeAt(waiting,'',''),'#/create/verify-email-address','closed by mistake and opened again');
  assert.equal(resumeAt({signUp:{status:null},signIn:{status:'needs_first_factor'}},'','#/factor-one'),'#/factor-one');
});
test('a step nobody waits for any more starts over instead of showing a dead form',()=>{
  assert.equal(resumeAt(nobody,'#/create/verify-email-address',''),'');assert.equal(resumeAt(nobody,'','#/factor-one'),'');assert.equal(resumeAt(null,'',''),'');
  assert.equal(resumeAt(nobody,'','#/create'),'#/create');
});
test('coming back from Google or Twitch is finished first, whatever else was going on',()=>{
  assert.equal(resumeAt(waiting,'#/sso-callback?after=1',''),'#/sso-callback?after=1');
});
test('only the sign-in steps count as one',()=>{
  for(const bad of ['','#','#top','#//evil.com','#/javascript:alert(1)','https://x.y/#/create'])assert.equal(stepIn(bad),'');
});
