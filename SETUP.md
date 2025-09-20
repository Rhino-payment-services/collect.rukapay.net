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

## 3. Set up Database and Admin User
```bash
yarn setup
```

This creates:
- Database tables
- Initial admin user with credentials:
  - **Email**: admin@rukapay.com
  - **Password**: admin123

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
1. Set up a proper database (PostgreSQL/MySQL)
2. Update `DATABASE_URL` in environment
3. Set `NEXTAUTH_URL` to your production domain
4. Run `yarn build && yarn start`
