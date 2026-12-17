"""Run with python -m unittest -v from this directory."""

import unittest

import pandas as pd
from pandas.testing import assert_frame_equal
from pandera.errors import SchemaError

from example import Inputs, process


class ParserOrder(unittest.TestCase):
    def setUp(self):
        self.raw = pd.DataFrame(
            {
                "priority": [" HIGH ", None, "normal"],
                "channel": [" Chat ", " Email ", " CHAT "],
                "note": ["a", "b", "c"],
            },
            index=[42, 9, 15],
        )

    def test_missing_queue(self):
        original = self.raw.copy(deep=True)
        first = Inputs.validate(self.raw)
        self.assertEqual(first["priority"].tolist(), ["high", "normal", "normal"])
        self.assertEqual(first["channel"].tolist(), ["chat", "email", "chat"])
        self.assertNotIn("queue", first)
        expected = pd.DataFrame(
            {
                "queue": ["FAST", "EMAIL", "CHAT"],
                "priority": ["high", "normal", "normal"],
                "channel": ["chat", "email", "chat"],
                "note": ["a", "b", "c"],
                "urgent": [True, False, False],
            },
            index=[42, 9, 15],
        )
        for _ in range(2):
            assert_frame_equal(process(self.raw), expected)
            assert_frame_equal(self.raw, original)

    def test_queue_override_and_missing_values(self):
        self.raw["queue"] = [" local ", None, " Review "]
        original = self.raw.copy(deep=True)
        out = process(self.raw)
        self.assertEqual(out["queue"].tolist(), ["LOCAL", "EMAIL", "REVIEW"])
        self.assertEqual(out.columns.tolist(), [*original.columns, "urgent"])
        assert_frame_equal(self.raw, original)

    def test_bad_input_and_bad_output(self):
        with self.assertRaises(SchemaError):
            process(self.raw.assign(priority="unknown"))
        with self.assertRaises(SchemaError):
            process(self.raw.assign(queue="   "))

    def test_derived_name_collision(self):
        with self.assertRaisesRegex(ValueError, "reserved"):
            process(self.raw.assign(urgent="already taken"))


if __name__ == "__main__":
    unittest.main()
