# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
"""Paint the four repeating workshop roof swatches. Requires numpy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image

N = 1024
Y, X = np.indices((N,N), dtype=np.float32)
out = Path(__file__).resolve().parents[2] / 'site' / 'art' / 'workshop' / 'masters'
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(71)


def noise(w, h=None):
    """Interpolate a periodically wrapped grid of pigment samples."""
    h = h or w
    grid = rng.standard_normal((h,w), dtype=np.float32)
    x, y = X*(w/N), Y*(h/N)
    i, j = x.astype(int), y.astype(int)
    a, b = (i+1)%w, (j+1)%h
    return ((grid[j,i]*(1-x+i)+grid[j,a]*(x-i))*(1-y+j)
            +(grid[b,i]*(1-x+i)+grid[b,a]*(x-i))*(y-j))


def paint(name, cols, color):
    straw, clay, wood = name == 'straw', name == 'clay', name == 'shingle'
    rows = 7 if straw else 9
    x = X + 2*noise(9) + noise(37) + .75*noise(170)
    y = Y + 4*noise(9) + 1.6*noise(40) + noise(180)
    if straw:
        y += 8*noise(35,8)+7*noise(124,10)+8*noise(480,10)
    grain = noise(300,16)*9 + noise(93,12)*9
    # Bend the strokes slightly to follow individual split shakes and straws.
    grain = grain[Y.astype(int), np.rint(x).astype(int)%N]
    surface = 7*noise(31,23)+6*noise(80,66)+4*noise(240,175)
    image = np.zeros((N,N,3))
    # Begin with the course below each pixel and overlap it with the nearer lip.
    for layer in (0,1):
        v = (y+65)*(rows/N)
        row = np.floor(v).astype(int)-layer
        offset = (row%rows%2)*.08 if clay else (row%rows)*(4/9)
        u = x*(cols/N) + offset + .23
        col = np.floor(u).astype(int)
        t = u-col
        def sample(k):
            return choices[k,row%rows,col%cols]
        if not layer:
            choices = rng.standard_normal((5,rows,cols))
        edge = abs(2*t-1)
        depth = (1-v+row)*(N/rows)
        if not straw:
            depth += 4*sample(1)+7*sample(2)*(t-.5)
            depth -= (15 if clay else 8)*edge**7
        # Distance to lip and to side seams in pixels.
        d = depth + (52 if straw else 32)
        side = (1-edge)*N/(2*cols)
        shade = 11*sample(0) + 8*sample(3)*(t-.5)
        shade += 9 - (d*rows/N)*14
        if straw:
            shade = 1.45*grain + 8*noise_straw + 12 - d*.14
        else:
            shade -= 39*np.exp(-side/3)
            shade += 13*np.exp(-((side-6)/3)**2)
            if clay:
                shade += 22*np.cos(2*np.pi*(t-.42)) + 7*np.cos(4*np.pi*(t-.34))
            elif wood:
                shade += grain
            else:
                shade += 6*sample(4)*np.sin(d*.16+t*4)
        shade += 19*np.exp(-((d-8)/4)**2) - 39*np.exp(-abs(d)/3)
        rgb = color + shade[:,:,None]*[1,.91,.78]
        if clay:
            rgb += (sample(4)>1.55)[:,:,None]*[16,29,26]
        shadow = np.exp(np.minimum(0,d)/ (19 if straw else 12))
        image *= 1-.50*shadow[:,:,None]
        alpha = np.clip(.5+d/(6 if straw else 3),0,1)[:,:,None]
        image += (rgb-image)*alpha
    image += (surface+noise(N)*2.4)[:,:,None]
    Image.fromarray(image.clip(22,242).astype('uint8')).save(out/f'roof-{name}.png')


if __name__ == '__main__':
    noise_straw = noise(550,32)
    paint('straw',32,[208,158,79])
    paint('clay',14,[189,96,62])
    paint('slate',12,[97,124,142])
    paint('shingle',16,[154,114,79])
