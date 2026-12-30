// One complete single round robin. Read numbered seats, never player names.
// A malformed row is quarantined. Other rows still contribute diagnostics.
function audit(players,csv) {
const errors = [];
const emit = (issue, line, round, seats, action) => {
  errors.push({ json: { status:'REVIEW', issue, line, round, seats, action } });
};
const stop = action => {
  emit('input', 0, 0, '', action);
  return errors;
};
if (!Number.isInteger(players) || players < 2 || players > 32)
  return stop('Set players to a whole number between 2 and 32.');
if (typeof csv !== 'string' || csv.length > 32768)
  return stop('Supply CSV text up to 32768 characters.');
const lines = csv.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
if (lines.length > 1002)
  return stop('Use no more than 1002 lines, including any blank lines.');
// Flat, one-line records only. No permitted value contains a comma or quote.
function fields(row) {
  const values = row.split(',');
  if (values.length !== 4) return null;
  const out = [];
  for (const cell of values) {
    const v = cell.trim();
    if (v.includes('"') && !/^"[^"]*"$/.test(v)) return null;
    out.push(v.replace(/^"|"$/g,'').trim());
  }
  return out;
}
const header = fields(lines[0]);
if (!header || header.join(',') !== 'round,white,black,result')
  return stop('Use the exact header round,white,black,result on line 1.');
if (!lines.slice(1).some(l => l.trim()))
  return stop('Add one row per game. An empty tournament cannot be checked.');
const rounds = players % 2 ? players : players - 1;
const slots = new Map(), meetings = new Map(), rests = new Map(), byeIn = new Map();
const within = (value, limit) => /^[1-9][0-9]?$/.test(value) && Number(value) <= limit;
const pair = (a,b) => Math.min(a,b) + ' vs ' + Math.max(a,b);
function register(map, key, kind, line, r, who) {
  if (map.has(key)) emit(kind, line, r, who, 'Compare with line ' + map.get(key) + '. Keep only the correct assignment.');
  else map.set(key, line);
}
for (let i=1; i<lines.length; i++) {
  if (!lines[i].trim()) continue;
  const line = i+1, parts = fields(lines[i]);
  if (!parts) {
    emit('malformed row', line, 0, '', 'Check the four columns and quotes. Use one physical line per game.');
    continue;
  }
  const [rd, left, right, score] = parts;
  if (!within(rd, rounds)) {
    emit('round number', line, 0, '', 'Use round numbers 1 to ' + rounds + ' without leading zeros.');
    continue;
  }
  const r = Number(rd), bye = right === 'BYE';
  if (!within(left, players) || !(bye || within(right, players)) || left === right) {
    emit('seat number', line, r, '', 'Check the two distinct seat numbers. Only the black column accepts BYE.');
    continue;
  }
  if (bye && players%2===0) {
    emit('unexpected bye', line, r, left, 'An even roster has no byes. Check the number of players.');
    continue;
  }
  for (const seat of bye ? [left] : [left,right])
    register(slots, r + '/' + seat, 'seat used twice', line, r, seat);
  if (bye) {
    register(rests, left, 'repeat bye', line, r, left);
    register(byeIn, r, 'multiple byes', line, r, left);
    if (score !== '') emit('scored bye', line, r, left, 'Leave the result empty for a bye. Keep the final comma.');
  } else {
    const game = pair(left,right);
    register(meetings, game, 'repeat opponents', line, r, game);
    if (!['1-0','0-1','1/2-1/2'].includes(score))
      emit(score ? 'invalid result' : 'missing result', line, r, game, 'Confirm the result and use 1-0, 0-1 or 1/2-1/2.');
  }
}
for (let r=1; r<=rounds; r++) {
  for (let s=1; s<=players; s++)
    if (!slots.has(r+'/'+s)) emit('missing seat',0,r,String(s),'Find this seat on the pairing sheet for this round.');
}
for (let s=1; s<=players; s++) {
  if (players%2 && !rests.has(String(s))) emit('missing bye',0,0,String(s),'Identify the round when this seat rested.');
  for (let t=s+1; t<=players; t++) {
    if (!meetings.has(pair(s,t))) emit('missing opponents',0,0,pair(s,t),'Locate the game on the original pairing sheet.');
  }
}
if (errors.length) return errors;
return [{json:{status:'OK',issue:'complete',line:0,round:0,seats:String(players),action:
  (players===2 ? '1 game and 0 byes in 1 round.' : meetings.size+' games and '+rests.size+' byes in '+rounds+' rounds.')+' Check the actual results against the score sheets.'}}];
}
if (typeof module !== 'undefined') {
  module.exports = audit;
  if (require.main === module) {
    const fs = require('node:fs');
    const data = fs.readFileSync(0,'utf8');
    const n = process.argv[2] || '';
    const records = audit(/^[1-9][0-9]?$/.test(n) ? Number(n) : 0,data);
    console.log(JSON.stringify(records.map(item=>item.json),null,2));
    if (records[0].json.status!=='OK') process.exitCode = 1;
  }
}
