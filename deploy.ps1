# Deploys the Score Manager micro-frontend FROM THIS FOLDER (your local code, committed or not) to Firebase Hosting,
# after testing and building it, and checks that the live site serves exactly what was built.
# Usage, in PowerShell:   .\deploy.ps1            (add -SkipTests to skip the unit tests)
# Needs: Node.js 24 and the Firebase CLI (npm install -g firebase-tools), `firebase login` done once.
param([switch]$SkipTests)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$Project = 'score-manager-516407'
$Site    = 'nextnstream-mfe-score-manager'
$Url     = "https://$Site.web.app"

function Invoke-Step([string]$Title, [scriptblock]$Command) {
    Write-Host "`n==> $Title" -ForegroundColor Cyan
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "Step failed: $Title" }
}

# GET a URL without any cache; returns @{ Code; Headers; Body }
function Get-Live([string]$Address) {
    $headersFile = [System.IO.Path]::GetTempFileName()
    $bodyFile = [System.IO.Path]::GetTempFileName()
    try {
        $code = curl.exe -s -H 'Cache-Control: no-cache' -D $headersFile -o $bodyFile -w '%{http_code}' "$Address`?nocache=$(Get-Random)"
        return @{
            Code    = $code
            Headers = Get-Content -Raw $headersFile
            Body    = [System.IO.File]::ReadAllText($bodyFile)
        }
    }
    finally {
        Remove-Item $headersFile, $bodyFile -ErrorAction SilentlyContinue
    }
}

# Same JSON content? (ignores formatting and line endings)
function Test-SameJson([string]$A, [string]$B) {
    try {
        return ((ConvertFrom-Json $A | ConvertTo-Json -Depth 20 -Compress) -eq (ConvertFrom-Json $B | ConvertTo-Json -Depth 20 -Compress))
    }
    catch {
        return $false   # not JSON (e.g. an error page)
    }
}

# --- Required tools: stop now rather than after a long build ---
foreach ($tool in 'node', 'npm', 'firebase', 'curl.exe') {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        $hint = @{
            'node'     = 'install Node.js 24 LTS: winget install OpenJS.NodeJS.LTS, then reopen the terminal'
            'npm'      = 'it comes with Node.js: reinstall Node.js 24 LTS'
            'firebase' = 'npm install -g firebase-tools, then firebase login'
            'curl.exe' = 'it ships with Windows 10/11: check that C:\Windows\System32 is on the PATH'
        }[$tool]
        throw "'$tool' not found: $hint"
    }
}

Write-Host "Deploying from: $PSScriptRoot" -ForegroundColor Yellow
if (Get-Command git -ErrorAction SilentlyContinue) {
    $ErrorActionPreference = 'Continue'
    $changes = git status --porcelain 2>$null
    $ErrorActionPreference = 'Stop'
    if ($changes) { Write-Host 'Note: there are uncommitted changes, they will be deployed too' -ForegroundColor Yellow }
}

# --- Firebase Hosting site (created automatically the first time) ---
$ErrorActionPreference = 'Continue'   # read the CLI's answer ourselves, warnings on stderr are not errors
$sites = (firebase hosting:sites:list --project $Project --json 2>$null) -join "`n"
$listOk = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = 'Stop'
if (-not $listOk) { throw "Firebase CLI can't read the project ${Project}: run firebase login (and check you can open the project in the Firebase console)" }
$siteExists = $sites -match ('/sites/' + [regex]::Escape($Site) + '"')
if (-not $siteExists) {
    Invoke-Step "Create the Firebase Hosting site $Site" { firebase hosting:sites:create $Site --project $Project }
}

$Name = 'score-manager'           # `name` in federation.config.mjs: the registry refers to it
$Dist = 'dist\score-manager\browser'

if (-not (Test-Path node_modules)) {
    Invoke-Step 'Install dependencies (npm ci)' { npm ci }
}
if (-not $SkipTests) {
    Invoke-Step 'Unit tests' { npm test }
}
Invoke-Step 'Production build' { npm run build }

# --- Check the build before publishing it ---
$entryFile = Join-Path $Dist 'remoteEntry.json'
if (-not (Test-Path $entryFile)) { throw "$entryFile missing: the build is not a Native Federation remote" }
$localEntry = [System.IO.File]::ReadAllText((Resolve-Path $entryFile))
$entry = ConvertFrom-Json $localEntry
if ($entry.name -ne $Name) { throw "remoteEntry.json declares name '$($entry.name)', expected '$Name'" }
if (-not ($entry.exposes | Where-Object { $_.key -eq './routes' })) { throw "remoteEntry.json does not expose './routes'" }
Write-Host "Build check OK: $Name exposes ./routes" -ForegroundColor Green

Invoke-Step "Deploy to Firebase Hosting ($Site)" { firebase deploy --only hosting --project $Project --non-interactive }

# --- Check that the live site serves what was just built, the way the shell needs it ---
$live = Get-Live "$Url/remoteEntry.json"
if ($live.Code -ne '200') { throw "$Url/remoteEntry.json answers HTTP $($live.Code)" }
if ($live.Headers -notmatch '(?im)^access-control-allow-origin:\s*\*') { throw 'remoteEntry.json has no CORS header: the shell could not load it (check firebase.json)' }
if ($live.Headers -notmatch '(?im)^cache-control:\s*no-cache') { Write-Warning 'remoteEntry.json is cached: browsers may keep the old version for a while (check firebase.json)' }
if ($live.Headers -notmatch '(?im)^x-robots-tag:\s*noindex') { Write-Warning 'no X-Robots-Tag: noindex, Google may index this technical copy' }
if (Test-SameJson $live.Body $localEntry) {
    Write-Host "Live remoteEntry.json is the one just built" -ForegroundColor Green
} else {
    Write-Warning 'The live remoteEntry.json differs from the one just built (CDN still updating? retry in a minute)'
}

# --- Is it in the registry? (only a warning: the registry is another repository) ---
$registry = Get-Live 'https://nextnstream-registry.web.app/registry.json'
$listed = $null
if ($registry.Code -eq '200') {
    $listed = (ConvertFrom-Json $registry.Body).microFrontends |
        Where-Object { $_.name -eq $Name -and $_.remoteEntry -eq "$Url/remoteEntry.json" }
}
if ($listed) {
    Write-Host "The registry points to $Url/remoteEntry.json: the shell shows this version at the next page load" -ForegroundColor Green
} else {
    Write-Warning "The live registry doesn't list $Name with $Url/remoteEntry.json: add it in nextnstream-registry and deploy it"
}

Write-Host "`nDeployed $Name" -ForegroundColor Green
Write-Host "Standalone: $Url"
Write-Host "In the shell: https://nextnstream.web.app/score-manager"
