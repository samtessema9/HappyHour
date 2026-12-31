const express = require('express');
const users = require('../controllers/usersController');
const { requireUser } = require('../middleware/auth');

const router = express.Router();

router.post('/login', users.loginUser);
router.post('/register', users.addUser);

router.use('/me', requireUser);
router.get('/me', users.getCurrentUser);
router.patch('/me', users.editUser);
router.delete('/me', users.deleteUser);
router.get('/me/favorites', users.getFavorites);
router.put('/me/favorites/:venueId', users.addFavorite);
router.delete('/me/favorites/:venueId', users.removeFavorite);

module.exports = router;
