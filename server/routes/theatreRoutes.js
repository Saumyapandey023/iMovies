const express = require('express');
const router = express.Router();
const theatreController = require('../controllers/theatreController');

router.get('/', theatreController.getTheatres);
router.post('/', theatreController.createTheatre);
router.delete('/:id', theatreController.deleteTheatre);

module.exports = router;