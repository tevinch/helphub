-- Use a fresh clickhouse local --tmp process. No existing tables are needed.
CREATE TABLE people_patches (
    id UInt64,
    name_patch Nullable(String),
    city_patch Nullable(String)
) ENGINE = CoalescingMergeTree ORDER BY id;

CREATE VIEW current_people AS
SELECT id,
       substring(nullIf(name_patch, ''), 2) AS name,
       substring(nullIf(city_patch, ''), 2) AS city
FROM people_patches FINAL;

-- Carry a presence flag through decoding. A full row sets both flags.
-- values() below stands in for a batch with these five typed columns.
INSERT INTO people_patches
SELECT id,
       if(has_name, ifNull(concat('=', name), ''), NULL),
       if(has_city, ifNull(concat('=', city), ''), NULL)
FROM values(
    'id UInt64, has_name UInt8, name Nullable(String), has_city UInt8, city Nullable(String)',
    (1, 1, 'John', 1, 'London'),
    (2, 1, 'Sam',  1, 'York')
);

-- Same encoder, two different patches. John loses his city, Lee keeps York.
INSERT INTO people_patches
SELECT id,
       if(has_name, ifNull(concat('=', name), ''), NULL),
       if(has_city, ifNull(concat('=', city), ''), NULL)
FROM values(
    'id UInt64, has_name UInt8, name Nullable(String), has_city UInt8, city Nullable(String)',
    (1, 0, NULL,  1, NULL),
    (2, 1, 'Lee', 0, NULL)
);

SELECT * FROM current_people ORDER BY id FORMAT JSONEachRow;
SELECT throwIf(count() != 2
    OR countIf(id = 1 AND name = 'John' AND isNull(city)) != 1
    OR countIf(id = 2 AND name = 'Lee' AND city = 'York') != 1,
    'Partial update mismatch') AS failures FROM current_people;

-- Equivalent pre-encoded patches. Omitted columns default to SQL NULL.
INSERT INTO people_patches (id, name_patch) VALUES (1, '=Jo');
INSERT INTO people_patches (id, city_patch) VALUES (2, '=');
SELECT throwIf(count() != 2
    OR countIf(id = 1 AND name = 'Jo' AND isNull(city)) != 1
    OR countIf(id = 2 AND name = 'Lee' AND city = '') != 1,
    'A clear was lost or an empty string was treated as NULL') AS failures
FROM current_people;

-- Exercise a later full replacement and a literal leading equals sign.
INSERT INTO people_patches VALUES (1, '=Jean', '=Montréal'), (2, '', '==Port');
SELECT * FROM current_people ORDER BY id FORMAT JSONEachRow;
SELECT throwIf(count() != 2
    OR countIf(id = 1 AND name = 'Jean' AND city = 'Montréal') != 1
    OR countIf(id = 2 AND isNull(name) AND city = '=Port') != 1,
    'Full update mismatch') AS failures FROM current_people;
