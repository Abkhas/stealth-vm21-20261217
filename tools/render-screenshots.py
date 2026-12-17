#!/usr/bin/env python3
"""Render 4 screenshots 1024x640. Cover reading order, 2 seconds:
YOU -> STEAL THE BELL -> EXIT GATE, shadow band = safe road,
strong cones, cover props, named wardens with countdowns."""
import math
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 640
INK = (29, 39, 51); PAPER = (255, 250, 240); CREAM = (242, 231, 205)
TEAL = (20, 102, 107); SHADOW = (33, 64, 86); ORANGE = (232, 112, 42)
RED = (199, 62, 46); GOLD = (217, 164, 65); STONE = (216, 201, 163)
HEDGE = (62, 125, 78); HEDGE_L = (87, 160, 106); WATER = (127, 179, 176)
SKIN = (232, 185, 141); WOOD = (192, 139, 78); WOOD_D = (122, 83, 38)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def f(size, bold=True):
    return ImageFont.truetype(FB if bold else FR, size)

def pill(d, cx, cy, text, size=15, bg=PAPER, fg=INK):
    font = f(size)
    tw = d.textlength(text, font=font)
    d.rounded_rectangle([cx - tw/2 - 11, cy - size*0.88,
                         cx + tw/2 + 11, cy + size*0.88],
                        radius=size*0.88, fill=bg, outline=INK, width=2)
    d.text((cx, cy), text, font=font, fill=fg, anchor="mm")
    return tw + 22

def figure(d, x, y, coat, hat, s=1.15, ghost=False):
    if ghost:
        coat, hat = (125, 153, 168), (93, 125, 140)
    d.ellipse([x-24*s, y+32*s, x+24*s, y+42*s], fill=(170, 155, 125))
    d.rounded_rectangle([x-17*s, y-12*s, x+17*s, y+34*s], radius=11*s,
                        fill=coat, outline=INK, width=3)
    d.line([x-15*s, y+2*s, x-28*s, y+22*s], fill=coat, width=int(8*s))
    d.line([x+15*s, y+2*s, x+28*s, y+22*s], fill=coat, width=int(8*s))
    d.rectangle([x-17*s, y+14*s, x+17*s, y+21*s], fill=GOLD)
    d.ellipse([x-14*s, y-38*s, x+14*s, y-10*s], fill=SKIN, outline=INK, width=3)
    d.rounded_rectangle([x-21*s, y-47*s, x+21*s, y-34*s], radius=5*s,
                        fill=hat, outline=INK, width=3)

