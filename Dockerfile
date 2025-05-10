# Utiliser Node.js 18 comme image de base
FROM node:18-alpine

# Créer un utilisateur non-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm ci --only=production

# Copier le reste des fichiers du projet
COPY . .

# Créer les répertoires nécessaires pour les uploads
RUN mkdir -p uploads/icons uploads/profiles && \
    chown -R appuser:appgroup /app

# Exposer le port
EXPOSE 3000

# Utiliser l'utilisateur non-root
USER appuser

# Commande pour démarrer l'application
CMD ["npm", "start"]





