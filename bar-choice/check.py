"""Enumerate the two orders in four teaching positions, using fixed point numbers."""
from itertools import permutations

def turns(side, own, other, dice):
    bar,step = (25,-1) if side == 'White' else (0,1)
    assert sum(own.values())==sum(other.values())==15
    assert not set(own).intersection(other)
    assert len(dice)==2 and len(set(dice))==2 and own.get(bar)==1

    def visit(mine,theirs,left,moves):
        if not left:
            yield moves
            return
        die=left[0]
        found=False
        for start in ([bar] if mine.get(bar) else sorted(mine)):
            end=start+step*die
            if mine[start]==0 or theirs.get(end,0)>1:
                continue
            if not 1<=end<=24:
                # The newly entered checker remains outside our home board.
                assert mine.get(bar) or any(c and (p>6 if step==-1 else p<19) for p,c in mine.items())
                continue
            found=True
            a,b=mine.copy(),theirs.copy()
            a[start]-=1
            a[end]=a.get(end,0)+1
            if b.pop(end,0)==1:
                b[25-bar]=b.get(25-bar,0)+1
            yield from visit(a,b,left[1:],moves+((die,start,end),))
        if not found:
            yield moves

    all_plays={play for order in permutations(dice) for play in visit(own,other,order,())}
    length=max(map(len,all_plays))
    best={play for play in all_plays if len(play)==length}
    if length==1:
        largest=max(play[0][0] for play in best)
        best={play for play in best if play[0][0]==largest}
    return best

if __name__=='__main__':
    white={25:1,10:1,1:13}
    a=((2,25,23),(6,10,4))
    cases=[
        ('White',white,{8:2,17:2,24:11},(6,2),{a}),
        ('White',white,{8:2,17:2,24:9,4:2},(6,2),{((6,25,19),)}),
        ('White',white,{8:1,17:2,24:12},(6,2),{a,((6,25,19),(2,10,8))}),
        ('Black',{0:1,14:1,24:13},{8:2,17:2,1:11},(5,3),{((3,0,3),(5,14,19))})
    ]
    for number,(side,mine,theirs,dice,expected) in enumerate(cases,1):
        actual=turns(side,mine,theirs,dice)
        assert actual==expected,actual
        print(number,side,sorted(actual))
