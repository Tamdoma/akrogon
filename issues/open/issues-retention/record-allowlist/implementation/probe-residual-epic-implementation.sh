#!/usr/bin/env bash
set -u
BASE=$(mktemp -d)
trap 'rm -rf "$BASE"' EXIT
cd "$BASE" && git init -q .
cp "$TMPDIR/fixed-block.txt" .gitignore
mkdir -p issues/open/ep/iss/implementation/implementation
echo x > issues/open/ep/iss/implementation/brief.md
echo x > issues/open/ep/iss/implementation/implementation/report.md
git add issues 2>/dev/null
echo "--- epic-shape leaf named implementation, fixed block:"
git ls-files issues
