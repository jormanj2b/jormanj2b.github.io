#!/usr/bin/env sh
set -eu
# Run from the repository root to refresh the locally bundled Tailwind stylesheet.
npm_config_cache=/tmp/jb-studios-npm-cache npx --yes tailwindcss@3.4.17 \
  -i tailwind.input.css \
  -o jb-studios.css \
  --config tailwind.config.cjs \
  --minify
