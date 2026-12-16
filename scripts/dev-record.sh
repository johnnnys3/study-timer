#!/usr/bin/env bash
#
# dev-record.sh - run the Vite dev server while screen-recording the session.
#
# - Extra arguments are forwarded to Vite (e.g. `npm run dev:record -- --host`).
# - The recorder is always stopped, including when this wrapper receives
#   SIGINT/SIGTERM (the signal is forwarded to Vite first; a signal received
#   while the recorder is still starting is remembered and honoured).
# - The script exits with Vite's own exit status.

set -uo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
vite_pid=""
cleaned=0
terminate_requested=0

cleanup() {
  [[ "$cleaned" -eq 1 ]] && return
  cleaned=1
  bash "$DIR/rec.sh" stop
}

forward() {
  # Remember the request: a signal that arrives while the recorder is starting
  # (before Vite exists) is acted on as soon as Vite has been launched.
  terminate_requested=1
  [[ -n "$vite_pid" ]] && kill -TERM "$vite_pid" 2>/dev/null
  return 0
}

# Install handlers before the recorder starts so it can never be left running.
trap cleanup EXIT
trap forward INT TERM

bash "$DIR/rec.sh" start coding

# A termination request received during startup: stop without launching Vite
# (the EXIT trap still stops the recorder).
if [[ "$terminate_requested" -eq 1 ]]; then
  exit 143
fi

npx vite "$@" &
vite_pid=$!

# A request that arrived between the check above and the pid assignment.
if [[ "$terminate_requested" -eq 1 ]]; then
  kill -TERM "$vite_pid" 2>/dev/null
fi

# `wait` returns early (status > 128) when a trapped signal arrives; wait again
# so we report Vite's real status once it has actually exited.
wait "$vite_pid"
status=$?
while kill -0 "$vite_pid" 2>/dev/null; do
  wait "$vite_pid"
  status=$?
done

exit "$status"
