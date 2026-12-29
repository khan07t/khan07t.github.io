"""Draws the light pictures on the home page. Run: python draw.py, then python build.py"""
import math
from pathlib import Path

OUT = Path(__file__).parent / "templates" / "visuals"
BLUE = ("#A9D0FF", "#6FA8F5", "#4C86DB")
DEEP = ("#6EA6FF", "#3E7BE0", "#2B5FBE")
PALE = ("#F3F8FF", "#D3E2F6", "#BCD0EA")
WARM = ("#FFC3A3", "#FF9D73", "#E57F54")
GREY = ("#E3E9F0", "#C5CFDB", "#AAB7C6")


def p(x, y, z=0):
    return round(110 + (x - y) * .866, 1), round(118 + (x + y) * .5 - z, 1)


def face(points, fill, extra=""):
    return f'<path d="M{"L".join(f"{a} {b}" for a, b in points)}Z" fill="{fill}"{extra}/>'


def box(x, y, z, w, d, h, c, extra=""):
    return (face([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], c[0], extra)
            + face([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], c[1], extra)
            + face([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], c[2], extra))


def drum(x, y, z, r, h, c):
    cx, cy = p(x, y, z)
    rx, ry = r * 1.22, r * .7
    return (f'<path d="M{cx - rx:.1f} {cy - h}V{cy}A{rx:.1f} {ry:.1f} 0 0 0 {cx + rx:.1f} {cy}V{cy - h}Z" fill="{c[1]}"/>'
            f'<ellipse cx="{cx}" cy="{cy - h}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{c[0]}"/>')


BASE = box(-56, -56, -9, 112, 112, 9, PALE)


def collect():
    return BASE + "".join(drum(-4, -4, z, 30, 17, c) for z, c in ((0, DEEP), (21, BLUE), (42, DEEP))) + '<g class="bob">' + box(30, -44, 40, 13, 13, 13, WARM) + box(-46, 30, 52, 11, 11, 11, GREY) + box(-10, -10, 92, 12, 12, 12, BLUE) + "</g>"


def clean():
    tidy = "".join(box(-36 + i * 26, -36 + j * 26, 0, 19, 19, 13, BLUE if (i + j) % 2 else DEEP) for i in range(3) for j in range(3))
    mess = [(-30, -20, 62, 14, GREY, 14), (8, -34, 76, 12, WARM, -18), (20, 14, 58, 13, GREY, 24), (-14, 22, 80, 11, BLUE, -9), (30, -14, 92, 10, GREY, 31)]
    loose = "".join(f'<g transform="rotate({r} {p(x, y, z)[0]} {p(x, y, z)[1]})">{box(x, y, z, s, s, s, c)}</g>' for x, y, z, s, c, r in mess)
    return BASE + tidy + f'<g class="bob">{loose}</g>'


def train():
    out, last = BASE, None
    for k, (z, n) in enumerate(((2, 3), (38, 3), (74, 2))):
        spots = [(-30 + 60 * i / (n - 1), -30 + 60 * j / (n - 1)) for i in range(n) for j in range(n)]
        if last:
            out += "".join(f'<path d="M{p(*a, last[0] + 5)[0]} {p(*a, last[0] + 5)[1]}L{p(*b, z)[0]} {p(*b, z)[1]}" stroke="#86AEE8" stroke-width=".8" opacity=".75"/>' for a in last[1] for b in spots if abs(a[0] - b[0]) + abs(a[1] - b[1]) < 62)
        out += box(-42, -42, z, 84, 84, 4, BLUE, ' opacity=".62"')
        out += "".join(f'<circle cx="{p(*s, z + 5)[0]}" cy="{p(*s, z + 5)[1]}" r="4.6" fill="{"#FF9D73" if (k == 2 and i == 1) else "#FFFFFF"}" stroke="#3E7BE0" stroke-width="1.6"/>' for i, s in enumerate(spots))
        last = (z, spots)
    return out


