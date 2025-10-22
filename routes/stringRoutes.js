// routes/stringRoutes.js
const express = require('express');
const { createString, getString, getAllStrings, deleteString } = require('../controllers/stringController');
const router = express.Router();

router.post('/strings', createString);
router.get('/strings/:string_value', getString);
router.get('/strings', getAllStrings);
router.delete('/strings/:string_value', deleteString);

module.exports = router;
