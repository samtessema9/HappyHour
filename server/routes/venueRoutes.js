const express = require('express');
const { getVenues, getCities, getVenueById, editVenue, deleteVenue } = require('../controllers/venuesController');
const { requireUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getVenues);
router.get('/cities', getCities);
router.get('/:id', getVenueById);

router.patch('/:id', requireUser, requireAdmin, editVenue);
router.delete('/:id', requireUser, requireAdmin, deleteVenue);

module.exports = router;
