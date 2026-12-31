#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
export PATH="$PWD/.local/bin:$PATH"
export COREPACK_HOME="${COREPACK_HOME:-$HOME/.cache/node/corepack}"
export HOME="$PWD/.local/drawing-home"
export DSH_HOME="$HOME/.dsh"
mkdir -p "$HOME/work"
# First materialize the shipped headless template before adding a local layer.
./dsh headless --dump-config >/dev/null
./dsh plugin --profile headless add "$PWD/.local/drawing-cli"
