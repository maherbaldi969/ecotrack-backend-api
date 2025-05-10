# Guide de déploiement

## Déploiement avec Docker

1. Assurez-vous que Docker et Docker Compose sont installés sur le serveur
2. Clonez le dépôt Git
3. Créez un fichier `.env` avec les variables d'environnement appropriées
4. Exécutez `docker-compose up -d`

## Déploiement manuel

1. Installez Node.js 18+
2. Clonez le dépôt Git
3. Exécutez `npm install --production`
4. Configurez les variables d'environnement
5. Exécutez `npm start`

## Configuration Nginx (recommandé)

```nginx
server {
    listen 80;
    server_name api.votredomaine.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Mise à jour de l'application

1. Arrêtez les conteneurs : `docker-compose down`
2. Tirez les dernières modifications : `git pull`
3. Reconstruisez les images : `docker-compose build`
4. Redémarrez les conteneurs : `docker-compose up -d`