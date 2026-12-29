import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TwoCheckerTurnTest {
    private static final TwoCheckerTurn CORNER =
        new TwoCheckerTurn(8, 12, 6, Set.of(5, 11, 14, 15, 16, 20, 22));

    @Test void aReachableHitCanWasteTheOtherDie() {
        assertEquals(6, CORNER.low() - 2);
        var result = CORNER.assess(1, 2);
        assertEquals(TwoCheckerTurn.Outcome.MAXIMUM, result.outcome());
        assertEquals(2, result.used());
        assertEquals(3, result.legalSequences());
        assertFalse(result.example().stream().anyMatch(s -> s.to() == 6));
    }

    @Test void highDieIsASecondFilter() {
        var p = new TwoCheckerTurn(7, 16, 5, Set.of(6, 11, 14, 15, 17, 20, 24));
        var result = p.assess(2, 5);
        assertEquals(TwoCheckerTurn.Outcome.HIGHER, result.outcome());
        assertEquals(1, result.used());
        assertEquals(5, result.example().get(0).die());
    }

    @Test void lowerDieAllowedWhenHigherDieIsBlocked() {
        var p = new TwoCheckerTurn(8, 8, 7, Set.of(2, 1));
        assertEquals(TwoCheckerTurn.Outcome.ALLOWED, p.assess(1, 6).outcome());
        assertEquals(1, p.assess(1, 6).used());
    }

    @Test void doublesCanUseFourStepsWithIdenticalCheckers() {
        var p = new TwoCheckerTurn(8, 8, 6, Set.of());
        assertEquals(4, p.assess(1, 1).used());
        assertEquals(TwoCheckerTurn.Outcome.ALLOWED, p.assess(1, 1).outcome());
    }

    @Test void oversizeDieCannotSkipTheHighestChecker() {
        var p = new TwoCheckerTurn(1, 4, 2, Set.of());
        var result = p.assess(6, 6);
        assertEquals(4, result.example().get(0).from());
        assertEquals(2, result.used());
        assertEquals(1, result.legalSequences());
    }

    @Test void passIsOneEmptySequence() {
        var p = new TwoCheckerTurn(8, 9, 2, Set.of(7, 6, 5));
        assertEquals(new TwoCheckerTurn.Decision(TwoCheckerTurn.Outcome.UNREACHABLE,
            0, 1, java.util.List.of()), p.assess(2, 3));
    }

    @Test void malformedInputsAreRejected() {
        assertThrows(IllegalArgumentException.class, () -> CORNER.assess(0, 5));
        assertThrows(IllegalArgumentException.class, () -> new TwoCheckerTurn(4, 8, 8, Set.of()));
        assertThrows(IllegalArgumentException.class, () -> new TwoCheckerTurn(4, 8, 7, Set.of(4)));
        assertThrows(IllegalArgumentException.class, () -> new TwoCheckerTurn(4, 8, 7, Set.of(25)));
    }

    @Test void matchesEveryReferenceRow() throws IOException {
        var source = Path.of(System.getProperty("turns", "../turns.csv"));
        try (var rows = Files.newBufferedReader(source)) {
            assertEquals("layout,white_low,white_high,closed,blot,die_a,die_b,relaxed,legal,"
                    + "dice_used,maximal_sequences,reason,witness,excluded", rows.readLine());
            int count = 0;
            String line;
            while ((line = rows.readLine()) != null) {
                // This generated fixture has a fixed schema and no CSV quoting.
                String[] x = line.split(",", -1);
                assertEquals(14, x.length);
                var closed = Arrays.stream(x[3].split(" ")).map(Integer::parseInt).collect(Collectors.toSet());
                var p = new TwoCheckerTurn(Integer.parseInt(x[1]), Integer.parseInt(x[2]),
                    Integer.parseInt(x[4]), closed);
                int a = Integer.parseInt(x[5]), b = Integer.parseInt(x[6]);
                var actual = p.assess(a, b);
                assertEquals(x[11], actual.outcome().name().toLowerCase(Locale.ROOT), line);
                assertEquals(Integer.parseInt(x[9]), actual.used(), line);
                assertEquals(Integer.parseInt(x[10]), actual.legalSequences(), line);
                assertEquals(actual, p.assess(b, a), line);
                assertEquals(x[8].equals("1"), actual.example().stream().anyMatch(s -> s.to() == p.target()), line);
                count++;
            }
            assertEquals(43_200, count);
        }
    }
}
