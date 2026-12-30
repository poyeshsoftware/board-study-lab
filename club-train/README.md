# One last game? · Noch eine Partie?

[Open the English and German version](https://poyeshsoftware.github.io/board-study-lab/club-train/). Download index.html for offline use. The timetable is embedded. JavaScript runs on the reader's device without a booking service or geolocation. No data are entered about the players.

## A decision to discuss

A club has a spare board in Bern on 16 January 2027. Two players want to play at 20:00 before going to Zürich HB. Each has 15 minutes and earns ten seconds after each move. What changes if the organiser asks for ten minutes of help before leaving?

1. Allow 40 moves per player and 15 minutes for walking and a margin. Two initial banks plus 80 increments give 2,600 seconds. Round up to 44 minutes, then add 15. The earliest permitted departure is 20:59.
2. On the captured schedule the 21:02 IC81 835 meets this threshold by three minutes. A delay of three minutes still includes it. Four minutes removes it. At ten minutes the first displayed departure is IC1 735 at 21:31.
3. Try 23:30 with 5+0, 40 moves and 20 minutes to reach the platform. A 00:00 threshold searches the next calendar date. A displayed (+1) marks departure or arrival on that date.
4. Reverse direction and predict which results change. An empty table means the search found no matching direct IC train in its limited time window. Other rail services may exist.

Regard the allowance as a scenario. It intentionally includes the final increments and assumes full use of both starting clocks. Games may use more moves than assumed, finish early or stop for a ruling. Set your own realistic walking and boarding margin. Always recheck an actual journey with [SBB](https://www.sbb.ch/).

## Rebuild the table with Python 3.11+

The snapshot is fixed to [Timetable 2027 (GTFS2020), GTFS_FP2027_20261219.zip](https://opendata.swiss/en/dataset/timetable-2027-gtfs2020/resource/ffeacc4d-cee6-4f69-a8f7-7a9d46ec7010), from SBB AG, Geschäftsstelle Systemaufgaben Kundeninformation, via opentransportdata.swiss and opendata.swiss. The file is dated 19 December 2026 and was published on 21 December 2026. The archive is approximately 140 MB. Use the linked resource's download control. No API credentials, extras or installed packages are necessary.

    python3 extract.py /path/to/gtfs_fp2027_20261219.zip

The program reads the local file and writes trains.json to the current directory. Run it in a fresh directory to keep the original file. The SHA-256 printed for our copy was 65a4dfc45cb14dbe3e2aeef99b71c26fb99d40f5371f433b1cf704e0760380b4. The full compressed feed is unnecessary for normal use. To verify the HTML bundle, check that the JSON text without its final newline appears in index.html.

The extraction uses exact stop names Bern and Zürich HB and the stop identifiers associated with each. Within a trip, match the two stops in stop_sequence order. Other intermediate stations are allowed. Keep ordinary pick-up and drop-off only, omit frequency trips, and require route_desc equal to IC. We do not infer direct rides by stitching trips together. For each service ID apply the weekly pattern between the inclusive start and end dates, then the additions and removals from calendar_dates. Departures after 24:00 belong to the following calendar date. Identical route label, direction, time and duration on a date are displayed once. The result is a view of the feed, never a count of physical train sets.

The first JSON element maps each ISO departure date to a zero-based pattern in the second element. Each row has four entries.

| Value | Meaning |
|---|---|
| 0 or 1 | Bern to Zürich HB, or the reverse |
| Departure | Minutes after local midnight, normalized to the actual calendar date |
| Duration | Difference between arrival and departure labels in minutes |
| Label | Route short name and trip short name |

The 364 dates in the main window contain 29,088 entries across 52 patterns, with 14,661 departures from Bern. Four more departures after midnight from the final service day belong to 12 December 2027, a partial date. That gives the file 29,092 entries, 365 date keys and 53 patterns before the evening filter. The interface accepts start dates from 13 December 2026 through 11 December 2027 and times from 16:00 to 23:59. It searches through 01:59 the following day. On 27 March and 30 October 2027 the following night contains a clock change, so the app declines the calculation. Dates are calendar labels and do not depend on the reader's time zone. The earliest feed date may lack arrivals from the previous timetable.

## Limits and licence

Schedules may have changed since the snapshot. No cancellations, engineering updates, station access, fares, reservations, connection times or other modes are modelled. This is a fixed teaching example. Do not silently substitute a different timetable. A different feed requires reviewing the source columns, time range, exception rules, routes, clock changes, test cases and embedded table.

Timetable subset derived from Swiss public transport open data with [attribution](https://opendata.swiss/en/terms-of-use#terms_by). Changes include filtering, grouping and calculating timetable differences. Original code and activities by Poyesh Software under MIT. This example has no official affiliation with SBB. Poyesh Software also publishes Chess Moment, the source of the linked notation guide.
