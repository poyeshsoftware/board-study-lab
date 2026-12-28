from pathlib import Path
import duckdb

db = duckdb.connect()
result = db.execute(Path("pruefung.sql").read_text()).fetchall()
counts = db.sql("SELECT * FROM diagnostics ORDER BY game").fetchall()
print(*counts, sep="\n")
print(result)
assert result == [
    ("alpha", "d4 d5 c4"),
    ("epsilon", "e4 e5"),
    ("zeta", "roll move finish"),
]
assert [sum(row[i] for row in counts) for i in range(1, 5)] == [4, 1, 2, 2]
