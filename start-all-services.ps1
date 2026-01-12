
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Project Path: $ScriptPath"

function Launch-Service ($Name, $Path, $Port) {
    Write-Host "Launching $Name on port $Port..."
    # Use simple CD with quotes to handle spaces
    $args = "-NoExit", "-Command", "cd '$Path'; echo 'Starting $Name...'; mvn spring-boot:run"
    Start-Process powershell -ArgumentList $args
    Start-Sleep -Seconds 5
}

# 1. Eureka
Launch-Service "Eureka Server" (Join-Path $ScriptPath "eureka-server") 8761

# 2. Config
Launch-Service "Config Server" (Join-Path $ScriptPath "config-server") 8888

# 3. Gateway
Launch-Service "API Gateway" (Join-Path $ScriptPath "api-gateway") 8080

# 4. Auth
Launch-Service "Auth Service" (Join-Path $ScriptPath "auth-service") 8081

# 5. User
Launch-Service "User Service" (Join-Path $ScriptPath "user-service") 8082

# 6. Content
Launch-Service "Content Service" (Join-Path $ScriptPath "content-service") 8083

Write-Host "All services command issued."

