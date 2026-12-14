"""Offline catalog and reference checks. Does not test Flutter or remote URLs."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sections = json.loads((root / 'assets/sections.json').read_text())
assert [s['id'] for s in sections] == ['thought','colony','factory','gabi','glass-mind','maker']
assert len(sections[4]['steps']) == 8
links = {link['url'] for s in sections for link in s['links']}
assert links >= {'https://mind.glass/' + path for path in [
    '', 'glass-mind.html', 'ru/glass-mind.html', 'arc-agi-3.html',
    'society.html', 'threshold.html', 'frontiers.html', 'dota-copilot.html']}
reference = (root / 'design/reference.html').read_text()
assert '../assets/crew.webp' in reference
assert all(s['intro'] in reference and s['detail'] in reference for s in sections)
image = (root / 'assets/crew.webp').read_bytes()
assert image[8:16] == b'WEBPVP8X'
assert [int.from_bytes(image[i:i+3], 'little')+1 for i in (24,27)] == [1536,1024]
print('OK: 6 scenes, source URLs checked, 8 phases, 3x2 sprite and reference')
