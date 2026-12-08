"""Check the complete rendered table, not just Text properties."""
import unittest


class NumericAlignmentTests(unittest.IsolatedAsyncioTestCase):
    async def test_numeric_cells_align_and_text_stays_left(self):
        from main import TableApp
        from textual.widgets import DataTable

        async with TableApp().run_test(size=(80, 24)) as pilot:
            await pilot.pause()
            table = pilot.app.query_one(DataTable)

            def check_rendered_table():
                lines = [table.render_line(y).text for y in range(1, 9)]
                labels = ["A", "AB", "ABC", "ABCD", "ABCDE", "Zero", "Negative", "Missing"]
                numbers = ["1", "12", "123", "1234", "12345", "0", "-12"]
                left_edges = [line.index(label) for line, label in zip(lines, labels)]
                self.assertEqual(len(set(left_edges)), 1, lines)
                right_edges = [
                    line.index(number, line.index(label) + len(label)) + len(number)
                    for line, label, number in zip(lines, labels, numbers)
                ]
                self.assertEqual(len(set(right_edges)), 1, lines)
                self.assertEqual(lines[-1].strip(), "Missing")
                self.assertNotIn("None", "\n".join(lines))
                return lines

            check_rendered_table()
            await pilot.press("down", "down", "down", "down")
            self.assertEqual(table.cursor_coordinate.row, 4)
            await pilot.resize_terminal(40, 16)
            await pilot.pause()
            check_rendered_table()


if __name__ == "__main__":
    unittest.main()
