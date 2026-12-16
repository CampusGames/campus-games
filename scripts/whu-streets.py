"""Rebuild WHU street layers from local OSM XML extracts (Python 3.10+, Shapely 2).
Usage: python3 scripts/whu-streets.py path/to/osm-directory [original-campus.json]
Coordinates and ODbL attribution match src/maps/whu/SOURCES.md.
"""

import json
import math
import random
import sys
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree

import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

output = Path(__file__).resolve().parents[1] / "src/maps/whu/campus.json"
data = json.loads((Path(sys.argv[2]) if len(sys.argv) > 2 else output).read_text())
campus = unary_union([Polygon(r[0], r[1:]) for r in data["boundary"]])
bounds = box(-1500, -1100, 1700, 2100)
extent = campus.buffer(38).intersection(bounds)
shapely.prepare(extent)
nodes, ways, trees, crossings = {}, {}, {}, set()
entrances, profiles = {}, {}


def tags(elem):
    return {a.get("k"): a.get("v") for a in elem.findall("tag")}


for path in sorted(Path(sys.argv[1]).glob("*.osm")):
    root = ElementTree.parse(path).getroot()
    for n in root.findall("node"):
        p = (
            round((float(n.get("lon")) - 114.358) * 95960, 2),
            round((30.542 - float(n.get("lat"))) * 110860, 2),
        )
        nodes[n.get("id")] = p
        t = tags(n)
        if t.get("entrance") in ("main", "yes", "home"):
            entrances[p] = t["entrance"]
        if t.get("natural") == "tree" and campus.contains(Point(p)):
            trees[p] = t.get("leaf_cycle") == "evergreen"
        if t.get("highway") == "crossing" and t.get("crossing") != "unmarked":
            crossings.add(p)
    for w in root.findall("way"):
        ways[int(w.get("id"))] = ([n.get("ref") for n in w.findall("nd")], tags(w))

    for element in root.findall("way") + root.findall("relation"):
        t = tags(element)
        if "building" in t:
            profiles[int(element.get("id"))] = t

# Match tagged entrances to the simplified facade, including multipolygon
# buildings. Retain the source point so edits to a footprint need no edge IDs.
entry_index = shapely.STRtree([Point(p) for p in entrances])
entry_points = list(entrances)
for building in data["buildings"]:
    key, _, _, campus_kind, _, rings = building[:6]
    if not campus_kind:
        continue
    t = profiles.get(key, {})
    profile = {
        attr: t[attr]
        for attr in ("building", "building:levels", "roof:colour", "building:colour")
        if attr in t and t[attr] != "yes"
    }
    shell = Polygon(rings[0]).exterior
    nearby = entry_index.query(shell, predicate="dwithin", distance=0.65)
    if nearby.size:
        profile["entries"] = [
            [*entry_points[i], entrances[entry_points[i]]] for i in sorted(nearby)
        ]
    building[6:] = [profile] if profile else []

