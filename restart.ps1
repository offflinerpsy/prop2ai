# restart.ps1 — Safely restart prop2ai server WITHOUT killing MCP servers
# Usage: .\restart.ps1
# This script kills ONLY the node process on port 3000 (or $env:PORT), not ALL node.exe

$targetPort = if ($env:PORT) { $env:PORT } else { 3000 }

Write-Host "Stopping server on port $targetPort..."

# Find the PID using the specific port
$netstat = netstat -ano | Select-String ":${targetPort}\s" | Select-String "LISTENING"
if ($netstat) {
    $pids = $netstat | ForEach-Object {
        ($_ -replace '.*\s+','').Trim()
    } | Sort-Object -Unique

    foreach ($pid in $pids) {
        if ($pid -and $pid -ne '0') {
            $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "  Killing PID $pid ($($proc.ProcessName))..."
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            }
        }
    }
    Start-Sleep -Seconds 2
    Write-Host "Server stopped."
} else {
    Write-Host "  No process found on port $targetPort."
}

Write-Host "Starting server..."
node server.js
