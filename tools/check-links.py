#!/usr/bin/env python3
"""Every relative link inside the hub must resolve to a file that exists.

A page whose back link points one directory too shallow sends the student to a
404 at the moment they want to go back (relations-quiz2-q14-19 did exactly that).
This walks every .html under mnu/, resolves each relative href against the file's
own directory, and prints the ones that land on nothing. Run it at the end of any
round that touches navigation: python3 tools/check-links.py
"""
import os, re, sys
from urllib.parse import unquote

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mnu")
LINK = re.compile(r'href="((?:\.\.?/)[^"#?]*)"')

def main():
    broken = []
    checked = 0
    for base, _dirs, files in os.walk(ROOT):
        for name in files:
            if not name.endswith(".html"):
                continue
            page = os.path.join(base, name)
            try:
                text = open(page, encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            for target in LINK.findall(text):
                if target.endswith("/"):
                    continue
                checked += 1
                resolved = os.path.normpath(os.path.join(base, unquote(target)))
                if not os.path.exists(resolved):
                    broken.append((os.path.relpath(page, ROOT), target))
    print("checked %d relative links in %s" % (checked, os.path.normpath(ROOT)))
    for page, target in broken:
        print("  BROKEN %s -> %s" % (page, target))
    print("%d broken" % len(broken))
    return 1 if broken else 0

if __name__ == "__main__":
    sys.exit(main())