def test():
    bars = "".join(box(-40 + i * 24, -8, 0, 15, 15, h, c) for i, (h, c) in enumerate(((22, GREY), (38, BLUE), (58, BLUE), (82, DEEP))))
    x, y = p(16, 46, 34)
    return BASE + bars + f'<g class="bob"><circle cx="{x}" cy="{y}" r="21" fill="#fff" stroke="#2B5FBE" stroke-width="4"/><path d="M{x - 9} {y}l6 7 12-13" fill="none" stroke="#FF8A5C" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></g>'


def deliver():
    s = lambda u, v: p(-34 + u * 76, -20, 8 + v * 62)
    screen = box(-37, -26, 0, 82, 6, 74, DEEP) + face([s(0, 0), s(1, 0), s(1, 1), s(0, 1)], "#FFFFFF")
    line = [s(.1, .25), s(.32, .5), s(.52, .38), s(.72, .7), s(.92, .84)]
    screen += f'<path d="M{"L".join(f"{a} {b}" for a, b in line)}" fill="none" stroke="#3E7BE0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="{line[-1][0]}" cy="{line[-1][1]}" r="4.500" fill="#FF8A5C"/>'
    keys = box(-37, -18, 0, 82, 48, 5, BLUE) + "".join(face([p(-30 + i * 14, -8 + j * 11, 5), p(-20 + i * 14, -8 + j * 11, 5), p(-20 + i * 14, -1 + j * 11, 5), p(-30 + i * 14, -1 + j * 11, 5)], "#FFFFFF", ' opacity=".75"') for i in range(5) for j in range(3))
    return BASE + screen + keys


STAGES = [("Collect", collect, "Photos, logs or text"), ("Clean", clean, "Fix what is broken"), ("Train", train, "Learn from examples"),
          ("Test", test, "Good enough?"), ("Deliver", deliver, "A tool people use")]


def circuit(cls, w, h, cx, cy, rx, ry, k, stops, again):
    """Five platforms on a track that goes round, with a way back from Test to Train"""
    cubes = [box(-20, -8, 4, 15, 15, 15, GREY) + box(4, -20, 0, 13, 13, 13, WARM) + box(2, 6, 0, 16, 16, 16, GREY), box(-13, -13, 0, 28, 28, 28, BLUE), box(-13, -13, 0, 28, 28, 28, WARM)]
    out = (f'<ellipse class="bed low" cx="{cx}" cy="{cy + 9}" rx="{rx}" ry="{ry}"/><ellipse class="bed" cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/><ellipse class="belt" cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/>'
           f'<path class="again" d="{again}" marker-end="url(#{cls}-tip)"/><g class="cargo">' + "".join(f'<g transform="scale({k}) translate(-110 -118)">{c}</g>' for c in cubes) + "</g>")
    spots = [(i, round(cx + rx * math.cos(math.radians(d))), round(cy + ry * math.sin(math.radians(d)))) for i, d in enumerate(stops)]
    for i, x, y in sorted(spots, key=lambda t: t[2]):
        name, make, _ = STAGES[i]
        wide = len(name) * 8.4 + 46
        out += (f'<g class="stop" data-n="{i}"><g class="lift"><g transform="translate({x - 110 * k:.1f} {y - 118 * k:.1f}) scale({k})">{make()}</g></g>'
                f'<g class="tag" transform="translate({x} {y + 70 * k + 14:.0f})"><rect x="{-wide / 2:.1f}" y="-15" width="{wide:.1f}" height="30" rx="15"/><text x="{-wide / 2 + 16:.1f}" y="5.500"><tspan class="nr">{i + 1}</tspan><tspan dx="8">{name}</tspan></text></g></g>')
    return (f'<svg class="{cls}" viewBox="0 0 {w} {h}" data-ring="{cx},{cy},{rx},{ry}" data-stops="{",".join(map(str, stops))}" role="img" aria-label="A loop of five stages: collect, clean, train, test and deliver. If the test is not good enough it goes back to training. New data starts the loop again.">'
            f'<defs><marker id="{cls}-tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#F0743F"/></marker></defs>{out}</svg>')


