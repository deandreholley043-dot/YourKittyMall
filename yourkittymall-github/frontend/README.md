# YourKittyMall Frontend

Next.js 14 + React 18 + TypeScript frontend for YourKittyMall pet service marketplace.

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local

# Update .env.local with your API URL and keys
```

### Development

```bash
# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`

### Production

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
src/
├── app/          # Next.js pages and layouts
├── components/   # React components
├── services/     # API client and utilities
├── context/      # React context providers
├── hooks/        # Custom React hooks
├── types/        # TypeScript type definitions
└── styles/       # Global styles
```

## Features

- ✅ User authentication (Login/Register)
- ✅ Browse service listings
- ✅ Create and manage listings
- ✅ User profiles
- ✅ Messaging system
- ✅ Reviews and ratings
- ✅ Admin dashboard
- ✅ Dynamic pricing
- ✅ Payment integration

## Deployment

### Vercel

```bash
vercel deploy
```

### Docker

```bash
docker build -t yourkittymall-frontend .
docker run -p 3000:3000 yourkittymall-frontend
```

## License

MIT
