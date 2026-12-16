import json
import os
from importlib.metadata import version
from pathlib import Path

import dagster as dg
from dagster_duckdb import DuckDBResource


@dg.op
def read_total(context, db: DuckDBResource):
    with db.get_connection() as connection:
        total = connection.execute("select sum(i) from range(1, 7) t(i)").fetchone()[0]
    receipt = [version("dagster"), version("dagster-duckdb"), total]
    path = Path(os.environ["DAGSTER_HOME"]) / (context.run_id + ".json")
    path.write_text(json.dumps(receipt))


@dg.job(resource_defs={"db": DuckDBResource(database=":memory:")})
def total_job():
    read_total()


defs = dg.Definitions(jobs=[total_job])
