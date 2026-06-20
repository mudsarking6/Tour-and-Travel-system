# Tour & Travel Backend

Complete Node.js + Express + MySQL backend for a cloud-based Tour & Travel Management System.

## Features

- MySQL database
- JWT authentication
- User registration and login
- Tour package CRUD
- Booking CRUD
- Review CRUD
- MVC folder structure
- Environment variables with `.env`
- Request validation
- AWS EC2 deployment-ready structure

## Folder Structure

```text
tour-backend/
|-- server.js
|-- package.json
|-- .env
|-- config/
|   `-- db.js
|-- controllers/
|-- middleware/
|-- models/
|-- routes/
|-- sql/
|   `-- schema.sql
`-- uploads/
```

## Install Node.js

Check whether Node.js and npm are installed:

```bash
node -v
npm -v
```

If versions appear, you are ready.

## MySQL Setup

Make sure MySQL Server is installed and running on port `3306`.

Create the database and tables:

```bash
mysql -u root -p < sql/schema.sql
```

Then update `.env` with your MySQL username and password.

If startup prints `ECONNREFUSED`, MySQL is not running or is not listening on the configured host/port. Start MySQL, then run `npm start` again.

## Run Locally

```bash
npm install
npm start
```

Expected output:

```text
Server running on port 5000
Database connected
```

## Create Admin

Register an admin account with:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Admin User\",\"email\":\"admin@example.com\",\"password\":\"admin123\",\"role\":\"admin\",\"phone\":\"+920000000000\"}"
```

Use the returned JWT token for admin-only routes.

## API Testing

Base URL:

```text
http://localhost:5000/api
```

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"secret123\",\"role\":\"customer\",\"phone\":\"+923001234567\"}"
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"admin123\"}"
```

Copy the returned token and use it as:

```text
Authorization: Bearer YOUR_TOKEN
```

### Create Tour Package

Admin token required.

```bash
curl -X POST http://localhost:5000/api/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "{\"title\":\"Murree Weekend\",\"description\":\"Two day guided tour.\",\"destination\":\"Murree\",\"durationDays\":2,\"price\":25000,\"availableSlots\":12,\"startDate\":\"2026-07-01\",\"endDate\":\"2026-07-03\",\"imageUrl\":\"https://example.com/image.jpg\"}"
```

### Get Tours

```bash
curl http://localhost:5000/api/tours
```

### Create Booking

Customer or admin token required.

```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "{\"tourId\":1,\"travelersCount\":2,\"bookingDate\":\"2026-07-01\",\"notes\":\"Window seats preferred\"}"
```

### Create Review

Customer or admin token required.

```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "{\"tourId\":1,\"rating\":5,\"comment\":\"Excellent trip\"}"
```

## Routes Summary

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/tours
GET    /api/tours/:id
POST   /api/tours
PUT    /api/tours/:id
DELETE /api/tours/:id

GET    /api/bookings
GET    /api/bookings/:id
POST   /api/bookings
PUT    /api/bookings/:id
DELETE /api/bookings/:id

GET    /api/reviews
GET    /api/reviews?tourId=1
GET    /api/reviews/:id
POST   /api/reviews
PUT    /api/reviews/:id
DELETE /api/reviews/:id
```

## AWS EC2 Deployment Notes

1. Launch an Ubuntu EC2 instance and open ports `22`, `80`, `443`, and your API port such as `5000`.
2. Install Node.js, npm, MySQL, and PM2.
3. Clone or upload this `tour-backend` folder.
4. Run `npm install`.
5. Import `sql/schema.sql` into MySQL.
6. Update `.env` with production credentials and a strong `JWT_SECRET`.
7. Start the API with PM2:

```bash
pm2 start server.js --name tour-backend
pm2 save
pm2 startup
```

8. Use Nginx as a reverse proxy from port `80` or `443` to `localhost:5000`.
