from rotation import schedule, audit
import unittest
from itertools import combinations

class RotationTest(unittest.TestCase):
    def test_pairs_by_size(self):
        for n in range(2,33):
            rounds=schedule(n)
            pairs=[tuple(sorted(p)) for ps,_ in rounds for p in ps]
            self.assertEqual(sorted(pairs),list(combinations(range(1,n+1),2)))
            self.assertEqual(audit(n,rounds),n*(n-1)//2)
            for ps,bye in rounds:
                self.assertEqual(sorted([p for pair in ps for p in pair]+([bye] if bye else [])),list(range(1,n+1)))

    def test_bad_inputs(self):
        for n in (False,2.1,2.0,1,-1,33,'seven',0):
            with self.assertRaises(ValueError):
                schedule(n)

    def test_corruption(self):
        for wrong in [([(3,7),(6,3),(4,5)],1), ([(3,7),(6,2),(4,5)],7),
                      ([(1,7),(2,6),(4,5)],0), ([(1,8),(2,6),(4,5)],3)]:
            test=schedule(7)
            test[0]=wrong
            with self.assertRaises(ValueError):
                audit(7,test)
        test=schedule(8)
        test[2]=test[1]
        with self.assertRaisesRegex(ValueError,'Duplicate pairing'):
            audit(8,test)
        wrong=[([(min(a,b),max(a,b)) for a,b in pairs],bye) for pairs,bye in schedule(5)]
        with self.assertRaisesRegex(ValueError,'Sides'):
            audit(5,wrong)

if __name__=='__main__':
    unittest.main()
