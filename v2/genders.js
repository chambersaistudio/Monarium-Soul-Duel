// Boy, girl or neither. It never changes a number: it is who a Monari is, and one day
// what it looks like (Glacia's girls are pink and her boys will be blue).
import { glyph } from "./chips.js";
// Lines the creator's writing already calls he or she.
const BOYS = ["flarepaw", "droplet", "sproutodon", "umbrelette", "miko", "wispiki", "duskhare", "lavyke", "voltiger", "flareodon"];
const GIRLS = ["glacia", "solynx", "kitserah", "aquari"];
// Living crystal, spirits and things older than the question.
const NEITHER = ["mu", "luminox", "quartzen", "prismaris", "noctyst", "nimbli", "shadynt", "stellison", "halotus", "ragrin", "peblune", "cosmit", "lumikid", "nebul", "ignirith"];
export const gendersOf = id => BOYS.includes(id) ? ["male"] : GIRLS.includes(id) ? ["female"] : NEITHER.includes(id) ? ["none"] : ["male", "female"];
export const rollGender = (id, random = Math.random) => { const all = gendersOf(id); return all[Math.min(all.length - 1, Math.floor(random() * all.length))]; };
// A partner from before there were genders always gets the same answer.
export function genderOf(id, record) {
  const all = gendersOf(id); if (all.includes(record?.gender)) return record.gender;
  let sum = 0; for (const c of String(record?.instanceId || id)) sum = (sum * 31 + c.charCodeAt(0)) >>> 0; return all[sum % all.length];
}
export const GENDER_WORDS = { male: "Male", female: "Female", none: "No gender" };
export const genderMark = gender => gender === "none" ? "" : '<span class="gender is-' + gender + '" role="img" aria-label="' + GENDER_WORDS[gender] + '">' + glyph(gender) + '</span>';
export const genderChip = gender => '<span class="chip chip-gender is-' + gender + '"><i>' + glyph(gender) + '</i><b>' + GENDER_WORDS[gender] + '</b></span>';
export const genderFacts = id => { const all = gendersOf(id); return all.length > 1 ? '<span class="chip chip-gender"><i>' + glyph("male") + '</i><i>' + glyph("female") + '</i><b>Male or female</b></span>' : genderChip(all[0]); };
