
param(
  [Parameter(Mandatory=$true)][string]$TenantId,
  [Parameter(Mandatory=$true)][string]$ClientId,
  [Parameter(Mandatory=$true)][string]$ClientSecret,
  [Parameter(Mandatory=$true)][string]$EnvironmentUrl,
  [Parameter(Mandatory=$false)][string]$SeedPath = "../seed/org"
)
function Get-AccessToken {
  param($TenantId, $ClientId, $ClientSecret, $Scope)
  $body = @{ client_id=$ClientId; scope=$Scope; client_secret=$ClientSecret; grant_type='client_credentials' }
  $resp = Invoke-RestMethod -Method Post -Uri "https://login.microsoftonline.com/$TenantId/oauth2/v2.0/token" -Body $body -ContentType 'application/x-www-form-urlencoded'
  return $resp.access_token
}
$token = Get-AccessToken -TenantId $TenantId -ClientId $ClientId -ClientSecret $ClientSecret -Scope "$EnvironmentUrl/.default"
$h = @{ Authorization = "Bearer $token"; Accept = 'application/json'; 'Content-Type' = 'application/json' }

function Post-Row { param($plural, $obj) $u = "$EnvironmentUrl/api/data/v9.2/$plural"; Invoke-RestMethod -Method Post -Uri $u -Headers $h -Body ($obj|ConvertTo-Json -Depth 8) }
function Patch-Row { param($plural, $id, $obj) $u = "$EnvironmentUrl/api/data/v9.2/$plural($id)"; Invoke-RestMethod -Method Patch -Uri $u -Headers $h -Body ($obj|ConvertTo-Json -Depth 8) }
function Get-List { param($plural, $select, $filter) $u = "$EnvironmentUrl/api/data/v9.2/$plural?$select=$select&$filter=$filter"; Invoke-RestMethod -Method Get -Uri $u -Headers $h }

# TODO: replace with your logical plural names
$posPlural = 'new_positions'
$unitPlural = 'new_organizationunits'
$empPlural  = 'new_employees'
$asgPlural  = 'new_orgassignments'

# 1) Positions
$positions = Get-Content (Join-Path $SeedPath 'dim_positions.json') -Raw | ConvertFrom-Json
foreach ($p in $positions) {
  Post-Row $posPlural @{ positionName=$p.positionName; positionKey=$p.positionKey; seniorityRank=$p.seniorityRank; isLeaf=$p.isLeaf }
}

# 2) Organization Units
if (Test-Path (Join-Path $SeedPath 'org_units.json')) {
  $units = Get-Content (Join-Path $SeedPath 'org_units.json') -Raw | ConvertFrom-Json
  foreach ($u in $units) { Post-Row $unitPlural @{ orgUnitName=$u.orgUnitName; orgUnitKey=$u.orgUnitKey; unitType=$u.unitType; active=$u.active } }
}

# 3) Employee → Unit assignments (current)
if (Test-Path (Join-Path $SeedPath 'employee_org_assignments.json')) {
  $asgs = Get-Content (Join-Path $SeedPath 'employee_org_assignments.json') -Raw | ConvertFrom-Json
  # NOTE: You must resolve lookups by keys (orgUnitKey, employeeKey) into IDs and then POST OrgAssignment with @odata.bind
  Write-Host 'Org assignment scaffold ready. Implement key→ID lookup & @odata.bind according to your logical names.'
}
