# Arrêter les conteneurs existants
docker-compose down

# Reconstruire avec la nouvelle configuration
docker-compose build

# Démarrer les conteneurs
docker-compose up -d

# Vérifier que les conteneurs sont en cours d'exécution
docker-compose ps