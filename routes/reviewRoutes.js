const express = require('express');
const { body, param, query } = require('express-validator');
const {
  createReview,
  getReviews,
  getReview,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(query('tourId').optional().isInt().withMessage('Tour id must be numeric'), validate, getReviews)
  .post(
    protect,
    [
      body('tourId').isInt().withMessage('Tour id is required'),
      body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be from 1 to 5'),
      body('comment').optional({ nullable: true }).trim().isLength({ max: 1000 }).withMessage('Comment is too long')
    ],
    validate,
    createReview
  );

router.route('/:id')
  .get(param('id').isInt().withMessage('Review id must be numeric'), validate, getReview)
  .put(
    protect,
    [
      param('id').isInt().withMessage('Review id must be numeric'),
      body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be from 1 to 5'),
      body('comment').optional({ nullable: true }).trim().isLength({ max: 1000 }).withMessage('Comment is too long')
    ],
    validate,
    updateReview
  )
  .delete(protect, param('id').isInt().withMessage('Review id must be numeric'), validate, deleteReview);

module.exports = router;
