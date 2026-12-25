# Backend API Documentation

Complete API documentation for Abel Car Corner Backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most admin endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Public Endpoints

### Cars

#### Get All Cars
```http
GET /cars
```
**Query Parameters:**
- `search` - Search in make, model, or description
- `make` - Filter by car make
- `condition` - Filter by condition (New, Used, Certified Pre-Owned)
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `minYear` - Minimum year
- `maxYear` - Maximum year
- `fuelType` - Filter by fuel type
- `transmission` - Filter by transmission
- `sort` - Sort field (price, year, created_at)
- `order` - Sort order (ASC, DESC)
- `page` - Page number
- `limit` - Items per page

#### Get Featured Cars
```http
GET /cars/featured?limit=6
```

#### Get Single Car
```http
GET /cars/:id
```

#### Get Related Cars
```http
GET /cars/:id/related?limit=4
```

### Inquiries

#### Submit Inquiry
```http
POST /inquiries
```
**Body:**
```json
{
  "customer_name": "John Doe",
  "phone": "+251900000000",
  "email": "john@example.com",
  "car_id": 1,
  "message": "I'm interested in this car"
}
```

### Bookings

#### Create Booking
```http
POST /bookings
```
**Body:**
```json
{
  "car_id": 1,
  "customer_name": "John Doe",
  "phone": "+251900000000",
  "email": "john@example.com",
  "booking_type": "Test Drive",
  "preferred_date": "2024-12-30",
  "preferred_time": "10:00 AM",
  "message": "Looking forward to testing this car"
}
```

#### Check Booking Status
```http
GET /bookings/status?reference=BK2024123456&phone=+251900000000
```

#### Get Customer Notifications
```http
GET /notifications/:phone
```

#### Mark Notification as Read
```http
PATCH /notifications/:id/read
```

#### Mark All Notifications as Read
```http
PATCH /notifications/:phone/read-all
```

### Site Settings

#### Get Site Settings
```http
GET /site-settings
```

---

## Admin Endpoints (Authentication Required)

### Authentication

#### Login
```http
POST /admin/auth/login
```
**Body:**
```json
{
  "email": "admin@abelcarcorner.com",
  "password": "admin123"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "admin": {
      "id": 1,
      "name": "Abel Adhanom",
      "email": "admin@abelcarcorner.com"
    }
  }
}
```

#### Get Current Admin
```http
GET /admin/auth/me
```

#### Logout
```http
POST /admin/auth/logout
```

### Profile Management

#### Get Admin Profile
```http
GET /admin/profile
```
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Abel Adhanom",
    "email": "admin@abelcarcorner.com",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Update Profile
```http
PUT /admin/profile
```
**Body:**
```json
{
  "name": "New Name",
  "email": "newemail@example.com"
}
```

#### Change Password
```http
PUT /admin/password
```
**Body:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

### Dashboard

#### Get Dashboard Statistics
```http
GET /admin/dashboard
```
**Response includes:**
- Car statistics (total, available, sold, reserved)
- Inquiry statistics
- Booking statistics
- Deal statistics
- Upcoming appointments
- Recent cars, inquiries, bookings, and deals

### Car Management

#### Get All Cars (Admin)
```http
GET /admin/cars
```
**Query Parameters:** Same as public endpoint

#### Get Single Car (Admin)
```http
GET /admin/cars/:id
```

#### Create Car
```http
POST /admin/cars
Content-Type: multipart/form-data
```
**Form Data:**
- `make` - Car make (required)
- `model` - Car model (required)
- `year` - Year (required)
- `price` - Price (required)
- `mileage` - Mileage
- `condition` - Condition (New, Used, Certified Pre-Owned)
- `fuel_type` - Fuel type
- `transmission` - Transmission
- `color` - Color
- `engine_size` - Engine size
- `vin` - VIN number
- `short_description` - Short description
- `description` - Full description
- `status` - Status (Draft, Published)
- `is_featured` - Featured flag (true/false)
- `images` - Array of image files (max 10)

#### Update Car
```http
PUT /admin/cars/:id
```
**Body:** Same fields as create (without images)

#### Delete Car
```http
DELETE /admin/cars/:id
```

#### Update Car Availability
```http
PATCH /admin/cars/:id/availability
```
**Body:**
```json
{
  "availability": "Available|Reserved|Sold"
}
```

#### Upload Car Images
```http
POST /admin/cars/:id/images
Content-Type: multipart/form-data
```
**Form Data:**
- `images` - Array of image files

#### Delete Car Image
```http
DELETE /admin/cars/:id/images/:imageId
```

#### Set Primary Image
```http
PATCH /admin/cars/:id/images/:imageId/primary
```

### Inquiry Management

#### Get All Inquiries
```http
GET /admin/inquiries
```
**Query Parameters:**
- `status` - Filter by status
- `search` - Search in customer name or message
- `page` - Page number
- `limit` - Items per page

#### Update Inquiry Status
```http
PATCH /admin/inquiries/:id/status
```
**Body:**
```json
{
  "status": "New|Contacted|Closed"
}
```

#### Delete Inquiry
```http
DELETE /admin/inquiries/:id
```

### Booking Management

