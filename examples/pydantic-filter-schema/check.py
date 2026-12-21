"""Compare an exported schema with the Python model and expected wire values."""

import json
import sys
from itertools import product
from pathlib import Path

from jsonschema import Draft202012Validator
from pydantic import ValidationError

from filters import Proposal, ProvidersOnly, WithRegions


def examples():
    yield {}, True
    yield {"placement": None}, True
    for invalid in ([], 0, "us-east", {"regions": ["us-east"], "typo": 1}):
        yield {"placement": invalid}, False

    absent = object()
    values = (absent, None, [], ["a"], ["a", "b"], [3], "a")
    for regions, providers in product(values, repeat=2):
        fields = {"regions": regions, "providers": providers}
        supplied = {k: v for k, v in fields.items() if v is not absent}
        lists = [value for value in supplied.values() if value is not None]
        valid = bool(lists) and all(
            isinstance(value, list) and value and all(isinstance(s, str) for s in value)
            for value in lists
        )
        yield {"placement": supplied}, valid


def check(schema_path):
    schema = json.loads(Path(schema_path).read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    client = Draft202012Validator(schema)
    passed = 0
    cases = list(examples())
    for payload, expected in cases:
        wire = json.dumps(payload)
        schema_ok = client.is_valid(json.loads(wire))
        try:
            parsed = Proposal.model_validate_json(wire)
        except ValidationError:
            model_ok = False
        else:
            model_ok = True
            if json.loads(parsed.model_dump_json(exclude_unset=True)) != payload:
                raise AssertionError(f"Changed JSON for {wire}")
            if parsed.placement is not None:
                branch = WithRegions if payload["placement"].get("regions") else ProvidersOnly
                if not isinstance(parsed.placement, branch):
                    raise AssertionError(f"Unexpected branch for {wire}")
        if schema_ok != expected or model_ok != expected:
            raise AssertionError(
                f"{wire} expected={expected}, schema={schema_ok}, model={model_ok}"
            )
        passed += int(expected)
    print(f"{len(cases)} agreements, {passed} accepted, {len(cases) - passed} rejected")


if __name__ == "__main__":
    check(sys.argv[1])
