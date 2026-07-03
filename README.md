# Hackathon Backend

NestJS 11 project with Prisma ORM 7, Prisma Postgres, and Better Auth authentication.

## Stack

- **NestJS 11** - Progressive Node.js framework with Express adapter
- **Prisma ORM 7** - Next-generation ORM with full TypeScript support
- **Prisma Postgres** - Managed PostgreSQL database
- **Better Auth** - Modern authentication solution with email/password support
- **TypeScript** - Strongly typed JavaScript
- **Arcjet** - Security and rate limiting

## Architecture

Following NestJS-first patterns with proper dependency injection:

### Infrastructure Modules (Global)
- `src/lib/database/` - Prisma module and service
- `src/lib/auth/` - Better Auth configuration and module
- `src/lib/arcjet/` - Arcjet security module

### Feature Modules
- `src/module/users/` - User management endpoints

### Shared
- `src/common/` - Guards, interceptors, decorators

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation

```bash
npm install
```

### Database Setup

The project is connected to Prisma Postgres. The connection string is configured in `.env`:

```env
DATABASE_URL="postgres://..."
```

### Environment Variables

Create/update `.env` with the following:

```env
# Database
DATABASE_URL="postgres://..."

# Better Auth
BETTER_AUTH_SECRET="your-secret-key-change-this-in-production"
BETTER_AUTH_URL="http://localhost:3000"

# Arcjet
ARCJET_KEY="ajkey_..."
ARCJET_ENV="development"
```

### Run Migrations

```bash
npx prisma migrate dev
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Start Development Server

```bash
npm start
```

The API will be available at `http://localhost:3000`

**Important**: Make sure no other process is using port 3000. If you get `EADDRINUSE` error, either:
- Kill the process using port 3000
- Change the port in `.env` by adding `PORT=3001`

## Quick Start - Testing Authentication

Here are example cURL commands to test the authentication flow:

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }'
```

### 2. Sign in
```bash
curl -X POST http://localhost:3000/api/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

**Save the session token from the response!**

### 3. Access protected endpoint
```bash
curl -X GET http://localhost:3000/users/me \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"
```

### 4. Sign out
```bash
curl -X POST http://localhost:3000/api/auth/sign-out \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"
```

## Authentication

Better Auth is configured with:
- Email/password authentication
- User roles: `participant` (default) or `admin`
- Role cannot be set during sign-up (server-controlled)

### Auth Endpoints

Better Auth automatically provides endpoints at `/api/auth/*`:

#### Sign Up
```http
POST /api/auth/sign-up
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  },
  "session": {
    "token": "xxx...",
    "expiresAt": "2026-08-01T10:00:00.000Z"
  }
}
```

**Note**: The `role` field defaults to "participant" and cannot be set via this endpoint.

#### Sign In
```http
POST /api/auth/sign-in
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  },
  "session": {
    "token": "xxx...",
    "expiresAt": "2026-08-01T10:00:00.000Z"
  }
}
```

#### Sign Out
```http
POST /api/auth/sign-out
Authorization: Bearer <session-token>
```

**Response (200 OK):**
```json
{
  "success": true
}
```

#### Get Session
```http
GET /api/auth/session
Authorization: Bearer <session-token>
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  },
  "session": {
    "token": "xxx...",
    "expiresAt": "2026-08-01T10:00:00.000Z"
  }
}
```

### Protected Routes

By default, all routes are protected by Better Auth guard. Use decorators to control access:

```typescript
import { Controller, Get } from '@nestjs/common';
import { Session, AllowAnonymous } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';

@Controller('example')
export class ExampleController {
  // Protected route - requires authentication
  @Get('protected')
  async getProtected(@Session() session: UserSession) {
    return { user: session.user };
  }

  // Public route - no authentication required
  @Get('public')
  @AllowAnonymous()
  async getPublic() {
    return { message: 'Public data' };
  }
}
```

### User Model

Users have the following schema:

