
# Script genere pour utiliser le Maven local avec detection automatique de Java
# (Modified to use ASCII only to avoid encoding issues)

$mvnCmd = "C:\Users\HP\Pictures\attijari - Copie\Platform_stream\tools\apache-maven-3.9.6\bin\mvn.cmd"

Write-Host "Utilisation du Maven local : $mvnCmd" -ForegroundColor Cyan

# --- Detection de Java ---
Write-Host "Recherche de Java..." -ForegroundColor Yellow
$javaPaths = @(
    "$env:LOCALAPPDATA\Programs\Eclipse Adoptium\jdk-17*",
    "$env:USERPROFILE\.jdks\*",
    "C:\Program Files\Eclipse Adoptium\jdk-17*",
    "C:\Program Files\Java\jdk-17*",
    "C:\Program Files\Java\jdk*",
    "$env:USERPROFILE\Downloads\jdk*",
    "$env:LOCALAPPDATA\Programs\Azul Zulu\*"
)

$javaExe = $null
foreach ($path in $javaPaths) {
    if (Test-Path $path) {
        $found = Get-ChildItem $path -ErrorAction SilentlyContinue | Where-Object { $_.FullName -like "*bin\java.exe" -or (Test-Path (Join-Path $_.FullName "bin\java.exe")) } | Select-Object -First 1
        if ($found) {
            if ($found.FullName -like "*java.exe") { $javaExe = $found.FullName }
            else { $javaExe = Join-Path $found.FullName "bin\java.exe" }
            break
        }
    }
}

if (-not $javaExe) {
    # Fallback check in PATH
    $javaInPath = Get-Command java -ErrorAction SilentlyContinue
    if ($javaInPath) { $javaExe = $javaInPath.Source }
}

if (-not $javaExe) {
    Write-Host "Java introuvable. Assurez-vous d'avoir un JDK 17+ installe." -ForegroundColor Red
    exit 1
}

$javaHome = Split-Path (Split-Path $javaExe)
Write-Host "Java trouve: $javaHome" -ForegroundColor Green
# -------------------------

function Start-Service {
    param([string]$Name, [string]$Path, [int]$Port)
    Write-Host "Lancement de $Name sur le port $Port..." -ForegroundColor Green
    
    # Approche "Batch File" pour une robustesse totale contre les espaces et les quotes
    $batPath = Join-Path $Path "run_service.bat"
    
    # NOTE: Using a simple string for batch content to avoid Herculean quoting efforts
    $batContent = "@echo off`r`n" +
    "title $Name (Port $Port)`r`n" +
    "set `"JAVA_HOME=$javaHome`"`r`n" +
    "set `"PATH=%JAVA_HOME%\bin;%PATH%`"`r`n" +
    "echo ----------------------------------------`r`n" +
    "echo  Lancement de $Name`r`n" +
    "echo ----------------------------------------`r`n" +
    "`"$mvnCmd`" spring-boot:run`r`n" +
    "pause"
    
    Set-Content -Path $batPath -Value $batContent -Encoding Ascii
    
    # Lancer le fichier batch avec cmd
    Start-Process cmd -ArgumentList "/c start ""$Name"" /d ""$Path"" ""$batPath""" -WorkingDirectory "$Path"
}

$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Eureka
Start-Service "Eureka Server" (Join-Path $ScriptPath "eureka-server") 8761
Start-Sleep -Seconds 10

# 2. Config
Start-Service "Config Server" (Join-Path $ScriptPath "config-server") 8888
Start-Sleep -Seconds 5

# 3. Gateway
Start-Service "API Gateway" (Join-Path $ScriptPath "api-gateway") 8080
Start-Sleep -Seconds 5

# 4. Auth
Start-Service "Auth Service" (Join-Path $ScriptPath "auth-service") 8081
Start-Sleep -Seconds 5

# 5. User
Start-Service "User Service" (Join-Path $ScriptPath "user-service") 8082
Start-Sleep -Seconds 5

# 6. Content
Start-Service "Content Service" (Join-Path $ScriptPath "content-service") 8083

Write-Host "Tous les services sont lances via le Maven local !" -ForegroundColor Green
