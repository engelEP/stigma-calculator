#!/bin/sh
# Run every quality check. The pre-push hook uses this same script.
set -eu

root=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
cd "$root"

if [ "$#" -gt 0 ]; then
    echo "Usage: ./check.sh"
    echo "Checks the format, lint rules, types, game data, tests and build."
    case "$1" in
        -h|--help) exit 0 ;;
        *) exit 1 ;;
    esac
fi

if ! command -v pnpm >/dev/null 2>&1; then
    echo "pnpm was not found. Install it from https://pnpm.io/installation" >&2
    exit 1
fi
if [ ! -d node_modules ]; then
    echo "The dependencies are missing. Run: pnpm install" >&2
    exit 1
fi

run() {
    title=$1
    shift
    printf '\n==> %s\n' "$title"
    if ! "$@"; then
        printf '\nFAILED: %s\n' "$title" >&2
        exit 1
    fi
}

run "Format" pnpm --silent format:check
run "Lint" pnpm --silent lint
run "Types" pnpm --silent typecheck
run "Game data" pnpm --silent data:check
run "Tests" pnpm --silent test
run "Build" pnpm --silent build

printf '\nAll checks passed.\n'
