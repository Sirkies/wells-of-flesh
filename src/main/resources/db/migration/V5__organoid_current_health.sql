-- Breaths an organoid has left, next to the breaths it can have at most.
--
-- The existing health column is that maximum, recomputed from the neighbours
-- every time the board changes. Damage needs somewhere to persist between
-- those recomputations. Every organoid so far is unhurt, so it starts full.

ALTER TABLE organoids ADD COLUMN current_health INTEGER;

UPDATE organoids SET current_health = health;

ALTER TABLE organoids ALTER COLUMN current_health SET NOT NULL;
