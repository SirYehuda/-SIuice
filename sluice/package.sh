#!/bin/sh
# Build the itch.io upload.
# Output: dist/sluice-itch.zip with index.html at the archive root.
set -eu
cd "$(dirname "$0")"

RUNTIME="index.html styles.css game.js scene3d.js icons.js three.min.js"

rm -rf dist
mkdir -p dist/sluice

for f in $RUNTIME; do
  cp "$f" dist/sluice/
done

# itch.io wants index.html at the root of the zip.
( cd dist/sluice && zip -q -r ../sluice-itch.zip . )

echo "Built dist/sluice-itch.zip"
ls -lh dist/sluice-itch.zip
