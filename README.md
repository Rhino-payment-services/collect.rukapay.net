# RukaPay Collect

A mobile-friendly Progressive Web App (PWA) for ground agents to collect subscriber information for RukaPay.

## Features

- **Admin Panel**: Create and manage recruiter accounts
- **Recruiter Interface**: Mobile-optimized form for collecting subscriber data
- **PWA Support**: Installable on mobile devices with RukaPay branding
- **Authentication**: Secure login system with role-based access
- **Responsive Design**: Mobile-first design optimized for phones
- **RukaPay Branding**: Integrated RukaPay logo throughout the interface

## Subscriber Data Collection

The app collects the following information from potential subscribers:
- First Name (required)
- Middle Name (optional)
- Last Name (required)
- Phone Number (required)
- Device Type (Android/iOS)

## User Roles

### Admin
- Create recruiter accounts
- View recruiter statistics
- Manage the system

### Recruiter
- Collect subscriber information
- View their collected subscribers
- Mobile-optimized interface

## Setup Instructions

1. **Install Dependencies**
   ```bash
   yarn install
   ```

2. **Set up Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000
   DATABASE_URL="file:./dev.db"
   ```

3. **Set up Database**
   ```bash
   yarn setup
   ```
   This will:
   - Generate Prisma client
   - Create the database
   - Create an initial admin user

4. **Start Development Server**
   ```bash
   yarn dev
   ```

## Default Admin Credentials

After running the setup script, you can log in with:
- **Email**: admin@rukapay.com
- **Password**: admin123

**Important**: Change the admin password after first login!

## PWA Installation

The app is designed as a Progressive Web App and can be installed on mobile devices:

1. Open the app in a mobile browser
2. Look for the "Add to Home Screen" or "Install App" option
3. Follow the prompts to install

## Database Schema

### Users Table
- `id`: Unique identifier
- `email`: User email (unique)
- `password`: Hashed password
- `role`: ADMIN or RECRUITER
- `name`: User's full name
- `createdAt`: Account creation timestamp

### Subscribers Table
- `id`: Unique identifier
- `firstName`: Subscriber's first name
- `middleName`: Subscriber's middle name (optional)
- `lastName`: Subscriber's last name
- `phoneNumber`: Subscriber's phone number
- `deviceType`: ANDROID or IOS
- `recruiterId`: Foreign key to the recruiter who collected this data
- `createdAt`: Collection timestamp

## API Endpoints

### Authentication
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout

### Admin
- `GET /api/admin/recruiters` - Get all recruiters
- `POST /api/admin/recruiters` - Create new recruiter

### Recruiter
- `GET /api/recruiter/subscribers` - Get recruiter's subscribers
- `POST /api/recruiter/subscribers` - Add new subscriber

## Mobile Optimization

The app is optimized for mobile devices with:
- Touch-friendly interface
- Responsive design
- PWA capabilities
- Offline-ready architecture
- Mobile-first UI components

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based access control
- Input validation
- SQL injection protection via Prisma

## Development

### Database Commands
```bash
yarn db:generate  # Generate Prisma client
yarn db:push      # Push schema to database
yarn db:migrate   # Run database migrations
```

### PWA Icons
```bash
yarn icons        # Generate PWA icons from RukaPay logo
```

### Building for Production
```bash
yarn build
yarn start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary software for RukaPay.