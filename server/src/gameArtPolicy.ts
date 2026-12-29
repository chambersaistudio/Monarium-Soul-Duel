export const ART_SCOPE = 'first-rift-test';
export const ART_IDS = ['flarepaw','droplet','sproutodon','umbrelette','miko','voltkit','pangnor','pufflet','uvee','uvee-astral','sparail','budzap','bloomfawn','duskhare','chipcub','glintcub','lavyke','nimbli','zapolotl','lambeau'];
// Keep equal to THIN in v2/art-settings.js: what each older drawing is missing to match the shared black line.
const THIN: Record<string,number> = {sproutodon:3,pangnor:3,uvee:3,'uvee-astral':3,nimbli:3,pufflet:2,voltkit:2,bloomfawn:2,budzap:2,glintcub:2,lavyke:2};
export const DEFAULT_OUTLINES = Object.fromEntries(ART_IDS.map(id=>[id,THIN[id]||0]));
export function validateOutlinePatch(value: unknown): Record<string, number> {
  if(!value || typeof value!=='object'||Array.isArray(value))throw Error('Supply outline settings.');
  const result:Record<string,number>={};
  for(const [key,n]of Object.entries(value)){
    if(!ART_IDS.includes(key)||!Number.isInteger(n)||Number(n)<0||Number(n)>6)throw Error('Outline values must be integers from 0 to 6 for a registered Monari or form.');
    result[key]=Number(n);
  }
  if(!Object.keys(result).length)throw Error('Choose at least one outline setting.');
  return result;
}
