#!/bin/sh
# Read the default Dufs access log for a Unix socket, without Docker prefixes.
exec grep --line-buffered -vE '^[^[:space:]]+ INFO - - "GET /__dufs__/health" 200$'
