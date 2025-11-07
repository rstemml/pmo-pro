# Azure AD OAuth Setup Guide

This guide walks you through setting up Azure Active Directory authentication for PMO Pro.

## Prerequisites

- Azure subscription with admin access
- Azure AD tenant

## Steps

### 1. Register Application in Azure AD

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Click **New registration**

   - **Name**: PMO Pro
   - **Supported account types**: Accounts in this organizational directory only
   - **Redirect URI**:
     - Type: Web
     - URI: `https://your-app-name.azurewebsites.net/api/auth/callback/azure-ad`
     - For local dev: `http://localhost:3000/api/auth/callback/azure-ad`

4. Click **Register**

### 2. Configure Authentication

1. In the app registration, go to **Authentication**
2. Under **Implicit grant and hybrid flows**, enable:
   - ✅ ID tokens
3. Click **Save**

### 3. Create Client Secret

1. Go to **Certificates & secrets**
2. Click **New client secret**
   - **Description**: PMO Pro Production
   - **Expires**: 24 months (recommended)
3. Click **Add**
4. **IMPORTANT**: Copy the secret value immediately (you won't be able to see it again)

### 4. Configure API Permissions

1. Go to **API permissions**
2. The following permissions should be added:
   - Microsoft Graph
     - User.Read (Delegated)
     - openid (Delegated)
     - profile (Delegated)
     - email (Delegated)
3. Click **Grant admin consent** for your organization

### 5. Get Configuration Values

From the **Overview** page, copy the following values:

- **Application (client) ID**: This is your `AZURE_AD_CLIENT_ID`
- **Directory (tenant) ID**: This is your `AZURE_AD_TENANT_ID`
- **Client secret**: The value you copied in step 3 (This is your `AZURE_AD_CLIENT_SECRET`)

### 6. Configure App Service

Set the following environment variables in your Azure App Service:

```bash
az webapp config appsettings set \
  --resource-group pmo-pro-rg \
  --name pmo-pro-webapp \
  --settings \
  AZURE_AD_CLIENT_ID="your-client-id" \
  AZURE_AD_CLIENT_SECRET="your-client-secret" \
  AZURE_AD_TENANT_ID="your-tenant-id" \
  NEXTAUTH_URL="https://pmo-pro-webapp.azurewebsites.net" \
  NEXTAUTH_SECRET="$(openssl rand -base64 32)"
```

### 7. Restrict Access (Optional)

To restrict access to specific users or groups:

1. Go to **Enterprise applications**
2. Find your app (PMO Pro)
3. Go to **Properties**
4. Set **Assignment required?** to **Yes**
5. Go to **Users and groups**
6. Add authorized users/groups

## Local Development

For local development, update your `.env` file:

```env
AZURE_AD_CLIENT_ID="your-client-id"
AZURE_AD_CLIENT_SECRET="your-client-secret"
AZURE_AD_TENANT_ID="your-tenant-id"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-generated-secret"
```

Generate a secret:
```bash
openssl rand -base64 32
```

## Testing

1. Navigate to your application URL
2. Click **Sign in with Microsoft**
3. Authenticate with your organizational account
4. Verify successful login and redirection to dashboard

## Troubleshooting

### Common Issues

**"AADSTS50011: The redirect URI specified in the request does not match"**
- Verify redirect URI is correctly configured in Azure AD
- Check that NEXTAUTH_URL matches your deployment URL

**"AADSTS700016: Application not found in the directory"**
- Verify AZURE_AD_CLIENT_ID and AZURE_AD_TENANT_ID are correct

**Session expires too quickly**
- Check session configuration in `src/lib/auth.ts`
- Default is 30 minutes (per SRS requirements)

## Security Best Practices

1. ✅ Use separate app registrations for dev/staging/prod
2. ✅ Rotate client secrets regularly (every 6-12 months)
3. ✅ Enable MFA for all users
4. ✅ Review sign-in logs regularly
5. ✅ Use Conditional Access policies
6. ✅ Keep NEXTAUTH_SECRET secure and never commit to git

## References

- [Azure AD App Registration](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)
- [NextAuth.js Azure AD Provider](https://next-auth.js.org/providers/azure-ad)
