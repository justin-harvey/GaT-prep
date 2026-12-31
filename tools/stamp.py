#!/usr/bin/env python3
"""Stamp the main page, Earth Layers Lab, Dig Lab, the Time Machine, Explore and every Orbit Lab page, so nobody gets a mix of old and new files after an update.

Browsers keep files from the live site for about 10 minutes. This writes a short code made from each
file's contents into the pages (portland.js?v=1a2b3c4d), so a changed file has a new address.

  python3 tools/stamp.py          update the pages. Do this last, before every commit
  python3 tools/stamp.py --check  only look, and say what's out of date
"""
import hashlib, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent.parent
TAG = re.compile(r'(<script src="|<link rel="stylesheet" href=")([^"?:]+\.(?:js|css))(?:\?v=[^"]*)?(")')
old = []
for page in [HERE / 'index.html', HERE / 'earth-lab/index.html', HERE / 'time-machine/index.html', HERE / 'explore/index.html', HERE / 'waffle-works/index.html', HERE / 'science-quest/index.html', HERE / 'dig-lab/index.html', *sorted((HERE / 'orbit-lab').glob('*.html'))]:
    text = page.read_text()
    def stamp(m):
        file = page.parent / m[2]
        if not file.exists(): sys.exit(f'{page.name} asks for {m[2]}, and there is no such file')
        return f'{m[1]}{m[2]}?v={hashlib.sha256(file.read_bytes()).hexdigest()[:8]}{m[3]}'
    new = TAG.sub(stamp, text)
    if new != text:
        old.append(str(page.relative_to(HERE)))
        if '--check' not in sys.argv: page.write_text(new)
print(('Out of date: ' if '--check' in sys.argv else 'Updated: ') + ', '.join(old) if old else 'Every page is up to date.')
if old and '--check' in sys.argv: sys.exit(1)
