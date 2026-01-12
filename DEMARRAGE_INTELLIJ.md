# Comment démarrer les services depuis IntelliJ IDEA

## Option 1 : Démarrer chaque service individuellement

1. **Ouvrir chaque service dans IntelliJ** :
   - File → Open → Sélectionnez le dossier du service (ex: `eureka-server`)
   - Répétez pour chaque service dans des fenêtres IntelliJ séparées

2. **Configurer le SDK** :
   - File → Project Structure → Project → SDK → Sélectionnez JDK-17

3. **Démarrer dans l'ordre** :
   - **Eureka Server** (Port 8761) - Démarrer en premier
   - **Config Server** (Port 8888) - Attendre 15 secondes après Eureka
   - **API Gateway** (Port 8080) - Attendre 10 secondes après Config Server
   - **Auth Service** (Port 8081)
   - **User Service** (Port 8082)
   - **Content Service** (Port 8083)

## Option 2 : Utiliser le script PowerShell

1. **Trouver le chemin de Java** :
   - Dans IntelliJ : File → Project Structure → SDKs
   - Copiez le chemin du JDK-17 (ex: `C:\Users\HP\.jdks\jdk-17.0.10`)

2. **Exécuter le script** :
```powershell
cd "C:\Users\HP\Pictures\attijari - Copie\Platform_stream"
.\start-simple.ps1
```

3. **Entrer le chemin de Java** quand demandé

## Option 3 : Configuration Maven dans IntelliJ

1. **Ouvrir le projet parent** :
   - File → Open → Sélectionnez le dossier `Platform_stream`

2. **Maven** :
   - IntelliJ devrait détecter automatiquement les modules Maven
   - View → Tool Windows → Maven

3. **Démarrer les services** :
   - Dans le panneau Maven, développez chaque module
   - Exécutez `spring-boot:run` pour chaque service dans l'ordre

## Vérification

- **Eureka Dashboard** : http://localhost:8761
- **API Gateway** : http://localhost:8080
- **Frontend** : http://localhost:3000 (déjà démarré)

## Note importante

Assurez-vous que PostgreSQL est démarré et que les bases de données sont créées :
- `platform_stream_auth`
- `platform_stream_user`
- `platform_stream_content`





