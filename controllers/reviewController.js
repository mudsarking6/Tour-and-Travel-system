const Review = require('../models/reviewModel');
const Tour = require('../models/tourModel');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const createReview = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.body.tourId);

  if (!tour) {
    throw new ApiError(404, 'Tour package not found');
  }

  const review = await Review.create({
    userId: req.user.id,
    ...req.body
  });

  res.status(201).json({ success: true, data: review });
});

const getReviews = asyncHandler(async (req, res) => {
  const reviews = req.query.tourId
    ? await Review.findByTour(req.query.tourId)
    : await Review.findAll();

  res.json({ success: true, count: reviews.length, data: reviews });
});

const getReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  res.json({ success: true, data: review });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (req.user.role !== 'admin' && review.user_id !== req.user.id) {
    throw new ApiError(403, 'You can only update your own reviews');
  }

  const updatedReview = await Review.update(req.params.id, req.body);
  res.json({ success: true, data: updatedReview });
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (req.user.role !== 'admin' && review.user_id !== req.user.id) {
    throw new ApiError(403, 'You can only delete your own reviews');
  }

  await Review.remove(req.params.id);
  res.json({ success: true, message: 'Review deleted' });
});

module.exports = {
  createReview,
  getReviews,
  getReview,
  updateReview,
  deleteReview
};
