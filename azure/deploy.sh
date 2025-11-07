#!/bin/bash

# PMO Pro - Azure Deployment Script
# This script deploys the PMO Pro application to Azure

set -e

# Configuration
RESOURCE_GROUP="pmo-pro-rg"
LOCATION="westeurope"
APP_NAME="pmo-pro"

echo "🚀 Starting PMO Pro deployment to Azure..."

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    echo "❌ Azure CLI is not installed. Please install it first."
    exit 1
fi

# Login check
echo "Checking Azure login status..."
az account show &> /dev/null || {
    echo "Please login to Azure:"
    az login
}

# Create resource group if it doesn't exist
echo "Creating resource group..."
az group create \
    --name $RESOURCE_GROUP \
    --location $LOCATION

# Prompt for PostgreSQL password
read -sp "Enter PostgreSQL admin password: " POSTGRES_PASSWORD
echo

# Deploy ARM template
echo "Deploying Azure resources..."
az deployment group create \
    --resource-group $RESOURCE_GROUP \
    --template-file ../azure-deploy.json \
    --parameters appName=$APP_NAME \
    --parameters postgresAdminPassword=$POSTGRES_PASSWORD

# Get output values
echo "Retrieving deployment outputs..."
WEB_APP_NAME="${APP_NAME}-webapp"
POSTGRES_SERVER="${APP_NAME}-pgserver"

# Configure web app settings
echo "Configuring web app settings..."
az webapp config appsettings set \
    --resource-group $RESOURCE_GROUP \
    --name $WEB_APP_NAME \
    --settings \
    DATABASE_URL="postgresql://pmoadmin:${POSTGRES_PASSWORD}@${POSTGRES_SERVER}.postgres.database.azure.com:5432/pmo_pro?sslmode=require" \
    NODE_ENV="production"

# Enable container logging
echo "Enabling container logging..."
az webapp log config \
    --resource-group $RESOURCE_GROUP \
    --name $WEB_APP_NAME \
    --docker-container-logging filesystem

echo "✅ Deployment completed successfully!"
echo "🌐 Web App URL: https://${WEB_APP_NAME}.azurewebsites.net"
echo ""
echo "Next steps:"
echo "1. Configure Azure AD OAuth application"
echo "2. Set NEXTAUTH_SECRET, AZURE_AD_CLIENT_ID, AZURE_AD_CLIENT_SECRET in App Settings"
echo "3. Run database migrations: npx prisma migrate deploy"
echo "4. Deploy your container image"
