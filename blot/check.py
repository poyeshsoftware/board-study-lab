"""Run from the exercise folder with python check.py."""

import csv
import io
from app import SCENES, audit, export, table, view

for scene, hit_count, hits_12 in zip(SCENES, (22, 24, 24, 24), (0, 1, 2, 3)):
    rows = table(scene)
    assert sum(bool(row["hit_paths"]) for row in rows) == hit_count
    assert rows[1]["hit_paths"] == hits_12
    data = list(csv.DictReader(io.StringIO(export(scene))))
    assert len(data) == 36
    for i, row in enumerate(rows):
        assert data[i] == {key: str(value) for key, value in row.items()}
        other = audit(scene, row["die2"], row["die1"])
        for key in ("steps", "legal_paths", "hit_paths", "verdict"):
            assert row[key] == other[key]
        proof, comparison = view(scene, i)
        assert proof and comparison
assert audit("both", 1, 2)["excluded"] == "8/6(2)"
print("144 ordered roll checks passed")
