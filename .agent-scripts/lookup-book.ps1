# Purpose: Look up a title via Google Books and print a supplementalCatalog.json stub.
# Triggered by: docs/CATALOG.md — adding recently launched books.

param(
  [Parameter(Mandatory = $true)]
  [string]$Query
)

$nodejs = "C:\Program Files\nodejs"
if (Test-Path $nodejs) { $env:Path = "$nodejs;" + $env:Path }

$enc = [uri]::EscapeDataString($Query)
$url = "https://www.googleapis.com/books/v1/volumes?q=$enc&maxResults=1&printType=books"
try {
  $r = Invoke-RestMethod $url
} catch {
  Write-Error "Google Books request failed (try GOOGLE_BOOKS_API_KEY in .env.local)."
  exit 1
}

if (-not $r.items) {
  Write-Host "No results. Add the book manually to data/supplementalCatalog.json"
  exit 0
}

$v = $r.items[0].volumeInfo
$id = $r.items[0].id
$isbn = ($v.industryIdentifiers | Where-Object { $_.type -eq "ISBN_13" }).identifier
$year = if ($v.publishedDate) { $v.publishedDate.Substring(0, 4) } else { $null }

$slug = ($v.title -replace '[^a-z0-9]+', '-').ToLower().Trim('-')
$stub = [ordered]@{
  id = $slug
  title = $v.title
  subtitle = $v.subtitle
  authors = $v.authors
  publishYear = [int]$year
  pageCount = $v.pageCount
  isbn13 = $isbn
  categories = $v.categories
  searchAliases = @($Query.ToLower())
  whyReadThis = "Add a 1–2 sentence read-next pitch here."
  description = if ($v.description.Length -gt 400) { $v.description.Substring(0, 400) + "…" } else { $v.description }
  googleVolumeId = $id
}

$stub | ConvertTo-Json -Depth 5