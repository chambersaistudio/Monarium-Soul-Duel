import { migratePartners } from "./progression.js";

// Keep every existing partner and its progress when Amari gets his story bond.
export function bindAmariPartner(save) {
  if (save.avatar !== "amari") return save;
  const joined = !save.team.includes("umbrelette");
  save.team = ["umbrelette", ...save.team.filter(id => id !== "umbrelette")];
  save.starter = "umbrelette";
  if (joined || !save.active) save.active = "umbrelette";
  save.stage = Math.max(1, save.stage);
  save.partners = migratePartners(save.team, save.starter, save.partners);
  return save;
}
