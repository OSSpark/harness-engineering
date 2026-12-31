#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
mkdir -p .local/bin
if [ ! -x .local/bin/node ]; then
  cp "$(command -v node)" .local/bin/node
fi
clang -fobjc-arc -framework Cocoa -framework Security Keychain.m -o ".local/${1:-BrickLabKeyNext}"
codesign --force --sign - ".local/${1:-BrickLabKeyNext}"
