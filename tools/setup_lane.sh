#!/usr/bin/env bash
# Old name, kept so earlier notes still work. Use setup_reel.sh: it can start from any example.
exec bash "$(dirname "$0")/setup_reel.sh" "${1:?project dir}" "${2:-manche-lane}"
