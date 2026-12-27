"""Draws the Köln skyline for the top of the home page."""

import math


def r_numbers(seed):
    while True:
        seed = seed * 16807 % 2147483647
        yield seed / 2147483647


def ridge(base, bumps, bottom=460):
    """A smooth hill line made of bell curves, like a density plot."""
    pts = []
    for x in range(0, 1601, 16):
        y = base - sum(h * math.exp(-((x - m) / w) ** 2) for m, w, h in bumps)
        pts.append(f"{x} {y:.1f}")
    return f"M0 {bottom}L" + "L".join(pts) + f"L1600 {bottom}Z"


def spire(x, base, w, body, tip):
    """One cathedral tower: stepped body, then an open pointed spire with pinnacles."""
    h = w / 2
    t = base - body
    p = [(-h, base), (-h, t + 34), (-h + 2, t + 34), (-h + 2, t), (-h + 1, t - 12), (-h + 4, t), (-h + 7, t),
         (-3.4, t - tip * .52), (-1.4, t - tip * .86), (-1.4, t - tip * .92), (-3, t - tip * .94), (-.7, t - tip * .955), (0, t - tip)]
    p += [(-a, b) for a, b in reversed(p[:-1])]
    return "M" + "L".join(f"{x + a:.1f} {b:.1f}" for a, b in p) + "Z"


def skyline():
    r = r_numbers(42)
    base = 372
    houses, x = [], 0
    while x < 1600:
        w = 16 + next(r) * 26
        near = abs(x - 1130) < 170
        h = 20 + next(r) * (18 if near else 34)
        if next(r) < .55:
            houses.append(f"M{x:.0f} {base}V{base - h:.0f}L{x + w / 2:.0f} {base - h - w * .42:.0f}L{x + w:.0f} {base - h:.0f}V{base}Z")
        else:
            houses.append(f"M{x:.0f} {base}V{base - h:.0f}H{x + w:.0f}V{base}Z")
        x += w - 1
    # Cathedral: two west towers, nave, crossing spirelet, choir with buttresses
    dom = [spire(1090, base, 36, 104, 118), spire(1128, base, 36, 104, 118)]
    dom.append(f"M1146 {base}V{base - 78}L1152 {base - 98}H1258L1276 {base - 72}V{base}Z")
    dom.append(f"M1206 {base - 96}L1210 {base - 118}L1212 {base - 152}L1214 {base - 118}L1218 {base - 96}Z")
    for i in range(8):
        bx = 1156 + i * 15
        dom.append(f"M{bx} {base - 60}V{base - 92}L{bx + 1.8} {base - 104}L{bx + 3.6} {base - 92}V{base - 60}Z")
    # Gross St. Martin
    mx = 960
    dom.append(f"M{mx - 17} {base}V{base - 78}H{mx + 17}V{base}ZM{mx - 15} {base - 77}L{mx} {base - 128}L{mx + 15} {base - 77}Z")
    for s in (-1, 1):
        dom.append(f"M{mx + s * 17 - 4} {base}V{base - 86}L{mx + s * 17} {base - 108}L{mx + s * 17 + 4} {base - 86}V{base}Z")
    # Colonius television tower
    cx = 640
    dom.append(f"M{cx - 4} {base}L{cx - 2.2} {base - 112}H{cx + 2.2}L{cx + 4} {base}ZM{cx - 12} {base - 112}L{cx - 15} {base - 122}H{cx + 15}L{cx + 12} {base - 112}Z"
               f"M{cx - 9} {base - 122}V{base - 130}H{cx + 9}V{base - 122}ZM{cx - 1.6} {base - 130}L{cx - .6} {base - 186}H{cx + .6}L{cx + 1.6} {base - 130}Z")
    lights = []
    for _ in range(90):
        lx, ly = next(r) * 1600, base - 5 - next(r) * 17
        lights.append((round(lx), round(ly), round(.25 + next(r) * .6, 2)))
    return "".join(houses), "".join(dom), lights


def bridge():
    """Hohenzollern bridge: three steel arches."""
    deck, out = 384, []
    for x0, w, h in ((1236, 118, 40), (1354, 168, 52), (1522, 118, 40)):
        top = [(x0 + w * t / 12, deck - h * math.sin(math.pi * t / 12)) for t in range(13)]
        low = [(x, deck - (deck - y) * .72) for x, y in top]
        out.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in top))
        out.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in low))
        out += [f"M{x:.1f} {y:.1f}V{deck}" for x, y in top[1:-1]]
    piers = "".join(f"M{x - 6} {deck}H{x + 6}V416H{x - 6}Z" for x in (1236, 1354, 1522))
    return "".join(out), f"M1190 {deck - 2}H1600V{deck + 4}H1190Z" + piers


def sky():
    r = r_numbers(2026)
    stars = [(round(next(r) * 1600), round(next(r) ** 1.3 * 250), round(.6 + next(r) * 1.1, 1), round(.25 + next(r) * .55, 2)) for _ in range(230)]
    # Keep the sky clear behind the name and intro
    stars = [s for s in stars if not (150 < s[0] < 790)]
    cascades = [
        ("orange", [(800, 70), (846, 48), (884, 84), (936, 66), (972, 108), (1022, 96)]),
        ("blue", [(1190, 44), (1232, 78), (1282, 58), (1318, 104), (1372, 92), (1410, 132)]),
        ("yellow", [(1010, 170), (1046, 146), (1040, 196)]),
    ]
    return stars, cascades


def scene():
    houses, landmarks, lights = skyline()
    arches, deck = bridge()
    stars, cascades = sky()
    r = r_numbers(9)
    ripples = [(round(next(r) * 1600), round(398 + next(r) * 56), round(14 + next(r) * 60), round(.12 + next(r) * .34, 2)) for _ in range(70)]
    return {
        "stars": stars, "cascades": cascades, "houses": houses, "landmarks": landmarks, "lights": lights,
        "arches": arches, "deck": deck, "ripples": ripples,
        "ridges": [ridge(330, [(180, 190, 70), (560, 160, 40), (900, 220, 64), (1420, 190, 78)]),
                   ridge(350, [(60, 160, 40), (400, 170, 62), (800, 130, 34), (1240, 260, 50)])],
    }
