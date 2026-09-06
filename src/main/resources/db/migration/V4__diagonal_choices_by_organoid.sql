-- Identify a locked diagonal choice by the organoids involved rather than by
-- the cells they sit on.
--
-- Keyed by cell, tearing off the chosen organoid and putting a new one on the
-- same square re-applied the old answer to a die the player never chose, and no
-- prompt was raised. Organoid ids make a replacement what it actually is: a
-- different organoid, and so a question to ask again.
--
-- Existing answers are carried over by looking up the organoid that currently
-- occupies each recorded cell. Correlated subqueries rather than UPDATE ... FROM,
-- because these migrations also run on H2 locally and in tests.

ALTER TABLE diagonal_choices ADD COLUMN first_organoid_id BIGINT;
ALTER TABLE diagonal_choices ADD COLUMN second_organoid_id BIGINT;
ALTER TABLE diagonal_choices ADD COLUMN target_organoid_id BIGINT;

UPDATE diagonal_choices
SET first_organoid_id = (
        SELECT o.id FROM organoids o
        WHERE o.character_id = diagonal_choices.character_id
          AND o.x = diagonal_choices.first_x AND o.y = diagonal_choices.first_y
    ),
    second_organoid_id = (
        SELECT o.id FROM organoids o
        WHERE o.character_id = diagonal_choices.character_id
          AND o.x = diagonal_choices.second_x AND o.y = diagonal_choices.second_y
    ),
    target_organoid_id = (
        SELECT o.id FROM organoids o
        WHERE o.character_id = diagonal_choices.character_id
          AND o.x = diagonal_choices.target_x AND o.y = diagonal_choices.target_y
    );

-- An answer whose cells no longer hold organoids describes nothing, and would
-- have been ignored under the old scheme too. It is simply asked again.
DELETE FROM diagonal_choices
WHERE first_organoid_id IS NULL
   OR second_organoid_id IS NULL
   OR target_organoid_id IS NULL;

ALTER TABLE diagonal_choices ALTER COLUMN first_organoid_id SET NOT NULL;
ALTER TABLE diagonal_choices ALTER COLUMN second_organoid_id SET NOT NULL;
ALTER TABLE diagonal_choices ALTER COLUMN target_organoid_id SET NOT NULL;

ALTER TABLE diagonal_choices DROP COLUMN first_x;
ALTER TABLE diagonal_choices DROP COLUMN first_y;
ALTER TABLE diagonal_choices DROP COLUMN second_x;
ALTER TABLE diagonal_choices DROP COLUMN second_y;
ALTER TABLE diagonal_choices DROP COLUMN target_x;
ALTER TABLE diagonal_choices DROP COLUMN target_y;

CREATE INDEX idx_diagonal_choices_first ON diagonal_choices (first_organoid_id);
