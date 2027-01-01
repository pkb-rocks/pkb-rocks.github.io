import json
from pathlib import Path
import unittest


class ReleaseNotesTest(unittest.TestCase):
    def test_january_notes_cover_each_app_locale(self):
        release = Path(__file__).resolve().parents[2] / "releases" / "27.01"
        files = sorted(release.glob("*.json"))
        self.assertEqual([p.stem for p in files], "de el en es fr hy it pl ru uk vi".split())
        translations = set()
        for path in files:
            with self.subTest(locale=path.stem):
                notes = json.loads(path.read_text(encoding="utf-8"))
                self.assertEqual(notes["version"], release.name)
                self.assertEqual(notes["title"], f"Plektra {release.name}")
                self.assertEqual(notes["docsUrl"], "https://pkb.rocks/")
                for key, limit in (("highlights", 8), ("improvements", 8), ("bugFixes", 12)):
                    lines = notes[key]
                    self.assertIsInstance(lines, list)
                    self.assertTrue(0 < len(lines) <= limit)
                    for line in lines:
                        self.assertTrue(isinstance(line, str) and line.strip())
                        self.assertNotRegex(line, r"[·•∙‧|]")
                translations.add(tuple(notes["highlights"]))
        self.assertEqual(len(translations), len(files))
