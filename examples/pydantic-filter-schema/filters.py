"""Describe a nonempty placement with one type for validation and JSON Schema."""

import json
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

Names = Annotated[list[str], Field(min_length=1)]


class WithRegions(BaseModel):
    model_config = ConfigDict(extra="forbid")
    regions: Names
    providers: Names | None = None


class ProvidersOnly(BaseModel):
    model_config = ConfigDict(extra="forbid")
    regions: None = None
    providers: Names


class Proposal(BaseModel):
    placement: WithRegions | ProvidersOnly | None = None


if __name__ == "__main__":
    print(json.dumps(Proposal.model_json_schema(mode="validation"), indent=2))
