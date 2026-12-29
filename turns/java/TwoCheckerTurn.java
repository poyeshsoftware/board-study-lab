import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * A single White turn in a two-checker ending. Points decrease toward zero.
 * Black has a lone target and a set of closed points. Black does not move.
 */
public record TwoCheckerTurn(int low, int high, int target, Set<Integer> blocked) {
    public TwoCheckerTurn {
        blocked = Set.copyOf(blocked);
        if (low < 1 || high > 24 || low > high || target < 1 || target > 24
                || target == low || target == high || blocked.size() > 7
                || blocked.contains(low) || blocked.contains(high) || blocked.contains(target)
                || blocked.stream().anyMatch(x -> x < 1 || x > 24)) {
            throw new IllegalArgumentException("Expected sorted points 1..24 and disjoint sides");
        }
    }

    public enum Outcome { ALLOWED, UNREACHABLE, MAXIMUM, HIGHER }
    public record Step(int from, int die, int to) {}
    public record Decision(Outcome outcome, int used, int legalSequences, List<Step> example) {
        public Decision { example = List.copyOf(example); }
    }

    /** The example is a legal hit when possible, otherwise a legal alternative. */
    public Decision assess(int a, int b) {
        if (a < 1 || a > 6 || b < 1 || b > 6) {
            throw new IllegalArgumentException("Dice must be in 1..6");
        }
        var ends = new ArrayList<List<Step>>();
        // Enumerate both move orders from a canonical ordering of dice.
        var dice = a == b ? List.of(a, a, a, a) : List.of(Math.min(a, b), Math.max(a, b));
        collect(low, high, dice, new ArrayList<>(), ends);
        int used = ends.stream().mapToInt(List::size).max().orElseThrow();
        var longest = ends.stream().filter(p -> p.size() == used).toList();
        List<List<Step>> legal = longest;
        if (used == 1 && a != b) {
            int bestDie = longest.stream().mapToInt(p -> p.get(0).die()).max().orElseThrow();
            legal = longest.stream().filter(p -> p.get(0).die() == bestDie).toList();
        }
        var hit = legal.stream().filter(this::hits).findFirst();
        Outcome outcome;
        if (hit.isPresent()) outcome = Outcome.ALLOWED;
        else if (longest.stream().anyMatch(this::hits)) outcome = Outcome.HIGHER;
        else if (ends.stream().anyMatch(this::hits)) outcome = Outcome.MAXIMUM;
        else outcome = Outcome.UNREACHABLE;
        return new Decision(outcome, used, legal.size(), hit.orElse(legal.get(0)));
    }

    private boolean hits(List<Step> steps) {
        return steps.stream().anyMatch(step -> step.to() == target);
    }

    // Zero denotes a checker already borne off. Re-sort after every landing.
    private void collect(int lo, int hi, List<Integer> dice, List<Step> path, List<List<Step>> ends) {
        boolean advanced = false;
        for (int i = 0; i < dice.size(); i++) {
            int die = dice.get(i);
            if (i > 0 && die == dice.get(i - 1)) continue;
            var remaining = new ArrayList<>(dice);
            remaining.remove(i);
            for (int j = 0; j < 2; j++) {
                int from = j == 0 ? lo : hi;
                if (from == 0 || (j == 1 && lo == hi)) continue;
                int dest = from - die;
                if (blocked.contains(dest)) continue;
                if (dest <= 0 && (hi > 6 || (dest < 0 && from < hi))) continue;
                int to = Math.max(0, dest);
                int other = j == 0 ? hi : lo;
                path.add(new Step(from, die, to));
                collect(Math.min(to, other), Math.max(to, other), remaining, path, ends);
                path.remove(path.size() - 1);
                advanced = true;
            }
        }
        if (!advanced) ends.add(List.copyOf(path));
    }
}
