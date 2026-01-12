# Prochaines Étapes - Platform Stream

## ✅ État Actuel

- ✅ Frontend React démarré sur http://localhost:3000
- ✅ Eureka Server en cours de démarrage (Port 8761)
- ✅ Config Server en cours de démarrage (Port 8888)
- ⚠️ Maven n'est pas dans le PATH système

## 🎯 Option 1 : Démarrer depuis IntelliJ IDEA (RECOMMANDÉ)

### Étapes :

1. **Ouvrir IntelliJ IDEA**

2. **Pour chaque service, ouvrir dans IntelliJ** :
   - File → Open → Sélectionnez le dossier du service
   - Répétez pour chaque service (vous pouvez ouvrir plusieurs fenêtres IntelliJ)

3. **Services à démarrer dans l'ordre** :

   **a) Eureka Server** (déjà démarré via PowerShell)
   - Port : 8761
   - URL : http://localhost:8761
   - Attendre 15-20 secondes après le démarrage

   **b) Config Server** (déjà démarré via PowerShell)
   - Port : 8888
   - Attendre 10 secondes après Eureka

   **c) API Gateway**
   - Dossier : `api-gateway`
   - Port : 8080
   - Clic droit sur `ApiGatewayApplication.java` → Run
   - Attendre 10 secondes

   **d) Auth Service**
   - Dossier : `auth-service`
   - Port : 8081
   - Clic droit sur `AuthServiceApplication.java` → Run

   **e) User Service**
   - Dossier : `user-service`
   - Port : 8082
   - Clic droit sur `UserServiceApplication.java` → Run

   **f) Content Service**
   - Dossier : `content-service`
   - Port : 8083
   - Clic droit sur `ContentServiceApplication.java` → Run

## 🎯 Option 2 : Ajouter Maven au PATH

Si vous préférez utiliser la ligne de commande :

1. **Trouver Maven dans IntelliJ** :
   - File → Settings → Build, Execution, Deployment → Build Tools → Maven
   - Notez le chemin "Maven home directory"

2. **Ajouter au PATH Windows** :
   - Ouvrir "Variables d'environnement"
   - Ajouter le chemin de Maven\bin au PATH
   - Redémarrer PowerShell

3. **Utiliser le script** :
```powershell
cd "C:\Users\HP\Pictures\attijari - Copie\Platform_stream"
.\start-simple.ps1
```

## ✅ Vérification

Une fois tous les services démarrés :

1. **Eureka Dashboard** : http://localhost:8761
   - Vous devriez voir tous les services enregistrés

2. **API Gateway** : http://localhost:8080
   - Testez : http://localhost:8080/api/auth/health

3. **Frontend** : http://localhost:3000
   - Interface React fonctionnelle

## 🗄️ Base de Données PostgreSQL

**IMPORTANT** : Assurez-vous que PostgreSQL est démarré et que les bases de données existent :

```sql
CREATE DATABASE platform_stream_auth;
CREATE DATABASE platform_stream_user;
CREATE DATABASE platform_stream_content;
```

Ou exécutez le script :
```powershell
psql -U postgres -f SETUP_DATABASE.sql
```

## 📋 Résumé des Ports

| Service | Port | URL |
|---------|------|-----|
| Eureka Server | 8761 | http://localhost:8761 |
| Config Server | 8888 | http://localhost:8888 |
| API Gateway | 8080 | http://localhost:8080 |
| Auth Service | 8081 | http://localhost:8081 |
| User Service | 8082 | http://localhost:8082 |
| Content Service | 8083 | http://localhost:8083 |
| Frontend React | 3000 | http://localhost:3000 |

## 🐛 Dépannage

### Services ne démarrent pas
- Vérifiez que Java est configuré : `C:\Users\HP\Downloads\jdk-17.0.12`
- Vérifiez que PostgreSQL est démarré
- Vérifiez les logs dans IntelliJ

### Port déjà utilisé
```powershell
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Services non visibles dans Eureka
- Attendez 30 secondes après le démarrage
- Vérifiez que Eureka Server est démarré en premier
- Vérifiez les logs des services




