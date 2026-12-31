"""Reproduce the two-panel chart with Python 3 and Matplotlib 3.11.2. MIT."""
import csv
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter

def load(path):
    with open(path, newline='', encoding='utf-8') as file:
        rows = list(csv.DictReader(file))
    # Aggregate counts, never averages of percentages.
    for r in rows:
        for name in ('turns_with_mate', 'misses', 'games', 'games_with_miss'):
            r[name] = int(r[name])
        if not (0 <= r['games_with_miss'] <= r['misses'] <= r['turns_with_mate']
                and 0 <= r['games_with_miss'] <= r['games']):
            raise ValueError(f"Inconsistent counts in {r['rating_band']}")
    return rows

def chart(rows, footer=None):
    fig, axes = plt.subplots(1, 2, figsize=(11.6, 6), sharex=True, sharey=True)
    fig.subplots_adjust(left=.15, right=.985, bottom=.185, top=.715, wspace=.135)
    ink = '#152e40'
    fig.text(.045, .89, 'Did a player miss mate in one?', fontsize=24,
             weight='bold', color=ink)
    fig.text(.045, .825, 'One game can offer several chances. Each point below counts only the unit named in its panel.',
             fontsize=12, color=ink)
    specs = [('misses', 'turns_with_mate', 'Misses / turns offering mate', '#016857'),
             ('games_with_miss', 'games', 'Games with a miss / all games', '#974215')]
    for ax, (num, den, title, color) in zip(axes, specs):
        ax.set_title(title, fontsize=13, loc='left', pad=12, color=color, weight='bold')
        for y, row in enumerate(rows):
            x = row[num] / row[den] if row[den] else None
            if x is not None:
                ax.hlines(y, 0, x, color=color, linewidth=1.5)
                ax.scatter([x], [y], s=52, color=color, zorder=3)
                ax.text(x + .018, y, f'{x:.1%}', va='center', color=color, weight='bold')
            # x is fixed in panel coordinates. y follows the data even on inversion.
            ax.text(.99, y, f'{row[num]:,} / {row[den]:,}' if row[den] else 'no sample',
                    transform=ax.get_yaxis_transform(), va='center', ha='right',
                    fontsize=10, color=ink)
        ax.set_yticks(range(len(rows)), [r['rating_band'] for r in rows])
        ax.set_xticks([0, .2, .4, .6])
        ax.xaxis.set_major_formatter(PercentFormatter(1))
        ax.set_xlim(0, .9)  # Leaves space for the raw counts on this data.
        ax.set_ylim(len(rows) - .5, -.5)
        ax.spines[:].set_visible(False)
        ax.tick_params(length=0, pad=8, colors=ink)
        ax.grid(axis='x', color='#d7e1e7', linewidth=.8)
        ax.set_axisbelow(True)
    if footer:
        fig.text(.045, .051, footer, fontsize=10, color=ink)
    return fig

if __name__ == '__main__':
    root = Path(__file__).parent
    sample = load(root / 'mates.csv')
    assert len(sample) == 8 and sum(r['games'] for r in sample) == 12000
    figure = chart(sample, '12,000 rated 10+0 games  /  Lichess, September 2026  /  Both players in the same band  /  Poyesh Software')
    figure.savefig(root / 'chart.png', dpi=180)
    plt.close(figure)
