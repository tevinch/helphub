# Follow Dufs logs without the successful health checks

For Dufs 0.49.0 using a Unix socket, a successful probe can appear every two seconds. Keep the raw logs and filter just the live view.

```sh
docker logs --tail 100 --follow dufs 2>&1 | sh view.sh
```

Replace `dufs` with the container name. This reads the last 100 raw records and follows new ones. Stop following with Ctrl+C. Run the same Docker command without the pipe to see the original records.

[view.sh](view.sh) matches the unprefixed default format from the Unix socket setup, including both dashes, the method, the exact path and the final status. It hides only lines like this one.

```text
2026-12-29T16:30:35Z INFO - - "GET /__dufs__/health" 200
```

A 503, a HEAD request, a query string, or a different path stays visible. Any client making that exact successful GET looks the same in this format. The filter cannot distinguish callers. TCP addresses, Docker timestamp prefixes, terminal colors or custom log formats may leave the probe visible. Use a grep with `--line-buffered` so the next visible line arrives promptly. As usual, grep returns 1 if it reaches the end of a stream with no selected lines.

The [Dufs log options](https://github.com/sigoden/dufs/blob/v0.49.0/README.md#log-format) include an empty format that disables all HTTP access logging. Leave those options alone for this approach. The [Docker log stream](https://docs.docker.com/reference/cli/docker/container/logs/) is filtered after collection, so storage volume and health checks stay the same.

## Check the filter locally

With Python 3, curl with Unix socket support, Dufs 0.49.0 and grep on PATH, run

```sh
python3 verify.py
```

The script starts Dufs on a temporary Unix socket and sends six requests. It checks two successful probes, a file, a missing file, a HEAD probe and a query string. It adds sample 403, 503, subpath and warning lines, compares every retained byte and checks for output while the input is still open. Tested on macOS using local Dufs output. The check runs without Docker or HAProxy.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
