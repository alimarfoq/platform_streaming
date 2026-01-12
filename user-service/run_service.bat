@echo off
title User Service (Port 8082)
set "JAVA_HOME=C:\Users\HP\Downloads\jdk-17.0.12"
set "PATH=%JAVA_HOME%\bin;%PATH%"
echo ----------------------------------------
echo  Lancement de User Service
echo ----------------------------------------
"C:\Users\HP\Pictures\attijari - Copie\Platform_stream\tools\apache-maven-3.9.6\bin\mvn.cmd" spring-boot:run
pause