def cone(img, x, y, ang_deg, reach, half_deg, hot=False):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    ang, half = math.radians(ang_deg), math.radians(half_deg)
    pts = [(x, y)] + [(x + reach*math.cos(ang + half*(i/14*2-1)),
                       y + reach*math.sin(ang + half*(i/14*2-1)))
                      for i in range(15)]
    fill = (220, 70, 45, 135) if hot else (245, 166, 35, 125)
    od.polygon(pts, fill=fill)
    od.line(pts + [pts[0]], fill=(160, 80, 10, 255), width=3)
    img.paste(Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"), (0, 0))
    return ImageDraw.Draw(img)

def hedge(d, x, y, w, h):
    d.rounded_rectangle([x-w/2, y-h/2, x+w/2, y+h/2], radius=15,
                        fill=HEDGE, outline=INK, width=3)
    for i in range(9):
        cx = x - w/2 + 12 + (i*41) % max(24, int(w-20))
        cy = y - h/2 + 10 + (i*29) % max(16, int(h-16))
        d.ellipse([cx-8, cy-8, cx+8, cy+8], fill=HEDGE_L)

def crate(d, x, y, w, h):
    d.rounded_rectangle([x-w/2, y-h/2, x+w/2, y+h/2], radius=5,
                        fill=WOOD, outline=INK, width=3)
    d.line([x-w/2, y-h/2, x+w/2, y+h/2], fill=WOOD_D, width=3)
    d.line([x+w/2, y-h/2, x-w/2, y+h/2], fill=WOOD_D, width=3)

def alcove(d, x, y, w, h):
    d.rounded_rectangle([x-w/2, y-h/2, x+w/2, y+h/2], radius=6,
                        fill=(184, 168, 136), outline=INK, width=3)
    d.pieslice([x-w*0.3, y-h*0.1, x+w*0.3, y+h*0.9], 180, 360, fill=(93, 83, 64))
    d.rectangle([x-w*0.3, y+h*0.4, x+w*0.3, y+h/2], fill=(93, 83, 64))

def barrel(d, x, y):
    d.ellipse([x-24, y-20, x+24, y+24], fill=(138, 90, 51), outline=INK, width=3)
    d.ellipse([x-15, y-13, x+15, y+15], outline=WOOD_D, width=3)

def exit_gate(d, x, y, open_=False):
    glow = (255, 233, 168) if open_ else (200, 220, 205)
    d.rounded_rectangle([x-52, y-98, x+52, y+98], radius=10,
                        fill=glow, outline=INK, width=4)
    d.rectangle([x-46, y-92, x-4, y+92], fill=(110, 79, 42), outline=INK, width=3)
    d.rectangle([x+4, y-92, x+46, y+92], fill=(110, 79, 42), outline=INK, width=3)
    for yy in range(y-70, y+80, 36):
        d.line([x-46, yy, x-4, yy], fill=WOOD_D, width=3)
        d.line([x+4, yy, x+46, yy], fill=WOOD_D, width=3)
    d.ellipse([x-14, y-7, x-2, y+7], fill=GOLD, outline=INK, width=2)
    d.ellipse([x+2, y-7, x+14, y+7], fill=GOLD, outline=INK, width=2)
    pill(d, min(x, 918), y-122, "2 · EXIT GATE OPEN" if open_ else "2 · EXIT GATE",
         17, (255, 233, 168))
    d.text((x, y+116), "leave unseen", font=f(15), fill=TEAL, anchor="mm")

def bell(d, x, y, value, taken=False):
    d.rounded_rectangle([x-38, y+18, x+38, y+50], radius=6,
                        fill=STONE, outline=INK, width=3)
    if not taken:
        d.polygon([(x, y-44), (x+30, y-30), (x+27, y+14), (x-27, y+14),
                   (x-30, y-30)], fill=GOLD, outline=INK, width=3)
        d.ellipse([x-9, y+12, x+9, y+28], fill=GOLD, outline=INK, width=3)
        d.ellipse([x-7, y-54, x+7, y-40], fill=GOLD, outline=INK, width=3)
    pill(d, x, y-74, "BELL TAKEN" if taken else f"1 · STEAL ${value} BELL",
         16, (255, 233, 168))

def route(d, pts):
    for a, b in zip(pts, pts[1:]):
        dist = math.hypot(b[0]-a[0], b[1]-a[1])
        steps = int(dist // 22)
        for i in range(steps):
            t0, t1 = i/steps, min(1, (i+0.55)/steps)
            d.line([a[0]+(b[0]-a[0])*t0, a[1]+(b[1]-a[1])*t0,
                    a[0]+(b[0]-a[0])*t1, a[1]+(b[1]-a[1])*t1],
                   fill=TEAL, width=5)
    ax, ay = pts[-1]
    d.polygon([(ax+20, ay), (ax, ay-11), (ax, ay+11)], fill=TEAL)

def shadow_band(img, x_top, x_bot, width=185, y0=52, y1=500):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    pts = [(x_top, y0), (x_top+width, y0), (x_bot+width, y1), (x_bot, y1)]
    od.polygon(pts, fill=SHADOW + (150,))
    od.line([pts[0], pts[3]], fill=(159, 216, 232, 255), width=4)
    od.line([pts[1], pts[2]], fill=(159, 216, 232, 255), width=4)
    img.paste(Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"), (0, 0))
    return ImageDraw.Draw(img)

def top_bar(d, right_text, right_bg=PAPER, right_fg=INK):
    d.rectangle([0, 0, W, 52], fill=INK)
    d.text((18, 26), "THE SHADOW IS YOUR DOOR", font=f(25), fill=PAPER, anchor="lm")
    pill(d, 838, 26, right_text, 15, right_bg, right_fg)

def next_move(d, opts, y=492):
    d.rounded_rectangle([14, y, W-14, y+72], radius=10, fill=PAPER,
                        outline=INK, width=3)
    d.text((28, y+14), "NEXT MOVE — pick one, each has a price", font=f(14),
           fill=TEAL, anchor="lm")
    xs = [28, 372, 700]
    for x, (head, loss) in zip(xs, opts):
        d.text((x, y+38), head, font=f(16), fill=INK, anchor="lm")
        d.text((x, y+59), loss, font=f(13), fill=(90, 90, 90), anchor="lm")

def footer(d, line1, line2, y=564):
    d.rectangle([0, y, W, H], fill=INK)
    d.text((18, y+24), line1, font=f(19), fill=PAPER, anchor="lm")
    d.text((18, y+54), line2, font=f(13), fill=(205, 220, 230), anchor="lm")

def yard_scene(dark=False, hour="First Light", echo="3.5s", bell_taken=False,
               player=(355, 335), gate_open=False, knock=False,
               sorrel_line='SEES YOU 86% — walk back!',
               player_sub='in shadow — her 86% is falling'):
    img = Image.new("RGB", (W, H), (57, 65, 94) if dark else CREAM)
    d = ImageDraw.Draw(img)
    # worn stone path start -> bell -> gate
    path = (76, 86, 122) if dark else (230, 217, 184)
    d.line([(90, 440), (300, 420), (470, 215), (700, 250), (878, 265)],
           fill=path, width=78, joint="curve")
    # aqueduct arches across the top: the shadow's source
    for x in range(60, 1024, 128):
        d.rounded_rectangle([x-52, 52, x+52, 118], radius=8,
                            fill=(150, 138, 112) if not dark else (90, 98, 130),
                            outline=INK, width=3)
        d.pieslice([x-34, 66, x+34, 150], 180, 360,
                   fill=(93, 83, 64) if not dark else (50, 56, 82))
    d = shadow_band(img, 300, 430)
    # cover props: hedges, crates, alcove, barrels
    hedge(d, 150, 250, 150, 58); hedge(d, 700, 420, 170, 60)
    hedge(d, 790, 150, 130, 52)
    crate(d, 235, 150, 64, 54); crate(d, 610, 330, 70, 58)
    crate(d, 665, 320, 52, 46)
    alcove(d, 92, 360, 84, 96); barrel(d, 545, 445); barrel(d, 585, 452)
    # canal strip
    d.rectangle([0, 462, W, 500], fill=WATER)
    d.line([0, 462, W, 462], fill=INK, width=3)
    d.text((16, 481), "canal — pebble it and she hunts the wrong bank",
           font=f(14), fill=INK, anchor="lm")
    # strong cones first, figures over them
    d = cone(img, 628, 196, 172, 245, 22, hot=True)    # Sorrel -> player
    d = cone(img, 205, 205, 30, 185, 24)               # Bram dozing
    d = cone(img, 770, 362, 200, 215, 26)              # Ansel searching
    d = cone(img, 800, 172, 92, 190, 23)               # Tove fixed on gate path
    route(d, [player, (445, 248), (690, 238), (862, 265)])
    bell(d, 445, 192, 500, taken=bell_taken)
    exit_gate(d, 930, 265, open_=gate_open)
    if knock:
        for r in (26, 48, 70):
            d.ellipse([250-r, 425-r*0.7, 250+r, 425+r*0.7], outline=RED, width=4)
        pill(d, 250, 368, "KNOCK — she answers this, not you", 14, (255, 217, 210))
    else:
        figure(d, 200, 408, None, None, ghost=True)
        pill(d, 218, 348, "echo knocks here in 1.2s", 14)
    # wardens: name pill above, concrete state pill below
    figure(d, 628, 196, RED, INK)
    pill(d, 628, 128, "Sorrel · Captain", 15)
    pill(d, 628, 262, sorrel_line, 15,
         (255, 217, 210), RED)
    figure(d, 205, 205, TEAL, INK)
    pill(d, 205, 140, "Bram · Dozer", 15)
    pill(d, 205, 267, "dozes — wakes 4.0s", 14)
    figure(d, 770, 362, (91, 74, 138), INK)
    pill(d, 770, 298, "Ansel · Searcher", 15)
    pill(d, 745, 428, "searching wrong corner — gives up 12s", 14)
    figure(d, 800, 172, (51, 82, 110), INK)
    pill(d, 800, 108, "Tove · Watcher", 15)
    # player in the shadow band
    figure(d, player[0], player[1], (242, 177, 52), TEAL, s=1.3)
    if bell_taken:
        d.polygon([(player[0]+26, player[1]-6), (player[0]+46, player[1]+2),
                   (player[0]+44, player[1]+26), (player[0]+28, player[1]+26)],
                  fill=GOLD, outline=INK, width=3)
    pill(d, player[0], player[1]-78,
         "YOU — bell in hand" if bell_taken else "YOU", 16, (255, 233, 168))
    pill(d, player[0], player[1]+66,
         player_sub, 14,
         (207, 232, 239))
    pill(d, 345, 86, f"SHADOW BAND — unseen inside it · edge leaves you in 6.0s",
         15, (207, 232, 239))
    return img, d

def cover():
    img, d = yard_scene()
    top_bar(d, "NEAR MISS 86% — falling", (255, 217, 210), RED)
    d.text((432, 26), "87/160 · echo 3.5s",
           font=f(15), fill=(205, 220, 230), anchor="lm")
    next_move(d, [
        ("1 · Sprint the shadow (4s)", "echo knocks 2.5s behind you, loud"),
        ("2 · Crouch silent (11s)", "lose the $60 medal, keep the bell"),
        ("3 · Pebble the canal ($18)", "Sorrel hunts the wrong bank"),
    ])
    footer(d,
        "40 yards x 4 sun-hours = 160 levels · 480 medals · 11 warden kinds · 840 shifts · 1,419 hides",
        "tools $18-$63, each with a loss: pebble · muffle · chime · dust veil · sandals · meridian key · bot 160/160 unseen, worst peak 69%")
    img.save("screenshots/1-the-shadow-is-your-door.png")

def last_bell():
    img, d = yard_scene(dark=True, hour="Last Bell", echo="2.2s",
                        bell_taken=True, player=(648, 330), gate_open=True,
                        knock=True, sorrel_line="Sorrel turns in 0.4s",
                        player_sub="bell in hand — shadow road to the gate")
    top_bar(d, "seen 41% — under 70, never noticed")
    d.text((432, 26), "160/160 · echo 2.2s",
           font=f(15), fill=(205, 220, 230), anchor="lm")
    next_move(d, [
        ("1 · Walk the shadow to gate", "edge leaves you in 6.0s"),
        ("2 · Dust veil ($41)", "breaks Tove's cone 2s, glitter echo"),
        ("3 · Meridian key ($63)", "side gate, but its bell tolls once"),
    ])
    footer(d,
        "Last Bell: echo 2.2s · cones +25% · patrols +38% · shadow sweeps in 14s",
        "caught at 100% loses the $500 bell · under 70% = never noticed, third medal · WASD move · Shift sprint · C crouch · 1-6 tools")
    img.save("screenshots/2-last-bell.png")

def almanac():
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)
    d.text((28, 38), "YARD ALMANAC — 160 levels, every one priced by the bot",
           font=f(27), fill=PAPER, anchor="lm")
    d.text((28, 74), "40 bell-yards x 4 sun-hours (echo 3.5s / 3.0s / 2.6s / 2.2s) · 10 districts · 480 medals · $105,680 of bells",
           font=f(16), fill=(205, 220, 230), anchor="lm")
    for i in range(160):
        x = 28 + (i % 20) * 49
        y = 104 + (i // 20) * 42
        fill = GOLD if i == 86 else TEAL if i % 4 else (70, 130, 140)
        d.rounded_rectangle([x, y, x+42, y+34], radius=6, fill=fill,
                            outline=PAPER, width=1)
        d.text((x+21, y+17), str(i+1), font=f(13), fill=PAPER, anchor="mm")
    pill(d, 512, 462, "bot prices every gap start -> bell -> gate: 160/160 finished, 160 never noticed, spent $12,848, worst peak 69%",
         15, (255, 233, 168))
    d.text((28, 502), "bot modes: shadow-walk 537 · walk 308 · pebble 136 · crouch 104 · muffle 40 · sprint 35 — no single trick wins",
           font=f(15), fill=PAPER, anchor="lm")
    d.text((28, 532), "11 warden kinds: Patroller · Listener · Lantern · Sweeper · Bellkeeper · Dozer",
           font=f(15), fill=PAPER, anchor="lm")
    d.text((28, 558), "Watcher · Searcher · Shadowreader · Gatewarden · Captain — each one rule to learn",
           font=f(15), fill=PAPER, anchor="lm")
    d.text((28, 590), "6 priced tools, each with a loss: pebble $18 · muffle $26 · chime $34 · dust veil $41",
           font=f(15), fill=(205, 220, 230), anchor="lm")
    d.text((28, 616), "borrowed sandals $52 (then one loud squeak) · meridian key $63 (its bell tolls)",
           font=f(15), fill=(205, 220, 230), anchor="lm")
    img.save("screenshots/3-yard-almanac.png")

def debrief():
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    top_bar(d, "UNSEEN — Grade S")
    d.text((432, 26), "87 debrief",
           font=f(15), fill=(205, 220, 230), anchor="lm")
    # route map panel
    d.rounded_rectangle([24, 72, 640, 470], radius=12, fill=PAPER,
                        outline=INK, width=3)
    d.text((44, 98), "YOUR ROUTE — start, bell, gate", font=f(18), fill=INK, anchor="lm")
    hedge(d, 170, 220, 140, 52); hedge(d, 430, 380, 150, 54)
    crate(d, 300, 300, 62, 52); alcove(d, 110, 380, 76, 88)
    d = shadow_band(img, 250, 330, width=130, y0=72, y1=470)
    d = ImageDraw.Draw(img)
    route(d, [(90, 430), (250, 360), (330, 215), (480, 250), (512, 265)])
    bell(d, 330, 192, 500, taken=True)
    exit_gate(d, 572, 265, open_=True)
    figure(d, 90, 430, (242, 177, 52), TEAL)
    pill(d, 90, 368, "start", 14)
    figure(d, 492, 196, RED, INK)
    pill(d, 492, 128, "Sorrel hunted your echo", 14,
         (255, 217, 210))
    # verdict panel
    d.rounded_rectangle([664, 72, 1000, 470], radius=12, fill=PAPER,
                        outline=INK, width=3)
    lines = [
        ("UNSEEN", 30, TEAL),
        ("peak 69% — never noticed", 17, INK),
        ("near miss at 86% walked back", 15, INK),
        ("and died in the shadow", 15, INK),
        ("", 12, INK),
        ("bell kept      $500", 17, INK),
        ("purse left     $100", 17, INK),
        ("tools spent    $18 pebble", 17, INK),
        ("medals         3 of 3", 17, INK),
        ("", 12, INK),
        ("where she thought you were", 15, TEAL),
        ("is where you were", 15, TEAL),
        ("3.5 seconds ago", 15, TEAL),
    ]
    y = 106
    for text, size, color in lines:
        d.text((688, y), text, font=f(size), fill=color, anchor="lm")
        y += size + 10
    # peak graph
    d.rounded_rectangle([24, 486, 1000, 560], radius=10, fill=PAPER,
                        outline=INK, width=3)
    d.text((44, 508), "detection peak over the run — 70% is noticed, 100% is caught",
           font=f(15), fill=INK, anchor="lm")
    pts = [(60, 545), (220, 540), (360, 512), (470, 498), (580, 520),
           (720, 538), (900, 542)]
    d.line(pts, fill=RED, width=4, joint="curve")
    d.line([(60, 505), (960, 505)], fill=ORANGE, width=2)
    d.text((962, 505), "70%", font=f(13), fill=ORANGE, anchor="lm")
    pill(d, 470, 524, "86% near miss — walked back", 13, (255, 217, 210), RED)
    footer(d,
        "every level ends in this debrief: route, peak, purse, medals",
        "160 levels · 480 medals · 11 warden kinds · bot 160/160 unseen · T next yard · R retry · G almanac", y=576)
    img.save("screenshots/4-unseen-debrief.png")

if __name__ == "__main__":
    cover(); last_bell(); almanac(); debrief()
    print("4 screenshots rendered 1024x640")
