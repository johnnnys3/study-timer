#!/usr/bin/env bash
#
# dev-record.sh - run the Vite dev server while screen-recording the session.
# Extra arguments are forwarded to Vite (e.g. `npm run dev:record -- --host`),
# and Vite's exit status is preserved even though the recorder is always stopped.

set -uo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

bash "$DIR/rec.sh" start coding
npx vite "$@"
status=$?
bash "$DIR/rec.sh" stop
exit "$status"
