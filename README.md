# Call Stack - API Testing Platform

A cloud-based API testing platform similar to Postman, built with modern web technologies.

## Architecture

- **Frontend**: React 19 + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express + MongoDB
- **Testing**: Client-side execution (test localhost APIs directly from browser)

## Project Structure

```
Call_stack/
├── backend/          # Express API server
├── frontend/         # React application
└── README.md
```

## Quick Start

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MongoDB URI and other configs
npm run dev
```

Backend runs on: `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install --legacy-peer-deps
cp .env.example .env
npm run dev
```

Frontend runs on: `http://localhost:5173`

## Features (MVP)

### ✅ Phase 1: Foundation (In Progress)

- [x] Project setup (Backend + Frontend)
- [x] Environment configuration
- [ ] Database models & repositories
- [ ] Authentication system
- [ ] User management

### 📋 Phase 2: Core Features

- [ ] Collections CRUD
- [ ] Request builder
- [ ] Client-side HTTP executor
- [ ] Execution history

### 📋 Phase 3: Testing & Reports

- [ ] Collection runner
- [ ] Test assertions
- [ ] Report generation (PDF/JSON)
- [ ] Dashboard analytics

### 📋 Phase 4: Polish & Deploy

- [ ] UI polish & responsive design
- [ ] Security hardening
- [ ] Heroku deployment

## Tech Stack

### Frontend

- React 19 RC
- Vite
- Tailwind CSS + shadcn/ui
- React Router DOM
- Zustand (state)
- Zod (validation)
- Axios
- Monaco Editor

### Backend

- Node.js 20 LTS
- Express.js
- MongoDB + Mongoose
- Zod (validation)
- JWT authentication
- bcryptjs

## Documentation

- [Implementation Guide](/.gemini/antigravity/brain/a21e8f04-d204-47e5-9292-86b6fab1e419/callstack_implementation_guide.md)
- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)

## Development

Both services must be running for full functionality:

1. Start MongoDB (locally or use MongoDB Atlas)
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm run dev`

## License

MIT