# Widths are estimates in metres per carriageway. The two directions of Ziqiang
# converge north of the traffic island. Keep both alignments and narrow them.
widths = {
    "footway": 2,
    "path": 1.8,
    "steps": 2.6,
    "cycleway": 2.5,
    "track": 3,
    "service": 4.3,
    "residential": 6,
    "unclassified": 7,
    "living_street": 5,
    "pedestrian": 5,
    "secondary": 10,
    "primary": 12,
    "tertiary": 9,
}
streets, rows, curbs, gaps, clear, plazas = [], [], [], [], [], []
crosswalks, crossings_paths = [], []
for key, (refs, t) in sorted(ways.items()):
    if (
        len(refs) < 2
        or t.get("tunnel", "no") != "no"
        or t.get("layer") == "-1"
        or t.get("indoor") == "yes"
    ):
        continue
    kind, name = t.get("highway"), t.get("name", "")
    row = t.get("natural") == "tree_row"
    if not row and kind not in widths:
        continue
    points = [nodes[i] for i in refs]
    line = LineString(points)
    if not extent.intersects(line) or line.length < 0.3:
        continue
    if row:
        rows.append(line)
        continue
    if t.get("area") == "yes":
        if len(points) > 3:
            plazas.append(Polygon(points).buffer(0))
        continue
    if not bounds.covers(line):
        line = line.intersection(bounds)
        if line.geom_type != "LineString":
            sys.exit(f"OSM way {key} crosses the map boundary more than once")
        points = [(round(x, 2), round(z, 2)) for x, z in line.coords]
    if t.get("footway") == "crossing":
        crossings_paths.append(line.buffer(1.8))
        continue  # the shared node on the carriageway gives the actual width and bearing
    width = float(t.get("width", widths[kind]))
    if name == "自强大道":
        width = 4.6 if key in (27619437, 123838954) else 7.2
    elif name in ("弘毅大道", "求是大道", "樱花大道", "珞珈山路"):
        width = 8
    if key == 103938246:
        kind = "blossom"  # pedestrian section below the historic dormitories
    elif kind in ("footway", "path", "cycleway", "track", "pedestrian"):
        kind = "walk"
    elif kind != "steps":
        if t.get("oneway") == "yes":
            kind = "divided" if t.get("lanes") == "2" else "oneway"
        else:
            kind = "road" if width >= 5.8 else "service"
    # Keep all shared vertices, including ones on straight road segments.
    streets.append([key, name, kind, width, points])
    surface = line.buffer(width / 2, quad_segs=4)
    clear.append(surface)
    if kind in ("road", "divided", "oneway", "service"):
        if name and kind != "service":
            curbs.append(surface)
        else:
            gaps.append(surface)
        for j, p in enumerate(points):
            if p in crossings:
                a, b = points[max(0, j - 1)], points[min(j + 1, len(points) - 1)]
                crosswalks.append(
                    [*p, round(math.atan2(b[1] - a[1], b[0] - a[0]), 5), width, key]
                )
                gaps.append(Point(p).buffer(width / 2 + 1.2))
                crossings.remove(p)
    elif kind == "blossom":
        curbs.append(surface)
    else:
        gaps.append(surface)

if not streets or not rows or not crosswalks:
    sys.exit("Missing WHU roads, tree rows or crossings in OSM extracts")

# Cut kerbs at driveways, stairs and footpaths. Union first to remove kerbs
# across through lanes. Emit polylines instead of a baked terrain mesh.
openings = unary_union(gaps + crossings_paths)
edges = unary_union(curbs).boundary.difference(openings.buffer(0.28))
data["curbs"] = [
    [[round(x, 2), round(z, 2)] for x, z in g.simplify(0.09).coords]
    for g in shapely.get_parts(edges)
    if g.length > 1.1
]
data["streets"] = streets
data["crossings"] = crosswalks

# Prefer mapped individual trees and rows over the original scattered canopy.
# Fifth field: 1 = individual, 2 = interpolated along a mapped row.
buildings = [Polygon(b[5][0], b[5][1:]).buffer(0) for b in data["buildings"]]
water = [Polygon(p[0], p[1:]).buffer(0) for p in data["lake"]]
# Match the rounded ends of the athletics tracks in the ground atlas.
for x, z, w, d, angle, _ in data["tracks"]:
    spine = [
        (x + s * math.cos(angle), z - s * math.sin(angle))
        for s in ((w - d) / 2, (d - w) / 2)
    ]
    clear.append(LineString(spine).buffer(d / 2 + 2))
blocked = unary_union(clear + crossings_paths).buffer(0.53)
built = unary_union(buildings + water).buffer(1.4)
plaza = unary_union(plazas)
for area in (blocked, built, plaza):
    shapely.prepare(area)
rng = random.Random(1893)
bins = defaultdict(list)
placements = []


def plant(x, z, radius, species, source):
    if shapely.contains_xy(blocked, x, z) or shapely.contains_xy(built, x, z):
        return
    i, j = math.floor(x / 6), math.floor(z / 6)
    spacing = 1.6 if source == 1 else 4.3
    for a in range(i - 1, i + 2):
        for b in range(j - 1, j + 2):
            if any(math.hypot(x - u, z - v) < spacing for u, v in bins[a, b]):
                return
    placements.append([x, z, radius, species, source])
    bins[i, j].append((x, z))


