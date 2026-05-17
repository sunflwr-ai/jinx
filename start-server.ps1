# Run the game at http://localhost:8765
Set-Location $PSScriptRoot
Write-Host "Starting server at http://localhost:8765"
Write-Host "Open: http://localhost:8765/index.html"
Write-Host "Press Ctrl+C to stop."
py -m http.server 8765
