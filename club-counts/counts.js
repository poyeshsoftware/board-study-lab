// The reduced CSV contains three unsigned integer columns, no quoted fields.
function parse(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.shift() !== 'clubs_per_row,active_per_row,source_rows')
    throw Error('Expected three named columns. Try the sample again.');
  if (lines.length < 1 || lines.length > 200)
    throw Error('Provide 1 to 200 rows.');
  return lines.map((line,i) => {
    if (!/^\d{1,5},\d{1,5},\d{1,5}$/.test(line))
      throw Error('Line '+(i+2)+' needs three whole numbers, 0 to 99999.');
    const [clubs,active,n] = line.split(',').map(Number);
    if (active > clubs || !n)
      throw Error('Line '+(i+2)+' needs active ≤ clubs and at least one source row.');
    return {clubs,active,n};
  });
}
function totals(rows) {
  return rows.reduce(([lines,clubs,active],r) =>
    [lines+r.n, clubs+r.n*r.clubs, active+r.n*r.active], [0,0,0]);
}
if (typeof module !== 'undefined') module.exports = {parse,totals};
