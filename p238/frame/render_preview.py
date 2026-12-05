"""Deterministic 1:1 decorative composite; no resampling of the approved page."""
from pathlib import Path
from PIL import Image, ImageChops
import hashlib, json

here = Path(__file__).resolve().parent
def bounds(name, box):
    return {'kind': name, 'box': box}
protected = [
    bounds('interior including verse markers', (18, 98, 707, 1170)),
    bounds('verse range label', (125, 30, 166, 60)),
    bounds('surah label', (295, 36, 431, 67)),
    bounds('juz label', (568, 31, 598, 59)),
    bounds('page number', (358, 1199, 370, 1215)),
]
approved = Image.open(here.parents[1] / 'p235' / 'reference.png').convert('RGBA')
layer3x = Image.open(here / 'p238-emerald-bevel-3x.png').convert('RGBA')
layer = layer3x.resize(approved.size, Image.Resampling.LANCZOS)
# Keep the alpha at exactly zero throughout all protected zones (including any
# resampling halo from the separate decoration). Protect the labels as boxes,
# not just a black-pixel stencil, to preserve background and glyph antialiasing.
layer_alpha = layer.getchannel('A')
for region in protected:
    layer_alpha.paste(0, region['box'])
layer.putalpha(layer_alpha)
preview = Image.alpha_composite(approved, layer).convert('RGB')
for region in protected:
    before = approved.convert('RGB').crop(region['box'])
    after = preview.crop(region['box'])
    assert ImageChops.difference(before, after).getbbox() is None, region
    region['sha256_rgb'] = hashlib.sha256(before.tobytes()).hexdigest()
assert ImageChops.difference(approved.convert('RGB'), preview).getbbox()
preview.save(here / 'معاينة-برواز-بصائر-القرآن-صفحة-٣.png', optimize=True)
layer.save(here / 'p238-emerald-bevel-safe-1x.png', optimize=True)
(here / 'protected-pixels.json').write_text(json.dumps(protected, indent=2) + '\n')
