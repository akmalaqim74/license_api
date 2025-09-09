# Soru API Documentation

## Table of Contents
1. [Authentication & Authorization](#authentication--authorization)
2. [API Endpoints](#api-endpoints)
3. [Database Setup](#database-setup)
4. [Error Handling](#error-handling)
5. [Testing](#testing)

## Authentication & Authorization

### Headers Required

#### For Public Endpoints (Health Check, Auth)
No headers required for most public endpoints.

#### For Protected Endpoints (All other APIs)
```
X-API-Key: your_api_key_here
```

#### For User-Authenticated Endpoints
```
X-API-Key: your_api_key_here
Authorization: Bearer jwt_access_token_here
```

#### For Guest User Endpoints
```
X-API-Key: your_api_key_here
Authorization: Guest guest_token_here
```

### Security Levels
- **Public**: No authentication required
- **API Key**: Requires `X-API-Key` header
- **Bearer Token**: Requires both API key + JWT token
- **Guest Token**: Requires both API key + guest token

---

## API Endpoints

### 1. Health Check API 🏥
**Base URL**: `/health-check`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| GET | `/health-check` | Check API health status | Public |

**Example:**
```bash
curl -X GET http://localhost:3000/health-check
```

---

### 2. Authentication API 🔐
**Base URL**: `/api/v1/auth`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| POST | `/auth/register` | User registration | Public |
| POST | `/auth/login` | User login | Public |
| POST | `/auth/refresh` | Refresh access token | Public |
| POST | `/auth/guest` | Create guest session | Public |
| POST | `/auth/logout` | Logout user | Public |
| POST | `/auth/phone/send` | Send phone verification | Public |
| POST | `/auth/phone/verify` | Verify phone code | Public |
| POST | `/auth/forgot-password` | Send password reset | Public |
| POST | `/auth/reset-password` | Reset password with token | Public |
| POST | `/auth/change-password` | Change password | Bearer Token |
| GET | `/auth/verify` | Verify access token | Bearer Token |
| GET | `/auth/verify-guest` | Verify guest token | Guest Token |
| GET | `/auth/me` | Get current user info | Bearer Token |

#### Registration
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "phoneNumber": "1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

---

### 3. User Management API 👤
**Base URL**: `/api/v1/users`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| GET | `/users` | Get all users | API Key |
| POST | `/users` | Create new user | API Key |
| GET | `/users/:guid` | Get user by ID | API Key |
| PUT | `/users/:guid` | Update user | API Key |
| DELETE | `/users/:guid` | Delete user | API Key |
| GET | `/users/email/:email` | Find user by email | API Key |
| GET | `/users/phone/:phoneNumber` | Find user by phone | API Key |

#### Get All Users
```bash
curl -X GET http://localhost:3000/api/v1/users \
  -H "X-API-Key: your_api_key"
```

#### Create User
```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "phoneNumber": "1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "passwordHash": "hashed_password"
  }'
```

---

### 4. Branch Management API 🏪
**Base URL**: `/api/v1/branches`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| GET | `/branches` | Get all branches | API Key |
| POST | `/branches` | Create new branch | API Key |
| GET | `/branches/:guid` | Get branch by ID | API Key |
| PUT | `/branches/:guid` | Update branch | API Key |
| DELETE | `/branches/:guid` | Delete branch | API Key |
| GET | `/branches/search` | Search branches | API Key |
| GET | `/branches/nearby` | Find nearby branches | API Key |

#### Query Parameters for Search/Nearby:
- `latitude` (number): Latitude coordinate
- `longitude` (number): Longitude coordinate
- `radius` (number): Search radius in km
- `city` (string): Filter by city
- `isActive` (boolean): Filter active branches

#### Get Nearby Branches
```bash
curl -X GET "http://localhost:3000/api/v1/branches/nearby?latitude=3.1390&longitude=101.6869&radius=10" \
  -H "X-API-Key: your_api_key"
```

---

### 5. Menu Item Management API 🍽️
**Base URL**: `/api/v1/menu-items`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| GET | `/menu-items` | Get all menu items | API Key |
| POST | `/menu-items` | Create new menu item | API Key |
| GET | `/menu-items/:guid` | Get menu item by ID | API Key |
| PUT | `/menu-items/:guid` | Update menu item | API Key |
| DELETE | `/menu-items/:guid` | Delete menu item | API Key |
| GET | `/menu-items/search` | Search menu items | API Key |
| GET | `/menu-items/branch/:branchGuid` | Get branch menu items | API Key |
| GET | `/menu-items/category/:categoryId` | Get items by category | API Key |

#### Query Parameters:
- `branchGuid` (string): Filter by branch
- `categoryId` (number): Filter by category
- `isAvailable` (boolean): Filter available items
- `search` (string): Search term
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `sortBy` (string): Sort field
- `sortOrder` (asc/desc): Sort direction
- `limit` (number): Results limit
- `offset` (number): Results offset

---

### 6. Order Management API 📦
**Base URL**: `/api/v1/orders`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| POST | `/orders` | Create new order | API Key |
| GET | `/orders/search` | Search orders | API Key |
| GET | `/orders/user/:userGuid` | Get user orders | API Key |
| GET | `/orders/:guid` | Get order by ID | API Key |
| PUT | `/orders/:guid` | Update order status | API Key |
| POST | `/orders/:guid/cancel` | Cancel order | API Key |
| POST | `/orders/:guid/complete` | Complete order | API Key |
| POST | `/orders/:guid/reorder` | Reorder from existing | API Key |

#### Create Order
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "userGuid": "user-uuid",
    "branchGuid": "branch-uuid",
    "orderType": "pickup",
    "customerName": "John Doe",
    "customerPhone": "1234567890",
    "paymentMethod": "cash",
    "items": [
      {
        "menuItemGuid": "item-uuid",
        "quantity": 2,
        "unitPrice": 15.99
      }
    ]
  }'
```

---

### 7. Reservation Management API 🪑
**Base URL**: `/api/v1/reservations`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| POST | `/reservations` | Create reservation | API Key |
| GET | `/reservations/search` | Search reservations | API Key |
| GET | `/reservations/user/:userGuid` | Get user reservations | API Key |
| GET | `/reservations/qr/:qrCode` | Get reservation by QR | API Key |
| GET | `/reservations/branch/:branchGuid/availability` | Check table availability | API Key |
| GET | `/reservations/branch/:branchGuid/time-slots` | Get available time slots | API Key |
| GET | `/reservations/:guid` | Get reservation by ID | API Key |
| PUT | `/reservations/:guid` | Update reservation | API Key |
| POST | `/reservations/:guid/cancel` | Cancel reservation | API Key |
| POST | `/reservations/:guid/checkin` | Check in reservation | API Key |
| POST | `/reservations/:guid/complete` | Complete reservation | API Key |
| DELETE | `/reservations/:guid` | Delete reservation | API Key |

#### Check Table Availability
```bash
curl -X GET "http://localhost:3000/api/v1/reservations/branch/branch-uuid/availability?date=2024-01-15&time=19:00&partySize=4" \
  -H "X-API-Key: your_api_key"
```

---

### 8. Lookup Tables API 📋
**Base URL**: `/api/v1/lookup`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| GET | `/lookup/statuses` | Get all statuses | API Key |
| POST | `/lookup/statuses` | Create status | API Key |
| GET | `/lookup/statuses/:id` | Get status by ID | API Key |
| PUT | `/lookup/statuses/:id` | Update status | API Key |
| DELETE | `/lookup/statuses/:id` | Delete status | API Key |
| GET | `/lookup/menu-categories` | Get menu categories | API Key |
| POST | `/lookup/menu-categories` | Create menu category | API Key |
| GET | `/lookup/menu-categories/:id` | Get category by ID | API Key |
| GET | `/lookup/menu-categories/slug/:slug` | Get category by slug | API Key |
| PUT | `/lookup/menu-categories/:id` | Update menu category | API Key |
| DELETE | `/lookup/menu-categories/:id` | Delete menu category | API Key |
| POST | `/lookup/seed-statuses` | Seed common statuses | API Key |

#### Query Parameters for Statuses:
- `category` (string): Filter by category (order, reservation, user, table)
- `isActive` (boolean): Filter active statuses

---

### 9. User Address Management API 📍
**Base URL**: `/api/v1/users/:userGuid/addresses`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| POST | `/users/:userGuid/addresses` | Create user address | API Key |
| GET | `/users/:userGuid/addresses` | Get user addresses | API Key |
| GET | `/users/:userGuid/addresses/default` | Get default address | API Key |
| GET | `/users/:userGuid/addresses/:guid` | Get specific address | API Key |
| PUT | `/users/:userGuid/addresses/:guid` | Update address | API Key |
| POST | `/users/:userGuid/addresses/:guid/set-default` | Set as default | API Key |
| DELETE | `/users/:userGuid/addresses/:guid` | Delete address | API Key |

#### Geocoding Endpoints:
| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| POST | `/geocoding/geocode` | Convert address to coordinates | API Key |
| GET | `/geocoding/reverse` | Convert coordinates to address | API Key |
| GET | `/addresses/radius` | Find addresses within radius | API Key |

#### Create Address
```bash
curl -X POST http://localhost:3000/api/v1/users/user-uuid/addresses \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "Home",
    "addressLine1": "123 Main Street",
    "city": "Kuala Lumpur",
    "state": "Federal Territory",
    "postalCode": "50000",
    "country": "Malaysia",
    "isDefault": true
  }'
```

---

### 10. User Favorites API ⭐
**Base URL**: `/api/v1/users/:userGuid/favorites`

| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| POST | `/users/:userGuid/favorites` | Add to favorites | API Key |
| GET | `/users/:userGuid/favorites` | Get user favorites | API Key |
| GET | `/users/:userGuid/favorites/count` | Get favorites count | API Key |
| GET | `/users/:userGuid/favorites/:menuItemGuid` | Check favorite status | API Key |
| POST | `/users/:userGuid/favorites/toggle` | Toggle favorite | API Key |
| POST | `/users/:userGuid/favorites/bulk` | Bulk add/remove | API Key |
| DELETE | `/users/:userGuid/favorites/clear` | Clear all favorites | API Key |
| DELETE | `/users/:userGuid/favorites/:menuItemGuid` | Remove from favorites | API Key |

#### Analytics Endpoint:
| Method | Endpoint | Description | Auth Level |
|--------|----------|-------------|------------|
| GET | `/favorites/popular` | Get most favorited items | API Key |

#### Query Parameters for Favorites:
- `categoryId` (number): Filter by menu category
- `branchGuid` (string): Filter by branch
- `availableOnly` (boolean): Only available items
- `includeMenuItemDetails` (boolean): Include menu item info
- `limit` (number): Results limit
- `offset` (number): Results offset
- `sortBy` (string): Sort field
- `sortOrder` (asc/desc): Sort direction

#### Toggle Favorite
```bash
curl -X POST http://localhost:3000/api/v1/users/user-uuid/favorites/toggle \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "menuItemGuid": "menu-item-uuid"
  }'
```

---

## Common Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "statusCode": 200
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400,
  "errors": [ ... ]
}
```

## HTTP Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## Rate Limiting

The API implements rate limiting to prevent abuse:
- Default: 100 requests per 15 minutes per IP
- Authentication endpoints: 5 requests per 15 minutes per IP

## Pagination

Most list endpoints support pagination:

**Query Parameters:**
- `limit` (number): Number of items per page (default: 20, max: 100)
- `offset` (number): Number of items to skip (default: 0)

**Response includes:**
- `data`: Array of items
- `pagination`: Pagination metadata (if applicable)

## Environment Variables Required

```env
# Database
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# JWT Secrets
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_GUEST_SECRET=your_guest_secret
JWT_RESET_SECRET=your_reset_secret

# API Security
API_KEY=your_api_key

# Server
PORT=3000
NODE_ENV=development
```