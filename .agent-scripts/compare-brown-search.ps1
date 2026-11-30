# Purpose: Compare discover API for author-ish queries (lens + quick reads).
# Triggered by: Deception Point missing on All but visible on Classics.

$Base = "http://localhost:3000/api/discover"
$queries = @("brown", "dan brown")
foreach ($query in $queries) {
  $Q = [uri]::EscapeDataString($query)
  Write-Host "==== query: $query ===="
  foreach ($lens in @("all", "classics")) {
    foreach ($qr in @("0", "1")) {
      $url = "$Base`?mode=search&q=$Q&lens=$lens&quickReads=$qr&highlyRated=0"
      try {
        $d = Invoke-RestMethod -Uri $url -TimeoutSec 30
        $hasDeception = $d.books | Where-Object { $_.title -match "Deception Point" }
        $top3 = ($d.books | Select-Object -First 3 | ForEach-Object { $_.title }) -join " | "
        Write-Host "lens=$lens quickReads=$qr count=$($d.books.Count) deception=$([bool]$hasDeception) filteredOut=$($d.filteredOut)"
        Write-Host "  top: $top3"
      } catch {
        Write-Host "lens=$lens quickReads=$qr ERROR: $_"
      }
    }
  }
}