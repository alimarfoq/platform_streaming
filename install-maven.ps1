# PowerShell script to download and install Apache Maven locally
# This script will:
# 1. Download Maven 3.9.6 zip
# 2. Extract it to ./tools/maven
# 3. Create a launch script that uses this local maven

$ErrorActionPreference = "Stop"

# Enable TLS 1.2 for download compatibility
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$mavenVersion = "3.9.6"
$mavenUrl = "https://dlcdn.apache.org/maven/maven-3/$mavenVersion/binaries/apache-maven-$mavenVersion-bin.zip"
$toolsDir = Join-Path $PSScriptRoot "tools"
$mavenDir = Join-Path $toolsDir "apache-maven-$mavenVersion"
$zipFile = Join-Path $toolsDir "maven.zip"

# Create tools directory
if (-not (Test-Path $toolsDir)) {
    New-Item -ItemType Directory -Force -Path $toolsDir | Out-Null
    Write-Host "Created directory: $toolsDir" -ForegroundColor Green
}

# Download Maven if not present
if (-not (Test-Path $mavenDir)) {
    Write-Host "Downloading Maven $mavenVersion..." -ForegroundColor Cyan
    
    try {
        $webClient = New-Object System.Net.WebClient
        $webClient.DownloadFile($mavenUrl, $zipFile)
    }
    catch {
        Write-Host "Download command failed. Trying fallback mirror..." -ForegroundColor Yellow
        $fallbackUrl = "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/$mavenVersion/apache-maven-$mavenVersion-bin.zip"
        $webClient = New-Object System.Net.WebClient
        $webClient.DownloadFile($fallbackUrl, $zipFile)
    }
    
    Write-Host "Extracting Maven..." -ForegroundColor Cyan
    Expand-Archive -Path $zipFile -DestinationPath $toolsDir -Force
    
    # Clean up zip
    if (Test-Path $zipFile) {
        Remove-Item $zipFile
    }
    Write-Host "Maven installed to: $mavenDir" -ForegroundColor Green
}
else {
    Write-Host "Maven already installed at: $mavenDir" -ForegroundColor Yellow
}

# Create a robust start script that uses this local Maven
$localMvnCmd = Join-Path $mavenDir "bin\mvn.cmd"
$startScriptPath = Join-Path $PSScriptRoot "start-with-local-maven.ps1"

$scriptContent = @"
# Script généré pour utiliser le Maven local
`$mvnCmd = "$localMvnCmd"

Write-Host "Utilisation du Maven local : `$mvnCmd" -ForegroundColor Cyan

function Start-Service {
    param([string]`$Name, [string]`$Path, [int]`$Port)
    Write-Host "Lancement de `$Name sur le port `$Port..." -ForegroundColor Green
    
    # Commande pour lancer le service
    # On ajoute le dossier bin de Maven au PATH temporairement pour cette session
    `$cmd = "
        `$env:PATH = '$mavenDir\bin;' + `$env:PATH; 
        cd '`$Path'; 
        mvn spring-boot:run
    "
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", `$cmd -WorkingDirectory "`$Path"
}

$ScriptPath = Split-Path -Parent `$MyInvocation.MyCommand.Path

# 1. Eureka
Start-Service "Eureka Server" (Join-Path `$ScriptPath "eureka-server") 8761
Start-Sleep -Seconds 10

# 2. Config
Start-Service "Config Server" (Join-Path `$ScriptPath "config-server") 8888
Start-Sleep -Seconds 5

# 3. Gateway
Start-Service "API Gateway" (Join-Path `$ScriptPath "api-gateway") 8080
Start-Sleep -Seconds 5

# 4. Auth
Start-Service "Auth Service" (Join-Path `$ScriptPath "auth-service") 8081
Start-Sleep -Seconds 5

# 5. User
Start-Service "User Service" (Join-Path `$ScriptPath "user-service") 8082
Start-Sleep -Seconds 5

# 6. Content
Start-Service "Content Service" (Join-Path `$ScriptPath "content-service") 8083

Write-Host "Tous les services sont lancés via le Maven local !" -ForegroundColor Green
"@

Set-Content -Path $startScriptPath -Value $scriptContent
Write-Host "Start script created: $startScriptPath" -ForegroundColor Green
Write-Host ""
Write-Host "Installation terminée ! Lancez maintenant : .\start-with-local-maven.ps1" -ForegroundColor Magenta