```prisma
model User {
  id            String   @id @default(cuid())
  name          String
  email         String   @unique
  emailVerified Boolean  @default(false)
  image         String?
  role          String   @default("participant") // participant or admin
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

**Note**: The `role` field defaults to "participant" and cannot be set during sign-up. Only server-side code can modify user roles.

## API Endpoints

### Public Endpoints

#### Health Check
```http
GET /
```

**Response (200 OK):**
```json
"Hello World!"
```

#### List All Users
```http
GET /users
```

**Response (200 OK):**
```json
[
  {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  }
]
```

#### Public User Endpoint
```http
GET /users/public
```

**Response (200 OK):**
```json
{
  "message": "This is a public route"
}
```

### Protected Endpoints

#### Get Current User Profile
```http
GET /users/me
Authorization: Bearer <session-token>
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  }
}
```

**Response (401 Unauthorized)** - When not authenticated:
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### Auth Endpoints (Better Auth)

#### Sign Up
```http
POST /api/auth/sign-up
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  },
  "session": {
    "token": "xxx...",
    "expiresAt": "2026-08-01T10:00:00.000Z"
  }
}
```

**Note**: The `role` field defaults to "participant" and cannot be set via this endpoint.

#### Sign In
```http
POST /api/auth/sign-in
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  },
  "session": {
    "token": "xxx...",
    "expiresAt": "2026-08-01T10:00:00.000Z"
  }
}
```

**Response (401 Unauthorized)** - Invalid credentials:
```json
{
  "error": "Invalid email or password"
}
```

#### Sign Out
```http
POST /api/auth/sign-out
Authorization: Bearer <session-token>
```

**Response (200 OK):**
```json
{
  "success": true
}
```

#### Get Session
```http
GET /api/auth/session
Authorization: Bearer <session-token>
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false,
    "role": "participant",
    "createdAt": "2026-07-02T10:00:00.000Z",
    "updatedAt": "2026-07-02T10:00:00.000Z"
  },
  "session": {
    "token": "xxx...",
    "expiresAt": "2026-08-01T10:00:00.000Z"
  }
}
```

**Response (401 Unauthorized)** - Invalid or expired session:
```json
{
  "error": "Invalid session"
}
```

## Prisma Commands

```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio

# Reset database (⚠️ deletes all data)
npx prisma migrate reset
```

## Project Structure

```
hackathon/
├── prisma/
│   ├── schema.prisma       # Database schema with Better Auth models
│   └── migrations/         # Migration files
├── src/
│   ├── lib/
│   │   ├── database/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── auth/
│   │   │   ├── auth.ts         # Better Auth configuration
│   │   │   └── auth.module.ts
│   │   └── arcjet/
│   ├── module/             # Feature modules
│   │   └── users/
│   ├── common/             # Shared utilities
│   ├── app.module.ts
│   └── main.ts
├── .env                    # Environment variables
└── package.json
```

## Code Standards

- Never instantiate services directly - always use constructor injection
- Every infrastructure integration gets its own module and service
- Mark infrastructure modules `@Global()` and import once in `AppModule`
- Feature modules go in `src/module/<name>/`
- Use Nest CLI: `nest g module` / `nest g service` / `nest g controller`
- All routes are protected by default - use `@AllowAnonymous()` for public routes

## Database Schema

### Better Auth Tables

- `user` - User accounts with email, password, and role
- `session` - Active user sessions
- `account` - OAuth and credential accounts
- `verification` - Email verification tokens

## Development

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run start:prod

# Build
npm run build

# Lint
npm run lint

# Format
npm run format
```

## License

MIT

## Troubleshooting

### POST Request Issues

**Problem**: POST requests to `/api/auth/sign-up` return 404 Not Found
- **Solution 1**: Make sure you're using **POST** method, not GET
- **Solution 2**: Ensure the server is running on `http://localhost:3000`
- **Solution 3**: Check that the Content-Type header is set to `application/json`
- **Solution 4**: Verify the request body is valid JSON

**Problem**: POST request returns empty response or hangs
- **Solution**: The body parser is enabled by default in NestJS and should work. If you disabled it, re-enable it by removing `bodyParser: false` from `main.ts`

**Testing with Postman/Insomnia**:
1. Set method to **POST** (not GET)
2. Set URL to `http://localhost:3000/api/auth/sign-up`
3. Set Headers: `Content-Type: application/json`
4. Set Body to raw JSON:
```json
{
  "email": "test@example.com",
  "password": "SecurePass123!",
  "name": "Test User"
}
```

### Authentication Issues

**Problem**: Getting 401 Unauthorized on protected endpoints
- **Solution**: Ensure you're passing the session token in the Authorization header: `Authorization: Bearer <token>`

**Problem**: Sign-up fails with validation error
- **Solution**: Ensure password meets minimum requirements and email is valid

**Problem**: Cannot set user role during sign-up
- **Solution**: This is by design. The `role` field defaults to "participant" and can only be changed server-side

### Database Issues

**Problem**: Prisma Client errors about missing adapter
- **Solution**: Ensure `@prisma/adapter-pg` is installed and PrismaClient is instantiated with the adapter

**Problem**: Migration fails
- **Solution**: Check DATABASE_URL is correct and database is accessible

### Build Issues

**Problem**: TypeScript error about `UserSession` type
- **Solution**: Use `import type { UserSession }` instead of regular import for decorator parameters

**Problem**: Body parser conflicts
- **Solution**: Ensure `bodyParser: false` is set in `main.ts` for Better Auth compatibility

## Support

For issues related to:
- **Better Auth**: Check [Better Auth documentation](https://better-auth.com)
- **NestJS Better Auth**: Visit [nestjs-better-auth repository](https://github.com/thallesp/nestjs-better-auth)
- **Prisma**: See [Prisma documentation](https://www.prisma.io/docs)
