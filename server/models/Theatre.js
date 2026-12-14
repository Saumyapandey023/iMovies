const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    screens: { type: Number, required: true, default: 1, min: 1 },
    amenities: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Theatre', theatreSchema);