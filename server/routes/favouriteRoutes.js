const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Favourite = require('../models/favouriteModel');

const getUserId = (req) => req.user?.id || req.user?._id || req.headers['x-user-id'];

// GET /api/favorites - Get user's watchlist
router.get('/', async (req, res) => {
  try {
    const userId = getUserId(req);
    const filter = userId ? { user: userId } : {};
    const items = await Favourite.find(filter).populate('movie').sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch favorites', error: err.message });
  }
});

// POST /api/favorites - Add movie to watchlist
router.post('/', async (req, res) => {
  try {
    const userId = getUserId(req) || req.body.userId;
    const { movieId } = req.body;

    if (!movieId) {
      return res.status(400).json({ message: 'movieId is required' });
    }

    const query = userId
      ? { user: userId, movie: movieId }
      : { movie: movieId };

    const fav = await Favourite.findOneAndUpdate(
      query,
      {
        $set: {
          movie: movieId,
          ...(userId ? { user: userId } : {}),
        },
      },
      { upsert: true, new: true }
    ).populate('movie');

    res.status(201).json(fav);
  } catch (err) {
    res.status(400).json({ message: 'Failed to add favorite', error: err.message });
  }
});

// DELETE /api/favorites/:id - Remove from watchlist (supports favorite _id or movieId)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    const conditions = [{ _id: mongoose.Types.ObjectId.isValid(id) ? id : null }, { movie: id }].filter(
      (c) => Object.values(c)[0] !== null
    );

    const filter = userId ? { $or: conditions, user: userId } : { $or: conditions };
    const deleted = await Favourite.findOneAndDelete(filter);

    if (!deleted) {
      return res.status(404).json({ message: 'Favorite item not found' });
    }
    res.json({ message: 'Removed from watchlist' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove favorite', error: err.message });
  }
});

module.exports = router;