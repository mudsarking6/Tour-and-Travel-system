const Booking = require('../models/bookingModel');
const Tour = require('../models/tourModel');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const createBooking = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.body.tourId);

  if (!tour) {
    throw new ApiError(404, 'Tour package not found');
  }

  const booking = await Booking.create({
    userId: req.user.id,
    ...req.body
  });

  res.status(201).json({ success: true, data: booking });
});

const getBookings = asyncHandler(async (req, res) => {
  const bookings = req.user.role === 'admin'
    ? await Booking.findAll()
    : await Booking.findByUser(req.user.id);

  res.json({ success: true, count: bookings.length, data: bookings });
});

const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
    throw new ApiError(403, 'You can only view your own bookings');
  }

  res.json({ success: true, data: booking });
});

const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
    throw new ApiError(403, 'You can only update your own bookings');
  }

  const updatedBooking = await Booking.update(req.params.id, {
    travelersCount: req.body.travelersCount,
    bookingDate: req.body.bookingDate,
    status: req.user.role === 'admin' ? req.body.status : booking.status,
    notes: req.body.notes
  });

  res.json({ success: true, data: updatedBooking });
});

const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
    throw new ApiError(403, 'You can only delete your own bookings');
  }

  await Booking.remove(req.params.id);
  res.json({ success: true, message: 'Booking deleted' });
});

module.exports = {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  deleteBooking
};
