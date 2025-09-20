# RukaPay Collect - SMS Integration Setup

## Overview

The RukaPay Collect application now includes SMS functionality to automatically send app store links to subscribers based on their device type (Android/iOS).

## Features Implemented

✅ **Admin Panel**: Admins can create recruiter accounts
✅ **Recruiter Dashboard**: Recruiters can add subscribers with device type selection
✅ **SMS Integration**: Automatic SMS invitations with app store links
✅ **Device-Specific Links**: 
- Android users get Google Play Store link
- iOS users get Apple App Store link
✅ **Database**: PostgreSQL with proper user roles and relationships

## Setup Instructions

### 1. Environment Configuration

Copy the environment template and configure your variables:

```bash
cp env.template .env
```

Update your `.env` file with:

```bash
# NextAuth Configuration
NEXTAUTH_SECRET=your-secret-key-here-generate-a-random-string
NEXTAUTH_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/rukapay_collect?schema=public

# SMS Configuration (EgoSMS)
EGOSMS_USERNAME=your_egosms_username
EGOSMS_PASSWORD=your_egosms_password
EGOSMS_SENDER_ID=your_sender_id
```

### 2. Database Setup

The database has been configured with PostgreSQL. Run migrations:

```bash
yarn prisma migrate dev
```

### 3. Admin User Setup

An admin user has been seeded with:
- **Email**: admin@rukapay.com
- **Password**: admin123

**⚠️ Important**: Change the password after first login!

### 4. SMS Service Configuration

The SMS service uses EgoSMS API. You need to:

1. Sign up for an EgoSMS account
2. Get your credentials (username, password, sender ID)
3. Add them to your `.env` file

## User Flow

### Admin Flow
1. Login with admin credentials
2. Navigate to Admin Panel
3. Create recruiter accounts
4. Monitor recruiter activity

### Recruiter Flow
1. Login with recruiter credentials (created by admin)
2. Add subscriber information:
   - First Name, Last Name
   - Phone Number
   - Device Type (Android/iOS)
3. System automatically sends SMS with appropriate app store link

## SMS Message Format

When a recruiter adds a subscriber, an SMS is automatically sent:

```
Hello [FirstName]! 🎉 Welcome to RukaPay! 

Download our app to start sending and receiving money instantly:
[App Store Link]

Join thousands of users enjoying secure, fast mobile payments. 

Need help? Contact us at support@rukapay.com
```

### App Store Links
- **Android**: https://play.google.com/store/apps/details?id=com.rukapay.app
- **iOS**: https://apps.apple.com/app/rukapay/id123456789

## API Endpoints

### Admin Endpoints
- `GET /api/admin/recruiters` - List all recruiters
- `POST /api/admin/recruiters` - Create new recruiter

### Recruiter Endpoints
- `GET /api/recruiter/subscribers` - List recruiter's subscribers
- `POST /api/recruiter/subscribers` - Add new subscriber (triggers SMS)

## SMS Service Features

- **Phone Number Validation**: Validates Ugandan phone numbers
- **Phone Number Formatting**: Converts to international format (+256)
- **Error Handling**: SMS failures don't break subscriber creation
- **Logging**: All SMS activities are logged for monitoring

## Development

Start the development server:

```bash
yarn dev
```

The application will be available at `http://localhost:3000`

## Testing

1. **Login as Admin**: Use admin@rukapay.com / admin123
2. **Create Recruiter**: Add a new recruiter account
3. **Login as Recruiter**: Use the recruiter credentials
4. **Add Subscriber**: Test the SMS functionality with a real phone number

## Troubleshooting

### SMS Not Sending
1. Check EgoSMS credentials in `.env`
2. Verify phone number format
3. Check server logs for SMS errors
4. Ensure EgoSMS account has sufficient balance

### Database Issues
1. Ensure PostgreSQL is running
2. Check DATABASE_URL format
3. Run `yarn prisma migrate dev` to apply migrations

### Authentication Issues
1. Verify NEXTAUTH_SECRET is set
2. Check NEXTAUTH_URL matches your environment
3. Ensure admin user exists in database

## Security Notes

- Change default admin password immediately
- Use strong passwords for recruiters
- Keep SMS credentials secure
- Monitor SMS usage and costs

## Future Enhancements

- SMS delivery status tracking
- Bulk SMS campaigns
- SMS templates customization
- Analytics dashboard for SMS performance
- Integration with other SMS providers
