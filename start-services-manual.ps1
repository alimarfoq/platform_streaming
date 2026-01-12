# Script pour démarrer les services avec Java et Maven
# Si Java/Maven sont dans IntelliJ, vous pouvez:
# 1. Ouvrir chaque service dans IntelliJ et lancer depuis l'IDE
# 2. Ou fournir le chemin de Java ici

param(
    [string]$JavaHome = "",
    [string]$MavenHome = ""
)

Write-Host "🚀 Démarrage des services Platform Stream" -ForegroundColor Green
Write-Host ""

# Si JavaHome n'est pas fourni, demander à l'utilisateur
if ([string]::IsNullOrEmpty($JavaHome)) {
    Write-Host "💡 Pour trouver le chemin de Java dans IntelliJ:" -ForegroundColor Yellow
    Write-Host "   1. File → Project Structure → SDKs" -ForegroundColor White
    Write-Host "   2. Ou File → Settings → Build → Build Tools → Maven → Maven home directory" -ForegroundColor White
    Write-Host ""
    $JavaHome = Read-Host "Entrez le chemin de JAVA_HOME (ex: C:\Users\HP\.jdks\jdk-17.0.x)"
}

if ([string]::IsNullOrEmpty($MavenHome)) {
    $MavenHome = Read-Host "Entrez le chemin de Maven (ou laissez vide pour utiliser 'mvn' du PATH)"
}

# Configurer l'environnement
if (Test-Path $JavaHome) {
    $javaExe = Join-Path $JavaHome "bin\java.exe"
    if (Test-Path $javaExe) {
        $env:JAVA_HOME = $JavaHome
        $env:PATH = "$JavaHome\bin;$env:PATH"
        Write-Host "✅ Java configuré: $JavaHome" -ForegroundColor Green
    } else {
        Write-Host "❌ java.exe introuvable dans $JavaHome\bin" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ Chemin Java invalide: $JavaHome" -ForegroundColor Red
    exit 1
}

# Configurer Maven
if (-not [string]::IsNullOrEmpty($MavenHome) -and (Test-Path $MavenHome)) {
    $mvnCmd = Join-Path $MavenHome "bin\mvn.cmd"
    if (Test-Path $mvnCmd) {
        $env:PATH = "$MavenHome\bin;$env:PATH"
        Write-Host "✅ Maven configuré: $MavenHome" -ForegroundColor Green
    }
}

# Vérifier Java
$javaVersion = & "$env:JAVA_HOME\bin\java.exe" -version 2>&1
Write-Host "Java version:" -ForegroundColor Cyan
Write-Host $javaVersion[0] -ForegroundColor White

# Vérifier Maven
$mvnVersion = mvn -version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Maven disponible" -ForegroundColor Green
} else {
    Write-Host "⚠️  Maven non trouvé. Assurez-vous que Maven est dans le PATH" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host "Démarrage des services..." -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Magenta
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
    
    $env:JAVA_HOME = $JavaHome
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; `$env:PATH='$JavaHome\bin;' + `$env:PATH; cd '$fullPath'; Write-Host '🚀 $ServiceName (Port $Port)' -ForegroundColor Green; Write-Host ''; mvn spring-boot:run"
    
    Write-Host "   ⏳ Attente de $DelaySeconds secondes..." -ForegroundColor Yellow
    Start-Sleep -Seconds $DelaySeconds
    Write-Host "   ✅ $ServiceName démarré" -ForegroundColor Green
    Write-Host ""
}

# 1. Eureka Server
Start-Service -ServiceName "Eureka Server" -ServicePath "eureka-server" -Port 8761 -DelaySeconds 15

# 2. Config Server
Start-Service -ServiceName "Config Server" -ServicePath "config-server" -Port 8888 -DelaySeconds 10

# 3. API Gateway
Start-Service -ServiceName "API Gateway" -ServicePath "api-gateway" -Port 8080 -DelaySeconds 10

# 4. Auth Service
Start-Service -ServiceName "Auth Service" -ServicePath "auth-service" -Port 8081 -DelaySeconds 8

# 5. User Service
Start-Service -ServiceName "User Service" -ServicePath "user-service" -Port 8082 -DelaySeconds 8

# 6. Content Service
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





