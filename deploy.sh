#!/bin/bash
set -e

echo "Building..."
npm run build

echo "Deploying to Raspberry Pi..."
rsync -avz --delete dist/ pi@l-o.se:/var/www/l-o.se/

echo "Done."
