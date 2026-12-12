#!/usr/bin/env python3
"""Turn the owner-chosen atlas V5 options into course figure data.

The owner asked (11 Dec 2026) for «the recommended visualizations by Claude», always framed
like a computer screen or a file, and anything with steps or parts revealed one step at a
time. This script reads `audit/beginner-comprehension/visual-atlas-v5/options/*.json`, takes
each visualization's `recommended` option, and writes:

- `src/components/course/figures/atlas/placements.ts`: one row per figure (where it goes,
  which frame, title, caption, alt, how many steps or parts). Loaded with the lesson, so the
  caption and the screen-reader text are in the first paint like every other figure's.
- `src/components/course/figures/atlas/svg-SNN.ts`: the drawings of one section, loaded on
  demand so 143 drawings (about 1.2 MB) never ride along with every page.

Static drawings are split into up to four «parts» along empty horizontal (or, for a contrast,
vertical) gutters, so the learner sees one part, then the next. A drawing with no clean gutter
stays whole: cutting through a box would show half a box.

The SVG markup is checked here (no script, foreignObject, image, event handler or external
reference) because the component injects it as markup. Ids are rescoped per rendering so two
figures on one page never share an arrowhead id.

Run: python3 scripts/build_atlas_figures.py          (writes)
     python3 scripts/build_atlas_figures.py --check  (exit 1 if the committed output is stale)
"""
from __future__ import annotations

import glob
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'audit/beginner-comprehension/visual-atlas-v5/options')
OUT = os.path.join(ROOT, 'src/components/course/figures/atlas')
MAX_PARTS = 4
SCREEN_FORMATS = {'interface-schematic', 'trace', 'predict-reveal', 'stepper'}
FORBIDDEN = [
    (re.compile(r'<\s*script', re.I), 'script'),
    (re.compile(r'<\s*foreignObject', re.I), 'foreignObject'),
    (re.compile(r'<\s*image\b', re.I), 'image'),
    (re.compile(r'<\s*(iframe|object|embed|use)\b', re.I), 'embedded element'),
    (re.compile(r'\son[a-z]+\s*=', re.I), 'event handler'),
    (re.compile(r'(?:xlink:)?href\s*=\s*"(?!#)', re.I), 'external href'),
    (re.compile(r'url\(\s*(?!#)', re.I), 'external url()'),
    (re.compile(r'javascript:', re.I), 'javascript: url'),
]
NUM = re.compile(r'-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')
TAG = re.compile(r'<(/?)([A-Za-z][\w:-]*)((?:[^>"\']|"[^"]*"|\'[^\']*\')*?)(/?)>')


def check_safe(svg: str, where: str) -> None:
    for rx, what in FORBIDDEN:
        if rx.search(svg):
            raise SystemExit(f'unsafe SVG in {where}: {what}')


def scope_ids(svg: str, prefix: str) -> str:
    ids = re.findall(r'\sid="([^"]+)"', svg)
    for old in sorted(set(ids), key=len, reverse=True):
        new = f'{prefix}-{old}'
        svg = svg.replace(f'id="{old}"', f'id="{new}"')
        svg = svg.replace(f'url(#{old})', f'url(#{new})')
        svg = svg.replace(f'href="#{old}"', f'href="#{new}"')
    return svg


def split_root(svg: str) -> tuple[str, list[str]]:
    """viewBox and the top-level children of the root <svg>, as markup strings."""
    m = re.match(r'\s*<svg\b([^>]*)>(.*)</svg>\s*$', svg, re.S)
    if not m:
        raise SystemExit('not a single <svg> root')
    vb = re.search(r'viewBox="([^"]+)"', m.group(1))
    if not vb:
        raise SystemExit('svg without viewBox')
    inner = m.group(2)
    children, depth, start, pos = [], 0, None, 0
    for t in TAG.finditer(inner):
        closing, selfclose = t.group(1) == '/', t.group(4) == '/'
        if depth == 0 and not closing:
            start = t.start()
        if closing:
            depth -= 1
        elif not selfclose:
            depth += 1
        if depth == 0:
            children.append(inner[start:t.end()])
        pos = t.end()
    if inner[pos:].strip():
        raise SystemExit('stray text after the last element')
    return vb.group(1), children


