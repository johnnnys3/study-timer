#!/usr/bin/env bash
#
# dev-record.sh - run the Vite dev server while screen-recording the session.
#
# - Extra arguments are forwarded to Vite (e.g. `npm run dev:record -- --host`).
# - The recorder is always stopped, including when this wrapper receives
#   SIGINT/SIGTERM (the signal is forwarded to Vite first).
# - The script exits with Vite's own exit status.

set -uo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
vite_pid=""
cleaned=0

cleanup() {
  [[ "$cleaned" -eq 1 ]] && return
  cleaned=1
  bash "$DIR/rec.sh" stop
}

forward() {
  [[ -n "$vite_pid" ]] && kill -TERM "$vite_pid" 2>/dev/null
}

# Install handlers before the recorder starts so it can never be left running.
trap cleanup EXIT
trap forward INT TERM

bash "$DIR/rec.sh" start coding

npx vite "$@" &
vite_pid=$!

# `wait` returns early (status > 128) when a trapped signal arrives; wait again
# so we report Vite's real status once it has actually exited.
wait "$vite_pid"
status=$?
while kill -0 "$vite_pid" 2>/dev/null; do
  wait "$vite_pid"
  status=$?
done

exit "$status"
