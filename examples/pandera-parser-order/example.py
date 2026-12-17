"""Use two Pandera validations to put frame logic between column parsers."""

import pandas as pd
import pandera.pandas as pa


class Inputs(pa.DataFrameModel):
    priority: str = pa.Field(isin=["high", "normal"])
    channel: str = pa.Field(isin=["email", "chat"])

    @pa.parser("priority")
    def priority_text(cls, s):
        return s.fillna("normal").str.strip().str.lower()

    @pa.parser("channel")
    def channel_text(cls, s):
        return s.str.strip().str.lower()


class Routed(pa.DataFrameModel):
    priority: str
    channel: str
    queue: str = pa.Field(str_length={"min_value": 1})
    urgent: bool = pa.ParsedField(source="priority", parser=lambda s: s.eq("high"))

    @pa.dataframe_parser
    def route(cls, frame):
        default = frame["channel"].where(frame["priority"] != "high", "fast")
        if "queue" in frame:
            frame["queue"] = frame["queue"].fillna(default)
        else:
            frame.insert(0, "queue", default)
        return frame

    @pa.parser("queue")
    def queue_text(cls, s):
        return s.str.strip().str.upper()


def process(raw):
    if "urgent" in raw:
        raise ValueError("'urgent' is reserved for the derived output")
    return Routed.validate(Inputs.validate(raw))


if __name__ == "__main__":
    tickets = pd.DataFrame(
        {"priority": [" HIGH ", None], "channel": [" Chat ", " Email "]},
        index=[42, 9],
    )
    print(process(tickets).to_string())
