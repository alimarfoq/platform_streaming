# Installation et Démarrage - Platform Stream

## 📋 Prérequis

- **JDK 17** installé et configuré
- **Maven 3.6+** installé et configuré
- **Node.js 18+** et npm installés
- **PostgreSQL 14+** installé et en cours d'exécution

## 🗄️ Configuration de la Base de Données

1. Connectez-vous à PostgreSQL :
```sql
psql -U postgres
```

2. Exécutez le script SQL :
```sql
\i SETUP_DATABASE.sql
```

Ou créez manuellement les bases de données :
```sql
CREATE DATABASE platform_stream_auth;
CREATE DATABASE platform_stream_user;
CREATE DATABASE platform_stream_content;
```

## 🚀 Démarrage des Services

### Option 1 : Script PowerShell (Recommandé)

```powershell
.\start-all-services.ps1
```

### Option 2 : Démarrage Manuel

Dans des terminaux séparés, démarrez dans l'ordre :

1. **Eureka Server** (Port 8761)
```powershell
cd eureka-server
mvn spring-boot:run
```

2. **Config Server** (Port 8888)
```powershell
cd config-server
mvn spring-boot:run
```

3. **API Gateway** (Port 8080)
```powershell
cd api-gateway
mvn spring-boot:run
```

4. **Auth Service** (Port 8081)
```powershell
cd auth-service
mvn spring-boot:run
```

5. **User Service** (Port 8082)
```powershell
cd user-service
mvn spring-boot:run
```

6. **Content Service** (Port 8083)
```powershell
cd content-service
mvn spring-boot:run
```

## 🎨 Démarrage du Frontend

```bash
cd frontend
npm install
npm run dev
```

Le frontend sera accessible sur http://localhost:3000

## ✅ Vérification

1. **Eureka Dashboard** : http://localhost:8761
   - Vérifiez que tous les services sont enregistrés

2. **API Gateway** : http://localhost:8080
   - Testez les endpoints via le gateway

3. **Frontend** : http://localhost:3000
   - Interface utilisateur React

## 🔧 Configuration PostgreSQL

Par défaut, les services utilisent :
- **Host** : localhost
- **Port** : 5432
- **Username** : postgres
- **Password** : postgres

Modifiez ces valeurs dans les fichiers `application.properties` de chaque service si nécessaire.

## 📊 Ports des Services

| Service | Port |
|---------|------|
| Eureka Server | 8761 |
| Config Server | 8888 |
| API Gateway | 8080 |
| Auth Service | 8081 |
| User Service | 8082 |
| Content Service | 8083 |
| Frontend React | 3000 |

## 🐛 Dépannage

### Erreur de connexion à PostgreSQL
- Vérifiez que PostgreSQL est démarré
- Vérifiez les identifiants dans `application.properties`
- Vérifiez que les bases de données existent

### Port déjà utilisé
```powershell
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Services non enregistrés dans Eureka
- Vérifiez que Eureka Server est démarré en premier
- Attendez 15-20 secondes après le démarrage d'Eureka
- Vérifiez les logs des services