#### Get All Bookings
```http
GET /admin/bookings
```
**Query Parameters:**
- `status` - Filter by status
- `booking_type` - Filter by type
- `search` - Search in customer name
- `startDate` - Filter from date
- `endDate` - Filter to date
- `page` - Page number
- `limit` - Items per page

#### Get Single Booking
```http
GET /admin/bookings/:id
```

#### Update Booking Status
```http
PATCH /admin/bookings/:id/status
```
**Body:**
```json
{
  "status": "Pending|Contacted|Confirmed|Completed|Cancelled|Rejected",
  "admin_notes": "Optional notes"
}
```

#### Delete Booking
```http
DELETE /admin/bookings/:id
```

### Deal Management

#### Get All Deals
```http
GET /admin/deals
```

#### Get Single Deal
```http
GET /admin/deals/:id
```

#### Create Deal
```http
POST /admin/deals
```
**Body:**
```json
{
  "car_id": 1,
  "customer_name": "John Doe",
  "customer_phone": "+251900000000",
  "customer_email": "john@example.com",
  "initial_offer": 500000,
  "agreed_price": 480000,
  "payment_method": "Cash",
  "down_payment": 100000,
  "deal_notes": "Customer agreed to price"
}
```

#### Update Deal
```http
PUT /admin/deals/:id
```

#### Complete Sale
```http
POST /admin/deals/:id/complete
```
**Body:**
```json
{
  "final_price": 480000,
  "payment_method": "Bank Transfer",
  "completion_notes": "Sale completed successfully"
}
```

#### Cancel Deal
```http
POST /admin/deals/:id/cancel
```
**Body:**
```json
{
  "cancellation_reason": "Customer changed mind"
}
```

#### Delete Deal
```http
DELETE /admin/deals/:id
```

---

## Error Responses

All endpoints return errors in this format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

### Common Error Codes
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting
- Window: 15 minutes
- Max Requests: 100 per window

---

## File Upload Limits
- Max file size: 5MB per file
- Max files per car: 10 images
- Allowed formats: JPEG, JPG, PNG, GIF, WebP

---

## Database Schema

### admins
- `id` - INT (Primary Key)
- `name` - VARCHAR(100)
- `email` - VARCHAR(100) UNIQUE
- `password_hash` - VARCHAR(255)
- `created_at` - TIMESTAMP
- `updated_at` - TIMESTAMP

### cars
- `id` - INT (Primary Key)
- `make` - VARCHAR(50)
- `model` - VARCHAR(100)
- `year` - INT
- `price` - DECIMAL(12,2)
- `mileage` - INT
- `condition` - ENUM
- `fuel_type` - ENUM
- `transmission` - ENUM
- `color` - VARCHAR(50)
- `engine_size` - VARCHAR(20)
- `vin` - VARCHAR(100)
- `short_description` - VARCHAR(255)
- `description` - TEXT
- `status` - ENUM (Draft, Published)
- `availability` - ENUM (Available, Reserved, Sold)
- `is_featured` - BOOLEAN
- `created_at` - TIMESTAMP
- `updated_at` - TIMESTAMP

### bookings
- `id` - INT (Primary Key)
- `booking_reference` - VARCHAR(20) UNIQUE
- `car_id` - INT (Foreign Key)
- `customer_name` - VARCHAR(100)
- `phone` - VARCHAR(20)
- `email` - VARCHAR(100)
- `booking_type` - ENUM
- `preferred_date` - DATE
- `preferred_time` - VARCHAR(20)
- `message` - TEXT
- `status` - ENUM
- `admin_notes` - TEXT
- `created_at` - TIMESTAMP
- `updated_at` - TIMESTAMP

### deals
- `id` - INT (Primary Key)
- `deal_reference` - VARCHAR(20) UNIQUE
- `car_id` - INT (Foreign Key)
- `customer_name` - VARCHAR(100)
- `customer_phone` - VARCHAR(20)
- `customer_email` - VARCHAR(100)
- `initial_offer` - DECIMAL(12,2)
- `agreed_price` - DECIMAL(12,2)
- `payment_method` - VARCHAR(50)
- `down_payment` - DECIMAL(12,2)
- `deal_status` - ENUM
- `payment_status` - ENUM
- `deal_notes` - TEXT
- `created_at` - TIMESTAMP
- `updated_at` - TIMESTAMP

---

## Environment Variables

Required in `.env`:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=abel_car_corner_db
DB_PORT=3306
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=5242880
MAX_FILES_PER_CAR=10
UPLOAD_DIR=uploads/cars
FRONTEND_URL=http://localhost:5175
ADMIN_URL=http://localhost:5174
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## Security Best Practices

1. **Never commit `.env` files**
2. **Change JWT_SECRET in production**
3. **Use HTTPS in production**
4. **Enable CORS only for trusted origins**
5. **Regularly update dependencies**
6. **Use strong passwords for database**
7. **Enable rate limiting**
8. **Sanitize all user inputs**
9. **Use parameterized queries**
10. **Keep uploaded files outside web root**

---

**Last Updated:** December 25, 2024  
**Version:** 1.0.1  
**Author:** Abel Adhanom