def fnum(el: ET.Element, attr: str, default: float = 0.0) -> float:
    try:
        return float(el.get(attr, default))
    except ValueError:
        return default


def path_points(d: str) -> list[tuple[float, float]]:
    pts, x, y, sx, sy = [], 0.0, 0.0, 0.0, 0.0
    for cmd, args in re.findall(r'([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)', d):
        n = [float(v) for v in NUM.findall(args)]
        rel = cmd.islower()
        c = cmd.upper()
        if c == 'Z':
            x, y = sx, sy
            continue
        step = {'M': 2, 'L': 2, 'T': 2, 'H': 1, 'V': 1, 'C': 6, 'S': 4, 'Q': 4, 'A': 7}[c]
        for i in range(0, len(n) - step + 1, step):
            g = n[i:i + step]
            if c == 'H':
                x = x + g[0] if rel else g[0]
            elif c == 'V':
                y = y + g[0] if rel else g[0]
            else:
                pairs = [(g[5], g[6])] if c == 'A' else list(zip(g[0::2], g[1::2]))
                for px, py in pairs:
                    pts.append((x + px, y + py) if rel else (px, py))
                x, y = (x + pairs[-1][0], y + pairs[-1][1]) if rel else pairs[-1]
            pts.append((x, y))
            if c == 'M' and i == 0:
                sx, sy = x, y
    return pts


def extent(el: ET.Element) -> tuple[float, float, float, float] | None:
    """Rough x0, y0, x1, y1 of an element; None for things with no area (defs)."""
    tag = el.tag.split('}')[-1]
    if tag in ('defs', 'marker', 'clipPath', 'title', 'desc', 'style'):
        return None
    if tag == 'rect':
        x, y = fnum(el, 'x'), fnum(el, 'y')
        return x, y, x + fnum(el, 'width'), y + fnum(el, 'height')
    if tag in ('circle', 'ellipse'):
        rx = fnum(el, 'r') or fnum(el, 'rx')
        ry = fnum(el, 'r') or fnum(el, 'ry')
        return fnum(el, 'cx') - rx, fnum(el, 'cy') - ry, fnum(el, 'cx') + rx, fnum(el, 'cy') + ry
    if tag == 'line':
        xs, ys = (fnum(el, 'x1'), fnum(el, 'x2')), (fnum(el, 'y1'), fnum(el, 'y2'))
        return min(xs), min(ys), max(xs), max(ys)
    if tag == 'path':
        pts = path_points(el.get('d', ''))
        if not pts:
            return None
        return min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)
    if tag in ('polygon', 'polyline'):
        n = [float(v) for v in NUM.findall(el.get('points', ''))]
        return min(n[0::2]), min(n[1::2]), max(n[0::2]), max(n[1::2])
    if tag == 'text':
        size = fnum(el, 'font-size', 14)
        ys, y = [fnum(el, 'y')], fnum(el, 'y')
        for ts in el:
            if ts.get('y') is not None:
                y = fnum(ts, 'y')
            y += fnum(ts, 'dy')
            ys.append(y)
        x = fnum(el, 'x')
        chars = len(''.join(el.itertext()))
        anchor = el.get('text-anchor', 'start')
        w = chars * size * 0.58
        x0 = x - w if anchor == 'end' else x - w / 2 if anchor == 'middle' else x
        return x0, min(ys) - size, x0 + w, max(ys) + size * 0.3
    boxes = [b for b in (extent(c) for c in el) if b]
    if not boxes:
        return None
    return min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)


def bands(boxes: list[tuple[int, float, float]], gap: float) -> list[list[int]]:
    """Group element indexes into runs separated by an empty gutter of at least `gap`."""
    out: list[list[int]] = []
    end = None
    for idx, a, b in sorted(boxes, key=lambda t: (t[1], t[2])):
        if end is None or a > end + gap:
            out.append([idx])
            end = b
        else:
            out[-1].append(idx)
            end = max(end, b)
    return out


