# Call Stack Frontend

Frontend application for Call Stack API Testing Platform.

## Tech Stack

- React 19 RC
- Vite
- Tailwind CSS
- shadcn/ui (component library)
- React Router DOM v7
- Zustand (state management)
- Zod (validation)
- React Hook Form
- Axios
- Monaco Editor
- Sonner (toast notifications)
- Lucide React (icons)

## Setup

1. Install dependencies:

```bash
npm install --legacy-peer-deps
```

2. Create `.env` file:

```bash
cp .env.example .env
```

3. Start development server:

```bash
npm run dev
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── layout/          # Layout components
│   │   ├── auth/            # Auth forms
│   │   ├── request/         # Request builder
│   │   ├── collection/      # Collections
│   │   ├── test/            # Test rules
│   │   └── report/          # Reports
│   ├── pages/               # Page components
│   ├── hooks/               # Custom hooks
│   ├── lib/                 # Utilities
│   ├── store/               # Zustand stores
│   ├── schemas/             # Zod schemas
│   └── services/            # API services
└── package.json
```

## Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

See `.env.example` for required variables.
