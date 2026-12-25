"""Google Play graphics, drawn from the same logo geometry as the app icon."""
import os
from PIL import Image, ImageDraw, ImageFont
S = 4
A = [(60,45),(146.5,107.3),(92.3,146.3),(60,123)]
B = [(161.7,118.2),(228.75,166.5),(174.6,205.5),(107.6,157.3)]
O = [(244,177.5),(310,225),(60,405),(60,310)]

def mark(im, x, y, height):
    k = height * S / 360
    pts = lambda p: [(x * S + (a - 60) * k, y * S + (b - 45) * k) for a, b in p]
    d = ImageDraw.Draw(im)
    d.polygon(pts(A), fill='#14171A')
    d.polygon(pts(B), fill='#14171A')
    ramp = Image.new('RGB', im.size, '#FF5A14')
    w = int(250 * k)
    for i in range(w):
        t = i / max(1, w - 1)
        ImageDraw.Draw(ramp).line([(x * S + i, 0), (x * S + i, im.size[1])],
                                  fill=(int(255 - 8 * t), int(90 + 57 * t), int(20 + 10 * t)))
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).polygon(pts(O), fill=255)
    im.paste(ramp, (0, 0), mask)

def save(im, name):
    os.makedirs('store', exist_ok=True)
    im.resize((im.width // S, im.height // S), Image.LANCZOS).save('store/' + name)

def font(name, size):
    try:
        return ImageFont.truetype('app/src/main/assets/' + name, size * S)
    except OSError:
        return ImageFont.load_default(size * S)

icon = Image.new('RGB', (512 * S, 512 * S), 'white')
mark(icon, 139, 88, 336)
save(icon, 'play-icon-512.png')

banner = Image.new('RGB', (1024 * S, 500 * S), 'white')
mark(banner, 110, 115, 270)
d = ImageDraw.Draw(banner)
d.text((360 * S, 225 * S), 'TRONIX', font=font('michroma.ttf', 76), fill='#14171A', anchor='ls')
d.text((364 * S, 285 * S), 'VIDEO PLAYER', font=font('mono.ttf', 34), fill='#5F686F', anchor='ls')
d.rectangle([364 * S, 312 * S, 520 * S, 320 * S], fill='#FF5A14')
save(banner, 'play-feature-graphic-1024x500.png')
