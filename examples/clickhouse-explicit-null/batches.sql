-- Separate scratch run for example.sql's storage convention.
-- Synthetic data with 10 million people. One update per id within each batch.
CREATE TABLE batch_patches (
    id UInt64,
    name_patch Nullable(String),
    city_patch Nullable(String)
) ENGINE = CoalescingMergeTree ORDER BY id;

CREATE VIEW batch_current AS
SELECT id,
       substring(nullIf(name_patch, ''), 2) AS name,
       substring(nullIf(city_patch, ''), 2) AS city
FROM batch_patches FINAL;

INSERT INTO batch_patches
SELECT number, concat('=Initial ', toString(number)), '=London'
FROM numbers(10000000);

-- First batch replaces both fields for 2 million people.
INSERT INTO batch_patches
SELECT number * 5, concat('=Updated ', toString(number * 5)), '=York'
FROM numbers(2000000);

-- Second batch explicitly clears their city and leaves their names alone.
INSERT INTO batch_patches (id, city_patch)
SELECT number * 5, '' FROM numbers(2000000);

SELECT count() AS people, countIf(isNull(city)) AS cleared,
       throwIf(people != 10000000 OR cleared != 2000000
           OR countIf(id % 5 = 0 AND isNull(city)
                      AND name = concat('Updated ', toString(id))) != 2000000
           OR countIf(id % 5 != 0 AND city = 'London'
                      AND name = concat('Initial ', toString(id))) != 8000000,
           'Wrong state after clear') AS failures
FROM batch_current;

-- Third batch writes half empty strings and half new cities.
INSERT INTO batch_patches (id, city_patch)
SELECT number * 5, if(number % 2 = 0, '=', '=Leeds') FROM numbers(2000000);

SELECT count() AS people, countIf(city = '') AS empty_strings, countIf(city = 'Leeds') AS restored,
       throwIf(people != 10000000 OR empty_strings != 1000000 OR restored != 1000000
           OR countIf(id % 5 = 0 AND city = if(id % 10 = 0, '', 'Leeds')
                      AND name = concat('Updated ', toString(id))) != 2000000
           OR countIf(id % 5 != 0 AND city = 'London'
                      AND name = concat('Initial ', toString(id))) != 8000000,
           'Wrong state after set') AS failures
FROM batch_current;
