#!/bin/bash

# Script de vérification de l'état du système ecotrack-backend

echo "Vérification de l'état du système ecotrack-backend..."

# Vérifier si les conteneurs Docker sont en cours d'exécution
echo "Vérification des conteneurs Docker..."
if docker ps | grep -q "ecotrack-backend-app"; then
    echo "✅ Conteneur app en cours d'exécution"
else
    echo "❌ Conteneur app arrêté"
fi

if docker ps | grep -q "ecotrack-redis"; then
    echo "✅ Conteneur redis en cours d'exécution"
else
    echo "❌ Conteneur redis arrêté"
fi

# Vérifier si l'API est accessible
echo "Vérification de l'API..."
if curl -s http://localhost:3000/health | grep -q "ok"; then
    echo "✅ API accessible"
else
    echo "❌ API inaccessible"
fi

# Vérifier l'espace disque
echo "Vérification de l'espace disque..."
df -h | grep -E "Filesystem|/$"

# Vérifier l'utilisation de la mémoire
echo "Vérification de l'utilisation de la mémoire..."
free -h

echo "Vérification terminée."