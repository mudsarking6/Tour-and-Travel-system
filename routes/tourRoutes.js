const express = require('express');
const { body, param } = require('express-validator');
const {
  createTour,
  getTours,
  getTour,
  updateTour,
  deleteTour
} = require('../controllers/tourController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

const tourValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('destination').trim().notEmpty().withMessage('Destination is required'),
  body('durationDays').isInt({ min: 1 }).withMessage('Duration must be at least 1 day'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('availableSlots').isInt({ min: 0 }).withMessage('Available slots must be zero or more'),
  body('startDate').isISO8601().withMessage('Start date must be a valid date'),
  body('endDate').isISO8601().withMessage('End date must be a valid date'),
  body('imageUrl').optional({ nullable: true }).isURL().withMessage('Image URL must be valid')
];

router.route('/')
  .get(getTours)
  .post(protect, authorize('admin'), tourValidation, validate, createTour);

router.route('/:id')
  .get(param('id').isInt().withMessage('Tour id must be numeric'), validate, getTour)
  .put(
    protect,
    authorize('admin'),
    param('id').isInt().withMessage('Tour id must be numeric'),
    tourValidation,
    validate,
    updateTour
  )
  .delete(
    protect,
    authorize('admin'),
    param('id').isInt().withMessage('Tour id must be numeric'),
    validate,
    deleteTour
  );

module.exports = router;
