require('dotenv').config();

const mysql = require('mysql2/promise');

const baseUrl = `http://localhost:${process.env.PORT || 5000}`;
const runId = Date.now();

async function request(method, path, body, token) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}: ${text}`);
  }

  return data;
}

async function main() {
  const adminEmail = `admin-${runId}@example.com`;
  const adminPassword = 'admin123';
  const created = {
    admin: null,
    tours: [],
    bookings: [],
    reviews: [],
    endpointTests: []
  };

  async function test(method, path, body, token) {
    const response = await request(method, path, body, token);
    created.endpointTests.push(`${method} ${path}`);
    return response;
  }

  await test('GET', '/api/health');

  const adminRegister = await test('POST', '/api/auth/register', {
    name: `Smoke Admin ${runId}`,
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
    phone: '+920000000001'
  });

  created.admin = adminRegister.user;
  const token = adminRegister.token;

  await test('POST', '/api/auth/login', {
    email: adminEmail,
    password: adminPassword
  });

  await test('GET', '/api/auth/me', null, token);

  const tourPayloads = [
    ['Neelum Valley Explorer', 'Azad Kashmir', 4, 45000],
    ['Hunza Discovery', 'Gilgit Baltistan', 6, 85000],
    ['Skardu Adventure', 'Skardu', 5, 78000],
    ['Murree Weekend', 'Murree', 2, 25000],
    ['Swat Valley Retreat', 'Swat', 3, 38000]
  ].map(([title, destination, durationDays, price], index) => ({
    title: `${title} ${runId}`,
    description: `Smoke test package ${index + 1} for ${destination}.`,
    destination,
    durationDays,
    price,
    availableSlots: 10 + index,
    startDate: `2026-08-${String(10 + index).padStart(2, '0')}`,
    endDate: `2026-08-${String(10 + index + durationDays).padStart(2, '0')}`,
    imageUrl: `https://example.com/tours/${runId}-${index + 1}.jpg`
  }));

  for (const payload of tourPayloads) {
    const response = await test('POST', '/api/tours', payload, token);
    created.tours.push(response.data);
  }

  await test('GET', '/api/tours');
  await test('GET', `/api/tours/${created.tours[0].id}`);
  await test('PUT', `/api/tours/${created.tours[0].id}`, {
    ...tourPayloads[0],
    availableSlots: 30
  }, token);

  for (const [index, tour] of created.tours.entries()) {
    const response = await test('POST', '/api/bookings', {
      tourId: tour.id,
      travelersCount: index + 1,
      bookingDate: `2026-09-${String(1 + index).padStart(2, '0')}`,
      notes: `Smoke booking ${index + 1}`
    }, token);
    created.bookings.push(response.data);
  }

  await test('GET', '/api/bookings', null, token);
  await test('GET', `/api/bookings/${created.bookings[0].id}`, null, token);
  await test('PUT', `/api/bookings/${created.bookings[0].id}`, {
    travelersCount: 2,
    bookingDate: '2026-09-15',
    status: 'confirmed',
    notes: 'Updated by smoke test'
  }, token);

  for (const [index, tour] of created.tours.entries()) {
    const response = await test('POST', '/api/reviews', {
      tourId: tour.id,
      rating: Math.min(5, index + 1),
      comment: `Smoke review ${index + 1}`
    }, token);
    created.reviews.push(response.data);
  }

  await test('GET', '/api/reviews');
  await test('GET', `/api/reviews?tourId=${created.tours[0].id}`);
  await test('GET', `/api/reviews/${created.reviews[0].id}`);
  await test('PUT', `/api/reviews/${created.reviews[0].id}`, {
    rating: 5,
    comment: 'Updated by smoke test'
  }, token);

  const disposableTour = await test('POST', '/api/tours', {
    title: `Disposable Tour ${runId}`,
    description: 'Created only to test delete endpoints.',
    destination: 'Test Destination',
    durationDays: 1,
    price: 1000,
    availableSlots: 1,
    startDate: '2026-10-01',
    endDate: '2026-10-02',
    imageUrl: `https://example.com/tours/disposable-${runId}.jpg`
  }, token);

  const disposableBooking = await test('POST', '/api/bookings', {
    tourId: disposableTour.data.id,
    travelersCount: 1,
    bookingDate: '2026-10-01',
    notes: 'Delete endpoint test'
  }, token);

  const disposableReview = await test('POST', '/api/reviews', {
    tourId: disposableTour.data.id,
    rating: 3,
    comment: 'Delete endpoint test'
  }, token);

  await test('DELETE', `/api/reviews/${disposableReview.data.id}`, null, token);
  await test('DELETE', `/api/bookings/${disposableBooking.data.id}`, null, token);
  await test('DELETE', `/api/tours/${disposableTour.data.id}`, null, token);

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  const [dbRows] = await connection.query(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE email = ?) AS admin_count,
      (SELECT COUNT(*) FROM tours WHERE title LIKE ?) AS tour_count,
      (SELECT COUNT(*) FROM bookings WHERE user_id = ?) AS booking_count,
      (SELECT COUNT(*) FROM reviews WHERE user_id = ?) AS review_count`,
    [adminEmail, `%${runId}%`, created.admin.id, created.admin.id]
  );

  await connection.end();

  const report = {
    baseUrl,
    runId,
    created: {
      admin: {
        id: created.admin.id,
        email: created.admin.email,
        role: created.admin.role
      },
      tourIds: created.tours.map((item) => item.id),
      bookingIds: created.bookings.map((item) => item.id),
      reviewIds: created.reviews.map((item) => item.id)
    },
    endpointTests: created.endpointTests,
    databaseVerification: dbRows[0],
    passed:
      dbRows[0].admin_count === 1 &&
      dbRows[0].tour_count === 5 &&
      dbRows[0].booking_count === 5 &&
      dbRows[0].review_count === 5
  };

  console.log(JSON.stringify(report, null, 2));

  if (!report.passed) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
