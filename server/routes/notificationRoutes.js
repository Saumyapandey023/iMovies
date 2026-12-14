const express = require('express');
const router = express.Router();

// POST /api/notifications/booking-alert - Trigger booking & payment confirmation alert
router.post('/booking-alert', (req, res) => {
  try {
    const { bookingId, movieTitle, theatreName, showTime, seats, amount, email, phone } = req.body;

    if (!bookingId && !movieTitle) {
      return res.status(400).json({ message: 'bookingId or movieTitle is required' });
    }

    const notification = {
      id: `NOTIF-${Date.now()}`,
      channel: email ? 'Email & In-App' : phone ? 'SMS & In-App' : 'In-App',
      recipient: email || phone || 'Registered User',
      title: 'Booking Confirmed - IMovies',
      message: `Ticket confirmed for ${movieTitle || 'Movie'}${
        theatreName ? ` at ${theatreName}` : ''
      }${showTime ? ` (${showTime})` : ''}${
        Array.isArray(seats) && seats.length ? ` | Seats: ${seats.join(', ')}` : ''
      }${amount ? ` | Paid: ₹${amount}` : ''}.`,
      sentAt: new Date().toISOString(),
    };

    res.status(201).json({
      success: true,
      notification,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send notification', error: err.message });
  }
});

module.exports = router;