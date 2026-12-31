const express = require('express');
const { getCurrentUser, addUser, loginUser, editUser, deleteUser } = require('../controllers/usersController');
const { requireUser, requireSelf } = require('../middleware/auth');

const router = express.Router();

router.post('/login', loginUser);
router.post('/register', addUser);

router.get('/', requireUser, getCurrentUser);
router.patch('/:id', requireUser, requireSelf, editUser);
router.delete('/:id', requireUser, requireSelf, deleteUser);

module.exports = router;
