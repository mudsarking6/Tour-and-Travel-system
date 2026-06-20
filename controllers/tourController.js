const Tour = require('../models/tourModel');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const createTour = asyncHandler(async (req, res) => {
  const tour = await Tour.create(req.body);
  res.status(201).json({ success: true, data: tour });
});

const getTours = asyncHandler(async (req, res) => {
  const tours = await Tour.findAll();
  res.json({ success: true, count: tours.length, data: tours });
});

const getTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.params.id);

  if (!tour) {
    throw new ApiError(404, 'Tour package not found');
  }

  res.json({ success: true, data: tour });
});

const updateTour = asyncHandler(async (req, res) => {
  const existingTour = await Tour.findById(req.params.id);

  if (!existingTour) {
    throw new ApiError(404, 'Tour package not found');
  }

  const tour = await Tour.update(req.params.id, req.body);
  res.json({ success: true, data: tour });
});

const deleteTour = asyncHandler(async (req, res) => {
  const deleted = await Tour.remove(req.params.id);

  if (!deleted) {
    throw new ApiError(404, 'Tour package not found');
  }

  res.json({ success: true, message: 'Tour package deleted' });
});

module.exports = {
  createTour,
  getTours,
  getTour,
  updateTour,
  deleteTour
};