for (x, z), evergreen in sorted(trees.items()):
    plant(x, z, round(rng.uniform(3.5, 5), 1), 2 if evergreen else 1, 1)
for row in rows:
    count = max(1, round(row.length / 8.5))
    for i in range(count):
        p = row.interpolate((i + 0.5) / count, normalized=True)
        plant(round(p.x, 2), round(p.y, 2), round(rng.uniform(3.9, 5.4), 1), 1, 2)

# Open lawn west of the main library. Keep the mapped trees along its paths.
lawn = Polygon([(-316, 548), (-281, 427), (-185, 440), (-209, 600), (-340, 605)])
for item in data["trees"]:
    if len(item) > 4:
        continue
    x, z, r, k = item
    if shapely.contains_xy(blocked, x, z) or shapely.contains_xy(built, x, z):
        continue
    if shapely.contains_xy(plaza, x, z) or lawn.contains(Point(x, z)):
        continue
    i, j = math.floor(x / 6), math.floor(z / 6)
    if any(
        math.hypot(x - u, z - v) < 5.8
        for a in range(i - 1, i + 2)
        for b in range(j - 1, j + 2)
        for u, v in bins[a, b]
    ):
        continue
    placements.append(item)
data["trees"] = placements
# Tree grates in the paved verge only.
verges = unary_union(curbs).buffer(1.76)
shapely.prepare(verges)
data["treePits"] = [
    [x, z] for x, z, *_ in placements if shapely.contains_xy(verges, x, z)
]

# Modelled street furniture, placed at intervals along named roads. Reject
# candidates on footways, in footprints or too close to a tree or another pole.
lamps, hedges = [], []
occupied = shapely.STRtree([Point(x, z) for x, z, *_ in placements])
hedge_gaps = unary_union(curbs).buffer(0.55).union(openings.buffer(0.65))
for key, name, kind, width, points in streets:
    if name not in (
        "自强大道",
        "弘毅大道",
        "科技路",
        "珞珈山路",
        "樱花大道",
        "求是大道",
        "文体路",
        "樱园北路",
        "桂园一路",
        "松园中路",
        "凌波路",
        "枫园路",
        "文澜路",
    ):
        continue
    road = LineString(points)
    # Only the outer verge gets poles on the paired one-way carriageways.
    count = round(road.length / 31)
    for i in range(count):
        d = (i + 0.5) * road.length / count
        a, b = road.interpolate(d - 1), road.interpolate(d + 1)
        az = math.atan2(b.y - a.y, b.x - a.x)
        offset = (width / 2 + 1.12) * (1 if kind == "divided" or i % 2 else -1)
        p = road.interpolate(d)
        x, z = (
            round(p.x - math.sin(az) * offset, 2),
            round(p.y + math.cos(az) * offset, 2),
        )
        if shapely.contains_xy(blocked, x, z) or shapely.contains_xy(built, x, z):
            continue
        if occupied.query(Point(x, z), predicate="dwithin", distance=1.25).size:
            continue
        if any(math.hypot(x - u, z - v) < 12 for u, v, *_ in lamps):
            continue
        lamps.append([x, z, round(-az if offset > 0 else math.pi - az, 4), name])
    if key not in (123838955, 1383203263, 103938246):
        continue
    # Planting strips at the divided avenue and at the foot of the dormitories.
    for offset in [-4.45] if kind == "divided" else [5.7, -5.7]:
        border = road.offset_curve(offset)
        for part in shapely.get_parts(border.difference(hedge_gaps)):
            if part.length < 3:
                continue
            hedges.append(
                [[round(x, 2), round(z, 2)] for x, z in part.simplify(0.12).coords]
            )
data["lamps"] = lamps
data["hedges"] = hedges
print(Counter(r[2] for r in streets), len(crosswalks), "crossings", len(rows), "rows")
print(Counter(p[4] if len(p) > 4 else 0 for p in placements), "trees")
output.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
