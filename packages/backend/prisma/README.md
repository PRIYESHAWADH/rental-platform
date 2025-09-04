# Database Schema and Prisma Setup

This directory contains the Prisma schema and database migration files for the rental platform.

## Schema Overview

The database schema includes the following main entities:

### User Models
- `User`: Core user entity with authentication details and profile information
- `TenantProfile`: Extended profile for tenant users
- `LandlordProfile`: Extended profile for landlord users
- `AdminProfile`: Extended profile for admin users
- `SupportProfile`: Extended profile for support users

### Property Models
- `Property`: Core property listing with details and rental information
- `PropertyLocation`: Location details for properties
- `PropertyImage`: Images associated with properties
- `PropertyDocument`: Documents associated with properties

### Booking Models
- `Booking`: Property booking/rental requests
- `Lease`: Formal lease agreements for confirmed bookings
- `RentalApplication`: Applications submitted by tenants for properties

### Payment Models
- `Payment`: Payment transactions in the system
- `Subscription`: Subscription details for premium features
- `SubscriptionPlan`: Available subscription plans

### Other Models
- `Review`: Property and landlord reviews
- `Notification`: User notifications
- `MaintenanceRequest`: Property maintenance requests
- `ConsentLog`: User consent tracking
- `AuditLog`: System audit trail

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database

### Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Set up your `.env` file with the database connection string:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/rental_platform"
   ```

3. Run migrations to create the database schema:
   ```
   npm run db:migrate
   ```

4. Generate the Prisma client:
   ```
   npm run db:generate
   ```

5. Seed the database with initial data (optional):
   ```
   npm run db:seed
   ```

### Using the Migration Script

You can also use the provided migration script to run migrations and generate the client in one step:

```
npx ts-node prisma/migrate.ts
```

## Working with Prisma

### Creating Migrations

After making changes to the schema.prisma file, create a new migration:

```
npx prisma migrate dev --name <migration-name>
```

### Generating Client

After creating migrations or pulling schema changes, regenerate the client:

```
npx prisma generate
```

### Database Studio

You can use Prisma Studio to view and edit your database:

```
npx prisma studio
```

## Best Practices

1. Always create migrations for schema changes instead of directly modifying the database
2. Keep the schema.prisma file well-documented with comments
3. Use meaningful names for models, fields, and relations
4. Test migrations in development before applying to production
5. Back up the database before applying migrations in production