"""Rebuild two-station timetable from the archived Swiss GTFS snapshot using Python 3.11+."""
from collections import defaultdict, Counter
import csv, datetime as dt, hashlib, io, json, pathlib, sys, zipfile

STATIONS = ('Bern', 'Zürich HB')
DAY = dt.timedelta(days=1)

def parse_date(s):
    return dt.datetime.strptime(s, '%Y%m%d').date()

def clock(s):
    h,m,t = map(int,s.split(':'))
    if t:
        raise ValueError('This timetable needs sub-minute precision')
    return h*60+m

def read_feed(src):
    z = zipfile.ZipFile(src)
    def table(name):
        return csv.DictReader(io.TextIOWrapper(z.open(name+'.txt'),encoding='utf-8-sig',newline=''))
    stops = {r['stop_id']:STATIONS.index(r['stop_name']) for r in table('stops') if r['stop_name'] in STATIONS}
    relevant = defaultdict(list)
    # This feed has one stop record per line. Filter bytes before decoding the large table.
    with z.open('stop_times.txt') as raw:
        columns = next(csv.reader([next(raw).decode('utf-8-sig')]))
        # No false negatives for the exact station ids present in the snapshot.
        terms = tuple({v.encode() for v in ['ch:1:sloid:3000','ch:1:sloid:7000'] if any(s.startswith(v) for s in stops)})
        terms += tuple(s.encode() for s in stops if not s.encode().startswith(terms))
        for row in csv.DictReader((b.decode('utf-8') for b in raw if any(k in b for k in terms)),fieldnames=columns):
            if row['stop_id'] in stops:
                relevant[row['trip_id']].append(row)
    freq = {r['trip_id'] for r in table('frequencies')}
    segments = {}
    for key, visits in relevant.items():
        visits.sort(key=lambda r:int(r['stop_sequence']))
        if key in freq:
            continue
        for a,b in zip(visits,visits[1:]):
            if stops[a['stop_id']] == stops[b['stop_id']]:
                continue
            if a['pickup_type'] not in ('','0') or b['drop_off_type'] not in ('','0'):
                continue
            dep,arr = clock(a['departure_time']),clock(b['arrival_time'])
            if key in segments or arr < dep:
                raise ValueError('Inspect repeated or out-of-order visit')
            segments[key] = (stops[a['stop_id']],dep,arr)
    routes = {r['route_id']:r for r in table('routes')}
    lines = defaultdict(list)
    print(Counter(routes[t['route_id']]['route_desc'] for t in table('trips') if t['trip_id'] in segments))
    for t in table('trips'):
        if t['trip_id'] not in segments:
            continue
        line = routes[t['route_id']]
        if line['route_desc'] != 'IC':
            continue
        line_label = line['route_short_name'] + ' · ' + t['trip_short_name']
        lines[t['service_id']].append((*segments[t['trip_id']],line_label))
    dates = defaultdict(set)
    for service in table('calendar'):
        token = service['service_id']
        if token not in lines:
            continue
        date = parse_date(service['start_date'])
        end = parse_date(service['end_date'])
        while date <= end:
            if service[('monday','tuesday','wednesday','thursday','friday','saturday','sunday')[date.weekday()]] == '1':
                dates[token].add(date)
            date += DAY
    for ex in table('calendar_dates'):
        if ex['service_id'] not in lines:
            continue
        days = dates[ex['service_id']]
        (days.add if ex['exception_type']=='1' else days.discard)(parse_date(ex['date']))
    services = defaultdict(set)
    for service,journeys in lines.items():
        for day in dates[service]:
            for direction,departure,arrival,label in journeys:
                key = (day+DAY*(departure//1440)).isoformat()
                services[key].add((direction,departure%1440,arrival-departure,label))
    return {d:sorted(rows) for d,rows in sorted(services.items())}

if __name__ == '__main__':
    source = pathlib.Path(sys.argv[1])
    print(hashlib.sha256(source.read_bytes()).hexdigest())
    data = read_feed(source)
    patterns,calendar = [],{}
    for day,rows in data.items():
        if rows not in patterns:
            patterns.append(rows)
        calendar[day] = patterns.index(rows)
    print(len(data),len(patterns),sum(map(len,data.values())))
    pathlib.Path('trains.json').write_text(json.dumps([calendar,patterns],ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
