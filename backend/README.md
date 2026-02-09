# Call Stack Backend

Backend service for Call Stack API Testing Platform.

## Tech Stack

- Node.js 20 LTS
- Express.js
- MongoDB with Mongoose
- Zod for validation
- JWT authentication
- bcryptjs for password hashing

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file:

```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
   - MongoDB URI
   - JWT secret (min 32 characters)
   - SMTP credentials
   - Frontend URL

4. Start development server:

```bash
npm run dev
```

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── models/          # Mongoose models
│   ├── repositories/    # Data access layer
│   ├── routes/          # API routes
│   ├── schemas/         # Zod validation schemas
│   ├── services/        # Business logic
│   └── utils/           # Utility functions
├── server.js            # Entry point
└── package.json
```

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Health Check

- `GET /health` - Server health status

### Authentication (Coming soon)

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`

## Development

```bash
# Start dev server with nodemon
npm run dev

# Start production server
npm start
```

## Environment Variables

See `.env.example` for all required environment variables.
