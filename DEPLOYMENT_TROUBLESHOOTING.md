# Deployment Troubleshooting Guide

## Internal Server Error on Deployment

If you're getting an internal server error (500) on deployment but it works locally, follow these steps:

### 1. Check Environment Variables

**Required Environment Variables:**
```
DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require
NEXTAUTH_SECRET=your-super-secret-key-here-generate-a-random-string
NEXTAUTH_URL=https://your-project-name.vercel.app
ADMIN_EMAIL=admin@rukapay.co.ug
ADMIN_PASSWORD=your-secure-admin-password-here
ADMIN_NAME=Admin User
```

**Verify in Vercel Dashboard:**
1. Go to your project → Settings → Environment Variables
2. Ensure all variables are set for Production, Preview, and Development
3. Check that `NEXTAUTH_URL` matches your actual Vercel domain

### 2. Test Database Connection

**Health Check Endpoint:**
Visit: `https://your-project.vercel.app/api/health`

This will show:
- Database connection status
- Environment variables status
- Overall health status

### 3. Check Database Configuration

**Common Database Issues:**
- **SSL Required**: Add `?sslmode=require` to your DATABASE_URL
- **Connection Limits**: Check your database provider's connection limits
- **IP Restrictions**: Ensure Vercel IPs are allowed
- **Database Exists**: Verify the database exists and is accessible

**Test Connection:**
```bash
# Test your DATABASE_URL locally
psql "your-database-url-here"
```

### 4. Check Vercel Build Logs

1. Go to Vercel Dashboard → Your Project → Deployments
2. Click on the failed deployment
3. Check the "Build Logs" and "Function Logs" tabs
4. Look for specific error messages

### 5. Common Error Patterns

**"Prisma Client not generated":**
- Ensure `prisma generate` runs during build
- Check that `@prisma/client` is in dependencies

**"Database connection failed":**
- Verify DATABASE_URL format
- Check database provider status
- Ensure SSL is properly configured

**"Environment variable not found":**
- Double-check all required variables are set
- Ensure variables are set for the correct environment

**"Module not found":**
- Check that all dependencies are in package.json
- Ensure imports are correct

### 6. Debugging Steps

**Step 1: Check Health Endpoint**
```bash
curl https://your-project.vercel.app/api/health
```

**Step 2: Test Database Connection**
```bash
# Using your DATABASE_URL
psql "postgresql://username:password@host:port/database?sslmode=require"
```

**Step 3: Check Build Logs**
- Look for Prisma generation errors
- Check for missing dependencies
- Verify environment variable loading

**Step 4: Test API Endpoints**
```bash
# Test recruiter endpoint (will show auth error, but not 500)
curl https://your-project.vercel.app/api/recruiter/subscribers
```

### 7. Quick Fixes

**If Database Connection Fails:**
1. Verify DATABASE_URL format
2. Check database provider status
3. Ensure SSL is enabled
4. Test connection from another tool

**If Environment Variables Missing:**
1. Check Vercel environment variable settings
2. Ensure variables are set for all environments
3. Verify variable names match exactly

**If Prisma Issues:**
1. Ensure `prisma generate` runs during build
2. Check Prisma schema is valid
3. Verify migrations are applied

### 8. Emergency Rollback

If deployment fails:
1. Go to Vercel Dashboard → Deployments
2. Find the last working deployment
3. Click "Promote to Production"

### 9. Contact Information

If issues persist:
1. Check Vercel Status Page
2. Review database provider status
3. Check Next.js deployment documentation
4. Review Prisma deployment guide

### 10. Prevention

**Before Deployment:**
1. Test locally with production environment variables
2. Run `yarn build` locally to catch build errors
3. Verify all environment variables are set
4. Test database connection with production URL
