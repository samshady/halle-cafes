#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm test
python3 scripts/build_dist.py
wrangler deploy
