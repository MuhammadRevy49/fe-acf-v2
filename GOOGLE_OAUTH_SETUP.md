# Google OAuth Setup for Indonesia Juara Admission

## Overview
This application now includes Google OAuth authentication using NextAuth.js. Users can sign in with their Google accounts and will be redirected to the home page upon successful authentication.

## Environment Variables
Make sure your `.env.local` file contains the following variables:

```env
GOOGLE_CLIENT_ID=965712926523-kfe6c9mgar85javfdi3gdcirb036998m.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=****Bnvz
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production
```

## Features Implemented

### 1. Google OAuth Authentication
- Users can sign in using their Google accounts
- Automatic redirect to home page after successful login
- Session management with NextAuth.js

### 2. Protected Routes
- All application pages (except login) are protected
- Unauthenticated users are redirected to login page
- Middleware ensures route protection

### 3. User Experience
- Loading states during authentication
- Welcome message with user's name from Google
- Proper logout functionality
- Responsive design maintained

## How It Works

1. **Login Flow**: User clicks "Login with Google" button
2. **OAuth Process**: Redirects to Google for authentication
3. **Callback**: Google redirects back with authorization code
4. **Session Creation**: NextAuth creates a session and redirects to `/home`
5. **Protected Access**: User can now access all protected routes

## File Structure

```
src/
├── app/
│   ├── api/
│   │   └── auth/
│   │       ├── [...nextauth]/route.ts    # NextAuth configuration
│   │       └── me/route.ts               # User session API
│   ├── login/page.tsx                    # Login page with Google OAuth
│   ├── home/page.tsx                     # Protected home page
│   ├── layout.tsx                        # Root layout with SessionProvider
│   └── providers.tsx                     # NextAuth SessionProvider
├── middleware.ts                          # Route protection middleware
└── .env.local                            # Environment variables
```

## Running the Application

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Security Notes

- The `NEXTAUTH_SECRET` should be changed to a strong, random string in production
- Google OAuth credentials should be kept secure and not committed to version control
- All sensitive routes are protected by authentication middleware

## Troubleshooting

- If you get authentication errors, check that your Google OAuth credentials are correct
- Ensure the redirect URI in Google Console matches your application URL
- Check that all environment variables are properly set
- Verify that the Google OAuth API is enabled in your Google Cloud Console


