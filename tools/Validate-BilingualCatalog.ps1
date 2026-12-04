[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [ValidateScript({ Test-Path -LiteralPath $_ -PathType Leaf })]
  [string]$Path
)

$ErrorActionPreference = 'Stop'
$resolved = (Resolve-Path -LiteralPath $Path).Path
$rows = @(Import-Csv -LiteralPath $resolved)
if ($rows.Count -eq 0) { Write-Error 'CSV contains no data rows.'; exit 2 }
$headers = @($rows[0].PSObject.Properties.Name)
$required = @('sku','name_hi','name_en','description_hi','description_en','category_hi','category_en')
$missingHeaders = @($required | Where-Object { $headers -notcontains $_ })
if ($missingHeaders.Count) { Write-Output ('SCHEMA ERROR: Missing columns: ' + ($missingHeaders -join ', ')); exit 2 }

$forbidden = @(
  @{ Pattern = 'रेडीमेड'; Label = 'forbidden Hindi term' },
  @{ Pattern = '(?i)readymade'; Label = 'forbidden English term' },
  @{ Pattern = 'धम्मन|बेलो|बेलोज़|भाथी'; Label = 'forbidden Dhonkni term' },
  @{ Pattern = 'सफ़ारी|(?i:Safari)'; Label = 'forbidden Safri spelling' },
  @{ Pattern = 'झकोरा|झाकोरा|(?i:Jhakora)'; Label = 'forbidden Jheeka spelling' },
  @{ Pattern = 'काष्ठ डमरू'; Label = 'forbidden damru term' },
  @{ Pattern = '(?i)Next to Hardaul Temple|हरदौल मंदिर के बगल में'; Label = 'forbidden address wording' }
)
$issues = [System.Collections.Generic.List[string]]::new()
$optionalPairs = @(@('unit_hi','unit_en'), @('status_note_hi','status_note_en'))
$index = 0
foreach ($row in $rows) {
  $index++
  $sku = [string]$row.sku
  if ([string]::IsNullOrWhiteSpace($sku)) { continue }
  foreach ($field in @('name','description','category')) {
    $hi = [string]$row.("${field}_hi")
    $en = [string]$row.("${field}_en")
    if ([string]::IsNullOrWhiteSpace($hi)) { $issues.Add("Row $index [$sku] missing ${field}_hi") }
    if ([string]::IsNullOrWhiteSpace($en)) { $issues.Add("Row $index [$sku] missing ${field}_en") }
    if ($en -match '[\u0900-\u097F]') { $issues.Add("Row $index [$sku] ${field}_en contains Devanagari") }
  }
  foreach ($pair in $optionalPairs) {
    $hasHi = -not [string]::IsNullOrWhiteSpace([string]$row.($pair[0]))
    $hasEn = -not [string]::IsNullOrWhiteSpace([string]$row.($pair[1]))
    if ($hasHi -ne $hasEn) { $issues.Add("Row $index [$sku] incomplete pair: $($pair[0]) / $($pair[1])") }
  }
  $featuresHi = @(([string]$row.features_hi -split '[|;\r\n]') | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
  $featuresEn = @(([string]$row.features_en -split '[|;\r\n]') | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
  if ($featuresHi.Count -gt 0 -and $featuresHi.Count -ne $featuresEn.Count) { $issues.Add("Row $index [$sku] feature count mismatch (hi=$($featuresHi.Count), en=$($featuresEn.Count))") }
  foreach ($property in $row.PSObject.Properties) {
    if ($property.Name -notmatch '(_hi|_en|_hindi|_english)$') { continue }
    $value = [string]$property.Value
    foreach ($rule in $forbidden) { if ($value -match $rule.Pattern) { $issues.Add("Row $index [$sku] $($property.Name): $($rule.Label)") } }
  }
}
Write-Output ('Rows checked: ' + $rows.Count)
if ($issues.Count) {
  Write-Output ('Issues found: ' + $issues.Count)
  $issues | ForEach-Object { Write-Output ('- ' + $_) }
  exit 1
}
Write-Output 'PASS: bilingual completeness, paired optional fields, feature counts, and glossary checks.'
exit 0
