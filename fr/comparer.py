import csv, re, sys
from verifier import grille

n = 0
with open(sys.argv[1]) as f:
    for row in csv.DictReader(f):
        d = int(row["distance"])
        closed = set(map(int, re.findall(r"\d+", row["closed_points"])))
        found = sum(map(sum, grille(d, closed)))
        if found != int(row["successful_rolls"]):
            raise ValueError((d, closed, found, row))
        n += 1
print(n, "configurations vérifiées")
