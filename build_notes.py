"""Build the static, printable guide and one-block sensitivity table."""
from pathlib import Path
import csv
from markdown import markdown

root = Path(__file__).parent
rows = list(csv.DictReader((root/'rolls/layouts.csv').open()))
body = []
with (root/'rolls/one-block.csv').open('w', newline='') as f:
    out=csv.writer(f)
    out.writerow(['Distance','Open / 36','After worst single block / 36','Rolls lost','Most damaging offsets'])
    for d in range(1,13):
        samples = [r for r in rows if int(r['distance']) == d and int(r['closed_count']) <= 1]
        a=int(samples[0]['successful_rolls'])
        b=min(int(r['successful_rolls']) for r in samples)
        offsets=' '.join(r['closed_points'] for r in samples[1:] if int(r['successful_rolls'])==b) if a>b else 'None'
        if d==1: offsets='No interior point'
        items=[d,a,b,a-b,offsets]
        out.writerow(items)
        body.append('<tr>'+''.join('<td>'+str(s)+'</td>' for s in items)+'</tr>')
text=(root/'rolls/README.md').read_text()
course=markdown(text,extensions=['fenced_code'])
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Teacher guide and data · Which rolls reach the blot?</title><link rel="stylesheet" href="../notes.css"><main>
<nav><a href="index.html">Interactive board</a> · <a href="worksheet.html">Student worksheet</a> · <a href="https://poyeshsoftware.github.io/board-study-lab/rolls/lesson.zip">Offline lesson</a></nav>"""
page+=course+"""<h2>Which single block matters most?</h2><p>Try the same calculation with a spreadsheet before revealing the table. Compare every single interior block to the open route. Loss counts ordered rolls out of 36. If tied, every offset attaining a positive maximum is listed. At distance 1 no block is possible, so the baseline carries over.</p><div class="scroll"><table><caption>One closed landing point compared with a clear path</caption><thead><tr><th>Distance</th><th>Open</th><th>Lowest count</th><th>Loss</th><th>Offsets</th></tr></thead><tbody>"""+''.join(body)+"""</tbody></table></div>
<p><a href="one-block.csv">Summary CSV</a> · <a href="layouts.csv">All layouts</a> · <a href="rolls.csv">Individual outcomes</a> · <a href="generate.py">Python generator</a></p></main></html>"""
(root/'rolls/teacher.html').write_text(page)
