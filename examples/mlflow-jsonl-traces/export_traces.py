"""Write an MLflow trace search to stdout as JSON Lines."""

from __future__ import annotations

import argparse
import sys
from typing import TYPE_CHECKING, TextIO

if TYPE_CHECKING:
    from mlflow import MlflowClient


def write_traces(
    client: MlflowClient,
    output: TextIO,
    *,
    experiment_id: str,
    filter_string: str | None,
    order_by: list[str] | None,
    page_size: int,
    include_spans: bool,
) -> None:
    token = None
    while True:
        page = client.search_traces(
            locations=[experiment_id],
            filter_string=filter_string,
            order_by=order_by,
            max_results=page_size,
            page_token=token,
            include_spans=include_spans,
        )
        for trace in page:
            print(trace.to_json(), file=output, flush=True)
        token = page.token
        if not token:
            return


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--experiment-id", required=True)
    parser.add_argument("--filter", dest="filter_string", help="MLflow trace filter expression")
    parser.add_argument("--order-by", action="append", help="MLflow ordering clause. Repeat to add another clause.")
    parser.add_argument("--page-size", type=int, default=100, help="Traces per request (1 to 500)")
    parser.add_argument("--metadata-only", action="store_true", help="Skip fetching span payloads")
    args = parser.parse_args()
    if not 1 <= args.page_size <= 500:
        parser.error("--page-size must be between 1 and 500")

    from mlflow import MlflowClient

    write_traces(
        MlflowClient(),
        sys.stdout,
        experiment_id=args.experiment_id,
        filter_string=args.filter_string,
        order_by=args.order_by,
        page_size=args.page_size,
        include_spans=not args.metadata_only,
    )


if __name__ == "__main__":
    main()
