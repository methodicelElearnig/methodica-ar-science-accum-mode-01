"""media-boxes-raw.json (from _test/measure-boxes.js) -> media-display-boxes.json (input of reencode-media.py /
reencode-clips.py): name -> list of [w, h] drawn boxes, design px. A zoom target keeps its natural size as its box
(the learner can enlarge it). Not shipped.   python -I docs-and-tools/boxes-from-raw.py"""
import json
from pathlib import Path
D = Path(__file__).resolve().parent
raw = json.loads((D / 'media-boxes-raw.json').read_text('utf-8'))
out = {'_about': 'Largest boxes each raster image and clip is DRAWN in, design px (1280x720 grid), measured 2026-12-20 '
       'by _test/measure-boxes.js at 1280x710 and 1024x768, both companions, every screen 0-56 entered with goTo(n), hidden dialogs shown, both end outcomes. '
       'Zoom targets keep their natural size. Converted by boxes-from-raw.py.'}
for name, r in sorted(raw.items()):
    if name.lower().endswith('.svg'):
        continue
    boxes = [list(map(int, k.split('x'))) for k in r['boxes']]
    if r.get('zoom') and r.get('nat') and r['nat'][0]:
        boxes.append(list(r['nat']))
    out[name] = boxes
# accum-mode-01 (20.12.26): files drawn only as a STAND-IN for another take that file's boxes -
# a clip's poster (<name>-poster.jpg -> <name>.mp4; the S0 select clips' posters are the companion stills),
# and the S11/S12 cold jar, a layer the size of jar-empty.jpg that fades in over it.
SAME_AS = {'character-wheel.png': 'wheel-select.mp4', 'character-grey.png': 'grey-select.mp4', 'jar-cold.jpg': 'jar-empty.jpg'}
for name in list(raw):
    if name.endswith('.mp4'):
        SAME_AS.setdefault(name[:-4] + '-poster.jpg', name)
for name, like in SAME_AS.items():
    if name not in out and like in out:
        out[name] = out[like]
(D / 'media-display-boxes.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n', 'utf-8')
print(len(out) - 1, 'media')
