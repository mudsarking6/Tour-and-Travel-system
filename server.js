const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const tourRoutes = require('./routes/tourRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/', (req, res) => {
  res.json({
    message: 'Tour & Travel Management API',
    status: 'running',
    docs: '/api/health'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/tours', tourRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);

app.use(notFound);
app.use(errorHandler);

testConnection()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
      console.log('Database connected');
    });
  })
  .catch((error) => {
    console.error('Database connection failed');
    console.error(`Code: ${error.code || 'UNKNOWN'}`);
    console.error(`Message: ${error.message || 'No message provided by driver'}`);

    if (error.errors && Array.isArray(error.errors)) {
      error.errors.forEach((item, index) => {
        console.error(`Cause ${index + 1}: ${item.code || item.name} ${item.message || ''}`);
      });
    }

    process.exit(1);
  });
