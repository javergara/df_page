#!/usr/bin/env bash
# Lightweight image optimization script for local use
# Usage: ./scripts/optimize-images.sh
set -euo pipefail

echo "Checking for required tools..."
command -v pngquant >/dev/null 2>&1 || echo "⚠️ pngquant not found. Install with: brew install pngquant" >&2
command -v svgo >/dev/null 2>&1 || echo "⚠️ svgo not found. Install with: npm i -g svgo" >&2

# Optimize PNGs with pngquant (lossy but high-compression)
if command -v pngquant >/dev/null 2>&1; then
  echo "Optimizing PNG files with pngquant..."
  pngquant --quality=65-85 --ext .png --force images/*.png || true
else
  echo "Skipping PNG optimization (pngquant not installed)"
fi

# Optimize SVGs with svgo
if command -v svgo >/dev/null 2>&1; then
  echo "Optimizing SVG files with svgo..."
  svgo -f images || true
else
  echo "Skipping SVG optimization (svgo not installed)"
fi

echo "Done. Review changes (git status) and commit optimized assets if they look good."