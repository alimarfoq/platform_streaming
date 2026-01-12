# Script pour démarrer les services en utilisant Java et Maven d'IntelliJ
# Ce script cherche Java et Maven dans les emplacements typiques d'IntelliJ

Write-Host "🔍 Recherche de Java et Maven..." -ForegroundColor Yellow

# Chemins possibles pour JDK
$javaPaths = @(
    "$env:LOCALAPPDATA\Programs\Eclipse Adoptium\jdk-17*",
    "$env:LOCALAPPDATA\Programs\Eclipse Adoptium\jdk-17*\bin\java.exe",
    "$env:USERPROFILE\.jdks\*",
    "C:\Program Files\Eclipse Adoptium\jdk-17*\bin\java.exe",
    "C:\Program Files\Java\jdk-17*\bin\java.exe",
    "$env:LOCALAPPDATA\Programs\Azul Zulu\*\bin\java.exe"
)

$javaExe = $null
foreach ($path in $javaPaths) {
    $found = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) {
        if ($found.FullName -like "*java.exe") {
            $javaExe = $found.FullName
        }
        else {
            $javaExe = Join-Path $found.FullName "bin\java.exe"
        }
        if (Test-Path $javaExe) {
            Write-Host "✅ Java trouvé: $javaExe" -ForegroundColor Green
            break
        }
    }
}

if (-not $javaExe) {
    Write-Host "❌ Java JDK-17 non trouvé. Veuillez installer JDK-17 ou configurer JAVA_HOME" -ForegroundColor Red
    Write-Host "💡 Vous pouvez aussi démarrer les services depuis IntelliJ IDEA" -ForegroundColor Yellow
    exit 1
}

# Chemins possibles pour Maven
$mavenPaths = @(
    "$env:USERPROFILE\.m2\wrapper\maven-wrapper.jar",
    "$env:APPDATA\JetBrains\Toolbox\apps\IDEA-C\*\maven\bin\mvn.cmd",
    "C:\Program Files\Apache\maven\*\bin\mvn.cmd",
    "$env:USERPROFILE\apache-maven-*\bin\mvn.cmd"
)

$mvnCmd = $null
foreach ($path in $mavenPaths) {
    $found = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) {
        if ($found.FullName -like "*mvn.cmd") {
            $mvnCmd = $found.FullName
        }
        elseif ($found.FullName -like "*maven-wrapper.jar") {
            # Utiliser le wrapper Maven
            $mvnCmd = "mvnw.cmd"
        }
        if ($mvnCmd -and (Test-Path $mvnCmd -ErrorAction SilentlyContinue)) {
            Write-Host "✅ Maven trouvé: $mvnCmd" -ForegroundColor Green
            break
        }
    }
}

# Si Maven n'est pas trouvé, vérifier dans le PATH
if (-not $mvnCmd) {
    $mvnInPath = Get-Command mvn -ErrorAction SilentlyContinue
    if ($mvnInPath) {
        $mvnCmd = "mvn"
        Write-Host "✅ Maven trouvé dans PATH: $mvnCmd" -ForegroundColor Green
    }
}

if (-not $mvnCmd) {
    Write-Host "⚠️  Maven non trouvé. Tentative d'utilisation de Maven Wrapper..." -ForegroundColor Yellow
    # Créer un wrapper Maven si nécessaire
    $mvnCmd = "mvn"
}

# Configurer JAVA_HOME
$javaHome = Split-Path (Split-Path $javaExe)
$env:JAVA_HOME = $javaHome
$env:PATH = "$javaHome\bin;$env:PATH"

Write-Host ""
Write-Host "🚀 Démarrage des services..." -ForegroundColor Green
Write-Host ""

# Fonction pour démarrer un service
function Start-Service {
    param(
        [string]$ServiceName,
        [string]$ServicePath,
        [int]$Port,
        [int]$DelaySeconds = 10
    )
    
    Write-Host "📦 Démarrage de $ServiceName sur le port $Port..." -ForegroundColor Cyan
    
    $fullPath = Join-Path $PSScriptRoot $ServicePath
    if (-not (Test-Path $fullPath)) {
        Write-Host "   ❌ Chemin introuvable: $fullPath" -ForegroundColor Red
        return
    }

    # Construct the command carefully to handle spaces and colons
    # Use Invoke-Expression (iex) or call operator approach for robustness in this string context
    Write-Host "🚀 $ServiceName (Port $Port)" -ForegroundColor Green
    
    # Use a simpler approach: Start a new PowerShell process that sets env vars and runs mvn
    # We escape the quotes for the internal command string
    $innerCmd = "`$env:JAVA_HOME = '$javaHome'; `$env:PATH = '$javaHome\bin;' + `$env:PATH; cd '$fullPath'; & '$mvnCmd' spring-boot:run"
    
    Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $innerCmd
    
    Write-Host "   ⏳ Attente de $DelaySeconds secondes..." -ForegroundColor Yellow
    Start-Sleep -Seconds $DelaySeconds
    Write-Host "   ✅ $ServiceName démarré" -ForegroundColor Green
    Write-Host ""
}

# Obtenir le chemin du script
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Eureka Server
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "1️⃣  DÉMARRAGE EUREKA SERVER (Port 8761)" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Start-Service -ServiceName "Eureka Server" -ServicePath "eureka-server" -Port 8761 -DelaySeconds 15

# 2. Config Server
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "2️⃣  DÉMARRAGE CONFIG SERVER (Port 8888)" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Start-Service -ServiceName "Config Server" -ServicePath "config-server" -Port 8888 -DelaySeconds 10

# 3. API Gateway
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "3️⃣  DÉMARRAGE API GATEWAY (Port 8080)" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Start-Service -ServiceName "API Gateway" -ServicePath "api-gateway" -Port 8080 -DelaySeconds 10

# 4. Auth Service
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "4️⃣  DÉMARRAGE AUTH SERVICE (Port 8081)" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Start-Service -ServiceName "Auth Service" -ServicePath "auth-service" -Port 8081 -DelaySeconds 8

# 5. User Service
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "5️⃣  DÉMARRAGE USER SERVICE (Port 8082)" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Start-Service -ServiceName "User Service" -ServicePath "user-service" -Port 8082 -DelaySeconds 8

# 6. Content Service
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "6️⃣  DÉMARRAGE CONTENT SERVICE (Port 8083)" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Start-Service -ServiceName "Content Service" -ServicePath "content-service" -Port 8083 -DelaySeconds 8

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "✅ TOUS LES SERVICES ONT ÉTÉ DÉMARRÉS !" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "📍 URLs importantes:" -ForegroundColor Cyan
Write-Host "   • Eureka Dashboard: http://localhost:8761" -ForegroundColor White
Write-Host "   • API Gateway:      http://localhost:8080" -ForegroundColor White
Write-Host "   • Frontend:         http://localhost:3000" -ForegroundColor White
Write-Host ""





