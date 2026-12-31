# Six pockets for a pip count

This is a low sorting tray for practicing the last six points of a backgammon race. It also works as a way to group counters by value. Pips run from one on the left to six on the right when the front notches face you. The dots are part of the mesh. The colour change in the preview is illustrative. A single filament produces one colour.

## Before committing to the full tray

Measure a checker at its widest point. Start with a pocket at least 2 mm larger than that diameter, allowing about 1 mm clearance per side. These are nominal dimensions. Filament, first-layer expansion and the printer can change the fit. Print one small gauge at 100% in millimetres. Try placing and lifting a counter, then testing whether you can grip the edge at the notch. The gauge has the same floor, recess and front opening as the main print.

| File pair | Nominal well | Full tray footprint | Single gauge footprint |
|---|---:|---:|---:|
| tray-22 and gauge-22 | 22 mm | 167 × 45 mm | 32 × 45 mm |
| tray-26 and gauge-26 | 26 mm | 191 × 49 mm | 36 × 49 mm |

The floor is 2 mm thick. A 2 mm recess locates the bottom checker in each stack. The top of the rim is 4 mm from the bed. The dots rise a further 0.8 mm. Maximum height is 4.8 mm. The front opening uses a 4.8 mm radius cut. A stack can tip. Use flat, light counters, keep piles short and leave the tray resting on the table.

## Slicing and verification

Keep the flat face down with the pockets open above. As a starting point for an FDM slicer try 0.2 mm layers, three walls, 15% infill and no supports. Check for a full floor and four layers of raised dots before printing. For contrasting dots you can plan a filament change above 4 mm. Check the preview and your printer's instructions first.

These are CAD models. Each STL was exported and reloaded to verify one closed, consistently wound body, positive volume, Euler number 2 and the listed dimensions. No physical print or tactile accessibility test has been made. The measurements are for the unscaled file. Use the gauge before choosing a tray. Keep small counters away from young children.

## Try a two-minute exercise

Place two counters on 6, one on 4 and three on 1. Ask a partner to count without moving them. Two sixes give 12. Add 4 and the three single pips for 19. Move one counter from 6 to 3 and the one on 4 to 2. A fresh count gives 6 + 3 + 2 + 3 = 14. The drop is 5, which checks the two moves. You can practise with a paper strip of six numbered circles before printing anything.

Try the same count in the home board of a [backgammon game on Boardgammon](https://boardgammon.com/). Only count your own checkers on points 1 through 6 for this exercise. A full race count must also include any farther checkers and 25 per checker on the bar. The tray records quantities. It does not decide which moves are legal.

## Adapt the files

Download the folder and run these commands in a new Python 3.12 environment.

```sh
python -m pip install -r requirements.txt
python make_tray.py
python -c "from make_tray import write; write(24, 1, 'gauge-24')"
```

The last line creates a 34 × 47 mm gauge for a 24 mm pocket. Once the fit works, substitute 6 and a new filename to make a complete tray. Each generator run replaces files of the same name in its working directory. Work in a copy. Use integer diameters from 16 to 36 mm. Always check bed size. For six pockets, width equals six times the diameter plus 35 mm. Depth equals the diameter plus 23 mm.

Poyesh Software develops Boardgammon and prepared this model with AI assistance. The generator is MIT licensed. The STL designs and preview are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribute Six pockets for a pip count to Poyesh Software and mention any changes.