def pipeline():
    wide = circuit("ring-wide", 780, 486, 390, 246, 282, 142, .82, (170, 235, 305, 370, 450), "M606 292C520 312 446 236 486 150")
    tall = circuit("ring-tall", 360, 590, 180, 292, 112, 206, .62, (216, 288, 360, 432, 504), "M190 446C150 400 176 338 232 322")
    says = "|".join(t for _, _, t in STAGES)
    return f'<div class="light loop" data-says="{says}">{wide}{tall}<p class="now" aria-hidden="true"><strong>End to end</strong><span>From raw data to a working tool</span></p></div>\n'


def icon(name):
    return "{% include 'icons/" + name + ".html' %}"


def flow():
    """The same flow twice: across for wide screens, down for phones"""
    def node(x, y, w, name, label, kind=""):
        words = "".join(f'<tspan x="{x + 50}" dy="{0 if i == 0 else 17}">{t}</tspan>' for i, t in enumerate(label.split("|")))
        top = y + (34 if "|" not in label else 26)
        return (f'<g class="node {kind}"><rect x="{x}" y="{y}" width="{w}" height="58" rx="14"/><rect class="tile" x="{x + 10}" y="{y + 13}" width="32" height="32" rx="9"/>'
                f'<svg x="{x + 17}" y="{y + 20}" width="18" height="18">{icon(name)}</svg><text x="{x + 50}" y="{top}">{words}</text></g>')

    def gate(x, y):
        return f'<g class="gate"><path d="M{x} {y - 48}L{x + 54} {y}L{x} {y + 48}L{x - 54} {y}Z"/><text x="{x}" y="{y + 5}" text-anchor="middle">All good?</text></g>'

    def end(x, y, name, kind):
        return f'<g class="end {kind}"><circle cx="{x}" cy="{y}" r="22"/><svg x="{x - 9}" y="{y - 9}" width="18" height="18">{icon(name)}</svg></g>'

    def draw(cls, w, h, wires, main, side, shapes, notes):
        dots = (f'<circle class="token" r="6" fill="#3E7BE0"><animateMotion dur="7s" repeatCount="indefinite" path="{main}"/></circle>'
                f'<circle class="token" r="6" fill="#FF8A5C"><animateMotion dur="9s" begin="2s" repeatCount="indefinite" path="{side}"/></circle>')
        lines = "".join(f'<path d="{d}" class="wire" marker-end="url(#{cls}-tip)"/>' for d in wires)
        said = "".join(f'<text class="say" x="{x}" y="{y}">{t}</text>' for x, y, t in notes)
        return (f'<svg class="{cls}" viewBox="0 0 {w} {h}" role="img" aria-label="Flow: a new application is read, a bot runs the checks. If all is good the account opens, if not a person looks at it and the checks run again.">'
                f'<defs><marker id="{cls}-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#9DB2CC"/></marker></defs>{lines}{said}{dots}{shapes}</svg>')

    Y = 92
    wide = draw("across", 780, 262,
                [f"M52 {Y}H78", f"M222 {Y}H248", f"M384 {Y}H414", f"M524 {Y}H556", f"M698 {Y}H722", f"M470 {Y + 48}V203H390", "M316 176V126"],
                f"M30 {Y}H750", f"M30 {Y}H470V204H316V{Y}H750",
                end(28, Y, "play", "go") + node(80, Y - 29, 142, "file-text", "New|application") + node(250, Y - 29, 134, "shield-check", "Bot runs|the checks") + gate(470, Y) + node(558, Y - 29, 140, "landmark", "Account|opened", "done") + end(746, Y, "check", "stop") + node(246, 176, 142, "user-round", "A person|decides", "human"),
                [(528, Y - 10, "Yes"), (480, Y + 72, "No")])
    X = 116
    tall = draw("down", 330, 540,
                [f"M{X} 52V80", f"M{X} 140V170", f"M{X} 230V260", f"M{X} 360V396", f"M{X} 456V486", f"M{X + 54} 310H198", "M262 281V201H190"],
                f"M{X} 30V510", f"M{X} 30V310H262V201H{X}V510",
                end(X, 30, "play", "go") + node(44, 82, 144, "file-text", "New|application") + node(44, 172, 144, "shield-check", "Bot runs|the checks") + gate(X, 310) + node(44, 398, 144, "landmark", "Account|opened", "done") + end(X, 510, "check", "stop") + node(200, 281, 126, "user-round", "A person|decides", "human"),
                [(X + 10, 382, "Yes"), (X + 58, 298, "No")])
    return f'''<div class="light">
{wide}
{tall}
<div class="wins"><div><s>about 20 hours</s><strong>under 8 minutes</strong><span>of work in one process</span></div><div><s>about 120</s><strong>about 1,000</strong><span>applications a day</span></div></div>
</div>
'''


