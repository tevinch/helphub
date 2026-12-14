import re
import unittest

from select_commits import select


class CommitSelection(unittest.TestCase):
    def run_filter(self, both=False):
        def commit(key, message):
            return {"id": key, "raw_message": message}

        directory = commit("a", "fix(app): adjust packaging")
        outside = commit("b", "fix(overlay): change CI")
        overlap = commit("c", "feat(overlay)!: change protocol")
        unrelated = commit("d", "docs: example\n\nfix(overlay): only in the body")

        # A path-only run may omit tags on commits outside the directory.
        paths = [{"version": None, "commits": [directory, overlap]}]
        full = [
            {"version": None, "commits": [unrelated]},
            {"version": "v2", "commits": [outside, overlap]},
            {"version": "v1", "commits": [directory]},
        ]
        pattern = re.compile(r"^(feat|fix)\(overlay\)!?:")
        releases = select(full, paths, pattern, both)
        return [(r["version"], [c["id"] for c in r["commits"]]) for r in releases]

    def test_union_preserves_tags_order_and_overlap(self):
        self.assertEqual(self.run_filter(), [("v2", ["b", "c"]), ("v1", ["a"])])

    def test_intersection(self):
        self.assertEqual(self.run_filter(both=True), [("v2", ["c"])])


if __name__ == "__main__":
    unittest.main()
