-- Run in a fresh ClickHouse Local process. Values keep their native types.
CREATE TABLE updates (
    id UInt64,
    name Nullable(String),
    city Nullable(String), city_clear Nullable(Bool),
    active Nullable(Bool), active_clear Nullable(Bool),
    score Nullable(Int32), score_clear Nullable(Bool),
    joined Nullable(Date), joined_clear Nullable(Bool)
) ENGINE = CoalescingMergeTree ORDER BY id;

CREATE VIEW current_rows AS
SELECT id, name,
    if(city_clear, NULL, city) AS current_city,
    if(active_clear, NULL, active) AS current_active,
    if(score_clear, NULL, score) AS current_score,
    if(joined_clear, NULL, joined) AS current_joined
FROM updates FINAL;

-- Start with an ordinary typed row, then clear only the four flagged fields.
INSERT INTO updates VALUES
    (1, 'John', 'London', false, true, false, 42, false, '2025-01-01', false);
INSERT INTO updates (id, city_clear, active_clear, score_clear, joined_clear)
VALUES (1, true, true, true, true);
INSERT INTO updates (id, name) VALUES (1, 'Jane');

SELECT * FROM current_rows FORMAT JSONEachRow;
SELECT throwIf(count() != 1 OR countIf(name = 'Jane' AND isNull(current_city)
    AND isNull(current_active) AND isNull(current_score) AND isNull(current_joined)) != 1,
    'A cleared field came back') FROM current_rows;

-- Every new value must also reset its flag, even for zero or false.
INSERT INTO updates (id, city, city_clear, active, active_clear, score, score_clear, joined, joined_clear)
VALUES (1, '', false, false, false, 0, false, '1970-01-01', false);
SELECT * FROM current_rows FORMAT JSONEachRow;
SELECT throwIf(count() != 1 OR countIf(name = 'Jane' AND current_city = ''
    AND current_active = false AND current_score = 0 AND current_joined = toDate('1970-01-01')) != 1,
    'A supplied value was lost') FROM current_rows;
