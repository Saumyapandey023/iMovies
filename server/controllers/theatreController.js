const Theatre = require('../models/Theatre');

// GET /api/theatres - List all theatres (optional ?city= filter)
exports.getTheatres = async (req, res) => {
  try {
    const filter = {};
    if (req.query.city) {
      filter.city = new RegExp(`^${req.query.city.trim()}$`, 'i');
    }
    const theatres = await Theatre.find(filter).sort({ name: 1 });
    res.json(theatres);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch theatres', error: err.message });
  }
};

// POST /api/theatres - Add a theatre
exports.createTheatre = async (req, res) => {
  try {
    const { name, city, address, screens, amenities } = req.body;
    if (!name || !city || !address) {
      return res.status(400).json({ message: 'name, city, and address are required' });
    }

    const parsedAmenities = Array.isArray(amenities)
      ? amenities
      : String(amenities || '')
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);

    const theatre = await Theatre.create({
      name: name.trim(),
      city: city.trim(),
      address: address.trim(),
      screens: Number(screens) || 1,
      amenities: parsedAmenities,
    });

    res.status(201).json(theatre);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create theatre', error: err.message });
  }
};

// DELETE /api/theatres/:id - Delete a theatre
exports.deleteTheatre = async (req, res) => {
  try {
    const deleted = await Theatre.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Theatre not found' });
    }
    res.json({ message: 'Theatre removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete theatre', error: err.message });
  }
};