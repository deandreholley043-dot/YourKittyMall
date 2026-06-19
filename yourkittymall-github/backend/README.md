# YourKittyMall Backend

Express.js + PostgreSQL backend for YourKittyMall pet service marketplace.

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local

# Update .env.local with your database credentials
```

### Database Setup

```bash
# Create database
createdb yourkittymall

# Run migrations
npm run migrate

# Optional: Seed sample data
npm run seed
```

### Run Server

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000`

## API Documentation

See [API Documentation](../docs/API.md)

## Database Schema

See [Database Schema](../docs/DATABASE.md)

## Project Structure

```
src/
├── api/           # API route handlers
├── middleware/    # Express middleware
├── services/      # Business logic
├── db/           # Database utilities
├── migrations/   # SQL migrations
└── app.js        # Express app
```

## Environment Variables

See `.env.example` for all required variables.

## License

MIT
