const express = require('express');
const venues = require('../controllers/venuesController');
const { requireUser } = require('../middleware/auth');

const router = express.Router();

router.get('/', venues.getVenues);
router.get('/cities', venues.getCities);
router.get('/:id', venues.getVenueById);

router.post('/', requireUser, venues.addVenue);
router.post('/:id/reports', requireUser, venues.reportVenue);

module.exports = router;
