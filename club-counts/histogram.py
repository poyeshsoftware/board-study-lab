from pathlib import Path
import sys,csv,collections
sys.path.insert(0,str(Path(__file__).absolute().parent.parent/'clubs-2023'))
from build_clubs import read_input
rows=[(int(r['Clubs']),int(r['Clubs_actifs']))for r in read_input() if r['Code']=='220']
assert (len(rows),sum(r[0]for r in rows),sum(r[1]for r in rows))==(822,898,887)
h=collections.Counter(rows)
print(h)
with (Path(__file__).resolve().parent/'multiplicity.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['clubs_per_row','active_per_row','source_rows'])
 for k,n in sorted(h.items()):w.writerow([*k,n])
