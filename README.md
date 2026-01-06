# JWT Authentication Demo

A simple Express server demonstrating JWT (JSON Web Token) authentication.

## Features

- User signup with password hashing
- User signin with JWT token generation
- Protected route that requires valid JWT token
- Step-by-step comments explaining the JWT flow

## Installation

1. Install dependencies:
```bash
npm install
```

2. (Optional) Update `.env` file with your JWT secret

## Running the Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### POST /signup
Create a new user account.

**Request Body:**
```json
{
  "username": "john",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john"
  }
}
```

### POST /signin
Sign in with existing credentials.

**Request Body:**
```json
{
  "username": "john",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Sign in successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john"
  }
}
```

### GET /protected
Access a protected route (requires authentication).

**Headers:**
```
Authorization: Bearer <your-token>
```

**Response:**
```json
{
  "message": "This is a protected route",
  "user": {
    "id": 1,
    "username": "john"
  },
  "data": "You have successfully accessed protected content!"
}
```

## Testing with cURL

1. **Signup:**
```bash
curl -X POST http://localhost:3000/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass"}'
```

2. **Signin:**
```bash
curl -X POST http://localhost:3000/signin \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass"}'
```

3. **Access Protected Route:**
```bash
curl -X GET http://localhost:3000/protected \
  -H "Authorization: Bearer <your-token-here>"
```

## How JWT Works

1. User signs up or signs in
2. Server generates a JWT token containing user information
3. Client stores the token (usually in localStorage or cookies)
4. Client sends token in Authorization header for protected routes
5. Server verifies token and grants access if valid

See the code comments for detailed step-by-step explanation!

