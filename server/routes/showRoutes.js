const express = require('express');
const router = express.Router();
const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Theatre = require('../models/Theatre');

// GET /api/shows - List shows (optional ?movieId= and ?theatreId=)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.movieId) filter.movie = req.query.movieId;
    if (req.query.theatreId) filter.theatre = req.query.theatreId;

    const shows = await Show.find(filter)
      .populate('movie', 'title genre language duration rating')
      .populate('theatre', 'name city address screens')
      .sort({ showDate: 1, showTime: 1 });

    res.json(shows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch shows', error: err.message });
  }
});

// GET /api/shows/:id - Get single show with bookedSeats
router.get('/:id', async (req, res) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movie')
      .populate('theatre');
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }
    res.json(show);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch show details', error: err.message });
  }
});

// POST /api/shows - Create a new show schedule
router.post('/', async (req, res) => {
  try {
    const { movieId, theatreId, screenNumber, showDate, showTime, basePrice } = req.body;
    if (!movieId || !theatreId || !showDate || !showTime) {
      return res
        .status(400)
        .json({ message: 'movieId, theatreId, showDate, and showTime are required' });
    }

    const [movieExists, theatreExists] = await Promise.all([
      Movie.findById(movieId),
      Theatre.findById(theatreId),
    ]);

    if (!movieExists) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    if (!theatreExists) {
      return res.status(404).json({ message: 'Theatre not found' });
    }

    const show = await Show.create({
      movie: movieId,
      theatre: theatreId,
      screenNumber: Number(screenNumber) || 1,
      showDate: String(showDate).trim(),
      showTime: String(showTime).trim(),
      basePrice: Number(basePrice) || 150,
      bookedSeats: [],
    });

    const populated = await show.populate([
      { path: 'movie', select: 'title genre language duration rating' },
      { path: 'theatre', select: 'name city address screens' },
    ]);

    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create show', error: err.message });
  }
});

// DELETE /api/shows/:id - Delete a show
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Show.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Show not found' });
    }
    res.json({ message: 'Show deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete show', error: err.message });
  }
});

module.exports = router;