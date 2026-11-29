import {readdir,readFile} from 'node:fs/promises';
import {join,relative} from 'node:path';
// Check the live game's authored copy while runtime normalization also covers
// imported records and dynamically supplied text. Legacy paths stay unchanged.
export async function assertPlayerVocabulary(root='v2') {
  const invalid=[];
  async function visit(directory){
    for(const entry of await readdir(directory,{withFileTypes:true})){
      const path=join(directory,entry.name);
      if(entry.isDirectory())await visit(path);
      else if(/\.(?:js|mjs|html)$/.test(entry.name)&&entry.name!=='vocabulary.js'){
        const source=await readFile(path,'utf8');
        if(/\bminaris?\b/i.test(source))invalid.push(relative(root,path));
      }
    }
  }
  await visit(root);
  if(invalid.length)throw Error('Official spelling is Monari (M-O-N-A-R-I). Correct player-facing vocabulary in: '+invalid.join(', '));
}
