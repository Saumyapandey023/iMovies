const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/bookings - Fetch bookings (supports optional movieId & showtime filter)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { movieId, showtime } = req.query;
    const filter = {};

    if (movieId) {
      filter.$or = [{ movieId }, { movie: movieId }];
    }
    if (showtime) {
      filter.showtime = showtime;
    }

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookings', error: err.message });
  }
});

// POST /api/bookings - Create a new booking with payment metadata & emit Socket.io event
router.post('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const {
      movie,
      movieId,
      movieTitle,
      showtime,
      seats,
      totalPrice,
      totalAmount,
      customerName,
      paymentMethod,
      transactionId,
    } = req.body;

    const finalMovieId = movie || movieId;
    const finalPrice = totalPrice ?? totalAmount;

    const booking = new Booking({
      ...(userId ? { user: userId, userId } : {}),
      movie: finalMovieId,
      movieId: finalMovieId,
      movieTitle,
      showtime,
      seats,
      totalPrice: finalPrice,
      totalAmount: finalPrice,
      customerName,
      paymentMethod: paymentMethod || 'UPI',
      transactionId: transactionId || `TXN${Date.now()}`,
      paymentStatus: 'Paid',
    });

    const savedBooking = await booking.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('seats-booked', {
        bookingId: savedBooking._id,
        movieId: String(finalMovieId || ''),
        showtime: showtime || '',
        seats: Array.isArray(seats) ? seats : [],
      });
    }

    res.status(201).json(savedBooking);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create booking', error: err.message });
  }
});

// DELETE /api/bookings/:id - Cancel a booking and release seats via Socket.io
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('seats-released', {
        bookingId: deleted._id,
        movieId: String(deleted.movieId || deleted.movie || ''),
        showtime: deleted.showtime || '',
        seats: Array.isArray(deleted.seats) ? deleted.seats : [],
      });
    }

    res.json({ message: 'Booking cancelled successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel booking', error: err.message });
  }
});

module.exports = router;