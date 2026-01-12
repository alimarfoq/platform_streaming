# Script simplifie pour demarrer les services
param(
    [string]$JavaHome = ""
)

if ([string]::IsNullOrEmpty($JavaHome)) {
    Write-Host "Entrez le chemin de JAVA_HOME (ex: C:\Users\HP\.jdks\jdk-17.0.x)" -ForegroundColor Yellow
    $JavaHome = Read-Host
}

$javaExe = Join-Path $JavaHome "bin\java.exe"
if (-not (Test-Path $javaExe)) {
    Write-Host "Java introuvable dans: $javaExe" -ForegroundColor Red
    exit 1
}

$env:JAVA_HOME = $JavaHome
$env:PATH = "$JavaHome\bin;$env:PATH"

Write-Host "Java configure: $JavaHome" -ForegroundColor Green

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# Demarrer Eureka Server
Write-Host "Demarrage Eureka Server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$scriptPath\eureka-server'; mvn spring-boot:run"
Start-Sleep -Seconds 15

# Demarrer Config Server
Write-Host "Demarrage Config Server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$scriptPath\config-server'; mvn spring-boot:run"
Start-Sleep -Seconds 10

# Demarrer API Gateway
Write-Host "Demarrage API Gateway..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$scriptPath\api-gateway'; mvn spring-boot:run"
Start-Sleep -Seconds 10

# Demarrer Auth Service
Write-Host "Demarrage Auth Service..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$scriptPath\auth-service'; mvn spring-boot:run"
Start-Sleep -Seconds 8

# Demarrer User Service
Write-Host "Demarrage User Service..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$scriptPath\user-service'; mvn spring-boot:run"
Start-Sleep -Seconds 8

# Demarrer Content Service
Write-Host "Demarrage Content Service..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$scriptPath\content-service'; mvn spring-boot:run"

Write-Host ""
Write-Host "Services demarres!" -ForegroundColor Green
Write-Host "Eureka: http://localhost:8761" -ForegroundColor White
Write-Host "Gateway: http://localhost:8080" -ForegroundColor White





