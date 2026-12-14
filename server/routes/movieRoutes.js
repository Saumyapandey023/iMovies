const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

// GET all movies
router.get('/', async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch movies', error: err.message });
  }
});

// POST add a new movie (Admin)
router.post('/', async (req, res) => {
  try {
    const { title, genre, duration, price, poster, showtimes } = req.body;
    const movie = new Movie({
      title,
      genre,
      duration,
      price: Number(price),
      poster: poster || '',
      showtimes: Array.isArray(showtimes)
        ? showtimes
        : String(showtimes || '11:00 AM, 03:00 PM, 07:00 PM')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
    });
    const saved = await movie.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Failed to add movie', error: err.message });
  }
});

// DELETE a movie (Admin)
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Movie.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Movie not found' });
    res.json({ message: 'Movie deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete movie', error: err.message });
  }
});

module.exports = router;