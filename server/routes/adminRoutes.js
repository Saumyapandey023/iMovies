const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Movie = require('../models/Movie');
const Booking = require('../models/Booking');
const Theatre = require('../models/Theatre');
const Show = require('../models/Show');
const Review = require('../models/reviewModel');

// GET /api/admin/overview - Dashboard summary, payment & revenue report
router.get('/overview', async (req, res) => {
  try {
    const [usersCount, moviesCount, theatresCount, showsCount, bookings] = await Promise.all([
      User.countDocuments(),
      Movie.countDocuments(),
      Theatre.countDocuments(),
      Show.countDocuments(),
      Booking.find().sort({ createdAt: -1 }),
    ]);

    const activeBookings = bookings.filter(
      (b) => b.status !== 'Cancelled' && b.paymentStatus !== 'Refunded'
    );

    const totalRevenue = activeBookings.reduce(
      (sum, b) => sum + (Number(b.totalAmount || b.amount) || 0),
      0
    );

    res.json({
      stats: {
        users: usersCount,
        movies: moviesCount,
        theatres: theatresCount,
        shows: showsCount,
        bookings: bookings.length,
        confirmedBookings: activeBookings.length,
        totalRevenue,
      },
      recentBookings: bookings.slice(0, 15),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load admin overview', error: err.message });
  }
});

// GET /api/admin/users - List users for admin management
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
});

// GET /api/admin/bookings - View all bookings for monitoring & issue resolution
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookings', error: err.message });
  }
});

// PATCH /api/admin/bookings/:id - Update booking status / payment status
router.patch('/bookings/:id', async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const updated = await Booking.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updated) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update booking', error: err.message });
  }
});

// GET /api/admin/reviews - List reviews for moderation
router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch reviews', error: err.message });
  }
});

// DELETE /api/admin/reviews/:id - Remove inappropriate review
router.delete('/reviews/:id', async (req, res) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.json({ message: 'Review removed by admin' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete review', error: err.message });
  }
});

module.exports = router;