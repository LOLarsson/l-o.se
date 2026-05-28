$ErrorActionPreference = "Stop"

Write-Host "Building..."
npm run build

Write-Host "Uploading to webfront..."
# Upload dist folder to a temp location on the Pi
ssh l-o@webfront "rm -rf /tmp/l-o-deploy"
scp -r dist l-o@webfront:/tmp/l-o-deploy

Write-Host "Installing on webfront..."
# Use Pi's own rsync to move files into place (avoids Windows rsync issues)
ssh l-o@webfront "rsync -a --delete --chmod=D755,F644 /tmp/l-o-deploy/ /var/www/l-o.se/ && rm -rf /tmp/l-o-deploy"

Write-Host "Done. Live at https://l-o.se"
