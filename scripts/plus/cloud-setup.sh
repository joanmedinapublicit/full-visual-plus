#!/usr/bin/env bash
# cloud-setup.sh: what a fresh cloud machine needs before this folder can make a video. Idempotent.
# Claude Code on the web runs it as the environment's setup script (CLOUD.md).
set -e
cd "$(dirname "$0")/../.."
if ! command -v ffmpeg >/dev/null 2>&1; then
  (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg) || apt-get install -y -qq ffmpeg || true
fi
command -v python3 >/dev/null 2>&1 && (python3 -c "import numpy" 2>/dev/null || pip3 install -q numpy || true)
npm ci --no-audit --no-fund
npx remotion browser ensure || true
node scripts/doctor.mjs || true
