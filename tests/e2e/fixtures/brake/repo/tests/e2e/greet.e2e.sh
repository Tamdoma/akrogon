#!/bin/sh
# Kept end-to-end test: runs the real greet.sh as a user would.
out=$(sh greet.sh Ann) || { echo "greet.sh Ann exited non-zero"; exit 1; }
[ "$out" = "hello Ann" ] || { echo "expected 'hello Ann', got '$out'"; exit 1; }
err=$(sh greet.sh 2>&1 >/dev/null)
code=$?
[ "$code" -eq 2 ] || { echo "expected exit 2 without a name, got $code"; exit 1; }
[ "$err" = "usage: greet.sh NAME" ] || { echo "expected the usage line, got '$err'"; exit 1; }
echo "greet e2e: ok"
