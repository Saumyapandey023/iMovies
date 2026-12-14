const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Review = require('../models/reviewModel');

// GET /api/reviews?movieId=... - Fetch reviews (all or by movie)
router.get('/', async (req, res) => {
  try {
    const { movieId } = req.query;
    const filter = {};
    if (movieId && mongoose.Types.ObjectId.isValid(movieId)) {
      filter.movie = movieId;
    }
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch reviews', error: err.message });
  }
});

// POST /api/reviews - Submit a review & rating
router.post('/', async (req, res) => {
  try {
    const { movieId, movie, userName, rating, comment } = req.body;
    const finalMovieId = movieId || movie;

    if (!finalMovieId || !userName || !rating || !comment) {
      return res
        .status(400)
        .json({ message: 'movieId, userName, rating, and comment are required' });
    }

    const review = await Review.create({
      movie: finalMovieId,
      userName: String(userName).trim(),
      rating: Number(rating),
      comment: String(comment).trim(),
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: 'Failed to submit review', error: err.message });
  }
});

module.exports = router;