def ring(parts, r=52, w=26):
    """A donut chart from shares in percent"""
    out, at, c = "", 0, 2 * math.pi * r
    for share, colour in parts:
        out += f'<circle cx="70" cy="70" r="{r}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-dasharray="{share / 100 * c - 1.500:.1f} {c:.1f}" stroke-dashoffset="{-at / 100 * c:.1f}" transform="rotate(-90 70 70)"/>'
        at += share
    return f'<svg viewBox="0 0 140 140" aria-hidden="true">{out}</svg>'


def dashboard():
    BLUES, ORANGE, YELLOW = "#3E7BE0", "#FF9D73", "#F0C95A"
    views = [
        ("High priority", "48,210", "47,905", "+305", "1.28M", (78, 17, 5), [("A", 6420, 6150), ("B", 11380, 11610), ("C1", 14250, 14020), ("C2", 16160, 16125)],
         [("Hotel 01", "A", 642, 128), ("Hotel 02", "C2", 505, 96), ("Hotel 03", "B", 471, 260), ("Hotel 04", "C1", 388, 388), ("Hotel 05", "A", 301, 344), ("Hotel 06", "B", 214, 520)]),
        ("Low priority", "312,400", "313,500", "\u22121,100", "5.93M", (84, 12, 4), [("D1", 188300, 189900), ("D2", 71900, 70850), ("D3", 52200, 52750)],
         [("Hotel 07", "D1", 96, 22), ("Hotel 08", "D2", 81, 40), ("Hotel 09", "D1", 64, 64), ("Hotel 10", "D3", 52, 71), ("Hotel 11", "D2", 33, 30), ("Hotel 12", "D3", 12, 58)]),
    ]
    out = '<div class="light board" data-tabs>\n<div class="board-head"><div><strong>Partner Image Inventory</strong></div><div class="tabs" hidden><div role="group" aria-label="Priority of the hotels">'
    out += "".join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}">{v[0]}</button>' for i, v in enumerate(views)) + "</div></div></div>\n"
    for name, now, last, change, images, src, seg, rows in views:
        top = max(max(a, b) for _, a, b in seg)
        most = max(r[2] for r in rows)
        bars = "".join(f'<div class="seg"><span>{n}</span><div><i style="width:{a / top * 100:.1f}%;background:{BLUES}"></i><i style="width:{b / top * 100:.1f}%;background:{ORANGE}"></i></div><b>{a:,}</b></div>' for n, a, b in seg)
        table = ""
        for h, s, a, b in rows:
            d = a - b
            table += f'<tr><td>{h}</td><td class="opt">{s}</td><td><div class="meter"><i style="width:{a / most * 58:.0f}%"></i>{a}</div></td><td class="n opt">{b}</td><td class="n"><span class="{"up" if d > 0 else "down" if d < 0 else "flat"}">{"+" if d > 0 else "\u2212" if d < 0 else ""}{abs(d)}</span></td></tr>\n'
        out += f'''<div data-panel><b class="which">{name}</b>
<div class="figures"><div class="f1"><strong>{now}</strong><span>Hotels this week</span></div><div class="f2"><strong>{last}</strong><span>Last week</span></div><div><strong>{change}</strong><span>Change</span></div><div class="f4"><strong>{images}</strong><span>Active images</span></div></div>
<div class="charts">
<div><h4>Images by source</h4><div class="donut">{ring(list(zip(src, (BLUES, ORANGE, YELLOW))))}<ul><li style="--c:{BLUES}">Partner <b>{src[0]}%</b></li><li style="--c:{ORANGE}">Hotelier <b>{src[1]}%</b></li><li style="--c:{YELLOW}">Own <b>{src[2]}%</b></li></ul></div>
<h4>Hotels by tier</h4>{bars}<p class="legend"><span style="--c:{BLUES}">This week</span><span style="--c:{ORANGE}">Last week</span></p></div>
<div><h4>Biggest changes</h4><table><thead><tr><th>Hotel</th><th class="opt">Tier</th><th>Images</th><th class="n opt">Before</th><th class="n">Change</th></tr></thead><tbody>
{table}</tbody></table></div>
</div></div>
'''
    return out + "</div>\n"


