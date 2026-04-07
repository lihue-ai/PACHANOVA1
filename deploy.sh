#!/bin/bash

# PachaNova Deployment Script for Google Cloud Run
# -----------------------------------------------

# Project Configuration
PROJECT_ID="pachanova-prod"
REGION="us-east1"
SERVICE_NAME="pachanova-app"

echo "🚀 Iniciando despliegue de PachaNova en Google Cloud Run..."

# 1. Build the image
echo "📦 Construyendo imagen Docker..."
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

# 2. Deploy to Cloud Run
echo "🌍 Desplegando en Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets \
    STRIPE_SECRET_KEY=STRIPE_SECRET_KEY:latest,\
    STRIPE_WEBHOOK_SECRET=STRIPE_WEBHOOK_SECRET:latest,\
    FIREBASE_SERVICE_ACCOUNT_JSON=FIREBASE_SERVICE_ACCOUNT_JSON:latest,\
    POLYGON_RPC_URL=POLYGON_RPC_URL:latest,\
    ADMIN_PRIVATE_KEY=ADMIN_PRIVATE_KEY:latest,\
    IDENTITY_REGISTRY_ADDRESS=IDENTITY_REGISTRY_ADDRESS:latest,\
    PACHA_TOKEN_ADDRESS=PACHA_TOKEN_ADDRESS:latest,\
    MERCURY_API_TOKEN=MERCURY_API_TOKEN:latest,\
    BREX_API_TOKEN=BREX_API_TOKEN:latest,\
    APP_URL=APP_URL:latest

echo "✅ Despliegue completado con éxito."
echo "------------------------------------------------"
echo "Variables de Entorno Requeridas (Secrets):"
echo "- STRIPE_SECRET_KEY: Clave privada de Stripe"
echo "- STRIPE_WEBHOOK_SECRET: Secreto para validar webhooks"
echo "- FIREBASE_SERVICE_ACCOUNT_JSON: Credenciales de Firebase Admin"
echo "- POLYGON_RPC_URL: Nodo RPC de Polygon (ej. Alchemy/Infura)"
echo "- ADMIN_PRIVATE_KEY: Llave privada de la wallet emisora"
echo "- IDENTITY_REGISTRY_ADDRESS: Dirección del contrato ONCHAINID"
echo "- PACHA_TOKEN_ADDRESS: Dirección del contrato ERC-3643"
echo "- MERCURY_API_TOKEN: Token de acceso a la API de Mercury Bank"
echo "- BREX_API_TOKEN: Token de acceso a la API de Brex"
echo "- APP_URL: URL oficial de la aplicación (ej. https://pachanova.store)"
