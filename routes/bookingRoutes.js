const express = require('express');
const { body, param } = require('express-validator');
const {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  deleteBooking
} = require('../controllers/bookingController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBookings)
  .post(
    [
      body('tourId').isInt().withMessage('Tour id is required'),
      body('travelersCount').isInt({ min: 1 }).withMessage('Travelers count must be at least 1'),
      body('bookingDate').isISO8601().withMessage('Booking date must be valid'),
      body('notes').optional({ nullable: true }).trim().isLength({ max: 500 }).withMessage('Notes are too long')
    ],
    validate,
    createBooking
  );

router.route('/:id')
  .get(param('id').isInt().withMessage('Booking id must be numeric'), validate, getBooking)
  .put(
    [
      param('id').isInt().withMessage('Booking id must be numeric'),
      body('travelersCount').isInt({ min: 1 }).withMessage('Travelers count must be at least 1'),
      body('bookingDate').isISO8601().withMessage('Booking date must be valid'),
      body('status').optional().isIn(['pending', 'confirmed', 'cancelled']).withMessage('Invalid booking status'),
      body('notes').optional({ nullable: true }).trim().isLength({ max: 500 }).withMessage('Notes are too long')
    ],
    validate,
    updateBooking
  )
  .delete(param('id').isInt().withMessage('Booking id must be numeric'), validate, deleteBooking);

module.exports = router;
