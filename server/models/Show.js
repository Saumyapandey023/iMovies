const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    theatre: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre', required: true },
    screenNumber: { type: Number, required: true, default: 1 },
    showDate: { type: String, required: true },
    showTime: { type: String, required: true },
    basePrice: { type: Number, required: true, default: 150 },
    bookedSeats: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Show', showSchema);