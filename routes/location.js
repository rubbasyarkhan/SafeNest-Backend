const express = require('express');
const router = express.Router();
const { updateLocation } = require('../controllers/locationController');

router.post('/update', updateLocation);

module.exports = router;