def columns(body: list[tuple[int, tuple[float, float, float, float]]], w: float) -> list[list[int]]:
    """A contrast reads side by side: left column, then right. Full-width rows (a heading,
    a closing verdict) go with the first column when above the columns, the last when below."""
    wide = [(i, b) for i, b in body if b[2] - b[0] > 0.6 * w]
    narrow = [(i, b) for i, b in body if b[2] - b[0] <= 0.6 * w]
    cols = bands([(i, b[0], b[2]) for i, b in narrow], 6)
    if not 2 <= len(cols) <= MAX_PARTS:
        return []
    top = min(b[1] for _, b in narrow)
    above = [i for i, b in wide if b[3] <= top + 4]
    below = [i for i, b in wide if b[3] > top + 4]
    return [above + cols[0]] + cols[1:-1] + [cols[-1] + below] if len(cols) > 1 else []


def merge_to(groups: list[list[int]], size: dict[int, float], limit: int) -> list[list[int]]:
    while len(groups) > limit:
        weights = [sum(size[i] for i in g) for g in groups]
        k = min(range(len(groups) - 1), key=lambda i: weights[i] + weights[i + 1])
        groups[k:k + 2] = [groups[k] + groups[k + 1]]
    return groups


def segment(children: list[str], viewbox: str, fmt: str) -> list[list[str]] | None:
    """Split a drawing into ordered parts, or None when it should stay whole."""
    w, h = [float(v) for v in viewbox.split()[2:4]]
    head, items, size = [], [], {}
    for i, raw in enumerate(children):
        el = ET.fromstring(raw.replace('<', '<', 1) if raw.startswith('<') else raw)
        box = extent(el)
        # Definitions and full-canvas backgrounds belong to every part.
        if box is None or (box[3] - box[1] > 0.85 * h and box[2] - box[0] > 0.85 * w):
            head.append(i)
            continue
        items.append((i, box))
        size[i] = max(1.0, (box[2] - box[0]) * (box[3] - box[1]))
    if len(items) < 4:
        return None
    # A title line at the very top is read with the first part, never alone.
    title = [i for i, b in items if b[3] <= 40 and children[i].lstrip().startswith('<text')]
    body = [(i, b) for i, b in items if i not in title]
    groups = columns(body, w) if fmt == 'contrast' else []
    if len(groups) < 2:
        groups = bands([(i, b[1], b[3]) for i, b in body], 6)
    if len(groups) < 2:
        return None
    groups = merge_to(groups, size, MAX_PARTS)
    # A part with at most one line of text (a lone heading or label) teaches nothing alone:
    # it joins the part after it, which is what a heading introduces (the last joins back).
    groups = [g for g in groups if g]
    words = lambda g: sum(1 for i in g if children[i].lstrip().startswith('<text'))  # noqa: E731
    while len(groups) > 1 and min(words(g) for g in groups) < 2:
        k = min(range(len(groups)), key=lambda j: words(groups[j]))
        lo = k if k < len(groups) - 1 else k - 1
        groups[lo:lo + 2] = [groups[lo] + groups[lo + 1]]
    if len(groups) < 2:
        return None
    groups[0] = title + groups[0]
    groups = keep_paint_order(groups, dict(items))
    if len(groups) < 2:
        return None
    parts = [[children[i] for i in head]] + [[children[i] for i in sorted(g)] for g in groups]
    return parts


