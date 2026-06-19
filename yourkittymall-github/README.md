# 🐱 YourKittyMall - Pet Service Marketplace

A complete full-stack application for managing and booking pet services in Southern California.

## 📋 Features

- 👤 User registration and authentication
- 📝 Service listings with descriptions and photos
- ⭐ Reviews and ratings system
- 🗺️ Regional pricing with admin control
- 💰 Dynamic subscription plans (1mo, 3mo, 6mo, 12mo)
- 💳 Payment processing (NowPayments, Stripe)
- 📊 Admin dashboard and pricing management
- 💬 Real-time messaging between users and providers
- 🔐 Secure JWT authentication

## 🏗️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT
- **Payment:** Stripe, NowPayments
- **Cloud Storage:** Cloudinary

### Frontend
- **Framework:** Next.js 14
- **UI Library:** React 18
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **API Client:** Axios

## 📁 Project Structure

```
yourkittymall/
├── backend/          # Express.js backend
│   ├── src/
│   │   ├── api/     # API routes
│   │   ├── db/      # Database utilities
│   │   └── migrations/  # Database migrations
│   ├── package.json
│   └── README.md
├── frontend/         # Next.js frontend
│   ├── src/
│   │   ├── app/     # Pages and layouts
│   │   ├── components/  # React components
│   │   ├── services/    # API client
│   │   └── types/       # TypeScript types
│   ├── package.json
│   └── README.md
└── docs/            # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Git

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env.local
# Update .env.local with your database credentials
npm run migrate
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Update .env.local with API URL
npm run dev
```

Frontend runs on `http://localhost:3000`

## 📚 Documentation

- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [API Documentation](docs/API.md)
- [Database Schema](docs/DATABASE.md)
- [Pricing System](docs/PRICING.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## 🔐 Security Features

- ✅ JWT token authentication
- ✅ bcryptjs password hashing
- ✅ Environment variables for sensitive data
- ✅ SQL parameterized queries (no SQL injection)
- ✅ CORS protection
- ✅ Rate limiting

## 💻 Available Scripts

### Backend
```bash
npm run dev         # Start development server
npm start          # Start production server
npm run migrate    # Run database migrations
npm run seed       # Seed sample data
npm test           # Run tests
```

### Frontend
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm start          # Start production server
npm run type-check # Check TypeScript types
npm run lint       # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, email support@yourkittymall.com or open an issue on GitHub.

## 🙏 Acknowledgments

- Southern California pet service community
- Open source contributors
- Express.js and Next.js teams

---

**Built with ❤️ for pet lovers in Southern California**
