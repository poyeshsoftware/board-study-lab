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
