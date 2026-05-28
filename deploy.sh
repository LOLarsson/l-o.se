#!/bin/bash
set -e

echo "Building..."
npm run build

echo "Deploying to webfront..."
rsync -avz --delete --chmod=D755,F644 dist/ l-o@webfront:/var/www/l-o.se/

echo "Done. Live at https://l-o.se"