def overlaps(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> bool:
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


def paint_order_breaks(groups: list[list[int]], boxes: dict[int, tuple[float, float, float, float]]) -> list[tuple[int, int]]:
    """Pairs (under, over) the source paints in that order but the parts paint the other way.

    Parts are painted in reveal order, so an element in a later part covers anything it
    overlaps in an earlier part. When the source drew it underneath (a row's background
    behind its labels), revealing it hides what was already on screen."""
    part = {i: n for n, g in enumerate(groups) for i in g}
    return [
        (x, y) for x in part for y in part
        if x < y and part[x] > part[y] and overlaps(boxes[x], boxes[y])
    ]


def keep_paint_order(groups: list[list[int]], boxes: dict[int, tuple[float, float, float, float]]) -> list[list[int]]:
    """Move each element the source paints under something already shown into that earlier
    part, so a reveal only ever adds on top (Codex review on PR 228: row backgrounds in
    contrasts covered the left column's labels). Elements only move earlier, so this ends."""
    groups = [list(g) for g in groups]
    while breaks := paint_order_breaks(groups, boxes):
        part = {i: n for n, g in enumerate(groups) for i in g}
        under, _ = min(breaks, key=lambda xy: part[xy[1]])
        target = min(part[y] for x, y in breaks if x == under)
        groups[part[under]].remove(under)
        groups[target].append(under)
    return [g for g in groups if g]


def ts(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def build() -> dict[str, str]:
    placements, drawings = [], {}
    for path in sorted(glob.glob(os.path.join(SRC, '*.json'))):
        d = json.load(open(path, encoding='utf-8'))
        opt = next(o for o in d['options'] if o['key'] == d['recommended'])
        slug = re.sub(r'[^a-z0-9]+', '', d['id'].lower())
        frame = 'screen' if opt['format'] in SCREEN_FORMATS else 'file'
        row = {
            'id': d['id'], 'kind': d['kind'], 'section': d['section'], 'sectionId': d['section_hash'],
            'block': d['block_index'], 'after': d['anchor']['paragraph_index'], 'quote': d['anchor']['quote'][:80],
            'format': opt['format'], 'frame': frame, 'title': opt['name'], 'caption': opt['caption'], 'alt': opt['alt'],
        }
        words: dict = {}
        if opt.get('steps'):
            steps = []
            for k, st in enumerate(opt['steps']):
                check_safe(st['svg'], f"{d['id']} step {k + 1}")
                vb, kids = split_root(scope_ids(st['svg'], f'{slug}-{k}'))
                steps.append({'viewBox': vb, 'svg': ''.join(kids), 'text': st['text']})
            drawings.setdefault(d['section'], {})[d['id']] = {**words, 'kind': 'steps', 'steps': steps}
            row['count'] = len(steps)
            row['height'] = max(float(st['viewBox'].split()[3]) for st in steps)
        else:
            check_safe(opt['svg'], d['id'])
            vb, kids = split_root(scope_ids(opt['svg'], slug))
            row['height'] = float(vb.split()[3])
            parts = segment(kids, vb, opt['format'])
            if parts:
                drawings.setdefault(d['section'], {})[d['id']] = {
                    **words, 'kind': 'parts', 'viewBox': vb, 'base': ''.join(parts[0]), 'parts': [''.join(p) for p in parts[1:]],
                }
                row['count'] = len(parts) - 1
            else:
                drawings.setdefault(d['section'], {})[d['id']] = {**words, 'kind': 'whole', 'viewBox': vb, 'svg': ''.join(kids)}
                row['count'] = 1
        placements.append(row)

    header = '// GENERATED by scripts/build_atlas_figures.py from the atlas V5 recommended options. Do not edit.\n'
    files = {}
    files['placements.ts'] = (
        header + "import type { AtlasPlacement } from './types'\n\n"
        f'export const ATLAS_PLACEMENTS: readonly AtlasPlacement[] = {ts(placements)}\n'
    )
    for section, figs in sorted(drawings.items()):
        files[f'svg-{section}.ts'] = (
            header + "import type { AtlasDrawing } from './types'\n\n"
            f'const DRAWINGS: Record<string, AtlasDrawing> = {ts(figs)}\n\nexport default DRAWINGS\n'
        )
    loaders = ''.join(f"  {s}: () => import('./svg-{s}'),\n" for s in sorted(drawings))
    files['loaders.ts'] = (
        header + "import type { AtlasDrawing } from './types'\n\n"
        '/** One chunk per section: a lesson downloads only its own drawings. */\n'
        'export const ATLAS_LOADERS: Record<string, () => Promise<{ default: Record<string, AtlasDrawing> }>> = {\n'
        f'{loaders}}}\n'
    )
    return files


def main() -> int:
    files = build()
    check = '--check' in sys.argv
    stale = []
    for name, body in files.items():
        p = os.path.join(OUT, name)
        old = open(p, encoding='utf-8').read() if os.path.exists(p) else None
        if old != body:
            stale.append(name)
            if not check:
                open(p, 'w', encoding='utf-8').write(body)
    if check and stale:
        print('stale atlas figure data, run python3 scripts/build_atlas_figures.py:', ', '.join(stale))
        return 1
    print(f'{len(files)} files {"checked" if check else "written"}; {len(stale)} changed')
    return 0


if __name__ == '__main__':
    sys.exit(main())
