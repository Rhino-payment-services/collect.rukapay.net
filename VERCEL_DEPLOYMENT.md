# Vercel Deployment Guide

This guide will help you deploy the collect.rukapay.net application to Vercel with proper database setup and migrations.

## Prerequisites

- GitHub repository with your code
- Vercel account
- PostgreSQL database (Neon, Supabase, Railway, etc.)

## Step 1: Database Setup

### Option A: Neon (Recommended)
1. Go to [Neon Console](https://console.neon.tech/)
2. Create a new project
3. Copy the connection string (it will look like: `postgresql://username:password@host/database?sslmode=require`)

### Option B: Supabase
1. Go to [Supabase](https://supabase.com/)
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string

### Option C: Railway
1. Go to [Railway](https://railway.app/)
2. Create a new PostgreSQL service
3. Copy the connection string from the Variables tab

## Step 2: Vercel Project Setup

1. **Import Project:**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Build Settings:**
   - Framework Preset: Next.js
   - Build Command: `yarn build` (should be automatic)
   - Install Command: `yarn install` (should be automatic)
   - Output Directory: `.next` (should be automatic)

## Step 3: Environment Variables

In your Vercel project dashboard, go to **Settings → Environment Variables** and add:

### Required Variables
```
DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require
NEXTAUTH_SECRET=your-super-secret-key-here-generate-a-random-string
NEXTAUTH_URL=https://your-project-name.vercel.app
```

### Admin Configuration
```
ADMIN_EMAIL=admin@rukapay.co.ug
ADMIN_PASSWORD=your-secure-admin-password-here
ADMIN_NAME=Admin User
```

### Optional Variables
```
EGOSMS_USERNAME=your_egosms_username
EGOSMS_PASSWORD=your_egosms_password
EGOSMS_SENDER_ID=your_sender_id
```

**Important Notes:**
- Set these as **Environment Variables** (not Secrets) in Vercel
- Make sure to set them for **Production**, **Preview**, and **Development** environments
- The `DATABASE_URL` should be your actual database connection string

## Step 4: Database Migrations

### Automatic Migration (Recommended)
The application will automatically run migrations when it starts up. However, for the initial setup:

1. **Using Vercel CLI:**
   ```bash
   npx vercel env pull .env.local
   yarn db:deploy
   ```

2. **Using Database Console:**
   - Go to your database provider's console
   - Run the SQL from `prisma/migrations/*/migration.sql`

### Manual Migration Setup
If you want to set up automatic migrations, you can add a build hook:

1. In Vercel, go to **Settings → Git**
2. Add a build hook that runs: `yarn db:deploy`

## Step 5: Deploy

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Deploy to Vercel"
   git push origin main
   ```

2. **Vercel Auto-Deploy:**
   - Vercel will automatically detect the push
   - It will run the build process with `prisma generate`
   - The app will be deployed to your Vercel URL

## Step 6: Post-Deployment Setup

1. **Access Your App:**
   - Go to your Vercel URL: `https://your-project-name.vercel.app`
   - The admin user is automatically created during deployment

2. **Verify Admin Access:**
   - Go to `/admin`
   - Login with your admin credentials (from environment variables)
   - Create recruiter accounts

3. **Admin User Creation:**
   - The admin user is created automatically during the build process
   - Uses credentials from your environment variables:
     - `ADMIN_EMAIL`: Admin email address
     - `ADMIN_PASSWORD`: Admin password
     - `ADMIN_NAME`: Admin display name
   - If admin already exists, the script will skip creation

## Troubleshooting

### Build Errors

**Prisma Client Error:**
- Ensure `prisma generate` is in your build script
- Check that `DATABASE_URL` is set correctly
- Verify Prisma schema is valid

**Environment Variables:**
- Double-check all required variables are set
- Ensure `NEXTAUTH_URL` matches your Vercel domain
- Verify `DATABASE_URL` is accessible from Vercel

**Database Connection:**
- Test your database connection string
- Ensure your database allows connections from Vercel IPs
- Check if SSL is required (`sslmode=require`)

### Common Issues

1. **"Prisma Client not generated":**
   - The build script now includes `prisma generate`
   - Check Vercel build logs for Prisma errors

2. **"Database connection failed":**
   - Verify `DATABASE_URL` format
   - Check database provider's connection limits
   - Ensure SSL is properly configured

3. **"Admin user not created":**
   - Check that `ADMIN_PASSWORD` is set
   - Verify database migrations ran successfully
   - Check application logs in Vercel

## Environment-Specific Configuration

### Development
```bash
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/rukapay_collect
```

### Staging
```bash
NEXTAUTH_URL=https://staging-your-project.vercel.app
DATABASE_URL=postgresql://staging-user:password@staging-host:5432/staging_db
```

### Production
```bash
NEXTAUTH_URL=https://your-project.vercel.app
DATABASE_URL=postgresql://prod-user:password@prod-host:5432/prod_db
```

## Monitoring

1. **Vercel Analytics:**
   - Enable Vercel Analytics in your project
   - Monitor performance and errors

2. **Database Monitoring:**
   - Use your database provider's monitoring tools
   - Set up alerts for connection issues

3. **Application Logs:**
   - Check Vercel Function logs
   - Monitor API endpoint performance

## Security Considerations

1. **Environment Variables:**
   - Never commit `.env` files to Git
   - Use Vercel's environment variable system
   - Rotate secrets regularly

2. **Database Security:**
   - Use strong passwords
   - Enable SSL connections
   - Restrict database access to Vercel IPs

3. **Admin Access:**
   - Use strong admin passwords
   - Consider implementing 2FA
   - Monitor admin activity

## Support

If you encounter issues:

1. Check Vercel build logs
2. Verify environment variables
3. Test database connectivity
4. Review Prisma documentation
5. Check Next.js deployment guide

For additional help, refer to:
- [Vercel Documentation](https://vercel.com/docs)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
