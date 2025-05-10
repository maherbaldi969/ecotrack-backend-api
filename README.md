# Ecotrack Backend
Backend pour l'application Ecotrack, développé avec Node.js, Express et MySQL.
## Prérequis
- Docker et Docker Compose- Node.js 18+ (pour le développement local)
- Git
## Installation
1. Cloner le dépôt :   ```
   git clone https://github.com/maherbaldi969/admin_backmaher.git   cd admin_backmaher
   ```
2. Créer un fichier `.env` à partir du modèle :   ```
   cp .env.example .env   ```
3. Modifier les variables d'environnement dans le fichier `.env`
4. Démarrer l'application avec Docker :
   ```   docker-compose up -d
   ```
5. L'API sera disponible à l'adresse : http://localhost:3000
## Structure du projet
- `config/` : Configuration de la base de données et autres services- `routes/` : Définition des routes de l'API
- `controllers/` : Logique métier- `models/` : Modèles de données
- `middleware/` : Middleware Express- `utils/` : Fonctions utilitaires
- `uploads/` : Fichiers téléchargés
## Déploiement
Voir le fichier `docs/deployment.md` pour les instructions de déploiement.
## Contribution
1. Créer une branche pour votre fonctionnalité2. Développer et tester votre code
3. Soumettre une pull request
## Licence



























# ecotrack-back-end
