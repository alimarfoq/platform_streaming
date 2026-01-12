@echo off
title API Gateway (Port 8080)
set "JAVA_HOME=C:\Users\HP\Downloads\jdk-17.0.12"
set "PATH=%JAVA_HOME%\bin;%PATH%"
echo ----------------------------------------
echo  Lancement de API Gateway
echo ----------------------------------------
"C:\Users\HP\Pictures\attijari - Copie\Platform_stream\tools\apache-maven-3.9.6\bin\mvn.cmd" spring-boot:run
pause
