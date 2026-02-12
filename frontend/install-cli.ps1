# Install Angular CLI globally
Write-Host "Installing Angular CLI globally..." -ForegroundColor Green
npm install -g @angular/cli@latest

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nAngular CLI installed successfully!" -ForegroundColor Green
    Write-Host "`nVerifying installation..." -ForegroundColor Yellow
    ng version
} else {
    Write-Host "`nFailed to install Angular CLI" -ForegroundColor Red
    exit 1
}
