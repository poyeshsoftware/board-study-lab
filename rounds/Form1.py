from ._anvil_designer import Form1Template
from anvil import Button, Label, Link, TextBox

"""Generate and independently validate one round robin with numbered seats."""

def schedule(n):
    if type(n) is not int or n < 2 or n > 32:
        raise ValueError('Enter an integer from 2 to 32.')
    m = n if n % 2 else n - 1
    rounds = []
    for t in range(m):
        pairs = []
        bye = 0
        if n % 2:
            bye = t + 1
        else:
            pairs.append((n,t+1) if t % 2 == 0 else (t+1,n))
        for i in range(1,(m+1)//2):
            a,b = (t+i)%m+1,(t-i)%m+1
            pairs.append((a,b) if i%2 else (b,a))
        rounds.append((pairs,bye))
    return rounds

def audit(n, rounds):
    if type(n) is not int or n < 2 or n > 32:
        raise ValueError('Enter an integer from 2 to 32.')
    if len(rounds) != (n if n%2 else n-1):
        raise ValueError('Unexpected round count.')
    seen = set()
    byes = [0]*n
    balance = [0]*n
    for pairs,bye in rounds:
        if len(pairs) != n//2 or type(bye) is not int or not (1 <= bye <= n if n%2 else bye == 0):
            raise ValueError('Incorrect table or bye count.')
        used = set()
        if bye:
            byes[bye-1] += 1
            used.add(bye)
        for a,b in pairs:
            if type(a) is not int or type(b) is not int or min(a,b)<1 or max(a,b)>n:
                raise ValueError('Unexpected seat number.')
            key = (min(a,b),max(a,b))
            if a==b or a in used or b in used:
                raise ValueError('Seat scheduled twice in a round.')
            if key in seen:
                raise ValueError('Duplicate pairing.')
            seen.add(key)
            used.add(a)
            used.add(b)
            balance[a-1] += 1
            balance[b-1] -= 1
    if len(seen)!=n*(n-1)//2 or any(count!=n%2 for count in byes):
        raise ValueError('Missing opponent or incorrect bye allocation.')
    if any(abs(v)>1 for v in balance):
        raise ValueError('Sides are uneven.')
    return len(seen)


class Form1(Form1Template):
    def __init__(self, **properties):
        super().__init__(**properties)
        self.column_panel_1.add_component(Label(text="Who sits out?", font_size=28, bold=True))
        self.column_panel_1.add_component(Label(text="Plan one round robin for 2–32 players. Give each person a number. The same number stays with them even as they change tables."))
        self.column_panel_1.add_component(Label(text="Number of players"))
        self.size_box = TextBox(text="7")
        self.column_panel_1.add_component(self.size_box)
        action = Button(text="Build and check rounds")
        action.set_event_handler("click", self.rebuild)
        self.column_panel_1.add_component(action)
        self.report = Label(bold=True)
        self.column_panel_1.add_component(self.report)
        self.column_panel_1.add_component(Label(text="Each table lists seat A first. In a chess session that seat can take White. A bye is a round without a game. No score is assigned."))
        self.column_panel_1.add_component(Label(text="For printing, open the companion below and enter the same count. It starts at seven players."))
        self.column_panel_1.add_component(Link(text="Open the printable cards, player view and CSV",url="https://poyeshsoftware.github.io/board-study-lab/rounds/"))
        self.games = Label()
        self.column_panel_1.add_component(self.games)
        self.column_panel_1.add_component(Label(text="Try 7 and 8. Why do both need seven rounds? With seven players, each round has one bye. With eight, the extra player fills that space."))
        self.column_panel_1.add_component(Label(text="A club exercise by Poyesh Software. No names, ratings or player accounts needed."))
        self.rebuild()

    def rebuild(self, **event_args):
        raw = str(self.size_box.text or "").strip()
        self.games.text = ""
        if raw not in [str(i) for i in range(2,33)]:
            self.report.text = "Enter a whole number from 2 to 32 without leading zeros."
            return
        n = int(raw)
        rounds = schedule(n)
        count = audit(n,rounds)
        totals = "1 round · 1 pair" if n == 2 else "{} rounds · {} different pairs".format(len(rounds), count)
        rests = "One bye each" if n % 2 else "No byes"
        self.report.text = totals + " · " + rests + " · Sides checked"
        parts = []
        for i, (pairs, bye) in enumerate(rounds):
            lines = ["ROUND {}".format(i+1)]
            for j, (a,b) in enumerate(pairs):
                lines.append("Table {}   ·   {} vs {}".format(j+1,a,b))
            if bye:
                lines.append("Rest this round   ·   {}".format(bye))
            parts.append("\n".join(lines))
        self.games.text = "\n\n".join(parts)
