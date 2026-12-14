const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true,
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Base price is required'],
      min: 0,
    },
    showtimes: {
      type: [String],
      default: ['10:30 AM', '02:15 PM', '06:45 PM'],
    },
    posterUrl: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    releaseDate: {
      type: String,
      trim: true,
      default: '',
    },
    certification: {
      type: String,
      trim: true,
      default: 'UA',
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Movie', movieSchema);