# Google OAuth Setup Instructions

## ✅ Current Status
- Authentication system is working without errors
- Google OAuth is **disabled** by default (placeholder credentials)
- Users will see "Sign in (Not configured)" button

## 🔧 To Enable Google Sign-In

### Step 1: Create Google OAuth Credentials

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Create or Select Project**: 
   - Click the project dropdown at the top
   - Create a new project or select existing one
3. **Enable Google+ API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it
4. **Create OAuth Credentials**:
   - Go to "APIs & Services" > "Credentials"
   - Click "+ CREATE CREDENTIALS" > "OAuth 2.0 Client IDs"
   - If prompted, configure the OAuth consent screen first
5. **Configure OAuth Client**:
   - Application type: **Web application**
   - Name: Give Back Hub (or your preferred name)
   - **Authorized redirect URIs** (CRITICAL):
     - `http://localhost:3000/api/auth/callback/google`
     - `http://127.0.0.1:3000/api/auth/callback/google` (optional backup)

### Step 2: Update Environment Variables

1. **Copy your credentials** from the Google Cloud Console
2. **Open `.env.local`** in your project root
3. **Replace the placeholder values**:
   ```env
   GOOGLE_CLIENT_ID=your-actual-client-id-from-google-console
   GOOGLE_CLIENT_SECRET=your-actual-client-secret-from-google-console
   ```

### Step 3: Restart Development Server

1. **Stop the server** (Ctrl+C)
2. **Restart**: `npm run dev`
3. **Test**: Navigate to http://localhost:3000 and try signing in

## 🚨 Common Issues & Solutions

### "400: The server cannot process the request because it is malformed"

This usually means:
- **Incorrect redirect URI**: Make sure you added exactly `http://localhost:3000/api/auth/callback/google` to your Google OAuth configuration
- **Wrong client ID/secret**: Double-check you copied the correct values
- **OAuth consent screen not configured**: Set up the consent screen in Google Cloud Console

### "Invalid client_id"

- Verify you're using the **Client ID** (not the Client Secret)
- Make sure there are no extra spaces or characters

### "Redirect URI mismatch"

- The redirect URI in Google Cloud Console must **exactly** match: `http://localhost:3000/api/auth/callback/google`
- No trailing slashes or different ports

## 🔄 To Disable Google OAuth

Simply change the values back to placeholders in `.env.local`:
```env
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
```

The system will automatically detect these are placeholders and disable Google authentication.

## 📝 Production Deployment

When deploying to production:
1. Update `NEXTAUTH_URL` in your production environment
2. Add your production domain to Google OAuth redirect URIs
3. Use environment variables in your hosting platform (Vercel, Netlify, etc.)

Example production redirect URI:
- `https://yourdomain.com/api/auth/callback/google`