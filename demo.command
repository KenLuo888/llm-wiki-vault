#!/bin/bash
# Double-click launcher for macOS: runs the throwaway demo, then keeps the window open.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required: https://nodejs.org"
  read -n 1 -s -r -p "Press any key to close..."
  exit 1
fi
node scripts/demo.mjs
echo
read -n 1 -s -r -p "Done. Press any key to close..."
