# Rental Platform Backend

This is the backend service for the Rental Platform application. It provides RESTful APIs for property management, bookings, payments, user management, and more.

## Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **Prisma** - ORM for database access
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Multer** - File uploads
- **AWS S3** (optional) - Cloud storage for files
- **Stripe** - Payment processing

## Getting Started

### Prerequisites

- Node.js (v16+)
- PostgreSQL
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the backend directory
   ```bash
   cd packages/backend
   ```
3. Install dependencies
   ```bash
   npm install
   ```
4. Copy the environment variables file
   ```bash
   cp .env.example .env
   ```
5. Update the `.env` file with your configuration
6. Run database migrations
   ```bash
   npx prisma migrate dev
   ```
7. Start the development server
   ```bash
   npm run dev
   ```

## API Documentation

The API is organized around REST principles. It accepts form-encoded request bodies, returns JSON-encoded responses, and uses standard HTTP response codes, authentication, and verbs.

### Base URL

```
http://localhost:3001/api/v1
```

### Authentication

The API uses JWT for authentication. To authenticate, include the JWT token in the Authorization header:

```
Authorization: Bearer YOUR_TOKEN
```

### API Endpoints

#### Authentication

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get tokens
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/logout` - Logout and invalidate tokens
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token
- `POST /auth/change-password` - Change password (authenticated)
- `POST /auth/verify-email` - Verify email with token
- `POST /auth/resend-verification` - Resend verification email

#### Users

- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update current user profile
- `PUT /users/me/tenant-profile` - Update tenant profile
- `PUT /users/me/landlord-profile` - Update landlord profile
- `POST /users/me/profile-image` - Upload profile image
- `POST /users/me/kyc-documents` - Upload KYC documents
- `GET /users` - Get all users (admin only)
- `GET /users/:id` - Get user by ID (admin only)
- `PUT /users/:id` - Update user (admin only)
- `DELETE /users/:id` - Delete user (admin only)
- `PUT /users/:id/status` - Update user status (admin only)
- `PUT /users/:id/kyc-status` - Update user KYC status (admin only)

#### Properties

- `POST /properties` - Create a new property (landlord only)
- `GET /properties` - Get all properties with filters
- `GET /properties/:id` - Get property by ID
- `PUT /properties/:id` - Update property (owner only)
- `DELETE /properties/:id` - Delete property (owner only)
- `POST /properties/:id/images` - Upload property images (owner only)
- `DELETE /properties/:id/images/:imageId` - Delete property image (owner only)
- `POST /properties/:id/documents` - Upload property documents (owner only)
- `DELETE /properties/:id/documents/:documentId` - Delete property document (owner only)
- `GET /properties/landlord` - Get landlord properties (landlord only)
- `PUT /properties/:id/verify` - Verify property (admin only)
- `PUT /properties/:id/reject` - Reject property (admin only)

#### Bookings

- `POST /bookings` - Create a new booking (tenant only)
- `GET /bookings` - Get all bookings (admin only)
- `GET /bookings/:id` - Get booking by ID
- `PUT /bookings/:id/status` - Update booking status
- `GET /bookings/tenant` - Get tenant bookings (tenant only)
- `GET /bookings/landlord` - Get landlord property bookings (landlord only)
- `POST /bookings/:id/rental-application` - Create rental application (tenant only)
- `PUT /bookings/:id/rental-application/status` - Update rental application status (landlord only)
- `POST /bookings/:id/lease` - Create lease (landlord only)
- `PUT /bookings/:id/lease/status` - Update lease status
- `GET /bookings/:id/lease` - Get lease by ID

#### Payments

- `POST /payments` - Create a new payment
- `PUT /payments/:id/status` - Update payment status (webhook)
- `GET /payments/:id` - Get payment by ID
- `GET /payments/user` - Get user payments
- `GET /payments/property/:propertyId` - Get property payments (landlord only)
- `GET /payments` - Get all payments (admin only)
- `POST /payments/:id/refund` - Process refund (admin only)
- `POST /payments/webhook` - Payment webhook handler
- `POST /subscriptions` - Create a new subscription
- `GET /subscriptions/user` - Get user subscriptions
- `PUT /subscriptions/:id/cancel` - Cancel subscription
- `POST /subscription-plans` - Create subscription plan (admin only)
- `GET /subscription-plans` - Get all subscription plans
- `PUT /subscription-plans/:id` - Update subscription plan (admin only)
- `DELETE /subscription-plans/:id` - Delete subscription plan (admin only)

#### Maintenance

- `POST /maintenance` - Create a maintenance request
- `GET /maintenance` - Get all maintenance requests (admin only)
- `GET /maintenance/user` - Get user maintenance requests
- `GET /maintenance/property/:propertyId` - Get property maintenance requests (landlord/admin)
- `GET /maintenance/landlord` - Get landlord maintenance requests (landlord only)
- `PUT /maintenance/:id` - Update maintenance request
- `PUT /maintenance/:id/status` - Update maintenance request status (landlord/admin)
- `DELETE /maintenance/:id` - Delete maintenance request (admin only)

#### Notifications

- `GET /notifications` - Get user notifications
- `GET /notifications/unread-count` - Get unread notification count
- `PUT /notifications/mark-all-read` - Mark all notifications as read
- `DELETE /notifications` - Delete all user notifications
- `PUT /notifications/:id/read` - Mark notification as read
- `DELETE /notifications/:id` - Delete notification
- `POST /notifications` - Create notification (admin only)
- `POST /notifications/bulk` - Create bulk notifications (admin only)

#### Reviews

- `POST /reviews` - Create a new review
- `GET /reviews/property/:propertyId` - Get property reviews
- `GET /reviews/landlord/:landlordId` - Get landlord reviews
- `GET /reviews/user` - Get user reviews
- `PUT /reviews/:id` - Update review (owner only)
- `DELETE /reviews/:id` - Delete review (owner/admin only)

## Error Handling

The API uses conventional HTTP response codes to indicate the success or failure of an API request. In general:

- 2xx: Success
- 4xx: Client error
- 5xx: Server error

Error responses include a JSON object with the following structure:

```json
{
  "status": "error",
  "message": "Error message",
  "code": "ERROR_CODE",
  "details": {} // Optional additional details
}
```

## File Storage

The API supports two storage options for file uploads:

1. **Local Storage**: Files are stored in the local filesystem
2. **S3 Storage**: Files are stored in AWS S3 bucket

The storage type can be configured in the `.env` file using the `STORAGE_TYPE` variable.

## License

This project is licensed under the MIT License.