const express = require('express');
const admin = require('../controllers/adminController');
const { requireUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireUser, requireAdmin);

router.get('/queue', admin.getQueue);
router.get('/venues/:id', admin.getVenue);
router.patch('/venues/:id', admin.saveVenue);
router.delete('/venues/:id', admin.deleteVenue);
router.delete('/reports/:id', admin.deleteReport);

module.exports = router;
