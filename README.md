# City University Events & Clubs (CUEC)

Central official portal for City University Events & Clubs (CUEC) - managing Computer Club wings (Programming, Cyber Security, Research), Events & Clubs wings (Sports, Cultural, Tour & Picnic), event registrations, digital ticketing, official circular notices, and student leadership councils.

## Project Structure

```
├── frontend/                     # Frontend client application
│   ├── public/                   # Public static assets
│   │   ├── images/               # University logos, photos & campus media
│   │   ├── icons/                # Wing icons (SVG/PNG)
│   │   └── favicon.ico           # Application favicon
│   │
│   ├── src/
│   │   ├── assets/               # Bundled assets (images, fonts, styles)
│   │   ├── components/           # Modular atomic & composite components
│   │   │   ├── Navbar/           # Responsive navigation header
│   │   │   ├── Footer/           # Multi-column footer & quick links
│   │   │   ├── Button/           # Reusable button component
│   │   │   ├── Card/             # Reusable card component
│   │   │   ├── NoticeTicker/     # Urgent announcement headline ticker
│   │   │   ├── SearchModal/      # Ctrl+K spotlight global search
│   │   │   ├── AuthModal/        # Role switcher & sign in modal
│   │   │   ├── EventTicketModal/ # Digital QR/Code event pass
│   │   │   ├── WingIcon/         # Custom SVG/PNG wing emblems
│   │   │   └── MobileBottomNav/  # Sticky mobile navigation
│   │   │
│   │   ├── pages/                # Route views
│   │   │   ├── Home/             # Landing page with wings & campus hero
│   │   │   ├── About/            # Club profiles, conveners & constitutions
│   │   │   ├── Contact/          # Campus directory & inquiries form
│   │   │   ├── Login/            # Authentication & role selector
│   │   │   ├── Events/           # Upcoming & past events calendar
│   │   │   ├── Announcements/    # Circular notices & downloads
│   │   │   ├── Gallery/          # Campus albums & photo liking
│   │   │   └── Admin/            # Administrative & controller panel
│   │   │
│   │   ├── layouts/              # MainLayout wrapper
│   │   ├── hooks/                # useAuth, useTheme custom hooks
│   │   ├── services/             # REST API client services
│   │   ├── utils/                # Date and text helpers
│   │   ├── styles/               # Global Tailwind CSS definitions
│   │   ├── App.tsx               # Root React application component
│   │   └── main.tsx              # Application DOM entry
│   │
│   ├── package.json              # Frontend package manifest
│   └── vite.config.ts            # Frontend Vite build config
│
├── backend/                      # Backend API service
│   ├── src/
│   │   ├── config/               # Environment variables and constants
│   │   ├── controllers/          # Domain REST API controllers
│   │   ├── models/               # Persistence, database store & types
│   │   ├── routes/               # Express routing tables
│   │   ├── middleware/           # Auth, CORS, and error handlers
│   │   ├── services/             # Domain business logic
│   │   ├── utils/                # ID generators & structured logging
│   │   └── app.ts                # Express server + Vite development integration
│   │
│   ├── uploads/                  # Temporary file upload storage
│   ├── .env                      # Local environment configuration
│   └── package.json              # Backend package manifest
│
├── database/                     # Database management
│   ├── migrations/               # SQL schema definitions
│   └── seeders/                  # Initial seed data for users, clubs, events
│
├── docs/                         # Documentation
│   ├── API.md                    # REST API endpoints reference
│   └── ARCHITECTURE.md           # System design & architecture overview
│
├── tests/                        # Automated testing suite
│   └── api.test.ts               # API contract verification tests
│
├── .gitignore                    # Git ignore specifications
├── metadata.json                 # AI Studio app metadata
└── package.json                  # Root workspace & orchestration scripts
```

## Getting Started

### Development
```bash
npm run dev
```
Starts the full-stack server on `http://0.0.0.0:3000`.

### Building for Production
```bash
npm run build
```
Builds the production client bundle into `dist/`.

### Linting & Type Checking
```bash
npm run lint
```
Runs TypeScript verification across frontend and backend without emitting files.