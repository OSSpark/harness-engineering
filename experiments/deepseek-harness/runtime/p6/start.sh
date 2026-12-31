#!/bin/sh
set -eu
cd "$(dirname "$0")"
export PATH="$PWD/../.local/bin:$PATH"
exec node server.mjs
