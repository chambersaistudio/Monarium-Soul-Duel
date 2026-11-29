export const ART_SCOPE = 'first-rift-test';
export const ART_IDS = ['flarepaw','droplet','sproutodon','umbrelette','miko','voltkit','pangnor','pufflet','uvee','uvee-astral','sparail','budzap','bloomfawn','duskhare','chipcub','glintcub','lavyke','nimbli','zapolotl','lambeau'];
export const DEFAULT_OUTLINES = Object.fromEntries(ART_IDS.map(id=>[id,['sproutodon','umbrelette','miko','pangnor'].includes(id)?3:0]));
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
