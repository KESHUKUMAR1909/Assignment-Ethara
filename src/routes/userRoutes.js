const express = require('express');
const { getUsers } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', protect, getUsers);

module.exports = router;
