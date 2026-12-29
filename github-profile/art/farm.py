"""Draws farm.svg: one plot per day of the past year, riper wheat on busier days.
Reads GitHub's contribution calendar (JSON) on stdin. Standard library only."""
import json
import sys
from pathlib import Path

LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
# crop rectangles inside a 14-unit plot: x, y, w, h, colour
STALKS = lambda top, stem, ear: [p for x in (2, 6, 10) for p in ((x, top, 2, 12 - top, stem), (x, top, 2, (12 - top) // 2, ear))]
CROPS = [[], [(4, 8, 2, 4, '#7fb24a'), (8, 8, 2, 4, '#7fb24a')], STALKS(6, '#557f33', '#7fb24a'), STALKS(4, '#7f8a35', '#d9b23a'), STALKS(2, '#c98f24', '#ffc63d')]


def farm(calendar):
    weeks = calendar['weeks']
    if not weeks:
        raise SystemExit('no contribution weeks in the response')
    w, h, plots = len(weeks) * 15 + 25, 150, []
    for i, week in enumerate(weeks):
        for day in week['contributionDays']:
            x, y = 13 + i * 15, 13 + day['weekday'] * 15
            plots.append(f'<use href="#p{LEVELS.index(day["contributionLevel"])}" x="{x}" y="{y}"/>')
    defs = ''.join(f'<g id="p{n}"><path fill="#6b4727" d="M0 0h14v14H0z"/><path fill="#5a3b20" d="M0 4h14v2H0zM0 10h14v2H0z"/>'
                   + ''.join(f'<path fill="{c}" d="M{x} {y}h{a}v{b}h-{a}z"/>' for x, y, a, b, c in crop) + '</g>' for n, crop in enumerate(CROPS))
    label = f'{calendar["totalContributions"]:,} contributions in the past year'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{label}"><title>{label}</title>'
            f'<defs>{defs}</defs><g shape-rendering="crispEdges"><path fill="#141110" d="M4 0h{w - 8}v{h}H4zM0 4h{w}v{h - 8}H0z"/>'
            f'<path fill="#26211e" d="M4 4h{w - 8}v{h - 8}H4z"/>{"".join(plots)}</g>'
            f'<text x="13" y="137" fill="#edece7" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="13">{label}</text></svg>\n')


if __name__ == '__main__':
    svg = farm(json.load(sys.stdin)['data']['user']['contributionsCollection']['contributionCalendar'])
    (Path(__file__).parent / 'farm.svg').write_text(svg, encoding='utf-8')
