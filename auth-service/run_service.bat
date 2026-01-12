@echo off
title Auth Service (Port 8081)
set "JAVA_HOME=C:\Users\HP\Downloads\jdk-17.0.12"
set "PATH=%JAVA_HOME%\bin;%PATH%"
echo ----------------------------------------
echo  Lancement de Auth Service
echo ----------------------------------------
"C:\Users\HP\Pictures\attijari - Copie\Platform_stream\tools\apache-maven-3.9.6\bin\mvn.cmd" spring-boot:run
pause
