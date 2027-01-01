from html.parser import HTMLParser
from pathlib import Path
import unittest


class DownloadLinks(HTMLParser):
    """Read the static choices before JavaScript or the GitHub API respond."""

    def __init__(self):
        super().__init__()
        self.stack = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("div", "article", "a"):
            self.stack.append(attrs)
        if tag == "a" and "f-droid.org" in attrs.get("href", ""):
            if any("hidden" in p or "data-when-available" in p or "data-when-missing" in p
                   or p.get("aria-disabled") == "true" for p in self.stack):
                return
            for parent in self.stack:
                classes = parent.get("class", "").split()
                if "distribution" in classes:
                    self.links.append(("duplicate", attrs["href"]))
                if "actions" in classes:
                    self.links.append(("hero", attrs["href"]))
                if "data-release" in parent:
                    self.links.append((parent["data-release"], attrs["href"]))

    def handle_endtag(self, tag):
        if tag in ("div", "article", "a"):
            self.stack.pop()


class FDroidLinksTest(unittest.TestCase):
    def test_stable_is_available_in_hero_and_stable_card_only(self):
        page = DownloadLinks()
        page.feed((Path(__file__).resolve().parents[2] / "index.html").read_text(encoding="utf-8"))
        package = "https://f-droid.org/packages/rocks.pkb.plektra/"
        self.assertCountEqual(page.links, [("hero", package), ("stable", package)])
