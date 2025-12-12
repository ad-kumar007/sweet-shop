# Sweet Shop Management System

A full-stack web application for managing a sweet shop with inventory management, user authentication, and role-based access control.

## 🏗️ Project Overview

This is a monorepo containing:
- **Backend**: Node.js + Express + TypeScript REST API with Prisma ORM
- **Frontend**: React + TypeScript + Vite SPA with TailwindCSS

### Features
- User authentication (JWT-based)
- Role-based access control (USER/ADMIN)
- Sweet inventory management (CRUD operations)
- Search and filter sweets by name, category, and price range
- Purchase and restock functionality
- Responsive, modern UI

## 📁 Repository Structure

```
/
├── backend/                 # Express + TypeScript API
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Helper functions
│   │   └── types/           # TypeScript types
│   ├── prisma/              # Database schema and migrations
│   └── tests/               # Jest + Supertest tests
├── frontend/                # React + Vite SPA
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API client
│   │   ├── store/           # State management
│   │   └── types/           # TypeScript types
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js >= 18.x
- PostgreSQL (or SQLite for local development)
- npm or yarn

### Environment Variables

#### Backend (`backend/.env`)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/sweetshop?schema=public"
# For SQLite (local dev): DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="24h"
PORT=3000
NODE_ENV="development"
```

#### Frontend (`frontend/.env`)
```env
VITE_API_URL="http://localhost:3000/api"
```

### Installation & Running

#### Backend
```bash
cd backend
npm install
npm run migrate        # Run database migrations
npm run seed           # Seed initial data
npm run dev            # Start development server
```

#### Frontend
```bash
cd frontend
npm install
npm run dev            # Start development server
```

### Running Tests
```bash
cd backend
npm test               # Run all tests
npm run test:coverage  # Run tests with coverage report
npm run test:report    # Generate test report
```

## 🧪 Test Report

**Results**: ✅ **49/49 tests passing** | **96.63% code coverage**

View the full test report: [backend/test-reports/test-report.md](./backend/test-reports/test-report.md)

### Summary
| Test Suite | Tests | Status |
|------------|-------|--------|
| Authentication | 16 | ✅ Pass |
| Sweets CRUD | 19 | ✅ Pass |
| Inventory | 14 | ✅ Pass |
| **Total** | **49** | **✅ All Pass** |

To run tests locally:
```bash
cd backend
npm test               # Run all tests
npm run test:coverage  # Run with coverage report
```

## 📸 Screenshots

### Login Page
![Login Page](./screenshots/login.png)

### Dashboard - Browse Sweets
![Dashboard Browse](./screenshots/dashboard-browse.png)

### Dashboard - Purchase & Stats
![Dashboard Stats](./screenshots/dashboard-stats.png)

### Admin Panel
![Admin Panel](./screenshots/admin.png)

## 🔐 Security Notes

### Token Storage
This application stores JWT tokens in localStorage for simplicity. 

**Tradeoffs:**
- ✅ Simple implementation
- ✅ Persists across browser sessions
- ❌ Vulnerable to XSS attacks
- ❌ No automatic expiration handling

**Production Recommendations:**
- Use httpOnly cookies for token storage
- Implement refresh token rotation
- Add CSRF protection
- Use secure and sameSite cookie flags

## 🤖 My AI Usage

### Tools Used
- **Windsurf AI (Cascade)**: Used as a pair programming assistant throughout the development process

### How AI Was Used
1. **Project Scaffolding**: AI helped set up the monorepo structure, configuration files, and boilerplate code
2. **TDD Implementation**: AI assisted in writing test cases first, then implementing features to pass those tests
3. **Code Generation**: Controllers, services, and React components were generated with AI assistance
4. **Documentation**: README and code comments were drafted with AI help

### Reflection
Working with AI as a pair programmer accelerated development significantly, especially for:
- Boilerplate and configuration setup
- Writing comprehensive test cases
- Implementing repetitive CRUD patterns
- Ensuring consistent code style

However, human oversight was essential for:
- Architectural decisions
- Security considerations
- Business logic validation
- Code review and quality assurance

All AI-assisted commits are marked with the co-author trailer:
```
Co-authored-by: Windsurf AI <AI@users.noreply.github.com>
```

## 📝 API Documentation

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register new user | Public |
| POST | /api/auth/login | Login user | Public |

### Sweets
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/sweets | List all sweets | JWT |
| GET | /api/sweets/search | Search sweets | JWT |
| POST | /api/sweets | Create sweet | ADMIN |
| PUT | /api/sweets/:id | Update sweet | ADMIN |
| DELETE | /api/sweets/:id | Delete sweet | ADMIN |

### Inventory
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/sweets/:id/purchase | Purchase sweet | JWT |
| POST | /api/sweets/:id/restock | Restock sweet | ADMIN |

## 📄 License

MIT License
