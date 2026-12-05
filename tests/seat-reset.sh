#!/bin/sh
# Seat program for tests/seat-reset.test.ts. The test core's PATH maps a harness name (claude, codex, pi,
# agy) to this file, which runs tests/door-agent.ts as that kind, so a lifecycle seat started by akrogon
# keeps its transcript where the resolver looks and answers the reset line as that harness does. The
# launch argv is `<kind> --model <switch|noswitch> --effort <e> [flags] [--session-id <id>] [<task>]`;
# the agent's record folder is $STANDIN_DIR/<terminal address>, holding the `release` fifo a `hold` task
# waits on.
kind=$(basename "$0")
mode=switch
sid=
while [ $# -gt 0 ]; do
	case "$1" in
	--model) mode="$2"; shift 2 ;;
	--session-id) sid="$2"; shift 2 ;;
	--effort | --settings) shift 2 ;;
	--*) shift ;;
	*) break ;;
	esac
done
out="${STANDIN_DIR:?}/${HC_TERMINAL_ID:?}"
mkdir -p "$out"
[ -p "$out/release" ] || mkfifo "$out/release"
here=$(dirname "$(readlink -f "$0")")
if [ -n "$sid" ]; then set -- --session-id "$sid" "$@"; fi
exec bun "$here/door-agent.ts" "$kind" "$mode" "$out" "$@"
