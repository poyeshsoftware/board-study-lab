-- Execute from the folder containing both CSV files.
CREATE OR REPLACE TEMP VIEW events AS
  SELECT * FROM read_csv('ereignisse.csv',header=true,
       columns={'game':'VARCHAR','arrived':'INTEGER','seq':'INTEGER','payload':'VARCHAR'});
CREATE OR REPLACE TEMP VIEW expected AS
  SELECT * FROM read_csv('soll.csv',header=true,
       columns={'game':'VARCHAR','last_seq':'INTEGER'});

-- A bad key is an input contract violation. Stop rather than grouping unknowns.
SELECT CASE WHEN
  EXISTS (SELECT 1 FROM expected WHERE game IS NULL OR last_seq IS NULL OR last_seq < 1)
  OR EXISTS (SELECT game FROM expected GROUP BY game HAVING count(*) > 1)
  OR EXISTS (SELECT game, arrived FROM events GROUP BY game, arrived HAVING count(*) > 1)
  OR EXISTS (SELECT 1 FROM events LEFT JOIN expected USING(game)
      WHERE last_seq IS NULL OR seq IS NULL OR seq NOT BETWEEN 1 AND last_seq
      OR arrived IS NULL OR payload IS NULL)
  THEN error('Check keys, arrival order, range and payload') ELSE 'ok' END AS contract;

CREATE OR REPLACE TEMP VIEW slots AS
  WITH wanted AS (
    SELECT game, unnest(range(1, last_seq+1)) AS seq FROM expected
  )
  SELECT game,seq,count(e.arrived) AS copies,count(DISTINCT e.payload) AS variants,
         min(e.arrived) AS first_seen, min(e.payload) AS sample
  FROM wanted LEFT JOIN events e USING(game,seq)
  GROUP BY game,seq;

CREATE OR REPLACE TEMP VIEW diagnostics AS
  WITH ordered AS (
    SELECT *,max(first_seen) OVER (PARTITION BY game ORDER BY seq
              ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS prior_latest
    FROM slots
  )
  SELECT game,
    count(*) FILTER (WHERE copies=0) AS missing,
    count(*) FILTER (WHERE variants>1) AS conflicts,
    sum(copies-variants)::INTEGER AS retries,
    count(*) FILTER (WHERE first_seen<prior_latest) AS early
  FROM ordered GROUP BY game;
SELECT * FROM diagnostics ORDER BY game;
-- min(payload) is safe only AFTER excluding every ambiguous match.
SELECT game, string_agg(sample,' ' ORDER BY seq) AS stream
FROM slots JOIN diagnostics USING(game) WHERE missing=0 AND conflicts=0
GROUP BY game ORDER BY game;
