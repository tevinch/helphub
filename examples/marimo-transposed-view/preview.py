from html import escape

import pandas as pd
from pandas.api.types import is_scalar


def display_text(value: object) -> str:
    if is_scalar(value) and pd.isna(value):
        return "—"
    return escape(str(value))


def frame_table(
    frame: pd.DataFrame,
    *,
    transpose: bool = False,
    max_rows: int = 8,
    max_columns: int = 16,
) -> str:
    """Render a bounded slice of a DataFrame as a read-only HTML table."""
    if max_rows < 1 or max_columns < 1:
        raise ValueError("The row and column limits must be positive.")

    total_rows, total_columns = frame.shape
    row_count = min(total_rows, max_rows)
    column_count = min(total_columns, max_columns)
    summary = (
        f"<p>Showing {row_count} of {total_rows} source rows and "
        f"{column_count} of {total_columns} source columns.</p>"
    )
    if not row_count or not column_count:
        return summary + "<p>No cells to preview.</p>"

    row_labels = [
        f"{display_text(frame.index[i])} (row {i + 1})" for i in range(row_count)
    ]
    column_labels = [
        f"{display_text(frame.columns[i])} (column {i + 1})"
        for i in range(column_count)
    ]
    if transpose:
        title = "Transposed preview"
        corner = "Source column"
        row_labels, column_labels = column_labels, row_labels
    else:
        title = "Ordinary preview"
        corner = "Source row"

    headings = "".join(f'<th scope="col">{label}</th>' for label in column_labels)
    rows = []
    for row, label in enumerate(row_labels):
        cells = []
        for column in range(len(column_labels)):
            source_row, source_column = (column, row) if transpose else (row, column)
            cells.append(f"<td>{display_text(frame.iat[source_row, source_column])}</td>")
        rows.append(f'<tr><th scope="row">{label}</th>{"".join(cells)}</tr>')

    return (
        summary
        + '<div role="region" aria-label="DataFrame preview area" tabindex="0" '
        'style="max-inline-size:100%;overflow-x:auto">'
        '<table style="inline-size:max-content;min-inline-size:100%;white-space:nowrap">'
        f"<caption>{title}</caption>"
        f'<thead><tr><th scope="col">{corner}</th>{headings}</tr></thead>'
        f'<tbody>{"".join(rows)}</tbody></table></div>'
    )
