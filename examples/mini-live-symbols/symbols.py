"""Local stdio language server for the picker check."""
import json
from pathlib import Path
import sys

def reply(request, result):
    payload = json.dumps({"jsonrpc": "2.0", "id": request["id"], "result": result}).encode()
    sys.stdout.buffer.write(f"Content-Length: {len(payload)}\r\n\r\n".encode() + payload)
    sys.stdout.buffer.flush()

def symbol(name, row):
    pos = {"line": row, "character": 2}
    return {
        "name": name, "kind": 6,
        "location": {
            "uri": Path(sys.argv[1]).as_uri(),
            "range": {"start": pos, "end": {**pos, "character": 2 + len(name)}},
        },
    }

stream = sys.stdin.buffer
while True:
    header = stream.readline()
    if not header:
        break
    while header.strip():
        if header.lower().startswith(b"content-length:"):
            size = int(header.split(b":")[1])
        header = stream.readline()
    request = json.loads(stream.read(size))
    method = request.get("method")
    if method == "exit":
        break
    if method == "initialize":
        reply(request, {"capabilities": {"workspaceSymbolProvider": True}})
    elif method == "workspace/symbol":
        query = request["params"]["query"]
        with open(sys.argv[2], "a", encoding="utf-8") as log:
            print(query, file=log)
        reply(request, [symbol("getPrimary", 1), symbol("getPrimitive", 2)])
    elif "id" in request:
        reply(request, None)
