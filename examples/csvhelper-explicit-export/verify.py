import csv
from pathlib import Path
import sys

output = Path(sys.argv[1])

def read_rows(name):
    with (output / name).open(encoding="utf-8", newline="") as stream:
        return list(csv.reader(stream, delimiter=";"))

assert read_rows("mapped.csv") == [
    ["Id", "ExtraProperty"],
    ['A;"quoted"', "future-alpha"],
    ["NULL", "future-beta"],
    ["café", "future-gamma"],
]

expected = [["Id"], ['A;"quoted"'], ["NULL"], ["café"]]
assert read_rows("explicit.csv") == expected
assert read_rows("repeated.csv") == expected
expected_bytes = 'Id\n"A;""quoted"""\nNULL\ncafé\n'.encode()
for name in ["explicit.csv", "repeated.csv"]:
    assert (output / name).read_bytes() == expected_bytes
print("Verified headers, complete records, quoted separator, null marker, UTF-8, and repeated export.")
