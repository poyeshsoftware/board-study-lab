"""
title: Last Checker Hit Audit
author: Poyesh Software
author_url: https://boardgammon.com/
description: Count possible and forced hits for one backgammon checker. Inspect all 36 rolls with legal witnesses.
version: 1.0.0
license: MIT
"""

from fractions import Fraction
from itertools import product


def _check(start, target, closed):
    if type(start) is not int or type(target) is not int:
        return "Give integer start and target points."
    if not 1 <= target < start <= 24:
        return "Use 1 <= target < start <= 24 in the moving player's coordinates."
    if type(closed) is not list or any(type(p) is not int for p in closed):
        return "Give an explicit list of closed points, even when empty."
    if len(closed) > 7 or len(set(closed)) != len(closed):
        return "List at most seven distinct closed points."
    if any(p == start or p == target or not 1 <= p <= 24 for p in closed):
        return "Closed points must be on the board, separate from both pieces."
    return None


def _plays(start, closed, a, b):
    # A single checker leaves at most two die orders to test.
    orders = [(a,) * 4] if a == b else [(a, b), (b, a)]
    endings = []
    for order in orders:
        at = start
        path = []
        for die in order:
            if at == 0:
                break
            landing = max(0, at - die)
            if landing in closed:
                break
            # A die reaching or passing zero necessarily starts in 1..6.
            # No checker farther back exists in this model.
            path.append((die, landing))
            at = landing
        endings.append(path)
    used = max(map(len, endings))
    if used == 0:
        return [[]]
    longest = [path for path in endings if len(path) == used]
    if used == 1:
        highest = max(path[0][0] for path in longest)
        return [path for path in longest if path[0][0] == highest]
    return longest


def _trace(start, path, target):
    result = str(start)
    for die, point in path:
        dest = str(point) if point else "off"
        result += f" -{die}-> {dest}" + ("*" if point == target else "")
    return result if path else "pass"


def audit(start, target, closed):
    """Return a self-contained plain-text audit with legal plays for each ordered pair."""
    problem = _check(start, target, closed)
    if problem:
        return "Insufficient information. " + problem
    possible = forced = 0
    lines = []
    for a, b in product(range(1, 7), repeat=2):
        paths = _plays(start, closed, a, b)
        hits = [any(point == target for _, point in path) for path in paths]
        possible += any(hits)
        forced += all(hits)
        label = "forced" if all(hits) else "optional" if any(hits) else "miss"
        traces = " | ".join(_trace(start, path, target) for path in paths)
        lines.append(f"{a},{b}  {label}  {traces}")
    return "\n".join([
        f"Only checker {start} moving down. Only blot {target}. Closed {sorted(closed)}.",
        "Independent fair dice. Other checkers off. No bar checkers initially.",
        f"Possible hits {possible}/36 ({Fraction(possible,36)}).",
        f"Forced hits {forced}/36 ({Fraction(forced,36)}).",
        f"Optional hits {possible-forced}/36. Misses {36-possible}/36.",
        "Each ordered pair counts once. * marks a hit. | separates legal plays.",
        "This counts legal opportunities, not a forecast of the chosen move.",
        *lines,
    ])


class Tools:
    async def last_checker_hit_audit(self, start: int, target: int, closed: list[int]) -> str:
        """
        Audit one turn ONLY if the user confirms this exact constructed model.
        One moving checker travels toward zero. The opponent has one blot and
        two checkers on each closed point. All other checkers are off. No bar.
        Ask for missing facts. Do not infer this model for a typical live game.
        :param start: Point occupied by the only moving checker, from 2 through 24.
        :param target: Opposing single checker on a lower positive point.
        :param closed: Explicit list of opponent points holding two each. Use [] only if confirmed empty.
        :return: Counts and all legal traces, or a request for corrected input.
        """
        return audit(start, target, closed)
