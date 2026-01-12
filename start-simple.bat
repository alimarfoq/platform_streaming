@echo off
echo Starting Services...

:: 1. Eureka
start "Eureka Server" cmd /k "cd eureka-server && mvn spring-boot:run"

:: 2. Config
timeout /t 5
start "Config Server" cmd /k "cd config-server && mvn spring-boot:run"

:: 3. Gateway
timeout /t 5
start "API Gateway" cmd /k "cd api-gateway && mvn spring-boot:run"

:: 4. Auth
timeout /t 5
start "Auth Service" cmd /k "cd auth-service && mvn spring-boot:run"

:: 5. User
timeout /t 5
start "User Service" cmd /k "cd user-service && mvn spring-boot:run"

:: 6. Content
timeout /t 5
start "Content Service" cmd /k "cd content-service && mvn spring-boot:run"

echo All services dispatched.
