import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const ui=readFileSync('v2/ui.css','utf8'),style=readFileSync('v2/style.css','utf8'),main=readFileSync('v2/main.js','utf8');
test('a talk box grows with its words instead of hiding its buttons',()=>{
 assert.doesNotMatch(style,/\.dialog \.sheet\s*\{[^}]*max-height:\s*\d+vh/);
 assert.doesNotMatch(ui,/\.dialog-body\s*\{[^}]*max-height/);});
test('the person keeps their own side of the box when it sits closer together',()=>{
 assert.match(ui,/#overlay\.fit-tight\.dialog \.sheet[^{]*\{padding-left:192px\}/);});
test('every box is fitted to the screen, now and whenever it changes',()=>{
 assert.match(main,/fitSheet\(/);assert.match(main,/keepFitting\(overlay\)/);});
test('moves only stand side by side where a whole one fits',()=>{assert.match(ui,/fit-wide \.split-main :is\(\.mvs,\.switches\)\{[^}]*auto-fit,minmax\(min\(100%,262px\),1fr\)/);});
