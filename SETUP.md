# Quick Setup Guide

## 1. Install Dependencies
```bash
yarn install
```

## 2. Set up Environment
Copy the environment template and update the values:
```bash
cp env.template .env.local
```

Edit `.env.local` and set:
- `NEXTAUTH_SECRET`: Generate a random string (you can use: `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Set to your domain (use `http://localhost:3000` for development)
- `ADMIN_EMAIL`: Admin user email (default: admin@rukapay.co.ug)
- `ADMIN_PASSWORD`: Secure admin password (⚠️ **Required for security**)
- `ADMIN_NAME`: Admin user display name (default: Admin User)

## 3. Set up Database and Admin User
```bash
yarn setup
```

This creates:
- Database tables
- Initial admin user with credentials from your `.env.local`:
  - **Email**: Value from `ADMIN_EMAIL`
  - **Password**: Value from `ADMIN_PASSWORD`
  - **Name**: Value from `ADMIN_NAME`

⚠️ **Security Note**: Always set a secure `ADMIN_PASSWORD` in your `.env.local` file. The script will warn you if you're using the default password.

## 4. Start Development Server
```bash
yarn dev
```

## 5. Access the App
- Open http://localhost:3000
- Login with admin credentials
- Create recruiter accounts
- Test the mobile interface

## Mobile Testing
- Open the app on your phone's browser
- Look for "Add to Home Screen" option
- Install as PWA for native app experience

## Production Deployment

### Vercel Deployment (Recommended)

1. **Set up Environment Variables in Vercel:**
   - Go to your Vercel project dashboard
   - Navigate to Settings → Environment Variables
   - Add the following variables:
     ```
     DATABASE_URL=your-production-database-url
     NEXTAUTH_SECRET=your-secret-key
     NEXTAUTH_URL=https://your-domain.vercel.app
     ADMIN_EMAIL=admin@rukapay.co.ug
     ADMIN_PASSWORD=your-secure-admin-password
     ADMIN_NAME=Admin User
     ```

2. **Database Setup:**
   - Use a managed PostgreSQL service (Neon, Supabase, Railway, etc.)
   - Run migrations: `yarn db:deploy` (or set up automatic migrations)

3. **Deploy:**
   - Connect your GitHub repository to Vercel
   - Vercel will automatically build and deploy
   - The build process includes `prisma generate` and admin user creation automatically

### Manual Deployment
1. Set up a proper database (PostgreSQL/MySQL)
2. Update `DATABASE_URL` in environment
3. Set `NEXTAUTH_URL` to your production domain
4. Run `yarn build && yarn start`

### Migration Commands
- **Development**: `yarn db:migrate` (creates and applies migrations)
- **Production**: `yarn db:deploy` (applies existing migrations only)
- **Generate Client**: `yarn db:generate` (generates Prisma client)
