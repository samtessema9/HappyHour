const express = require('express');
const { getVenues, getVenueById, filterVenues, addVenue, editVenue, deleteVenue } = require('../controllers/venuesController');
const handleFileUpload = require('../middleware/upload');
const { requireUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getVenues);
router.get('/:id', getVenueById);
router.post('/filter', filterVenues);

router.post('/', requireUser, handleFileUpload, addVenue);
router.patch('/:id', requireUser, requireAdmin, editVenue);
router.delete('/:id', requireUser, requireAdmin, deleteVenue);

module.exports = router;
