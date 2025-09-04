# Digital Rental Platform

A world-class, production-grade Digital Rental Platform for Bangalore/India, architected for global scale.

## Overview

This platform provides a comprehensive solution for property rentals, connecting landlords and tenants with a secure, feature-rich experience. Built with enterprise-grade security, data privacy compliance, and scalable architecture.

## Features

- **Complete User Flows**: Full landlord & tenant journeys, admin console, analytics
- **Enterprise Security**: OWASP compliance, data privacy (DPDP/GDPR), PCI readiness
- **Digital Documentation**: e-lease automation, eSign/KYC integration (DigiLocker/Aadhaar)
- **Payments**: Integrated payment processing with Razorpay + Stripe adapter
- **Accessibility**: WCAG 2.1 AA compliant, i18n support (EN, HI, KN), dark mode
- **Mobile Experience**: Native apps with offline capabilities and push notifications

## Architecture

The platform is built as a monorepo with the following components:

- **Frontend Web**: React/TypeScript with Tailwind CSS
- **Mobile App**: React Native/Flutter
- **Backend**: Node.js/TypeScript or Python FastAPI
- **Shared Libraries**: Common utilities and types
- **Infrastructure**: Terraform IaC

### System Components

- Authentication & Authorization (OAuth2 + JWT, RBAC)
- Listings & Search (Elasticsearch/Algolia)
- Payments & Billing
- Document Management
- Notifications
- Analytics & Reporting
- Admin Console

## Development

### Prerequisites

- Node.js (v16+)
- npm (v8+)
- Docker and Docker Compose
- PostgreSQL (v14+)
- Redis (v6+)

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/rental-platform.git
cd rental-platform

# Install dependencies
npm install

# Set up environment variables
# Backend .env file is already configured in packages/backend/.env
# Create frontend .env file
cp packages/frontend-web/.env.example packages/frontend-web/.env

# Set up the database
npm run db:setup --workspace=packages/backend

# Seed the database with sample data
npm run db:seed --workspace=packages/backend
```

### Running the Application

```bash
# Start the backend server
npm run dev:backend

# In a separate terminal, start the frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api/v1

### Test Accounts

The seed script creates the following test accounts:

**Tenant:**
- Email: tenant@example.com
- Password: password123

**Landlord:**
- Email: landlord@example.com
- Password: password123

**Admin:**
- Email: admin@example.com
- Password: adminpassword123

## API Documentation

API documentation is available at http://localhost:3001/api/v1/docs when the backend server is running.

## Testing

```bash
# Run all tests
npm test

# Run frontend tests
npm test --workspace=packages/frontend-web

# Run backend tests
npm test --workspace=packages/backend
```

## Deployment

The application can be deployed using Docker Compose for development/staging environments or Kubernetes for production.

```bash
# Build all packages
npm run build

# Deploy with Docker Compose
docker-compose up -d
```

## License

MIT