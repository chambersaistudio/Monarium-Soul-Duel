-- The Aether type is called Cosmic (creator, Dec 29 2026). Safe to run again.
ALTER TABLE monari_intake_entries DROP CONSTRAINT IF EXISTS valid_element_1;
ALTER TABLE monari_intake_entries DROP CONSTRAINT IF EXISTS valid_element_2;
UPDATE monari_intake_entries SET element_1 = 'Cosmic' WHERE element_1 = 'Aether';
UPDATE monari_intake_entries SET element_2 = 'Cosmic' WHERE element_2 = 'Aether';
UPDATE monari_codex_entries SET element_1 = 'Cosmic' WHERE element_1 = 'Aether';
UPDATE monari_codex_entries SET element_2 = 'Cosmic' WHERE element_2 = 'Aether';
ALTER TABLE monari_intake_entries ADD CONSTRAINT valid_element_1 CHECK (element_1 IS NULL OR element_1 IN ('Neutral','Fire','Water','Flora','Wind','Thunder','Stone','Steel','Light','Dark','Cosmic','Ice'));
ALTER TABLE monari_intake_entries ADD CONSTRAINT valid_element_2 CHECK (element_2 IS NULL OR element_2 IN ('Neutral','Fire','Water','Flora','Wind','Thunder','Stone','Steel','Light','Dark','Cosmic','Ice'));
