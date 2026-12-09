# Start a dedicated Chrome with a remote debugging port for pokernow-gpt assistant mode (Windows).
# Usage: run ./start-chrome.ps1
# Then navigate to your PokerNow game in the opened Chrome and sit down manually,
# finally run: npx tsx app/index.ts

$PORT = 9222
$PROFILE_DIR = Join-Path $env:TEMP "pokernow-chrome-profile"

$CHROME_CANDIDATES = @(
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)
$CHROME = $CHROME_CANDIDATES | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $CHROME) {
    Write-Output "Google Chrome not found. Please install Chrome first."
    exit 1
}

# If the port is already in use, kill the old process and restart Chrome
# so the user always gets a visible window.
$existing = Get-NetTCPConnection -LocalPort $PORT -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    Write-Output "Port $PORT is already in use. Killing old process and restarting Chrome..."
    $existing | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 1
}

Write-Output "Starting dedicated debug Chrome (port $PORT)..."
Write-Output "   (separate from your daily Chrome window, they won't interfere)"
Write-Output ""

# Use an isolated profile dir to force a new instance instead of merging into an existing Chrome.
Start-Process -FilePath $CHROME -ArgumentList @(
    "--remote-debugging-port=$PORT",
    "--user-data-dir=$PROFILE_DIR",
    "--no-first-run",
    "--no-default-browser-check",
    "https://www.pokernow.club"
)

# Wait for Chrome to start and listen on the port.
for ($i = 1; $i -le 10; $i++) {
    Start-Sleep -Seconds 1
    if (Get-NetTCPConnection -LocalPort $PORT -State Listen -ErrorAction SilentlyContinue) {
        Write-Output "Chrome is ready! In the browser:"
        Write-Output "   1. Open your PokerNow game"
        Write-Output "   2. Sit down manually (click SIT, enter name and stack)"
        Write-Output "   3. Wait for the host to approve"
        Write-Output ""
        Write-Output "   Then run: npx tsx app/index.ts"
        exit 0
    }
}

Write-Output "Chrome startup timed out, please check if the window opened."
exit 1