def patterns():
    """Customer records: first a mess, then sorted by customer and date, then the same three steps for everyone"""
    seed = 17

    def r():
        nonlocal seed
        seed = seed * 16807 % 2147483647
        return seed / 2147483647

    people = [("Anna Keller", "Köln", ("12 Jan", "2 Mar", "8 Jun"), ("anna keller", "Keller, A.", "Anna Keler"), ("KOELN", "Köln", "Cologne"), ("12.1.", "2026-03-02", "8 june")),
              ("Jonas Weber", "Hamburg", ("9 Jan", "5 Mar", "11 Jun"), ("J. Weber", "WEBER", "Jonas Weber"), ("HH", "hamburg", "n/a"), ("Jan 9th", "05/03", "11.06.26")),
              ("Miriam Vogt", "Leipzig", ("15 Jan", "3 Mar", "9 Jun"), ("Vogt M", "Miriam Vogt", "miriam vogt"), ("Leipzg", "???", "LEIPZIG"), ("15-01", "3rd March", "09/06"))]
    prices, rough = ("29 €", "59 €", "99 €"), ("29,00", "59 EUR", "€99", "29", "59.0", "99 eur", "29 €?", "59", "99,-")
    mixed_rows = (5, 2, 7, 0, 8, 4, 1, 6, 3)
    swaps = {0: (2, 1), 3: (1, 0), 4: (0, 2), 7: (2, 0), 8: (1, 2)}  # rows whose first columns got mixed up
    tiles = ""
    for i in range(9):
        name, city, dates, names, cities, stamps = people[i // 3]
        step = i % 3
        x, y = swaps.get(i, (0, 0))
        place = {x: y, y: x}
        cells = [(0, name, names[step]), (1, city, cities[step]), (2, dates[step], stamps[step]), (3 + step, prices[step], rough[i])]
        for col, good, bad in cells:
            to = place.get(col, col) if col < 3 else 3 + (step + i // 3 + 1) % 3
            kind = "price" if col > 2 else ("opt" if col == 1 else ("date" if col == 2 else ""))
            tiles += (f'<i class="{kind}" style="--l:var(--l{col});--w:var(--w{col});--r:{i};--ml:var(--l{to});--mr:{mixed_rows[i] + (r() - .5) * .7:.2f};--turn:{(r() - .5) * 22:.0f}deg;--wait:{r() * .5:.2f}s">'
                      f'<span class="bad">{bad}</span><span class="good">{good}</span></i>')
    head = "".join(f'<span class="{"opt" if i == 1 else ""}" style="--l:var(--l{i});--w:var(--w{i})">{t}</span>' for i, t in enumerate(("Customer", "City", "Date", "Basic", "Plus", "Pro")))
    steps = "".join(f'<li><button type="button"{" aria-current=step" if i == 2 else ""}><b>{i + 1}</b><span>{t}</span></button></li>' for i, t in enumerate(('Messy<span class="opt"> data</span>', "Sorted", "Pattern")))
    return ('<div class="light crm" data-play="3200,3400,4600" data-step="2">'
            f'<ol class="steps">{steps}</ol><div class="records" role="img" aria-label="Nine customer records with typos and mixed up columns. Sorted by customer and date, they show that all three customers move from Basic to Plus in March and to Pro in June.">'
            f'<div class="heads">{head}</div><div class="tiles">{tiles}</div></div></div>\n')


if __name__ == "__main__":
    for name, make in (("offer-patterns", patterns), ("offer-models", pipeline), ("offer-automation", flow), ("offer-dashboard", dashboard)):
        (OUT / f"{name}.html").write_text(make(), encoding="utf-8")
