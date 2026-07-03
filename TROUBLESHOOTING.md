# Better Auth Troubleshooting Guide

## Important: Better Auth is Self-Hosted

**You DO NOT need to create a project on Better Auth's website!**

Better Auth is a self-hosted authentication library that runs entirely on your own server. Unlike services like Auth0 or Supabase Auth, there's no external service to configure.

## Current Setup

Your Better Auth is configured and running at:
- Base URL: `http://localhost:3000`
- Auth endpoints: `/api/auth/*`

## Testing the Endpoints

### 1. Test if Server is Running

```bash
curl http://localhost:3000/
```

Expected: `"Hello World!"`

### 2. Test Sign-Up

**Using curl (PowerShell):**
```powershell
$body = @{
    email = "test@example.com"
    password = "SecurePass123!"
    name = "Test User"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/auth/sign-up" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

**Using Postman/Insomnia:**
1. Method: **POST** (not GET!)
2. URL: `http://localhost:3000/api/auth/sign-up`
3. Headers:
   ```
   Content-Type: application/json
   ```
4. Body (raw JSON):
   ```json
   {
     "email": "test@example.com",
     "password": "SecurePass123!",
     "name": "Test User"
   }
   ```

### 3. Common Errors and Solutions

#### Error: 404 Not Found

**Possible Causes:**
1. Using GET instead of POST
2. Wrong URL (missing `/api/auth` prefix)
3. Server not running

**Solution:**
- Verify server is running: `npm start`
- Check console shows: "AuthModule initialized BetterAuth on '/api/auth'"
- Use correct URL: `http://localhost:3000/api/auth/sign-up`
- Use POST method

#### Error: 400 Bad Request

**Possible Causes:**
1. Missing required fields
2. Invalid JSON format
3. Password too weak

**Solution:**
- Ensure all fields are present: email, password, name
- Use valid JSON format
- Password should be at least 8 characters

#### Error: Empty Response or Hangs

**Possible Causes:**
1. Body parser disabled
2. Content-Type header missing

**Solution:**
- Ensure `bodyParser: false` is NOT in `main.ts`
- Add `Content-Type: application/json` header

## Verify Database Tables

Check if tables exist:

```bash
npx prisma studio
```

You should see:
- `user` table
- `session` table
- `account` table
- `verification` table

## Check Environment Variables

Ensure these are set in `.env`:

```env
DATABASE_URL="postgres://..."
BETTER_AUTH_SECRET="your-secret-key"
BETTER_AUTH_URL="http://localhost:3000"
```

## Enable Debug Mode

To see what's happening, check server logs after making a request.

The server should log any errors to the console where `npm start` is running.

## Manual Testing Flow

1. **Start Server:**
   ```bash
   npm start
   ```

2. **Wait for:** `Nest application successfully started`

3. **Test Root:**
   ```bash
   curl http://localhost:3000/
   ```

4. **Test Sign-Up:**
   ```powershell
   # PowerShell
   $body = @{email="test@example.com";password="Test123!";name="Test"} | ConvertTo-Json
   Invoke-WebRequest -Uri "http://localhost:3000/api/auth/sign-up" -Method POST -ContentType "application/json" -Body $body
   ```

5. **Check Database:**
   ```bash
   npx prisma studio
   ```
   Look in the `user` table for the new user.

## Still Not Working?

If sign-up still fails:

1. **Check server logs** for errors
2. **Verify database connection** is working
3. **Check Prisma Client** is generated: `npx prisma generate`
4. **Try restarting** the server
5. **Check port 3000** isn't blocked by firewall

## Contact Points

- Better Auth Docs: https://better-auth.com/docs
- NestJS Better Auth: https://github.com/ThallesP/nestjs-better-auth
- Project Issues: Check server console logs
