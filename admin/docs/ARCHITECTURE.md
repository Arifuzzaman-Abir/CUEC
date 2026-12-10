# Architecture & Project Structure Overview

City University Events & Clubs (CUEC) is architected with a decoupled, professional multi-tier structure separating the frontend presentation layer, backend service layer, database schemas, and documentation.

```
├── frontend/                     # Modern React 19 SPA with Tailwind CSS v4 & Motion
│   ├── public/                   # Static assets (images, icons, favicon)
│   ├── src/
│   │   ├── assets/               # Local bundled media & styles
│   │   ├── components/           # Atomic & molecular UI components
│   │   ├── layouts/              # App shells and page wrappers
│   │   ├── pages/                # Route/Page level views
│   │   ├── hooks/                # Custom React hooks (useAuth, useTheme)
│   │   ├── services/             # API client services
│   │   ├── utils/                # Date formatting and helper utilities
│   │   ├── styles/               # Global styling and color tokens
│   │   ├── App.tsx               # Primary application coordinator
│   │   └── main.tsx              # React DOM mounting entry point
│   ├── index.html                # HTML entry point with metadata
│   ├── package.json              # Frontend package spec
│   └── vite.config.ts            # Vite bundler configuration
│
├── backend/                      # Modular Express.js REST API
│   ├── src/
│   │   ├── config/               # Environment & system constants
│   │   ├── controllers/          # Request handlers separated by domain
│   │   ├── models/               # Domain entities, persistence & database store
│   │   ├── routes/               # Express routing tables
│   │   ├── middleware/           # Auth, error handling, and CORS middleware
│   │   ├── services/             # Business logic layer
│   │   ├── utils/                # Logging & ID generators
│   │   └── app.ts                # Express server + Vite integration
│   ├── uploads/                  # Temporary file upload staging
│   ├── .env                      # Local environment configuration
│   └── package.json              # Backend package spec
│
├── database/                     # Persistence & relational migrations
│   ├── migrations/               # SQL schema definitions
│   └── seeders/                  # Initial seed data for users, clubs, and events
│
├── docs/                         # Technical documentation
│   ├── API.md
│   └── ARCHITECTURE.md
│
├── tests/                        # Automated unit and API integration tests
│   └── api.test.ts
│
├── .gitignore                    # Version control ignore rules
├── README.md                     # Project read-me & quick start
└── package.json                  # Root npm workspace & script orchestration
```

### Layer Communication:
1. **Development Runtime**:
   `npm run dev` executes `tsx backend/src/app.ts`. The backend initializes on port 3000 (0.0.0.0), mounts the Express REST API under `/api/*`, and attaches Vite's middleware to provide instant HMR / React SPA serving from `/frontend`.

2. **Production Runtime**:
   Frontend builds into `dist` via `npm run build`. The Node.js server serves the static distribution bundle with an SPA fallback.
