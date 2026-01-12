# Platform Stream

Plateforme de streaming avec architecture microservices moderne.

## 🏗️ Architecture

### Microservices Backend

- **Eureka Server** (Port 8761) - Service Discovery
- **Config Server** (Port 8888) - Configuration centralisée
- **API Gateway** (Port 8080) - Gateway avec Load Balancing
- **Auth Service** (Port 8081) - Authentification et autorisation
- **User Service** (Port 8082) - Gestion des utilisateurs
- **Content Service** (Port 8083) - Gestion du contenu vidéo

### Frontend

- **React.js** (Port 3000) - Interface utilisateur moderne

### Base de données

- **PostgreSQL** - Base de données principale pour tous les services

## 🚀 Démarrage rapide

### Prérequis

- JDK 17
- Maven 3.6+
- Node.js 18+
- PostgreSQL 14+

### Installation

1. **Cloner et installer les dépendances** :
```bash
cd Platform_stream
mvn clean install
```

2. **Configurer PostgreSQL** :
```sql
CREATE DATABASE platform_stream_auth;
CREATE DATABASE platform_stream_user;
CREATE DATABASE platform_stream_content;
```

3. **Démarrer les services** :
```powershell
.\start-all-services.ps1
```

4. **Démarrer le frontend** :
```bash
cd frontend
npm install
npm run dev
```

## 📋 Ports

| Service | Port |
|---------|------|
| Eureka Server | 8761 |
| Config Server | 8888 |
| API Gateway | 8080 |
| Auth Service | 8081 |
| User Service | 8082 |
| Content Service | 8083 |
| Frontend React | 3000 |

## 🔧 Configuration

Tous les fichiers de configuration sont dans `config-server/src/main/resources/config/`





